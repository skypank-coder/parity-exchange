"use client"

import { useEffect, useMemo, useState } from "react"
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion"

// Deterministic pseudo-random so server and client agree (no hydration drift).
function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

type Tick = {
  id: number
  sx: number // scattered x (0-100, vw)
  sy: number // scattered y (0-100, vh)
  rot: number // scattered rotation
  tx: number // target x along the settled line
  start: number // scroll progress where this tick begins converging
  signal: boolean // amber accent tick
}

const TICK_COUNT = 46

function buildTicks(): Tick[] {
  return Array.from({ length: TICK_COUNT }, (_, i) => {
    const r1 = seeded(i + 1)
    const r2 = seeded(i + 17)
    const r3 = seeded(i + 53)
    const r4 = seeded(i + 91)
    return {
      id: i,
      sx: 8 + r1 * 84,
      sy: 6 + r2 * 88,
      rot: (r3 - 0.5) * 90,
      tx: 8 + (i / (TICK_COUNT - 1)) * 84,
      start: r4 * 0.55,
      signal: r1 > 0.86,
    }
  })
}

export function LedgerThread() {
  const reduce = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 24,
    restDelta: 0.001,
  })
  const ticks = useMemo(buildTicks, [])

  // The settled line draws itself across the full scroll.
  const lineLength = useTransform(progress, [0.05, 0.95], [0, 1])
  const lineOpacity = useTransform(progress, [0.05, 0.2], [0, 1])

  // Render only after mount — the motion values format floats with different
  // precision on server vs client, which would trip hydration on a decorative layer.
  if (!mounted) return null

  if (reduce) {
    // Reduced motion: render the final, settled ledger row statically.
    return (
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <svg className="h-full w-full" preserveAspectRatio="none">
          <line
            x1="8%"
            y1="50%"
            x2="92%"
            y2="50%"
            stroke="var(--color-signal)"
            strokeWidth={1}
            opacity={0.5}
          />
          {ticks.map((t) => (
            <circle
              key={t.id}
              cx={`${t.tx}%`}
              cy="50%"
              r={1.6}
              fill={t.signal ? "var(--color-signal)" : "var(--color-text-lo)"}
              opacity={0.7}
            />
          ))}
        </svg>
      </div>
    )
  }

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <svg className="h-full w-full" preserveAspectRatio="none">
        <motion.line
          x1="8%"
          y1="50%"
          x2="92%"
          y2="50%"
          stroke="var(--color-signal)"
          strokeWidth={1}
          style={{ pathLength: lineLength, opacity: lineOpacity }}
          strokeDasharray="1"
        />
      </svg>
      <div className="absolute inset-0">
        {ticks.map((t) => (
          <TickMark key={t.id} tick={t} progress={progress} />
        ))}
      </div>
    </div>
  )
}

function TickMark({ tick, progress }: { tick: Tick; progress: MotionValue<number> }) {
  const window = 0.4
  const range: [number, number] = [tick.start, Math.min(tick.start + window, 1)]

  const left = useTransform(progress, range, [`${tick.sx}vw`, `${tick.tx}vw`])
  const top = useTransform(progress, range, [`${tick.sy}vh`, "50vh"])
  const rotate = useTransform(progress, range, [tick.rot, 0])
  const width = useTransform(progress, range, [10, 4])
  const opacity = useTransform(progress, [tick.start, tick.start + 0.1, range[1]], [0.18, 0.42, 0.85])

  return (
    <motion.span
      className="absolute block h-px -translate-x-1/2 -translate-y-1/2 rounded-full"
      style={{
        left,
        top,
        rotate,
        width,
        opacity,
        backgroundColor: tick.signal ? "var(--color-signal)" : "var(--color-text-lo)",
      }}
    />
  )
}
