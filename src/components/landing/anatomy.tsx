import { Section } from "./section"
import { Reveal } from "./reveal"
import { cn } from "@/lib/utils"

const NOTES = [
  { n: "1", label: "BEST ASK", body: "Lowest price a seller will take. Your buy fills here first." },
  { n: "2", label: "BEST BID", body: "Highest price a buyer offers. Your sell fills here first." },
  { n: "3", label: "THE MATCH", body: "Buy meets sell at $0.62. The fill prints and triggers settlement." },
  { n: "4", label: "LEDGER MOVE", body: "Cash debits one row, the position credits another — one transaction." },
  { n: "5", label: "SETTLED POSITION", body: "500 YES shares, final and queryable the instant they commit." },
]

function Marker({ n }: { n: string }) {
  return (
    <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full border border-signal bg-ink font-mono text-[10px] text-signal">
      {n}
    </span>
  )
}

export function Anatomy() {
  return (
    <Section id="anatomy" name="Anatomy Of A Trade">
      <Reveal>
        <h2 className="max-w-2xl text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl md:text-5xl">
          One fill, fully <span className="font-serif italic text-signal">labeled</span>.
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        {/* annotated mockup */}
        <Reveal>
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="border-b border-line px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-text-lo">
              Fed cuts in March · order book
            </div>
            <div className="font-mono text-xs">
              {/* asks */}
              <Row price="0.64" size="2,940" tone="ask" />
              <Row price="0.63" size="3,870" tone="ask" />
              <Row price="0.62" size="5,410" tone="ask" marker="1" highlight />
              {/* match line */}
              <div className="flex items-center gap-2 border-y border-signal/40 bg-signal/10 px-4 py-2 text-signal">
                <Marker n="3" />
                <span>MATCH</span>
                <span className="ml-auto">500 @ $0.62</span>
              </div>
              {/* bids */}
              <Row price="0.61" size="6,120" tone="bid" marker="2" highlight />
              <Row price="0.60" size="2,275" tone="bid" />
              <Row price="0.59" size="1,560" tone="bid" />
            </div>

            {/* ledger + position */}
            <div className="grid gap-px border-t border-line bg-line sm:grid-cols-2">
              <div className="bg-surface p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Marker n="4" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-text-lo">
                    Ledger transaction
                  </span>
                </div>
                <dl className="space-y-1 font-mono text-xs">
                  <div className="flex justify-between">
                    <dt className="text-text-lo">cash</dt>
                    <dd className="text-down">-$310.00</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-text-lo">position</dt>
                    <dd className="text-up">+500 YES</dd>
                  </div>
                </dl>
              </div>
              <div className="bg-surface p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Marker n="5" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-text-lo">
                    Settled position
                  </span>
                </div>
                <p className="font-mono text-lg text-text-hi">
                  500 <span className="text-up">YES</span>
                </p>
                <p className="font-mono text-[11px] text-text-lo">avg $0.62 · final</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* callout legend */}
        <ul className="grid gap-3">
          {NOTES.map((note, i) => (
            <li key={note.n}>
              <Reveal delay={i * 0.06}>
                <div className="flex gap-3 rounded-lg border border-line bg-surface p-4">
                  <Marker n={note.n} />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-signal">
                      {note.label}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-text-lo">{note.body}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

function Row({
  price,
  size,
  tone,
  marker,
  highlight,
}: {
  price: string
  size: string
  tone: "ask" | "bid"
  marker?: string
  highlight?: boolean
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 px-4 py-1.5",
        highlight && "bg-ink/40",
      )}
    >
      {marker ? <Marker n={marker} /> : <span className="h-5 w-5 flex-none" aria-hidden />}
      <span className={tone === "ask" ? "text-down" : "text-up"}>{price}</span>
      <span className="ml-auto text-text-lo">{size}</span>
    </div>
  )
}
