// Client for the Lesser app's public consultation API (tax and passport experts).
//
// The portfolio is served at lesser.tax/ and the app at lesser.tax/app, so in
// production these are same-origin calls and the app's session cookie rides
// along: a signed-in user is recognised server-side, everyone else books as a
// guest. In development the site's server proxies /app/* to the local app
// (server/dev-app-proxy.ts), so API calls stay same-origin there too.
//
// Endpoints (all under the app base):
//   GET  /api/public/tax-experts?type=tax|passport     -> { experts: TaxExpert[] }
//   GET  /api/public/tax-experts/:id                   -> { expert: TaxExpertDetail }
//   GET  /api/public/tax-experts/:id/availability      -> { slots, durationMinutes }
//   POST /api/public/tax-experts/:id/checkout          -> { checkoutUrl }  (Stripe Checkout)
//   GET  /api/public/tax-experts/bookings/:sessionId   -> ConsultationBooking
//   POST /api/public/tax-experts/bookings/:sessionId/time -> ConsultationBooking

import { LESSER_APP_URL } from "./portal";

const API_BASE = "/app/api/public/tax-experts";

export type ExpertType = "tax" | "passport";

/** The website section each kind of expert lives under. */
export const expertsPath = (type: ExpertType) =>
  type === "passport" ? "/dashboard/passport-experts" : "/dashboard/tax-experts";

export type TaxExpert = {
  id: string;
  name: string;
  photoUrl: string | null;
  yearsOfExperience: number | null;
  /** Countries served, as onboarding labels them ("United States", "India", ...). */
  jurisdictions: string[];
  services: string[];
  priceCents: number;
  expertType?: ExpertType;
  role?: string | null;
};

export type TaxExpertDetail = TaxExpert & {
  firmName: string | null;
  qualification: string | null;
  university: string | null;
  location: string | null;
  bio: string | null;
  /** List price, when the consultation is discounted to priceCents. */
  originalPriceCents: number | null;
  durationMinutes: number;
};

export type AvailabilitySlot = { start: string; end: string };

export type ConsultationBooking = {
  status: "pending_payment" | "paid" | "booked" | "cancelled";
  expert: Pick<TaxExpert, "id" | "name" | "photoUrl"> & { role?: string | null; type?: ExpertType };
  customerName: string;
  /** The email typed on the payment page. */
  customerEmail: string | null;
  amountCents: number;
  durationMinutes: number;
  /** Paid, and the picked time was taken meanwhile: ask for another. */
  needsTime: boolean;
  /** Scheduler (Cal.com) link, only once paid. The fallback when booking the slot fails. */
  schedulingUrl: string | null;
  /** meetingUrl is null when the consultant's event has no video link (e.g. a phone call). */
  meeting: { start: string; end: string; meetingUrl: string | null } | null;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Machine-readable reason, e.g. "phone_required". */
    readonly code?: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body?.error || res.statusText, res.status, body?.code);
  return body as T;
}

export async function fetchTaxExperts(type: ExpertType = "tax"): Promise<TaxExpert[]> {
  try {
    const { experts } = await request<{ experts: TaxExpert[] }>(`?type=${type}`);
    return experts ?? [];
  } catch (err) {
    // Until the listing endpoint ships, a 404 just means "no CPAs yet".
    if (err instanceof ApiError && err.status === 404) return [];
    throw err;
  }
}

export async function fetchTaxExpert(id: string): Promise<TaxExpertDetail> {
  const { expert } = await request<{ expert: TaxExpertDetail }>(`/${encodeURIComponent(id)}`);
  return expert;
}

export type Availability = { slots: AvailabilitySlot[]; durationMinutes?: number };

export async function fetchAvailability(id: string): Promise<Availability> {
  try {
    const { slots, durationMinutes } = await request<Availability>(`/${encodeURIComponent(id)}/availability`);
    return { slots: slots ?? [], durationMinutes };
  } catch (err) {
    // Availability isn't served yet for every expert; show "no open times".
    if (err instanceof ApiError && err.status === 404) return { slots: [] };
    throw err;
  }
}

export const visitorTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/**
 * Starts Stripe Checkout for the picked slot. Email and phone are typed on
 * Stripe's page. With `name` it books as a guest; without, as the signed-in
 * user (401 when there is no session).
 */
export async function startCheckout(input: {
  id: string;
  type: ExpertType;
  start: string;
  name?: string;
  email?: string;
  notes?: string;
}): Promise<string> {
  const base = `${window.location.origin}${expertsPath(input.type)}/${encodeURIComponent(input.id)}`;
  const { checkoutUrl } = await request<{ checkoutUrl: string }>(
    `/${encodeURIComponent(input.id)}/checkout`,
    {
      method: "POST",
      body: JSON.stringify({
        mode: input.name ? "guest" : "user",
        guest: input.name ? { name: input.name, email: input.email } : undefined,
        start: input.start,
        timeZone: visitorTimeZone(),
        notes: input.notes || undefined,
        // Stripe substitutes {CHECKOUT_SESSION_ID} on redirect.
        successUrl: `${base}/booking?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: base,
      }),
    },
  );
  return checkoutUrl;
}

/** The signed-in app user, or null. */
export async function fetchMe(): Promise<{ email: string; isClient?: boolean } | null> {
  const res = await fetch("/app/api/auth/me", { credentials: "include" });
  if (!res.ok) return null;
  const body = await res.json().catch(() => null);
  return body?.user ?? null;
}

export async function pickTime(sessionId: string, start: string): Promise<ConsultationBooking> {
  return request<ConsultationBooking>(`/bookings/${encodeURIComponent(sessionId)}/time`, {
    method: "POST",
    body: JSON.stringify({ start, timeZone: visitorTimeZone() }),
  });
}

export async function fetchBooking(sessionId: string): Promise<ConsultationBooking> {
  return request<ConsultationBooking>(`/bookings/${encodeURIComponent(sessionId)}`);
}

/* ------------------------------------------------------------------ */
/* Display helpers                                                     */
/* ------------------------------------------------------------------ */

// Same country list the app's onboarding offers as "Tax Jurisdictions".
const JURISDICTION_FLAGS: Record<string, string> = {
  "United States": "🇺🇸",
  Canada: "🇨🇦",
  India: "🇮🇳",
  "United Kingdom": "🇬🇧",
  Singapore: "🇸🇬",
  Germany: "🇩🇪",
};

export const flagFor = (jurisdiction: string) => JURISDICTION_FLAGS[jurisdiction] ?? "🌐";

export const formatPrice = (cents: number) =>
  `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** App auth URL that brings the user back to `returnPath` on the site. */
export function authUrl(kind: "login" | "sign-up", returnPath: string) {
  const next = `${window.location.origin}${returnPath}`;
  return `${LESSER_APP_URL}/auth/${kind}?next=${encodeURIComponent(next)}`;
}
