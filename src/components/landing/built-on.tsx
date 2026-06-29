import { Reveal } from "./reveal"
import { GoogleButton } from "./google-button"
import { ParityWordmark } from "./logo"

const STACK = [
  { name: "Amazon Aurora DSQL", role: "Strongly-consistent, multi-region ledger" },
  { name: "Vercel", role: "Edge delivery, serverless compute, zero-ops deploys" },
]

export function BuiltOn() {
  return (
    <section
      id="built-on"
      aria-label="Built On"
      className="relative w-full px-5 py-24 sm:px-8 md:py-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="grid gap-10 p-8 md:grid-cols-[1.2fr_1fr] md:items-center md:p-12">
            <div>
              <Reveal>
                <h2 className="text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl md:text-5xl">
                  Aurora DSQL + Vercel.{" "}
                  <span className="font-serif italic text-signal">Shippable</span> Monday.
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-md text-pretty leading-relaxed text-text-lo">
                  No clearinghouse to license, no replication to babysit. A real exchange on managed
                  infrastructure — consistent, global, and ready to trade.
                </p>
              </Reveal>
              <Reveal delay={0.16}>
                <GoogleButton className="mt-8" />
              </Reveal>
            </div>

            <Reveal delay={0.1}>
              <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line">
                {STACK.map((s) => (
                  <li key={s.name} className="bg-ink/40 p-5">
                    <p className="font-mono text-sm text-text-hi">{s.name}</p>
                    <p className="mt-1 text-sm text-text-lo">{s.role}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line px-5 py-10 sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <ParityWordmark className="text-sm text-text-hi" />
        <nav aria-label="Footer" className="flex gap-5 font-mono text-[11px] text-text-lo">
          <a href="#under-the-hood" className="transition-colors hover:text-text-hi">
            Architecture
          </a>
          <a href="#markets" className="transition-colors hover:text-text-hi">
            Markets
          </a>
        </nav>
      </div>
      <div className="mx-auto mt-8 w-full max-w-6xl border-t border-line/60 pt-6">
        <p className="text-center font-mono text-[11px] leading-relaxed text-text-lo sm:text-left">
          {"\u00A9"} {new Date().getFullYear()} Parity. All rights reserved. {"\u00B7"} Licensed under
          the MIT License. {"\u00B7"} A globally-consistent event exchange.
        </p>
      </div>
    </footer>
  )
}
