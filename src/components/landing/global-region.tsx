"use client"

import { motion, useReducedMotion } from "framer-motion"
import { Section } from "./section"
import { Reveal } from "./reveal"

const REGIONS = [
  { code: "AP-NORTHEAST-1", city: "Tokyo", x: 360, y: 150, lat: "35.6762° N", live: true },
  { code: "AP-NORTHEAST-2", city: "Seoul", x: 150, y: 110, lat: "37.5665° N", live: false },
]

export function GlobalRegion() {
  const reduce = useReducedMotion()

  return (
    <Section id="global" name="Global">
      <Reveal>
        <h2 className="max-w-3xl text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl md:text-5xl">
          Live in one region.{" "}
          <span className="font-serif italic text-signal">Multi-region</span> by design.
        </h2>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-6 max-w-xl text-pretty leading-relaxed text-text-lo">
          Parity runs today on a single Aurora DSQL region in Tokyo — strong consistency under
          contention, no clearinghouse. DSQL&apos;s active-active multi-region (same-continent, e.g.
          Tokyo + Seoul) is a configuration change away, not a re-architecture: the same
          distinct-row, OCC-safe ledger extends across regions unchanged.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-stretch">
        <Reveal className="h-full">
          <div className="blueprint-grid relative overflow-hidden rounded-lg border border-line bg-surface/60">
            <svg viewBox="0 0 480 260" className="h-full w-full" role="img" aria-label="Single-region today in Tokyo, multi-region-ready active-active design extending to Seoul">
              {/* settlement arc */}
              <path
                d="M150 110 Q255 20 360 150"
                fill="none"
                stroke="var(--color-signal)"
                strokeOpacity={0.35}
                strokeWidth={1.5}
              />
              {!reduce && (
                <motion.path
                  d="M150 110 Q255 20 360 150"
                  fill="none"
                  stroke="var(--color-signal)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray="6 220"
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: -226 }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
                />
              )}
              {/* return arc */}
              <path
                d="M360 150 Q255 240 150 110"
                fill="none"
                stroke="var(--color-signal)"
                strokeOpacity={0.18}
                strokeWidth={1.5}
              />
              {!reduce && (
                <motion.path
                  d="M360 150 Q255 240 150 110"
                  fill="none"
                  stroke="var(--color-up)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray="6 240"
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: -246 }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
                />
              )}

              {REGIONS.map((r) => (
                <g key={r.code}>
                  <circle cx={r.x} cy={r.y} r={16} fill="var(--color-signal)" fillOpacity={0.08} />
                  <circle cx={r.x} cy={r.y} r={4} fill="var(--color-signal)" />
                  <text
                    x={r.x}
                    y={r.y + 34}
                    textAnchor="middle"
                    className="fill-[var(--color-text-hi)] font-sans"
                    fontSize="13"
                  >
                    {r.city}
                  </text>
                  <text
                    x={r.x}
                    y={r.y + 50}
                    textAnchor="middle"
                    className="fill-[var(--color-text-lo)] font-mono"
                    fontSize="9"
                  >
                    {r.code}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </Reveal>

        <ul className="grid gap-4">
          {REGIONS.map((r, i) => (
            <li key={r.code}>
              <Reveal delay={i * 0.08}>
                <div className="flex items-center justify-between rounded-lg border border-line bg-surface p-5">
                  <div>
                    <p className="text-base font-medium text-text-hi">{r.city}</p>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-text-lo">
                      {r.code}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-mono text-xs ${r.live ? "text-up" : "text-text-lo"}`}>
                      {r.live ? "live · accepting writes" : "multi-region ready"}
                    </p>
                    <p className="font-mono text-[11px] text-text-lo tabular">{r.lat}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
          <li>
            <Reveal delay={0.16}>
              <div className="rounded-lg border border-signal/30 bg-signal/5 p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-signal">
                  Strong consistency
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-lo">
                  Today: single-region strong consistency under contention — proven by 200+
                  concurrent trades netting to exactly zero. The same OCC model extends to
                  active-active multi-region with no code changes.
                </p>
              </div>
            </Reveal>
          </li>
        </ul>
      </div>
    </Section>
  )
}
