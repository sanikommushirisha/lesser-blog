// One set of showing rules for every website pop-up (shared/popups).
//
//   1. Never for a visitor who is signed in. A sign-up pop-up the visitor has
//      filled in stays away for 5 years; the other pop-ups still show. All
//      pages sharing a PopupId (every blog page, say) count as that one pop-up.
//   2. The sign-up pop-up opens after POPUP_DELAY_MS on the page (sooner on the
//      blog: BLOG_POPUP_DELAY_MS, and the blog's chat opens after it), or once
//      the visitor has scrolled POPUP_SCROLL_SHARE of it, whichever comes first.
//      Same on desktop and phones.
//   3. Each sign-up pop-up shows once per browser tab session, and on the blog
//      once on every article and blog page. Once it has opened it counts as
//      shown, even if the visitor leaves without closing it.
//   4. The 20% pop-up opens when the visitor is about to leave (popups/watch.ts),
//      once per browser tab session, and never to someone who has filled in any
//      sign-up pop-up. A new tab or window can show it again.
//
// "Filled in" and "signed up" are remembered twice, because no single place lasts
// 5 years in every browser: localStorage keeps a date (5 years, shared with the
// blog on the same domain), and a cookie covers the browsers that clear script
// storage (Safari). Chrome and Safari cut any cookie to 400 days, so the cookie
// alone would forget after about 13 months. "Shown" is sessionStorage: it belongs
// to one tab and goes when the tab is closed.
//
// Browser only: call these from effects and event handlers, never in render
// (pages are prerendered).

import type { SignupAnswers } from "./popup-answers";

export type PopupId =
  | "home" | "nris" | "marketplace" | "experts" | "offers"
  | "tools" | "estimator" | "rsu" | "k401" | "ticker" | "glossary" | "passport"
  | "blog" | "webinars" | "newsletters" | "email-gate";

/** How long a visitor stays on a page (tab in view) before the sign-up pop-up opens. */
export const POPUP_DELAY_MS = 15_000;
/** The same on blog pages, where the chat waits for the pop-up to be closed (intercom-chat.ts). */
export const BLOG_POPUP_DELAY_MS = 5_000;
/** The share of the page (0 to 1) that opens the sign-up pop-up when scrolled. */
export const POPUP_SCROLL_SHARE = 0.5;
/** The 20% pop-up never opens in the first seconds of a page. */
export const EXIT_MIN_MS = 10_000;

const FIVE_YEARS_MS = 5 * 365 * 24 * 60 * 60 * 1000;

/** The cookie that remembers a filled-in pop-up. The server sets the same one when it saves a lead. */
export const FILLED_COOKIE_PREFIX = "lt-popup-done-";
/** 400 days, the longest a browser keeps a cookie. */
export const FILLED_COOKIE_MAX_AGE = 400 * 24 * 60 * 60;

/** What is remembered for years: each pop-up filled in, any sign-up at all, the blog's email gate. */
type Remembered = PopupId | "signup";

/** Pop-ups that led to sign-up before they all did (until 23 Dec 2026): filling one in still counts. */
const LEGACY_SIGNUP: [id: string, group: string][] = [
  ["marketplace", "cpa"],
  ["offers", "offer"],
  ["business", "biz"],
];

function hasCookie(name: string, value: string): boolean {
  try {
    return new RegExp(`(?:^|; )${name}=${value}(?:;|$)`).test(document.cookie);
  } catch {
    return false;
  }
}

function remembered(id: string): boolean {
  try {
    const at = Number(localStorage.getItem(`${FILLED_COOKIE_PREFIX}${id}`));
    if (at && Date.now() - at < FIVE_YEARS_MS) return true;
  } catch {
    // Storage blocked: the cookie below still answers.
  }
  return hasCookie(`${FILLED_COOKIE_PREFIX}${id}`, "1");
}

function remember(id: Remembered) {
  try {
    localStorage.setItem(`${FILLED_COOKIE_PREFIX}${id}`, String(Date.now()));
  } catch {
    // Private mode: the cookie below still remembers.
  }
  try {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${FILLED_COOKIE_PREFIX}${id}=1; path=/; max-age=${FILLED_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  } catch {
    // Cookies blocked: the pop-up may show again, which is harmless.
  }
}

/** Cookie names from before 22 Dec 2026, when pop-ups were grouped. */
const LEGACY_GROUP: Partial<Record<PopupId, string>> = {
  marketplace: "cpa",
  nris: "news",
  offers: "offer",
  tools: "tools",
  passport: "passport",
};

/** Rule 1: the visitor already filled in this pop-up. */
export function popupFilled(id: PopupId): boolean {
  const legacy = LEGACY_GROUP[id];
  return remembered(id) || (legacy ? hasCookie(`lt-popup-${legacy}`, "done") : false);
}

/** The visitor already went to sign-up from some pop-up, so the 20% one is not for them. */
export const signedUpFromPopup = () =>
  remembered("signup") || LEGACY_SIGNUP.some(([id, group]) => remembered(id) || hasCookie(`lt-popup-${group}`, "done"));

export function markSignedUp(id: PopupId) {
  remember(id);
  remember("signup");
}

/** The blog's email gate (off until its PDFs are signed off): the reader subscribed. */
export const gateFilled = () => remembered("email-gate") || hasCookie("lt-popup-news", "done");
export const markGateFilled = () => remember("email-gate");

const SHOWN_KEY_PREFIX = "lt-popup-shown-";

/** Rule 4: the 20% offer already opened in this tab's session. */
export function exitSeen(): boolean {
  try {
    return sessionStorage.getItem(`${SHOWN_KEY_PREFIX}exit`) === "1";
  } catch {
    return false;
  }
}

export function markExitSeen() {
  try {
    sessionStorage.setItem(`${SHOWN_KEY_PREFIX}exit`, "1");
  } catch {
    // Storage blocked: it may open again on the next page.
  }
}

/** What "shown" counts by: the pop-up, or on the blog the page it opened on. */
export type ShownKey = PopupId | `blog:${string}`;

/** Rule 3: the pop-up already opened in this tab's session. */
export function popupShownThisSession(id: ShownKey): boolean {
  try {
    return sessionStorage.getItem(`${SHOWN_KEY_PREFIX}${id}`) === "1";
  } catch {
    return false;
  }
}

/** The pop-up opens now: it stays hidden for the rest of this tab's session. */
export function markPopupShown(id: ShownKey) {
  try {
    sessionStorage.setItem(`${SHOWN_KEY_PREFIX}${id}`, "1");
  } catch {
    // Storage blocked: the pop-up may show again on the next page, which is harmless.
  }
}

/** Things a visitor does that can also open a pop-up, e.g. downloading a passport form. */
export type PopupAction = "passport-download";
export const POPUP_ACTION_EVENT = "lesser:popup-action";

export interface PopupActionDetail {
  action: PopupAction;
  /** What the visitor just did it with, e.g. the passport form's name, shown in the pop-up. */
  label?: string;
}

export function firePopupAction(action: PopupAction, label?: string) {
  try {
    window.dispatchEvent(new CustomEvent<PopupActionDetail>(POPUP_ACTION_EVENT, { detail: { action, label } }));
  } catch {
    // Old browsers without CustomEvent: no pop-up, nothing breaks.
  }
}

/**
 * What a visitor typed into a pop-up before going to sign-up. Kept in this
 * tab's sessionStorage (same origin as lesser.tax/app), never in the URL, so
 * the app's sign-up page can fill it in.
 */
export const SIGNUP_PREFILL_KEY = "lesser-signup-prefill";

export function rememberSignupPrefill(data: { email: string; firstName?: string; source: string; detail?: string; answers?: SignupAnswers }) {
  try {
    sessionStorage.setItem(SIGNUP_PREFILL_KEY, JSON.stringify({ ...data, at: Date.now() }));
  } catch {
    // Private mode: sign-up just starts empty.
  }
}
