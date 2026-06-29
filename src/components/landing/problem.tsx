import { Section } from "./section"
import { Reveal } from "./reveal"

const BURDENS = [
  {
    n: "01",
    title: "A clearinghouse",
    body: "Someone has to stand between buyer and seller, guarantee the trade, and hold the risk until it settles.",
  },
  {
    n: "02",
    title: "A ledger",
    body: "Every balance, every position, every cent — recorded once, agreed on by everyone, never double-counted.",
  },
  {
    n: "03",
    title: "An infra team",
    body: "Replication, failover, reconciliation, on-call. The machinery that keeps the truth consistent across regions.",
  },
]

export function Problem() {
  return (
    <Section id="problem" name="The Problem">
      <Reveal>
        <h2 className="max-w-3xl text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl md:text-5xl">
          Every exchange needs a clearinghouse, a ledger, and an{" "}
          <span className="font-serif italic text-signal">infra team</span>.
        </h2>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-6 max-w-xl text-pretty leading-relaxed text-text-lo">
          That&apos;s three hard problems before you match a single order. Most of them exist only
          because the database underneath can&apos;t keep one consistent truth across the world.
        </p>
      </Reveal>

      <ul className="mt-14 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
        {BURDENS.map((b, i) => (
          <li key={b.n} className="bg-surface">
            <Reveal delay={i * 0.08} className="h-full">
              <div className="flex h-full flex-col gap-3 p-6">
                <span className="font-mono text-xs tracking-widest text-signal">{b.n}</span>
                <h3 className="text-lg font-medium text-text-hi">{b.title}</h3>
                <p className="text-sm leading-relaxed text-text-lo">{b.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}
