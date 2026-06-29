"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { notifyRefresh } from "./use-session";

// Resolve a market: pays every winning contract 100c and losers 0c in one
// consistent transaction set. The settlement money-shot.
export function SettlePanel({ marketId, onSettled }: { marketId: string; onSettled: () => void }) {
  const [confirm, setConfirm] = useState<"yes" | "no" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function settle(outcome: "yes" | "no") {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/markets/${marketId}/settle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outcome }),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error ?? "settlement failed");
        return;
      }
      notifyRefresh();
      onSettled();
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  return (
    <div className="rounded-lg border border-line bg-surface px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-text-lo">
          Resolve this market — instant payout to every position.
        </p>
        <div className="flex gap-2">
          {(["yes", "no"] as const).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setConfirm(o)}
              disabled={busy}
              className={cn(
                "rounded-md border px-3 py-1.5 text-xs font-medium uppercase transition-colors disabled:opacity-50",
                o === "yes"
                  ? "border-up/50 text-up hover:bg-up/10"
                  : "border-down/50 text-down hover:bg-down/10",
              )}
            >
              Resolve {o}
            </button>
          ))}
        </div>
      </div>

      {confirm && (
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-xs text-text-hi">
            Settle as <b className="uppercase">{confirm}</b>? This is final.
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirm(null)}
              className="rounded-md border border-line px-3 py-1.5 text-xs text-text-lo hover:text-text-hi"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => settle(confirm)}
              disabled={busy}
              className="rounded-md bg-signal px-3 py-1.5 text-xs font-medium text-ink hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "Settling…" : "Confirm"}
            </button>
          </div>
        </div>
      )}
      {error && <p className="mt-2 text-xs text-down">{error}</p>}
    </div>
  );
}
