// Lesser Weekly: shared by the /newsletters pages (browser, prerender) and the
// server routes that talk to Kit. Plain data and pure functions only.
//
// Privacy rule (Kit guide): only tags and bands go to Kit, never exact salaries
// or tax figures. Everything a subscriber can pick here is already a band or a
// category.

export type Work = "salaried" | "freelancer" | "founder";
export type IncomeBand = "under-100k" | "100-200k" | "200-400k" | "400k-plus";
export type Interest = "index" | "startups" | "realestate" | "saving";

export interface Preferences {
  work: Work;
  income: IncomeBand;
  /** Two-letter US state, or "outside-us". */
  state: string;
  interests: Interest[];
  /** ISO date (yyyy-mm-dd) emails are paused until, or null. */
  pausedUntil: string | null;
}

export const WORK_LABEL: Record<Work, string> = {
  salaried: "Salaried",
  freelancer: "Freelancer",
  founder: "Founder",
};
export const WORK_HINT: Record<Work, string> = {
  salaried: "W-2 employee",
  freelancer: "Self-employed, 1099",
  founder: "Own a company",
};
export const WORKS = Object.keys(WORK_LABEL) as Work[];

export const INCOME_LABEL: Record<IncomeBand, string> = {
  "under-100k": "Under $100k",
  "100-200k": "$100k to $200k",
  "200-400k": "$200k to $400k",
  "400k-plus": "Over $400k",
};
export const INCOMES = Object.keys(INCOME_LABEL) as IncomeBand[];

export const INTEREST_LABEL: Record<Interest, string> = {
  index: "Index funds",
  startups: "Startups",
  realestate: "Real estate",
  saving: "Saving",
};
export const INTERESTS = Object.keys(INTEREST_LABEL) as Interest[];

export const US_STATES: [string, string][] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
  ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"],
  ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"],
  ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"],
  ["ME", "Maine"], ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"],
  ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
  ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"], ["OR", "Oregon"],
  ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
  ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"],
  ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
  ["outside-us", "Outside the US"],
];
const STATE_NAME = new Map(US_STATES);
export const stateName = (code: string): string => STATE_NAME.get(code) ?? "your state";

/** How long "Pause emails" lasts. */
export const PAUSE_DAYS = 28;

/* ---- validation (browser and server use the same rules and messages) ---- */

const has = <T extends string>(list: readonly T[], v: unknown): v is T =>
  typeof v === "string" && (list as readonly string[]).includes(v);

export type DetailsField = "work" | "income" | "state" | "interests" | "pausedUntil";
export type DetailsErrors = Partial<Record<DetailsField, string>>;

export const DETAILS_MESSAGES: Record<DetailsField, string> = {
  work: "Choose your work type.",
  income: "Choose your income range.",
  state: "Choose your state.",
  interests: "Choose at least one interest.",
  pausedUntil: "That pause date is not valid.",
};

/**
 * Checks the details form. Nothing is assumed or defaulted: every field has to
 * be answered, so a person can never be saved with values they did not pick.
 */
export function validateDetails(input: unknown): { ok: true; value: Preferences } | { ok: false; errors: DetailsErrors } {
  const p = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const errors: DetailsErrors = {};
  if (!has(WORKS, p.work)) errors.work = DETAILS_MESSAGES.work;
  if (!has(INCOMES, p.income)) errors.income = DETAILS_MESSAGES.income;
  if (typeof p.state !== "string" || !STATE_NAME.has(p.state)) errors.state = DETAILS_MESSAGES.state;
  const interests = Array.isArray(p.interests) ? INTERESTS.filter((i) => (p.interests as unknown[]).includes(i)) : [];
  if (interests.length === 0) errors.interests = DETAILS_MESSAGES.interests;
  let pausedUntil: string | null = null;
  if (p.pausedUntil != null && p.pausedUntil !== "") {
    const d = typeof p.pausedUntil === "string" && /^\d{4}-\d{2}-\d{2}$/.test(p.pausedUntil) ? new Date(`${p.pausedUntil}T00:00:00Z`) : null;
    if (!d || Number.isNaN(d.getTime())) errors.pausedUntil = DETAILS_MESSAGES.pausedUntil;
    else pausedUntil = p.pausedUntil as string;
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { work: p.work as Work, income: p.income as IncomeBand, state: p.state as string, interests, pausedUntil } };
}

/** A clean Preferences from untrusted input, or null when anything is missing or invalid. */
export function parsePreferences(input: unknown): Preferences | null {
  const r = validateDetails(input);
  return r.ok ? r.value : null;
}

/* ---- Kit field values (names match the Kit guide) ---- */

export const EMPLOYMENT_TYPE: Record<Work, string> = {
  salaried: "employee",
  freelancer: "contractor",
  founder: "founder",
};

export const INCOME_BAND_VALUE: Record<IncomeBand, string> = {
  "under-100k": "under 100k",
  "100-200k": "100-200k",
  "200-400k": "200-400k",
  "400k-plus": "400k+",
};

/** Custom field values for Kit: bands and categories only, never exact figures. */
export function kitFields(p: Preferences): Record<string, string> {
  return {
    employment_type: EMPLOYMENT_TYPE[p.work],
    income_band: INCOME_BAND_VALUE[p.income],
    state: p.state === "outside-us" ? "outside US" : p.state,
    interests: p.interests.join(", "),
    paused_until: p.pausedUntil ?? "",
  };
}

/** Tag for people who signed up on the newsletter pages (the guide's source-* tags). */
export const SOURCE_TAG = "source-newsletters-page";
/** Every custom field this flow writes, with the Kit label the guide uses. */
export const KIT_FIELD_LABELS = [
  "visa_status",
  "state",
  "employment_type",
  "income_band",
  "last_app_used",
  "interests",
  "paused_until",
] as const;
export const KIT_TAG_NAMES = [
  "app-rsu-planner",
  "app-tax-residency",
  "app-money-from-india",
  "app-401k-exit",
  "app-founder-calendar",
  "source-blog-popup",
  SOURCE_TAG,
] as const;

/* ---- published issues (from Kit broadcasts, never hard-coded) ---- */

/** One published issue: a Kit broadcast that was sent and published to the web. */
export interface PublicIssue {
  id: number;
  subject: string;
  preview: string | null;
  /** ISO timestamp the issue went out. */
  publishedAt: string | null;
  /** Kit-hosted web version of the issue. */
  url: string;
  thumbnail: string | null;
}

export interface IssuesResponse {
  issues: PublicIssue[];
  /** Active subscribers in Kit, or null when unknown. */
  subscriberCount: number | null;
}

/** The subscriber count is only shown once it is a number worth showing. */
export const SUBSCRIBER_COUNT_FLOOR = 100;
