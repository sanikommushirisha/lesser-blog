import { KIT_FIELD_LABELS, KIT_TAG_NAMES, kitFields, type Preferences, type PublicIssue } from "@shared/newsletters";

/**
 * Kit (ConvertKit) API v4 client for Lesser Weekly. Server only: the API key
 * never reaches the browser.
 *
 * Needs on the server:
 *   KIT_API_KEY    Kit API key (Settings > Developer > API keys)
 *   KIT_FORM_ID    optional, defaults to "Lesser Weekly blog pop-up" (10210562)
 *
 * Rules from the Kit guide:
 *   - only tags and bands go to Kit, never exact figures (see shared/newsletters.ts);
 *   - if Kit is down the caller still succeeds: failed jobs are logged and retried;
 *   - the API key is limited to 120 requests per 60 seconds, so every call waits
 *     for a slot (RATE_BUDGET) and a 429 backs off and retries.
 */

const KIT_API = process.env.KIT_API_URL || "https://api.kit.com/v4";
const DEFAULT_FORM_ID = 10210562;
const RATE_BUDGET = 100; // under Kit's 120 per 60 s, leaving room for retries
const RATE_WINDOW_MS = 60_000;

export const kitConfigured = (): boolean => Boolean(process.env.KIT_API_KEY);
const formId = (): number => Number(process.env.KIT_FORM_ID) || DEFAULT_FORM_ID;

export class KitError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* ---- rate limiting ---- */

const sent: number[] = [];

async function acquireSlot(): Promise<void> {
  for (;;) {
    const now = Date.now();
    while (sent.length && sent[0] <= now - RATE_WINDOW_MS) sent.shift();
    if (sent.length < RATE_BUDGET) {
      sent.push(now);
      return;
    }
    await sleep(Math.min(sent[0] + RATE_WINDOW_MS - now + 25, 5_000));
  }
}

async function kit<T = unknown>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const key = process.env.KIT_API_KEY;
  if (!key) throw new KitError("KIT_API_KEY is not set");
  for (let attempt = 0; ; attempt++) {
    await acquireSlot();
    let res: Response;
    try {
      res = await fetch(`${KIT_API}${path}`, {
        method,
        headers: { "X-Kit-Api-Key": key, "Content-Type": "application/json", Accept: "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      });
    } catch (err) {
      throw new KitError(`Kit unreachable: ${(err as Error).message}`);
    }
    if (res.status === 429 && attempt < 2) {
      await sleep(2000 * (attempt + 1)); // plain-text "Retry later", no Retry-After header
      continue;
    }
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new KitError(`Kit ${method} ${path} -> ${res.status} ${text.slice(0, 200)}`, res.status);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }
}

/* ---- tags and custom fields, created once and looked up by name ---- */

let tagIds: Map<string, number> | null = null;
let fieldKeys: Map<string, string> | null = null; // label -> key

async function loadTags(): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  let after: string | null = null;
  do {
    const data: { tags: { id: number; name: string }[]; pagination: { has_next_page: boolean; end_cursor: string | null } } =
      await kit("GET", `/tags?per_page=500${after ? `&after=${encodeURIComponent(after)}` : ""}`);
    for (const t of data.tags) map.set(t.name, t.id);
    after = data.pagination.has_next_page ? data.pagination.end_cursor : null;
  } while (after);
  return map;
}

async function loadFields(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  let after: string | null = null;
  do {
    const data: { custom_fields: { key: string; label: string }[]; pagination: { has_next_page: boolean; end_cursor: string | null } } =
      await kit("GET", `/custom_fields?per_page=500${after ? `&after=${encodeURIComponent(after)}` : ""}`);
    for (const f of data.custom_fields) map.set(f.label, f.key);
    after = data.pagination.has_next_page ? data.pagination.end_cursor : null;
  } while (after);
  return map;
}

/** Creates any missing tags and custom fields (idempotent). Used by script/kit-setup.ts and lazily at runtime. */
export async function ensureKitSetup(): Promise<{ tags: Map<string, number>; fields: Map<string, string>; created: string[] }> {
  const created: string[] = [];
  const tags = await loadTags();
  for (const name of KIT_TAG_NAMES) {
    if (tags.has(name)) continue;
    const res = await kit<{ tag: { id: number; name: string } }>("POST", "/tags", { name });
    tags.set(res.tag.name, res.tag.id);
    created.push(`tag ${name}`);
  }
  const fields = await loadFields();
  for (const label of KIT_FIELD_LABELS) {
    if (fields.has(label)) continue;
    const res = await kit<{ custom_field: { key: string; label: string } }>("POST", "/custom_fields", { label });
    fields.set(res.custom_field.label, res.custom_field.key);
    created.push(`field ${label}`);
  }
  tagIds = tags;
  fieldKeys = fields;
  return { tags, fields, created };
}

async function tagId(name: string): Promise<number> {
  if (!tagIds?.has(name)) await ensureKitSetup();
  const id = tagIds!.get(name);
  if (!id) throw new KitError(`Kit tag ${name} missing`);
  return id;
}

/** Our field names -> the keys Kit generated from the labels. */
async function toKitFields(values: Record<string, string>): Promise<Record<string, string>> {
  if (!fieldKeys || Object.keys(values).some((k) => !fieldKeys!.has(k))) await ensureKitSetup();
  const out: Record<string, string> = {};
  for (const [label, value] of Object.entries(values)) {
    const key = fieldKeys!.get(label);
    if (key) out[key] = value;
  }
  return out;
}

/* ---- subscribers ---- */

interface KitSubscriber { id: number; email_address: string; state: string }

async function findSubscriber(email: string): Promise<KitSubscriber | null> {
  const data = await kit<{ subscribers: KitSubscriber[] }>(
    "GET",
    `/subscribers?email_address=${encodeURIComponent(email)}&status=all`,
  );
  return data.subscribers[0] ?? null;
}

async function addToForm(email: string): Promise<void> {
  await kit("POST", `/forms/${formId()}/subscribers`, { email_address: email });
}

async function addTag(email: string, name: string): Promise<void> {
  await kit("POST", `/tags/${await tagId(name)}/subscribers`, { email_address: email });
}

export interface SubscribeResult {
  /** True when this call created the subscriber (the only time the caller may hand out a manage token). */
  created: boolean;
  /** True when the address is already confirmed (active) in Kit. */
  confirmed: boolean;
}

/**
 * Guide order: create or update the subscriber, add them to the newsletter
 * form (double opt-in), tag them. A new subscriber is created `inactive` so an
 * address nobody confirmed is never mailed; the form's confirmation email makes
 * them active. An existing subscriber's fields are left alone, because anyone
 * can type any address into the sign-up box.
 */
export async function subscribe(email: string, prefs: Preferences | null, tags: string[]): Promise<SubscribeResult> {
  const existing = await findSubscriber(email);
  if (existing) {
    // Someone who unsubscribed and signs up again is asking to come back: send them
    // through the double opt-in form again. Bounced and complained addresses stay out.
    if (existing.state === "cancelled") await addToForm(email);
    for (const t of tags) await addTag(email, t);
    return { created: false, confirmed: existing.state === "active" };
  }
  await kit("POST", "/subscribers", {
    email_address: email,
    state: "inactive",
    ...(prefs ? { fields: await toKitFields(kitFields(prefs)) } : {}),
  });
  await addToForm(email);
  for (const t of tags) await addTag(email, t);
  return { created: true, confirmed: false };
}

export async function updatePreferences(email: string, prefs: Preferences): Promise<void> {
  // Upsert: never changes the subscriber's state, only the fields.
  await kit("POST", "/subscribers", { email_address: email, fields: await toKitFields(kitFields(prefs)) });
}

export async function unsubscribe(email: string): Promise<boolean> {
  const sub = await findSubscriber(email);
  if (!sub) return false;
  await kit("POST", `/subscribers/${sub.id}/unsubscribe`, {});
  return true;
}

/** Subscribing again after an unsubscribe goes back through the form, so Kit asks them to confirm. */
export async function resubscribe(email: string): Promise<void> {
  await addToForm(email);
}

/* ---- published issues and subscriber count (read only) ---- */

interface KitBroadcast {
  id: number;
  subject: string | null;
  preview_text: string | null;
  public: boolean;
  public_url: string | null;
  published_at: string | null;
  send_at: string | null;
  thumbnail_url: string | null;
  status: string;
}

/** Sent broadcasts that were published to the web, newest first. Drafts and private sends never appear. */
export async function listPublicIssues(): Promise<PublicIssue[]> {
  const data = await kit<{ broadcasts: KitBroadcast[] }>("GET", "/broadcasts?status=completed&per_page=100");
  return data.broadcasts
    .filter((b) => b.public && b.public_url && b.subject)
    .map((b) => ({
      id: b.id,
      subject: b.subject as string,
      preview: b.preview_text || null,
      publishedAt: b.published_at || b.send_at || null,
      url: b.public_url as string,
      thumbnail: b.thumbnail_url || null,
    }))
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}

export async function activeSubscriberCount(): Promise<number | null> {
  const data = await kit<{ pagination: { total_count?: number } }>(
    "GET",
    "/subscribers?status=active&per_page=1&include_total_count=true",
  );
  return typeof data.pagination.total_count === "number" ? data.pagination.total_count : null;
}

/* ---- retries ---- */

const RETRY_DELAYS_MS = [60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000];

/**
 * Runs a Kit job. If it fails, logs it and retries later (in memory: a restart
 * drops pending retries, which is acceptable because the report email, which
 * is the thing users wait for, never depends on Kit). Resolves true when the
 * first attempt worked.
 */
export async function runKitJob(name: string, job: () => Promise<unknown>): Promise<boolean> {
  try {
    await job();
    return true;
  } catch (err) {
    console.error(`[Kit] ${name} failed, will retry:`, (err as Error).message);
    scheduleRetry(name, job, 0);
    return false;
  }
}

function scheduleRetry(name: string, job: () => Promise<unknown>, attempt: number): void {
  if (attempt >= RETRY_DELAYS_MS.length) {
    console.error(`[Kit] ${name} gave up after ${attempt} retries`);
    return;
  }
  const timer = setTimeout(async () => {
    try {
      await job();
      console.log(`[Kit] ${name} succeeded on retry ${attempt + 1}`);
    } catch (err) {
      console.error(`[Kit] ${name} retry ${attempt + 1} failed:`, (err as Error).message);
      scheduleRetry(name, job, attempt + 1);
    }
  }, RETRY_DELAYS_MS[attempt]);
  timer.unref?.();
}
