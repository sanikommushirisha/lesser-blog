// The website's pop-ups, mounted once in the marketing site's App and once in the
// blog's. Two kinds:
//
//   1. Sign-up: every page has its own, written for that page (pages.ts, copy.tsx).
//   2. 20% off: one for the whole site, when the visitor is about to leave. If the
//      sign-up pop-up is still open it takes its place. It is offered once per
//      browser tab session.
//
// When each may open is in shared/popup-rules.ts and watch.ts. The dialog and its
// words load on their own shortly before they can be needed.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BLOG_POPUP_DELAY_MS, POPUP_DELAY_MS, markExitSeen, markPopupShown, exitSeen, popupFilled, popupShownThisSession, signedUpFromPopup } from "../popup-rules";
import { holdChatForPopup } from "../intercom-chat";
import { popupFor, type PagePopup } from "./pages";
import { anotherDialogOpen, watchExitIntent, watchPopupTrigger } from "./watch";

type Dialogs = typeof import("./dialog");
const loadDialogs = () => import("./dialog");
/** Shortly before the earliest a pop-up can open without a scroll. */
const PRELOAD_MS = 4000;
const BLOG_PRELOAD_MS = 1500;

function capture(event: string, props: Record<string, unknown>) {
  try {
    const ph = (window as unknown as { posthog?: { capture: (e: string, p: Record<string, unknown>) => void } }).posthog;
    ph?.capture(event, { ...props, page: window.location.pathname });
  } catch {
    // Analytics never gets in the way.
  }
}

/**
 * Is this visitor signed in? The session cookie is httpOnly, so ask the app
 * (same origin: nginx serves it under /app). Anything but a clear yes counts as
 * "not signed in", so a slow or missing app never costs a pop-up.
 */
let signedIn: Promise<boolean> | undefined;
function isSignedIn(): Promise<boolean> {
  return (signedIn ??= (async () => {
    const ctl = new AbortController();
    const timer = window.setTimeout(() => ctl.abort(), 2500);
    try {
      const res = await fetch("/app/api/auth/me", { credentials: "same-origin", cache: "no-store", signal: ctl.signal });
      if (!res.ok) return false;
      const body = (await res.json()) as { user?: unknown } | null;
      return Boolean(body?.user);
    } catch {
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  })());
}

type Open = { kind: "signup"; page: PagePopup; label?: string } | { kind: "exit" };

/** `path` is the path on lesser.tax, so the blog passes "/blog/...". */
export function SitePopups({ path }: { path: string }) {
  const [open, setOpen] = useState<Open | null>(null);
  const [ui, setUi] = useState<Dialogs | null>(null);
  /** Kept across the swap from the sign-up pop-up to the 20% one. */
  const email = useRef("");
  /** Set once a pop-up was submitted: the browser is on its way to sign-up. */
  const leaving = useRef(false);

  useEffect(() => {
    setOpen(null);
    leaving.current = false;
    const page = popupFor(path);
    if (!page) return;

    let gone = false;
    const onBlog = page.id === "blog";
    // Every blog page counts on its own; "filled in" still counts for the whole blog.
    const seen = onBlog ? (`blog:${path.replace(/\/+$/, "")}` as const) : page.id;
    const signupDue = !popupFilled(page.id) && !popupShownThisSession(seen);
    // The blog's chat opens only after this pop-up, unless the visitor gets none.
    holdChatForPopup(signupDue);
    if (signupDue && onBlog) {
      void isSignedIn().then((member) => {
        if (!gone && member) holdChatForPopup(false);
      });
    }
    const show = async (next: Open, props: Record<string, unknown>, blocked: () => boolean, mark: () => void) => {
      const [dialogs, member] = await Promise.all([loadDialogs(), isSignedIn()]);
      // The visitor may have moved on, or another tab or dialog taken the slot, meanwhile.
      if (gone) return;
      if (member || leaving.current || blocked() || anotherDialogOpen()) {
        holdChatForPopup(false); // no pop-up after all: the blog's chat need not wait
        return;
      }
      mark();
      holdChatForPopup(false); // from here the chat waits for the pop-up itself to close
      setUi(dialogs);
      setOpen(next);
      capture("popup_shown", props);
    };

    const warm = window.setTimeout(() => {
      void loadDialogs().catch(() => undefined);
      void isSignedIn();
    }, onBlog ? BLOG_PRELOAD_MS : PRELOAD_MS);

    let exiting = false;
    const stopSignup = !signupDue
      ? () => {}
      : watchPopupTrigger((cause, label) => {
          show(
            { kind: "signup", page, label },
            { popup: page.id, copy: page.copy, trigger: cause },
            () => exiting || popupShownThisSession(seen),
            () => markPopupShown(seen),
          ).catch(() => holdChatForPopup(false));
        }, onBlog ? BLOG_POPUP_DELAY_MS : POPUP_DELAY_MS);
    const stopExit = exitSeen() || signedUpFromPopup()
      ? () => {}
      : watchExitIntent((cause) => {
          if (exiting || leaving.current) return;
          exiting = true;
          show({ kind: "exit" }, { popup: "exit", copy: page.copy, trigger: cause }, exitSeen, () => {
            markExitSeen();
            // One pop-up is enough for this page: the sign-up one does not follow it.
            markPopupShown(seen);
          }).catch(() => {
            exiting = false; // the dialog did not load: the next sign of leaving tries again
          });
        });

    return () => {
      gone = true;
      holdChatForPopup(false);
      window.clearTimeout(warm);
      stopSignup();
      stopExit();
    };
  }, [path]);

  if (!open || !ui) return null;
  const popup = open.kind === "exit" ? "exit" : open.page.id;
  const shared = {
    email,
    onClose: () => {
      capture("popup_closed", { popup });
      setOpen(null);
    },
    onSubmitting: (busy: boolean) => {
      leaving.current = busy;
    },
    onSubmitted: (detail?: string) => capture("popup_submitted", { popup, detail }),
  };
  return createPortal(
    open.kind === "exit" ? <ui.ExitDialog key="exit" {...shared} /> : <ui.SignupDialog key={open.page.copy} id={open.page.id} copy={open.page.copy} label={open.label} {...shared} />,
    document.body,
  );
}
