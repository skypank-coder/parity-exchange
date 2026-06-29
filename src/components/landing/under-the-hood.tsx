import { Section } from "./section"
import { Reveal } from "./reveal"
import { ArchDiagramSlot } from "./slots"

const FLOW = [
  { k: "01", t: "Incoming orders", d: "Bids and asks arrive from every region and hit the gateway." },
  { k: "02", t: "Per-market matching", d: "Each market runs its own matching loop, pairing the best bid with the best ask." },
  { k: "03", t: "DSQL ledger write", d: "The fill and its money movement commit as one Aurora DSQL transaction." },
  { k: "04", t: "Retry on conflict", d: "If two matches touch the same row, the loser retries — no locks, no lost writes." },
]

const CALLOUTS = [
  {
    label: "SNAPSHOT ISOLATION",
    title: "Optimistic concurrency",
    body: "Transactions read a consistent snapshot and commit only if no one else touched their rows. Conflicts are caught at commit, then retried — so matching stays lock-free under load.",
  },
  {
    label: "DISTINCT-ROW WRITES",
    title: "Money moves between accounts",
    body: "A settlement debits one account row and credits another. Because the writes target distinct rows, independent trades commit in parallel without contending.",
  },
  {
    label: "STRONG CONSISTENCY",
    title: "One ledger, everywhere",
    body: "Aurora DSQL gives every region the same committed state. There is no eventual window where two traders disagree about a balance.",
  },
]

export function UnderTheHood() {
  return (
    <Section id="under-the-hood" name="Under the Hood">
      <Reveal>
        <h2 className="max-w-3xl text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl md:text-5xl">
          The matching engine is easy. The <span className="font-serif italic text-signal">ledger</span>{" "}
          is the hard part.
        </h2>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-6 max-w-2xl text-pretty leading-relaxed text-text-lo">
          Parity puts the ledger in Amazon Aurora DSQL — a distributed SQL database with strong
          consistency and optimistic concurrency. Money moves between distinct account rows inside a
          single transaction, and conflicting trades simply retry.
        </p>
      </Reveal>

      {/* Flow strip */}
      <Reveal delay={0.15}>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-4">
          {FLOW.map((s) => (
            <li key={s.k} className="flex flex-col gap-2 bg-surface p-5">
              <span className="font-mono text-xs tracking-widest text-signal">{s.k}</span>
              <h3 className="font-mono text-sm uppercase tracking-wider text-text-hi">{s.t}</h3>
              <p className="text-sm leading-relaxed text-text-lo">{s.d}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      {/* Diagram + callouts */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-stretch">
        <Reveal className="h-full">
          <ArchDiagramSlot className="h-full min-h-80" />
        </Reveal>
        <ul className="grid gap-4">
          {CALLOUTS.map((c, i) => (
            <li key={c.label}>
              <Reveal delay={i * 0.08}>
                <div className="rounded-lg border border-line bg-surface p-5">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-signal">
                    {c.label}
                  </p>
                  <h3 className="mt-2 text-base font-medium text-text-hi">{c.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-lo">{c.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
