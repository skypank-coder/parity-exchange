"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { usd } from "./format";
import { notifyRefresh, useSession } from "./use-session";

type Side = "buy" | "sell";

export function OrderTicket({
  marketId,
  disabled,
  suggestedPrice,
  onPlaced,
}: {
  marketId: string;
  disabled?: boolean;
  suggestedPrice?: number | null;
  onPlaced: () => void;
}) {
  const { user, enterGuest, busy: sessionBusy } = useSession();
  const [side, setSide] = useState<Side>("buy");
  const [price, setPrice] = useState(50);
  const [qty, setQty] = useState(10);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Adopt the live price the first time we see one.
  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current && suggestedPrice != null && suggestedPrice >= 1 && suggestedPrice <= 99) {
      setPrice(suggestedPrice);
      initialized.current = true;
    }
  }, [suggestedPrice]);

  const cost = price * qty; // cents (max outlay for a buy)
  const valid = price >= 1 && price <= 99 && qty > 0;

  async function submit() {
    if (!valid) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketId, side, outcome: "yes", limitPrice: price, qty }),
      });
      const j = await r.json();
      if (!r.ok) {
        setMsg({ ok: false, text: j.error ?? "order rejected" });
        return;
      }
      const filled = j.filledQty ?? 0;
      setMsg({
        ok: true,
        text:
          filled > 0
            ? `Filled ${filled} @ avg ${avg(j.fills)}¢${j.status === "open" ? `, ${qty - filled} resting` : ""}`
            : "Order resting on the book",
      });
      notifyRefresh();
      onPlaced();
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="rounded-lg border border-line bg-surface p-5">
        <p className="text-sm text-text-lo">Sign in to trade this market.</p>
        <button
          type="button"
          onClick={enterGuest}
          disabled={sessionBusy}
          className="mt-4 w-full rounded-md bg-signal px-4 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:opacity-50"
        >
          {sessionBusy ? "Entering…" : "Enter as guest to trade"}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <div className="grid grid-cols-2 gap-2">
        {(["buy", "sell"] as Side[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSide(s)}
            className={cn(
              "rounded-md border px-3 py-2 text-sm font-medium capitalize transition-colors",
              side === s
                ? s === "buy"
                  ? "border-up bg-up/10 text-up"
                  : "border-down bg-down/10 text-down"
                : "border-line text-text-lo hover:text-text-hi",
            )}
          >
            {s} YES
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-text-lo">
        {side === "buy"
          ? "You profit if the market resolves YES (paid 100¢)."
          : "You profit if the market resolves NO (YES resolves 0¢)."}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label="Limit price (¢)">
          <input
            type="number"
            min={1}
            max={99}
            value={price}
            onChange={(e) => setPrice(Math.round(Number(e.target.value)))}
            className="num w-full rounded-md border border-line bg-ink px-3 py-2 text-text-hi outline-none focus:border-signal/60"
          />
        </Field>
        <Field label="Quantity">
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.round(Number(e.target.value)))}
            className="num w-full rounded-md border border-line bg-ink px-3 py-2 text-text-hi outline-none focus:border-signal/60"
          />
        </Field>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-sm">
        <span className="text-text-lo">{side === "buy" ? "Max cost" : "Max proceeds"}</span>
        <span className="num text-text-hi">{usd(cost)}</span>
      </div>

      <button
        type="button"
        onClick={submit}
        disabled={busy || disabled || !valid}
        className={cn(
          "mt-4 w-full rounded-md px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50",
          side === "buy" ? "bg-up text-ink" : "bg-down text-ink",
        )}
      >
        {disabled ? "Market closed" : busy ? "Placing…" : `${side === "buy" ? "Buy" : "Sell"} ${qty} YES @ ${price}¢`}
      </button>

      {msg && (
        <p className={cn("mt-3 text-sm", msg.ok ? "text-up" : "text-down")}>{msg.text}</p>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] uppercase tracking-widest text-text-lo">{label}</span>
      {children}
    </label>
  );
}

function avg(fills: { price: number; qty: number }[] | undefined): string {
  if (!fills || fills.length === 0) return "0";
  const q = fills.reduce((a, f) => a + f.qty, 0);
  const c = fills.reduce((a, f) => a + f.price * f.qty, 0);
  return q ? (c / q).toFixed(1) : "0";
}
