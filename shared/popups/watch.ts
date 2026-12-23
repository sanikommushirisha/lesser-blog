// What opens the website pop-ups. Browser only: call these from an effect.
//
//   watchPopupTrigger   the sign-up pop-up: POPUP_DELAY_MS on the page or
//                       POPUP_SCROLL_SHARE of it scrolled, whichever comes first
//                       (and a passport form download, where the page has one)
//   watchExitIntent     the 20% pop-up: the visitor is about to leave

import { EXIT_MIN_MS, POPUP_ACTION_EVENT, POPUP_DELAY_MS, POPUP_SCROLL_SHARE, type PopupActionDetail } from "../popup-rules";

export type PopupCause = "time" | "scroll" | "action";
export type ExitCause = "mouse" | "scroll-up";

function scrolledShare() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}

/** Another dialog is open (a menu, the blog gate, a booking widget): not now. Our own pop-ups do not count. */
export function anotherDialogOpen() {
  return Boolean(document.querySelector('[role="dialog"][aria-modal="true"]:not([data-lt-popup])'));
}

/** The visitor has started typing in the blog's ask box or the Intercom chat, or just sent a question: a pop-up would cover it. */
function typingInChat() {
  const ask = document.querySelector(".lsr-ask");
  if (ask?.querySelector(".lsr-ask-done")) return true;
  if (Array.from(ask?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea") ?? []).some((f) => f.value.trim())) return true;
  try {
    const frame = document.querySelector<HTMLIFrameElement>('iframe[name="intercom-messenger-frame"]');
    const box = frame?.contentDocument?.querySelector<HTMLElement>('[contenteditable="true"][role="textbox"], .messenger-rte-content');
    return Boolean(box?.textContent?.trim());
  } catch {
    return false;
  }
}

const popupOpen = () => Boolean(document.querySelector("[data-lt-popup]"));

/**
 * Starts watching the current page. `onFire` runs once, when a trigger fires and
 * no other dialog is open. Returns a function that stops the watching.
 */
export function watchPopupTrigger(onFire: (cause: PopupCause, label?: string) => void): () => void {
  let fired = false;
  let frame = 0;
  let timer = 0;
  let remaining = POPUP_DELAY_MS;
  let startedAt = 0;

  const fire = (cause: PopupCause, label?: string) => {
    if (fired || anotherDialogOpen() || popupOpen()) return;
    fired = true;
    stop();
    // Mid-question in the chat: no sign-up pop-up on this page view at all.
    if (cause !== "action" && typingInChat()) return;
    onFire(cause, label);
  };

  // Only a real scroll counts, so nothing opens on load even on a short page.
  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      if (scrolledShare() >= POPUP_SCROLL_SHARE) fire("scroll");
    });
  };

  // Time on the page counts only while the tab is in view, so a page left in the
  // background never opens on its own. If another dialog is open when the time
  // is up, it tries again every second.
  const startClock = () => {
    if (timer || fired || document.hidden) return;
    startedAt = Date.now();
    timer = window.setTimeout(onTime, remaining);
  };
  const onTime = () => {
    timer = 0;
    remaining = 1000;
    fire("time");
    if (!fired) startClock();
  };
  const onVisibility = () => {
    if (document.hidden) {
      if (!timer) return;
      window.clearTimeout(timer);
      timer = 0;
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
    } else {
      startClock();
    }
  };
  const onAction = (e: Event) => fire("action", (e as CustomEvent<PopupActionDetail>).detail?.label);

  function stop() {
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener(POPUP_ACTION_EVENT, onAction);
    if (timer) window.clearTimeout(timer);
    timer = 0;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener(POPUP_ACTION_EVENT, onAction);
  startClock();
  return stop;
}

/** Phones: how far down the visitor must have been, and how fast and far a swipe back up counts as leaving. */
const EXIT_DEPTH = 0.4;
const EXIT_SWIPE_MS = 400;
const EXIT_SWIPE_SHARE = 0.6;

/**
 * A browser never tells a page that its tab is about to be closed in time to show
 * anything, so this reads the signs just before it: on a computer the mouse leaves
 * through the top of the page (tabs, close button, address bar); on a phone, a fast
 * swipe back up after reading part of the page, which is what brings the browser's
 * own bar back. Never blocks the back button or the tab from closing.
 *
 * `onLeave` may run more than once; the caller decides whether to act.
 */
export function watchExitIntent(onLeave: (cause: ExitCause) => void): () => void {
  const early = () => performance.now() < EXIT_MIN_MS;

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && !early() && !anotherDialogOpen() && !typingInChat()) onLeave("mouse");
    };
    document.addEventListener("mouseout", onOut);
    return () => document.removeEventListener("mouseout", onOut);
  }

  let deepest = 0;
  let touchedAt = 0;
  let peak = { y: window.scrollY, at: 0 };
  const onTouch = () => {
    touchedAt = performance.now();
  };
  const onScroll = () => {
    const now = performance.now();
    const y = window.scrollY;
    deepest = Math.max(deepest, scrolledShare());
    if (y >= peak.y || now - peak.at > EXIT_SWIPE_MS) {
      peak = { y, at: now };
      return;
    }
    // A finger moved it, not an in-page link that scrolls to the top.
    const swiped = now - touchedAt < 1000;
    if (swiped && deepest >= EXIT_DEPTH && peak.y - y > window.innerHeight * EXIT_SWIPE_SHARE && !early() && !anotherDialogOpen() && !typingInChat()) {
      peak = { y, at: now };
      onLeave("scroll-up");
    }
  };
  window.addEventListener("touchmove", onTouch, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("touchmove", onTouch);
    window.removeEventListener("scroll", onScroll);
  };
}
