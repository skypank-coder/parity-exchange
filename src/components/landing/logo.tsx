import { cn } from "@/lib/utils"

/**
 * Parity logo mark — two opposing ticks (bid / ask) settling onto a single
 * shared line, echoing the "everything nets to one ledger" thesis.
 * Purely decorative; the accessible name lives on the wordmark.
 */
export function ParityMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5", className)}
    >
      {/* settled center line */}
      <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* bid tick converging from above */}
      <line x1="7.5" y1="5" x2="7.5" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      {/* ask tick converging from below */}
      <line x1="16.5" y1="19" x2="16.5" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      {/* settlement node */}
      <circle cx="12" cy="12" r="2.4" fill="currentColor" />
    </svg>
  )
}

export function ParityWordmark({
  className,
  markClassName,
}: {
  className?: string
  markClassName?: string
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-mono tracking-wide", className)}>
      <ParityMark className={cn("text-signal", markClassName)} />
      <span>Parity</span>
    </span>
  )
}
