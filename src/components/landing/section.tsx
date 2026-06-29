import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type SectionProps = {
  id?: string
  /** Accessible name for the section. The visible "FIG x.x" label has been removed. */
  name: string
  children: ReactNode
  className?: string
}

export function Section({ id, name, children, className }: SectionProps) {
  return (
    <section
      id={id}
      className={cn("relative w-full px-5 py-24 sm:px-8 md:py-32", className)}
      aria-label={name}
    >
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </section>
  )
}
