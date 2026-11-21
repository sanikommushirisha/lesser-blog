import { createHmac, timingSafeEqual } from "crypto";
import { promises as dns } from "dns";
import type { Express, Request, Response } from "express";
import { z } from "zod";
import { SOURCE_TAG, validateDetails, type IssuesResponse } from "@shared/newsletters";
import { PortalError, lookupDetails, portalConfigured, recordSubscriber, saveDetails } from "./portal";
import { activeSubscriberCount, kitConfigured, listPublicIssues, resubscribe, runKitJob, subscribe, unsubscribe, updatePreferences } from "./kit";

/**
 * Lesser Weekly sign-up, preferences and unsubscribe. The list lives in Kit
 * (server/kit.ts); these routes are the only thing the /newsletters pages call.
 *
 *   GET  /api/newsletters/issues        published issues + subscriber count, straight from Kit
 *   POST /api/newsletters/subscribe     { email, preferences? }
 *   POST /api/newsletters/preferences   { email, token, preferences }   saves details in the portal DB (+ Kit fields)
 *   POST /api/newsletters/details       { email, token }                 this subscriber's saved details
 *   POST /api/newsletters/unsubscribe   { email, token }
 *   POST /api/newsletters/resubscribe   { email, token }
 *
 * Nobody logs in, so the browser that just subscribed gets a signed token
 * (only when this request created the subscriber) to manage that address.
 * Everyone else uses the unsubscribe link Kit puts in every email.
 */

const emailSchema = z.string().trim().toLowerCase().email().max(254);
const manageSchema = z.object({ email: emailSchema, token: z.string().min(20).max(200) });
const subscribeSchema = z.object({
  email: emailSchema,
  preferences: z.unknown().optional(),
  // Honeypot, hidden from people. Not named like a real field so autofill leaves it empty.
  lsr_trap: z.string().max(200).optional(),
});

/** "j***@gmail.com": enough to tell jobs apart in logs without writing addresses there. */
function masked(email: string): string {
  const at = email.lastIndexOf("@");
  return `${email.slice(0, 1)}***${at > 0 ? email.slice(at) : ""}`;
}

/* ---- token ---- */

function secret(): string {
  return process.env.NEWSLETTER_TOKEN_SECRET || `lesser-weekly:${process.env.KIT_API_KEY ?? ""}`;
}
export function manageToken(email: string): string {
  return createHmac("sha256", secret()).update(`manage:${email}`).digest("base64url");
}
function validToken(email: string, token: string): boolean {
  const a = Buffer.from(manageToken(email));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

/* ---- abuse limits (each sign-up can trigger a real confirmation email) ---- */

const PER_IP_LIMIT = 10;
const GLOBAL_HOURLY_LIMIT = 300;
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, { count: number; resetAt: number }>();

function overLimit(key: string, limit: number): boolean {
  const now = Date.now();
  if (hits.size > 10_000) {
    hits.forEach((entry, entryKey) => {
      if (entry.resetAt <= now) hits.delete(entryKey);
    });
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

/** False only when DNS says the domain cannot receive mail; lookup trouble passes. */
async function domainTakesMail(email: string): Promise<boolean> {
  try {
    const records = await dns.resolveMx(email.slice(email.lastIndexOf("@") + 1));
    return records.length > 0;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    return code !== "ENOTFOUND" && code !== "ENODATA";
  }
}

const noPortal = (res: Response) => res.status(503).json({ error: "Saving details is not available right now. Please try again later." });
const noKit = (res: Response) => res.status(503).json({ error: "Sign-up is not available right now. Please try again later." });

/* ---- published issues: read from Kit, cached so page views do not spend the API budget ---- */

const ISSUES_TTL_MS = 10 * 60 * 1000;
let issuesCache: { at: number; value: IssuesResponse } | null = null;

async function loadIssues(): Promise<IssuesResponse> {
  if (issuesCache && Date.now() - issuesCache.at < ISSUES_TTL_MS) return issuesCache.value;
  try {
    const [issues, subscriberCount] = await Promise.all([listPublicIssues(), activeSubscriberCount()]);
    issuesCache = { at: Date.now(), value: { issues, subscriberCount } };
    return issuesCache.value;
  } catch (err) {
    console.error("[Kit] loading issues failed:", (err as Error).message);
    if (issuesCache) return issuesCache.value; // stale beats empty
    throw err;
  }
}

export function registerNewsletterSignupRoutes(app: Express): void {
  app.get("/api/newsletters/issues", async (_req: Request, res: Response) => {
    if (!kitConfigured()) return res.status(503).json({ error: "Issues are not available right now." });
    try {
      res.set("Cache-Control", "public, max-age=300");
      res.json(await loadIssues());
    } catch {
      res.set("Cache-Control", "no-store");
      res.status(502).json({ error: "Issues are not available right now." });
    }
  });

  app.post("/api/newsletters/subscribe", async (req: Request, res: Response) => {
    const parsed = subscribeSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a valid email address." });
    const { email, lsr_trap } = parsed.data;
    // Bots that fill the hidden field get the same answer as everyone else.
    if (lsr_trap) return res.json({ ok: true });
    if (!kitConfigured()) return noKit(res);
    if (overLimit(`ip:${req.ip}`, PER_IP_LIMIT) || overLimit("global", GLOBAL_HOURLY_LIMIT)) {
      return res.status(429).json({ error: "Too many sign-ups. Please try again in a while." });
    }

    let prefs = null;
    if (parsed.data.preferences != null) {
      const checked = validateDetails(parsed.data.preferences);
      if (!checked.ok) return res.status(400).json({ error: "Please fix the highlighted fields.", fieldErrors: checked.errors });
      prefs = checked.value;
      if (!portalConfigured()) return noPortal(res);
    }
    if (!(await domainTakesMail(email))) {
      return res.status(400).json({ error: "That email domain cannot receive mail. Check the spelling." });
    }

    // The first attempt is awaited so we know whether this call created the
    // subscriber; if Kit is down the job is retried and the visitor is still
    // told it worked (without a manage token).
    if (prefs) {
      // Details are stored in our database first: if that fails nothing else happens and the visitor can retry.
      try {
        await saveDetails(email, prefs, SOURCE_TAG);
      } catch (err) {
        console.error("[Portal] saving details failed:", (err as PortalError).message);
        return res.status(502).json({ error: "We could not save your details. Please try again." });
      }
    }
    // A signup without details is still a lead: record it in the portal so the admin
    // Leads list shows every subscriber. Best effort, in parallel with Kit; a portal
    // outage is logged and never blocks the signup.
    const recorded =
      !prefs && portalConfigured()
        ? recordSubscriber(email, SOURCE_TAG).catch((err) => console.error("[Portal] recording signup failed:", (err as PortalError).message))
        : Promise.resolve();
    let created = false;
    let confirmed = false;
    const ok = await runKitJob(`subscribe ${masked(email)}`, async () => {
      const r = await subscribe(email, prefs, [SOURCE_TAG]);
      created = r.created;
      confirmed = r.confirmed;
    });
    await recorded;
    res.json({ ok: true, token: ok && created ? manageToken(email) : undefined, status: ok && confirmed ? "confirmed" : "pending", detailsSaved: Boolean(prefs) });
  });

  app.post("/api/newsletters/preferences", async (req: Request, res: Response) => {
    const parsed = manageSchema.extend({ preferences: z.unknown() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Those details are not valid." });
    const { email, token } = parsed.data;
    if (!validToken(email, token)) {
      return res.status(403).json({ error: "This browser is not linked to that subscription. Use the link in your latest email." });
    }
    const checked = validateDetails(parsed.data.preferences);
    if (!checked.ok) return res.status(400).json({ error: "Please fix the highlighted fields.", fieldErrors: checked.errors });
    if (!portalConfigured()) return noPortal(res);
    if (overLimit(`ip:${req.ip}`, PER_IP_LIMIT * 3)) return res.status(429).json({ error: "Too many changes. Please try again later." });

    // Our database is the record: if it cannot be saved the visitor is told, nothing is half-saved.
    try {
      await saveDetails(email, checked.value);
    } catch (err) {
      console.error("[Portal] saving details failed:", (err as PortalError).message);
      return res.status(502).json({ error: "We could not save your details. Please try again." });
    }
    // Kit keeps the same bands as custom fields for segments; its failures are retried, never shown.
    if (kitConfigured()) void runKitJob(`preferences ${masked(email)}`, () => updatePreferences(email, checked.value));
    res.json({ ok: true });
  });

  app.post("/api/newsletters/details", async (req: Request, res: Response) => {
    const parsed = manageSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Those details are not valid." });
    const { email, token } = parsed.data;
    if (!validToken(email, token)) return res.status(403).json({ error: "This browser is not linked to that subscription." });
    if (!portalConfigured()) return noPortal(res);
    if (overLimit(`ip:${req.ip}`, PER_IP_LIMIT * 6)) return res.status(429).json({ error: "Too many requests. Please try again later." });
    try {
      res.set("Cache-Control", "no-store");
      res.json({ details: await lookupDetails(email) });
    } catch (err) {
      console.error("[Portal] loading details failed:", (err as PortalError).message);
      res.status(502).json({ error: "We could not load your details right now." });
    }
  });

  app.post("/api/newsletters/unsubscribe", async (req: Request, res: Response) => {
    const parsed = manageSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Those details are not valid." });
    const { email, token } = parsed.data;
    if (!validToken(email, token)) {
      return res.status(403).json({ error: "This browser is not linked to that subscription. Use the unsubscribe link in any Lesser Weekly email." });
    }
    if (!kitConfigured()) return noKit(res);
    if (overLimit(`ip:${req.ip}`, PER_IP_LIMIT * 3)) return res.status(429).json({ error: "Too many requests. Please try again later." });

    const done = await runKitJob(`unsubscribe ${masked(email)}`, () => unsubscribe(email));
    res.status(done ? 200 : 202).json({ ok: true, done });
  });

  app.post("/api/newsletters/resubscribe", async (req: Request, res: Response) => {
    const parsed = manageSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Those details are not valid." });
    const { email, token } = parsed.data;
    if (!validToken(email, token)) return res.status(403).json({ error: "This browser is not linked to that subscription." });
    if (!kitConfigured()) return noKit(res);
    if (overLimit(`ip:${req.ip}`, PER_IP_LIMIT) || overLimit("global", GLOBAL_HOURLY_LIMIT)) {
      return res.status(429).json({ error: "Too many requests. Please try again later." });
    }
    const done = await runKitJob(`resubscribe ${masked(email)}`, () => resubscribe(email));
    res.status(done ? 200 : 202).json({ ok: true, done });
  });
}
