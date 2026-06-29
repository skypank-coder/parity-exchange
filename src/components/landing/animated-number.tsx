"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

type AnimatedNumberProps = {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
  /** trigger count-up only when scrolled into view */
  countOnView?: boolean
  duration?: number
}

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
  countOnView = false,
  duration = 900,
}: AnimatedNumberProps) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(countOnView ? 0 : value)
  const startedRef = useRef(false)

  // Animate toward `value` whenever it changes (used for live-ticking ladders).
  useEffect(() => {
    if (countOnView) return
    if (reduce) {
      setDisplay(value)
      return
    }
    let raf = 0
    const from = display
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 320)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(from + (value - from) * eased)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce, countOnView])

  // Count up from 0 when the element enters the viewport.
  useEffect(() => {
    if (!countOnView) return
    const el = ref.current
    if (!el) return
    if (reduce) {
      setDisplay(value)
      return
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !startedRef.current) {
            startedRef.current = true
            const start = performance.now()
            const run = (now: number) => {
              const t = Math.min(1, (now - start) / duration)
              const eased = 1 - Math.pow(1 - t, 4)
              setDisplay(value * eased)
              if (t < 1) requestAnimationFrame(run)
            }
            requestAnimationFrame(run)
          }
        }
      },
      { threshold: 0.4 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [countOnView, reduce, value, duration])

  return (
    <span ref={ref} className={cn("tabular font-mono", className)}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  )
}
