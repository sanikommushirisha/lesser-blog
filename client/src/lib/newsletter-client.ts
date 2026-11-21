// Browser side of Lesser Weekly: calls /api/newsletters/* and remembers which
// subscription this browser may manage. Everything here runs in event handlers
// or effects, never during render (the pages are prerendered).

import { useEffect, useState } from "react";
import type { DetailsErrors, IssuesResponse, Preferences } from "@shared/newsletters";

const KEY = "lesser-weekly";

export interface Identity {
  email: string;
  /** Present only when this browser created the subscription; needed to change or cancel it. */
  token?: string;
  /** True once Kit reported this address as already confirmed. */
  confirmed?: boolean;
  /** True once this subscriber has saved their details. */
  hasDetails?: boolean;
  /**
   * What this browser last saved (bands and categories only), so "Edit details" can
   * fill the form in even when this browser has no token to ask the server with.
   * The server's copy wins whenever it can be loaded.
   */
  details?: Preferences;
}

export function loadIdentity(): Identity | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v.email === "string" ? v : null;
  } catch {
    return null;
  }
}

export function saveIdentity(id: Identity): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(id));
  } catch {
    /* private mode: the flow still works, the browser just will not remember */
  }
}

/** Changes some fields of the saved identity. */
export function updateIdentity(patch: Partial<Identity>): void {
  const id = loadIdentity();
  if (id) saveIdentity({ ...id, ...patch });
}

async function post<T>(path: string, body: unknown): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  try {
    const res = await fetch(`/api/newsletters/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: "We could not reach the server. Check your connection and try again." } as T & { error?: string } };
  }
}

type Body = { error?: string; fieldErrors?: DetailsErrors };

export const api = {
  subscribe: (email: string, preferences?: Preferences, trap = "") =>
    post<Body & { token?: string; status?: "confirmed" | "pending"; detailsSaved?: boolean }>("subscribe", { email, preferences, lsr_trap: trap }),
  preferences: (id: Required<Pick<Identity, "email" | "token">>, preferences: Preferences) =>
    post<Body>("preferences", { ...id, preferences }),
  details: (id: Required<Pick<Identity, "email" | "token">>) => post<Body & { details?: Preferences | null }>("details", id),
  unsubscribe: (id: Required<Pick<Identity, "email" | "token">>) => post<Body & { done?: boolean }>("unsubscribe", id),
  resubscribe: (id: Required<Pick<Identity, "email" | "token">>) => post<Body & { done?: boolean }>("resubscribe", id),
};

export type IssuesState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: IssuesResponse };

/** Published issues and the subscriber count, read from Kit through our server. Loaded after render. */
export function useIssues(): IssuesState {
  const [state, setState] = useState<IssuesState>({ status: "loading" });
  useEffect(() => {
    let live = true;
    fetch("/api/newsletters/issues")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: IssuesResponse) => live && setState({ status: "ready", data }))
      .catch(() => live && setState({ status: "error" }));
    return () => {
      live = false;
    };
  }, []);
  return state;
}
