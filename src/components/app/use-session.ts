"use client";

import { useCallback, useEffect, useState } from "react";

export type SessionUser = {
  id: string;
  handle: string;
  is_guest: boolean;
  balance: number;
} | null;

const REFRESH_EVENT = "parity:refresh";

/** Dispatch after a mutating action so the header/balances refetch immediately. */
export function notifyRefresh() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(REFRESH_EVENT));
}

/** Client session: current user, plus guest entry / sign out. Polls + listens. */
export function useSession(pollMs = 5000) {
  const [user, setUser] = useState<SessionUser>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/session", { cache: "no-store" });
      const j = await r.json();
      setUser(j.user ?? null);
    } catch {
      /* offline blip — keep previous */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, pollMs);
    const onRefresh = () => refresh();
    window.addEventListener(REFRESH_EVENT, onRefresh);
    return () => {
      clearInterval(id);
      window.removeEventListener(REFRESH_EVENT, onRefresh);
    };
  }, [refresh, pollMs]);

  const enterGuest = useCallback(async () => {
    setBusy(true);
    try {
      await fetch("/api/session", { method: "POST" });
      await refresh();
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  const signOut = useCallback(async () => {
    setBusy(true);
    try {
      await fetch("/api/session", { method: "DELETE" });
      await refresh();
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  return { user, loading, busy, refresh, enterGuest, signOut };
}
