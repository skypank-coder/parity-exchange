import { Section } from "./section"
import { Reveal } from "./reveal"

const STEPS = [
  {
    n: "1",
    title: "Pick a market",
    body: "Browse open questions and choose one. Each market resolves YES or NO against a real-world outcome.",
    visual: <MarketVisual />,
  },
  {
    n: "2",
    title: "Place an order",
    body: "Set a price and size for YES or NO. Your order rests on the book until it matches.",
    visual: <OrderVisual />,
  },
  {
    n: "3",
    title: "Watch it settle",
    body: "When you match, the fill and the money movement commit together. The position is final immediately.",
    visual: <SettleVisual />,
  },
]

export function Walkthrough() {
  return (
    <Section id="how-to-use" name="How To Use">
      <Reveal>
        <h2 className="max-w-2xl text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl md:text-5xl">
          Three steps from question to{" "}
          <span className="font-serif italic text-signal">settled</span>.
        </h2>
      </Reveal>

      <ol className="mt-14 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.n} className="bg-surface">
            <Reveal delay={i * 0.1} className="h-full">
              <div className="flex h-full flex-col gap-5 p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-signal/50 font-mono text-xs text-signal">
                    {s.n}
                  </span>
                  <h3 className="text-lg font-medium text-text-hi">{s.title}</h3>
                </div>
                <div className="rounded-md border border-line bg-ink/50 p-4">{s.visual}</div>
                <p className="text-sm leading-relaxed text-text-lo">{s.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function MarketVisual() {
  return (
    <div className="flex flex-col gap-2 font-mono text-xs">
      {["Fed cuts in March", "BTC > $150k", "GPT-6 ships"].map((m, i) => (
        <div
          key={m}
          className={`flex items-center justify-between rounded px-2.5 py-1.5 ${
            i === 0 ? "bg-signal/10 text-text-hi ring-1 ring-signal/40" : "text-text-lo"
          }`}
        >
          <span>{m}</span>
          <span className="text-up">{[62, 38, 27][i]}¢</span>
        </div>
      ))}
    </div>
  )
}

function OrderVisual() {
  return (
    <div className="flex flex-col gap-2 font-mono text-xs">
      <div className="flex justify-between text-text-lo">
        <span>Side</span>
        <span className="text-up">BUY YES</span>
      </div>
      <div className="flex justify-between text-text-lo">
        <span>Price</span>
        <span className="text-text-hi">$0.62</span>
      </div>
      <div className="flex justify-between text-text-lo">
        <span>Size</span>
        <span className="text-text-hi">500</span>
      </div>
      <div className="mt-1 rounded bg-signal px-2.5 py-1.5 text-center text-ink">Place order</div>
    </div>
  )
}

function SettleVisual() {
  return (
    <div className="flex flex-col gap-2 font-mono text-xs">
      <div className="flex justify-between">
        <span className="text-text-lo">Matched</span>
        <span className="text-text-hi">500 @ $0.62</span>
      </div>
      <div className="flex justify-between">
        <span className="text-text-lo">Debit cash</span>
        <span className="text-down">-$310.00</span>
      </div>
      <div className="flex justify-between">
        <span className="text-text-lo">Credit position</span>
        <span className="text-up">+500 YES</span>
      </div>
      <div className="mt-1 flex items-center justify-center gap-1.5 rounded bg-up/10 px-2.5 py-1.5 text-up ring-1 ring-up/30">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-up" />
        settled
      </div>
    </div>
  )
}
