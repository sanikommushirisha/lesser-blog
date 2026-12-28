// Loads the Intercom Messenger and opens it by itself a few seconds into a page.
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

/** The Messenger window is open: the frame only exists while it is. */
export const chatOpen = () => Boolean(document.querySelector('iframe[name="intercom-messenger-frame"]'));

/**
 * Opens the chat after CHAT_AUTO_OPEN_MS, with `text` typed in when given.
 * Nothing is sent. Leaves an already open chat, a sign-up pop-up and the blog's
 * email gate alone. Returns a function that cancels the opening.
 */
export function openChatSoon(text?: string, attributes: Record<string, unknown> = {}): () => void {
  const load = window.setTimeout(() => loadIntercom(attributes), 1_000);
  const open = window.setTimeout(() => {
    loadIntercom(attributes);
    if (chatOpen() || document.querySelector("[data-lt-popup]")) return;
    if (document.documentElement.classList.contains("lesser-gate-open")) return;
    if (text) openIntercomWithText(text);
    else window.Intercom?.("showNewMessage");
  }, CHAT_AUTO_OPEN_MS);
  return () => {
    window.clearTimeout(load);
    window.clearTimeout(open);
  };
}
