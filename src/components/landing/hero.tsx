"use client"

import { motion, useReducedMotion } from "framer-motion"
import { TRENDING_CHIPS } from "@/lib/parity-data"
import { OrderBookLadder } from "./order-book-ladder"
import { GlobeSlot } from "./slots"
import { GoogleButton } from "./google-button"

export function Hero() {
  const reduce = useReducedMotion()

  return (
    <section
      id="top"
      aria-label="The Exchange"
      className="relative flex min-h-screen w-full items-center px-5 pb-20 pt-28 sm:px-8"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        {/* Left: thesis + CTA */}
        <div>
          <motion.h1
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.21, 0.6, 0.35, 1] }}
            className="text-balance text-4xl font-medium leading-[1.05] tracking-tight text-text-hi sm:text-5xl md:text-6xl"
          >
            A real-time event exchange that settles with{" "}
            <span className="font-serif italic text-signal">parity</span>.
          </motion.h1>

          <motion.p
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.21, 0.6, 0.35, 1] }}
            className="mt-6 max-w-md text-pretty leading-relaxed text-text-lo"
          >
            Buy and sell shares in real-world outcomes. Orders match in milliseconds and money
            moves in the same breath — one ledger, globally consistent, no clearinghouse in the
            middle.
          </motion.p>

          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.21, 0.6, 0.35, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <GoogleButton />
            <a
              href="#under-the-hood"
              className="rounded-md border border-line px-5 py-2.5 text-sm text-text-hi transition-colors hover:border-text-lo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              See how it works
            </a>
          </motion.div>

          {/* trending suggestion chips */}
          <div className="mt-8">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-text-lo">
              Trending markets
            </p>
            <ul className="flex flex-wrap gap-2">
              {TRENDING_CHIPS.map((chip) => (
                <li key={chip}>
                  <button
                    type="button"
                    className="rounded-full border border-line bg-surface/60 px-3 py-1.5 font-mono text-xs text-text-lo transition-colors hover:border-signal/50 hover:text-text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                  >
                    {chip}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* concrete stat line */}
          <p className="mt-8 border-l-2 border-signal/40 pl-4 font-mono text-xs leading-relaxed text-text-lo">
            Every trade settles in a single globally-consistent transaction — no clearinghouse.
          </p>
        </div>

        {/* Right: live order book + globe slot */}
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.21, 0.6, 0.35, 1] }}
          className="flex flex-col gap-4"
        >
          <OrderBookLadder />
          <GlobeSlot className="min-h-56" />
        </motion.div>
      </div>
    </section>
  )
}
