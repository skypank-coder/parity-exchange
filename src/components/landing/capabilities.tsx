"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { CAPABILITIES } from "@/lib/parity-data"
import { Reveal } from "./reveal"

export function Capabilities() {
  const trackRef = useRef<HTMLUListElement>(null)

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: "smooth" })
  }

  return (
    <section
      id="capabilities"
      aria-label="Core Capabilities"
      className="relative w-full px-5 py-24 sm:px-8 md:py-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Reveal>
              <h2 className="max-w-xl text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl">
                What the consistency model{" "}
                <span className="font-serif italic text-signal">buys</span> you.
              </h2>
            </Reveal>
          </div>
          <div className="flex gap-2" aria-hidden>
            <CarouselButton dir={-1} onClick={() => scrollBy(-1)} />
            <CarouselButton dir={1} onClick={() => scrollBy(1)} />
          </div>
        </div>

        <ul
          ref={trackRef}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          tabIndex={0}
          aria-label="Capability cards, scroll horizontally"
        >
          {CAPABILITIES.map((c) => (
            <li
              key={c.title}
              className="w-[78%] flex-none snap-start sm:w-[46%] lg:w-[31%]"
            >
              <div className="flex h-full flex-col justify-between rounded-lg border border-line bg-surface p-6">
                <span className="font-mono text-[10px] uppercase tracking-widest text-signal">
                  {c.label}
                </span>
                <div className="mt-10">
                  <h3 className="text-xl font-medium text-text-hi">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-lo">{c.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function CarouselButton({ dir, onClick }: { dir: 1 | -1; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === 1 ? "Scroll capabilities right" : "Scroll capabilities left"}
      className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-text-lo transition-colors hover:border-text-lo hover:text-text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
    >
      {dir === 1 ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
    </button>
  )
}
