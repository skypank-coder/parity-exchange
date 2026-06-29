"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { Section } from "./section"
import { Reveal } from "./reveal"
import { cn } from "@/lib/utils"

const TOTAL = 200

type ProofData = {
  backend: string
  trades: number
  ledgerImbalance: number
  negativeBalances: number
  cashConserved: boolean
  consistent: boolean
}

export function Proof() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [settled, setSettled] = useState(0) // number of trades resolved
  const startedRef = useRef(false)

  // Live invariants straight from the cluster — real evidence, not animation.
  const [proof, setProof] = useState<ProofData | null>(null)
  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const r = await fetch("/api/proof", { cache: "no-store" })
        const j = await r.json()
        if (alive) setProof(j)
      } catch {
        /* keep last */
      }
    }
    load()
    const id = setInterval(load, 5000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduce) {
      setSettled(TOTAL)
      return
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !startedRef.current) {
            startedRef.current = true
            const start = performance.now()
            const dur = 2200
            const run = (now: number) => {
              const t = Math.min(1, (now - start) / dur)
              const eased = 1 - Math.pow(1 - t, 3)
              setSettled(Math.round(TOTAL * eased))
              if (t < 1) requestAnimationFrame(run)
            }
            requestAnimationFrame(run)
          }
        }
      },
      { threshold: 0.35 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [reduce])

  const imbalance = TOTAL - settled

  return (
    <Section id="proof" name="The Proof">
      <div ref={ref} className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <Reveal>
            <h2 className="text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl md:text-5xl">
              200 trades collide. The ledger still nets to{" "}
              <span className="font-serif italic text-signal">zero</span>.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md text-pretty leading-relaxed text-text-lo">
              We fire two hundred conflicting trades at the same markets at once. Every debit finds
              its credit. When the dust settles, the books balance exactly — no drift, no
              reconciliation pass.
            </p>
          </Reveal>

          <div className="mt-10 flex items-end gap-8">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-text-lo">
                Unsettled imbalance
              </p>
              <p
                className={cn(
                  "tabular mt-1 font-mono text-6xl font-medium tabular-nums transition-colors duration-500 sm:text-7xl",
                  imbalance === 0 ? "text-up" : "text-signal",
                )}
              >
                {imbalance}
              </p>
            </div>
            <div className="pb-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-text-lo">
                Settled
              </p>
              <p className="tabular mt-1 font-mono text-2xl text-text-hi tabular-nums">
                {settled}
                <span className="text-text-lo">/{TOTAL}</span>
              </p>
            </div>
          </div>

          <p className="mt-6 font-mono text-xs leading-relaxed text-text-lo">
            Strong consistency under contention — not eventual.
          </p>

          {/* LIVE invariants from the actual cluster — real evidence */}
          {proof && (
            <div className="mt-8 rounded-lg border border-line bg-surface/60 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-text-lo">
                  <span
                    className={cn(
                      "inline-block h-1.5 w-1.5 rounded-full",
                      proof.consistent ? "animate-pulse bg-up" : "bg-down",
                    )}
                  />
                  Live from {proof.backend}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-text-lo">
                  verified now
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <LiveStat label="Trades settled" value={proof.trades.toLocaleString()} />
                <LiveStat label="Ledger imbalance" value={proof.ledgerImbalance} good={proof.ledgerImbalance === 0} />
                <LiveStat label="Negative balances" value={proof.negativeBalances} good={proof.negativeBalances === 0} />
                <LiveStat label="Cash conserved" value={proof.cashConserved ? "✓" : "✗"} good={proof.cashConserved} />
              </dl>
            </div>
          )}
        </div>

        {/* contention grid */}
        <Reveal delay={0.15}>
          <div
            aria-hidden
            className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1 rounded-lg border border-line bg-surface p-4"
          >
            {Array.from({ length: TOTAL }, (_, i) => {
              const isSettled = i < settled
              return (
                <span
                  key={i}
                  className={cn(
                    "aspect-square rounded-[2px] transition-colors duration-300",
                    isSettled ? "bg-up/80" : i % 7 === 0 ? "bg-signal/60" : "bg-down/40",
                  )}
                />
              )
            })}
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

function LiveStat({
  label,
  value,
  good,
}: {
  label: string
  value: string | number
  good?: boolean
}) {
  return (
    <div>
      <dt className="font-mono text-[9px] uppercase tracking-wider text-text-lo">{label}</dt>
      <dd
        className={cn(
          "tabular mt-1 font-mono text-xl",
          good === undefined ? "text-text-hi" : good ? "text-up" : "text-down",
        )}
      >
        {value}
      </dd>
    </div>
  )
}
