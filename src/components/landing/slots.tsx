import { cn } from "@/lib/utils"
import { Globe } from "./globe"
import { ArchDiagram } from "./arch-diagram"

// The two signature visuals, contained in their reserved footprints.

export function GlobeSlot({ className }: { className?: string }) {
  return (
    <div
      data-slot="globe"
      className={cn(
        "relative min-h-64 w-full overflow-hidden rounded-lg border border-line bg-surface/30",
        className,
      )}
    >
      <Globe />
    </div>
  )
}

export function ArchDiagramSlot({ className }: { className?: string }) {
  return (
    <div
      data-slot="arch-diagram"
      className={cn(
        "relative min-h-64 w-full overflow-hidden rounded-lg border border-line bg-surface/30 p-3",
        className,
      )}
    >
      <ArchDiagram />
    </div>
  )
}
