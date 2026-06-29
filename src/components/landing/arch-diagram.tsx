"use client"

import { motion, useReducedMotion, type Variants } from "framer-motion"

// Hand-rolled SVG + Framer Motion. No 3D, no chart lib. Locked tokens only.
// Request path L->R:  Client (Vercel/Next.js) -> /api match handler -> Aurora DSQL ledger
// Plus: DSQL replicating Tokyo <-> Seoul (active-active), and an AI market agent (Cron).

const LINE = "#232831"
const SIGNAL = "#e8b04b"
const TEXT_HI = "#e9ecf1"
const TEXT_LO = "#888f9c"
const SURFACE = "#121419"

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  dashed,
}: {
  x: number
  y: number
  w: number
  h: number
  title: string
  sub?: string
  dashed?: boolean
}) {
  return (
    <g opacity={dashed ? 0.78 : 1}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill={SURFACE}
        stroke={dashed ? TEXT_LO : LINE}
        strokeWidth={1}
        strokeDasharray={dashed ? "4 3" : undefined}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 4 : y + h / 2 + 4}
        textAnchor="middle"
        fontSize={13}
        fontWeight={500}
        fill={TEXT_HI}
        fontFamily="var(--font-geist-sans), sans-serif"
      >
        {title}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 14}
          textAnchor="middle"
          fontSize={10}
          fill={TEXT_LO}
          fontFamily="var(--font-geist-mono), monospace"
        >
          {sub}
        </text>
      )}
      {dashed && (
        <text
          x={x + w - 7}
          y={y + 12}
          textAnchor="end"
          fontSize={6.5}
          fill={SIGNAL}
          fontFamily="var(--font-geist-mono), monospace"
        >
          ROADMAP
        </text>
      )}
    </g>
  )
}

function Callout({ x, y, lines, anchor = "start" }: { x: number; y: number; lines: string[]; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily="var(--font-geist-mono), monospace" fontSize={9.5} fill={TEXT_LO}>
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : 13} fill={i === 0 ? SIGNAL : TEXT_LO}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (i: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { duration: 0.9, delay: 0.2 + i * 0.25, ease: "easeInOut" }, opacity: { duration: 0.2, delay: 0.2 + i * 0.25 } },
  }),
}

export function ArchDiagram() {
  const reduce = useReducedMotion()

  // Request path token travels along this line (Client -> handler -> ledger).
  const tokenPath = "M 196 150 L 604 150"

  return (
    <svg
      viewBox="0 0 820 470"
      className="h-full w-full"
      role="img"
      aria-label="Parity architecture: Client to match handler to Aurora DSQL ledger, replicating active-active across Tokyo and Seoul, with an AI market agent on Vercel Cron."
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={LINE} />
        </marker>
        <marker id="arrowSig" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={SIGNAL} />
        </marker>
      </defs>

      {/* ---- AI market agent (side node, top) ---- */}
      <Box x={330} y={26} w={170} h={52} title="AI market agent" sub="Vercel Cron" dashed />
      <Callout x={510} y={44} lines={["creates markets", "+ seeds liquidity", "(roadmap)"]} />
      <motion.path
        d="M 415 78 L 415 124"
        fill="none"
        stroke={TEXT_LO}
        strokeWidth={1.5}
        strokeDasharray="4 3"
        markerEnd="url(#arrow)"
        variants={reduce ? undefined : draw}
        custom={3}
        initial={reduce ? undefined : "hidden"}
        whileInView={reduce ? undefined : "show"}
        viewport={{ once: true, margin: "-60px" }}
      />

      {/* ---- Main request path ---- */}
      <Box x={40} y={124} w={156} h={52} title="Client" sub="Vercel / Next.js" />
      <Box x={332} y={124} w={156} h={52} title="/api match handler" sub="per-market" />
      <Box x={604} y={124} w={176} h={52} title="Aurora DSQL" sub="ledger" />

      {/* path links with draw-in */}
      {[
        { d: "M 196 150 L 332 150", c: 0 },
        { d: "M 488 150 L 604 150", c: 1 },
      ].map((seg) => (
        <motion.path
          key={seg.d}
          d={seg.d}
          fill="none"
          stroke={LINE}
          strokeWidth={1.5}
          markerEnd="url(#arrow)"
          variants={reduce ? undefined : draw}
          custom={seg.c}
          initial={reduce ? undefined : "hidden"}
          whileInView={reduce ? undefined : "show"}
          viewport={{ once: true, margin: "-60px" }}
        />
      ))}

      {/* amber token traveling Client -> handler -> ledger */}
      {!reduce && (
        <motion.circle
          r={4.5}
          fill={SIGNAL}
          style={{ offsetPath: `path("${tokenPath}")`, offsetRotate: "0deg" }}
          initial={{ offsetDistance: "0%", opacity: 0 }}
          whileInView={{ offsetDistance: "100%", opacity: [0, 1, 1, 0] }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.8, delay: 0.6, ease: "easeInOut" }}
        />
      )}

      {/* callouts on the winning details */}
      <Callout x={332} y={206} lines={["per-market matching", "contention scoped per market"]} />
      <Callout x={604} y={206} lines={["DISTINCT account rows", "OCC-friendly writes"]} />
      <Callout x={604} y={104} lines={["retry on 40001", "backoff + jitter"]} />

      {/* ---- DISTINCT-row writes lighting up inside the ledger ---- */}
      <g>
        {[0, 1, 2].map((i) => (
          <motion.rect
            key={i}
            x={620 + i * 50}
            y={236}
            width={42}
            height={14}
            rx={3}
            stroke={LINE}
            strokeWidth={1}
            initial={reduce ? { fill: SIGNAL } : { fill: SURFACE }}
            whileInView={reduce ? undefined : { fill: [SURFACE, SIGNAL, SURFACE] }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1.1, delay: 1.0 + i * 0.18, ease: "easeInOut" }}
          />
        ))}
        <text x={692} y={268} textAnchor="middle" fontFamily="var(--font-geist-mono), monospace" fontSize={9} fill={TEXT_LO}>
          debit / credit · distinct rows
        </text>
      </g>

      {/* ---- Replication branch: Tokyo <-> Seoul, active-active ---- */}
      <motion.path
        d="M 692 250 L 692 320"
        fill="none"
        stroke={LINE}
        strokeWidth={1.5}
        markerEnd="url(#arrow)"
        variants={reduce ? undefined : draw}
        custom={4}
        initial={reduce ? undefined : "hidden"}
        whileInView={reduce ? undefined : "show"}
        viewport={{ once: true, margin: "-60px" }}
      />
      <Box x={520} y={320} w={150} h={48} title="Tokyo" sub="ap-northeast-1" />
      <Box x={716} y={320} w={150} h={48} title="Seoul" sub="ap-northeast-2" dashed />

      {/* bidirectional active-active replication */}
      <motion.path
        d="M 672 338 L 714 338"
        fill="none"
        stroke={SIGNAL}
        strokeWidth={1.5}
        strokeDasharray="4 3"
        markerEnd="url(#arrowSig)"
        markerStart="url(#arrowSig)"
        initial={reduce ? { opacity: 0.9 } : { opacity: 0 }}
        whileInView={{ opacity: [0, 1, 0.6, 1] }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 1.4, delay: 1.4, ease: "easeInOut", repeat: reduce ? 0 : Infinity, repeatDelay: 1.2 }}
      />
      <Callout x={693} y={398} anchor="middle" lines={["active-active", "strong consistency", "(roadmap)"]} />

      {/* ledger label tying it together */}
      <text x={40} y={300} fontFamily="var(--font-geist-mono), monospace" fontSize={9} fill={TEXT_LO}>
        one short transaction · commit or retry · no clearinghouse
      </text>
    </svg>
  )
}
