// Loads the Intercom Messenger and opens it by itself, after any sign-up pop-up.
// Opens by itself on blog pages only. Website pages show just the button (client/index.html). Browser only.

import { openIntercomWithText } from "./intercom-prefill";

/** Lesser workspace. The app_id is public: it only says which Messenger to load. */
const APP_ID = "o461n2j4";

export const CHAT_AUTO_OPEN_MS = 5_000;

type IntercomFn = ((...args: unknown[]) => void) & { q?: unknown[] };
declare global {
  interface Window {
    Intercom?: IntercomFn;
    intercomSettings?: Record<string, unknown>;
  }
}

/** Idempotent. Marketing pages already load Intercom (client/index.html); blog pages do it here. */
export function loadIntercom(attributes: Record<string, unknown> = {}): void {
  const w = window;
  if (w.Intercom) {
    w.Intercom("update", attributes);
    return;
  }
  // Standard Intercom queue: holds calls until the widget script takes over.
  const queue: IntercomFn = (...args: unknown[]) => {
    queue.q?.push(args);
  };
  queue.q = [];
  w.Intercom = queue;
  w.intercomSettings = { app_id: APP_ID, ...attributes };
  const script = document.createElement("script");
  script.src = `https://widget.intercom.io/widget/${APP_ID}`;
  script.async = true;
  script.onload = () => w.Intercom?.("boot", { app_id: APP_ID, ...attributes });
  document.body.appendChild(script);
}

const messengerFrame = () => document.querySelector('iframe[name="intercom-messenger-frame"]');

/** The Messenger window is on screen. Closing it only hides its frame, so the frame being there is not enough. */
export function chatOpen(): boolean {
  const frame = messengerFrame();
  if (!frame) return false;
  return frame.getBoundingClientRect().width > 0 && getComputedStyle(frame).visibility !== "hidden";
}

/** A sign-up pop-up is still to come on this page (popups/site-popups.tsx). */
let popupDue = false;
export function holdChatForPopup(on: boolean): void {
  popupDue = on;
}

const TICK_MS = 500;
/** The chat opens by itself once on every page, per browser tab session. */
const OPENED_KEY_PREFIX = "lt-chat-opened-";

function openedOn(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function markOpenedOn(key: string) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage blocked: it may open again on a return to the page.
  }
}

/**
 * Opens the chat once the page has been free of sign-up pop-ups for
 * CHAT_AUTO_OPEN_MS: after the pop-up has been closed or filled, or straight
 * into the count when this visitor gets none. With `text` typed in when given.
 * Nothing is sent. Opens once on each page: a chat the visitor already has open,
 * or a page it opened on before, is left alone. Waits out the blog's email gate
 * and a tab in the background.
 * Returns a function that cancels the opening.
 */
export function openChatSoon(text?: string, attributes: Record<string, unknown> = {}): () => void {
  const load = window.setTimeout(() => loadIntercom(attributes), 1_000);
  const key = OPENED_KEY_PREFIX + window.location.pathname.replace(/\/+$/, "");
  if (openedOn(key)) return () => window.clearTimeout(load);
  let clear = 0;
  const tick = window.setInterval(() => {
    if (chatOpen()) {
      markOpenedOn(key);
      return window.clearInterval(tick);
    }
    const busy = popupDue || document.hidden
      || document.querySelector("[data-lt-popup]")
      || document.documentElement.classList.contains("lesser-gate-open");
    clear = busy ? 0 : clear + TICK_MS;
    if (clear < CHAT_AUTO_OPEN_MS) return;
    window.clearInterval(tick);
    markOpenedOn(key);
    loadIntercom(attributes);
    if (text) openIntercomWithText(text);
    else window.Intercom?.("showNewMessage");
  }, TICK_MS);
  return () => {
    window.clearTimeout(load);
    window.clearInterval(tick);
  };
}
