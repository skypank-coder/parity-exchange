"use client";

import { useState } from "react";

const CATEGORIES = ["Crypto", "Macro", "Sports", "AI", "Politics", "Weather", "Tech", "General"];

export function CreateMarket({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("General");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!question.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/markets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), category }),
      });
      if (!r.ok) {
        setError((await r.json()).error ?? "failed");
        return;
      }
      setQuestion("");
      setOpen(false);
      onCreated();
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md bg-signal px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90"
      >
        + New market
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4" onClick={() => setOpen(false)}>
      <div
        className="w-full max-w-md rounded-xl border border-line bg-surface p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-medium text-text-hi">New market</h2>
        <p className="mt-1 text-sm text-text-lo">A yes/no question that resolves to a real outcome.</p>

        <label className="mt-5 block text-xs uppercase tracking-widest text-text-lo">Question</label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={2}
          placeholder="Will it rain in Tokyo on July 1, 2026?"
          className="mt-2 w-full resize-none rounded-md border border-line bg-ink px-3 py-2 text-sm text-text-hi outline-none focus:border-signal/60"
        />

        <label className="mt-4 block text-xs uppercase tracking-widest text-text-lo">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-2 w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-text-hi outline-none focus:border-signal/60"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {error && <p className="mt-3 text-sm text-down">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md border border-line px-4 py-2 text-sm text-text-lo hover:text-text-hi"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy || !question.trim()}
            className="rounded-md bg-signal px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Creating…" : "Create market"}
          </button>
        </div>
      </div>
    </div>
  );
}
