"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { GoogleButton } from "./google-button"
import { ParityWordmark } from "./logo"

const NAV = [
  { label: "Under the hood", href: "#under-the-hood" },
  { label: "Proof", href: "#proof" },
  { label: "Markets", href: "#markets" },
  { label: "Built on", href: "#built-on" },
]

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "border-b border-line bg-ink/80 backdrop-blur-md" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          aria-label="Parity — home"
          className="text-text-hi transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
        >
          <ParityWordmark className="text-sm" />
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-text-lo transition-colors hover:text-text-hi focus-visible:text-text-hi focus-visible:outline-none"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <GoogleButton compact />
      </div>
    </header>
  )
}
