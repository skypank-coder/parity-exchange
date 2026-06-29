// Static placeholder data for the Parity landing page.
// No backend, no fetching — purely illustrative.

export type LadderRow = {
  price: number
  size: number
  side: "bid" | "ask"
}

export const ORDER_BOOK: LadderRow[] = [
  { price: 0.71, size: 1840, side: "ask" },
  { price: 0.7, size: 3120, side: "ask" },
  { price: 0.69, size: 2275, side: "ask" },
  { price: 0.68, size: 5410, side: "ask" },
  { price: 0.67, size: 1290, side: "ask" },
  { price: 0.66, size: 4830, side: "bid" },
  { price: 0.65, size: 6120, side: "bid" },
  { price: 0.64, size: 2940, side: "bid" },
  { price: 0.63, size: 3870, side: "bid" },
  { price: 0.62, size: 1560, side: "bid" },
]

export const TRENDING_CHIPS: string[] = [
  "Fed cuts rates in March",
  "BTC > $150k by Q3",
  "GPT-6 ships this year",
  "Heat win the title",
  "Mars launch slips to 2027",
  "Tokyo hosts 2032 Games",
]

export type Capability = {
  label: string
  title: string
  body: string
}

export const CAPABILITIES: Capability[] = [
  {
    label: "CONSISTENCY",
    title: "Strong Consistency",
    body: "Every reader sees the same ledger at the same instant. No stale reads, no reconciliation jobs.",
  },
  {
    label: "SETTLEMENT",
    title: "Instant Settlement",
    body: "A fill and its money movement commit in one transaction. The position is final the moment it prints.",
  },
  {
    label: "TOPOLOGY",
    title: "Multi-Region Active-Active",
    body: "Write in Tokyo, write in Seoul, read the truth everywhere. No primary, no failover drill.",
  },
  {
    label: "OPERATIONS",
    title: "Zero-Ops Serverless",
    body: "No clusters to size, patch, or page on. Capacity scales with the order flow.",
  },
  {
    label: "MATCHING",
    title: "OCC-Aware Matching",
    body: "Optimistic concurrency lets matches race, then retries the loser. Throughput without locks.",
  },
  {
    label: "INTEGRITY",
    title: "No Double-Spend",
    body: "Balances move between distinct account rows. The same dollar can never settle twice.",
  },
]

export type Market = {
  category: string
  question: string
  yes: number
  volume: string
}

export const MARKETS: Market[] = [
  { category: "MACRO", question: "Fed cuts rates at the March meeting", yes: 0.62, volume: "$1.24M" },
  { category: "CRYPTO", question: "BTC closes above $150k before October", yes: 0.38, volume: "$3.91M" },
  { category: "AI", question: "A frontier lab ships GPT-6 this year", yes: 0.27, volume: "$842K" },
  { category: "SPORTS", question: "Heat win the championship", yes: 0.19, volume: "$2.07M" },
  { category: "SPACE", question: "Crewed Mars launch slips past 2027", yes: 0.74, volume: "$566K" },
  { category: "POLITICS", question: "Turnout exceeds the prior cycle", yes: 0.55, volume: "$1.88M" },
  { category: "WEATHER", question: "Category 4+ landfall this season", yes: 0.41, volume: "$430K" },
  { category: "TECH", question: "Major IPO prices above range", yes: 0.48, volume: "$1.12M" },
]
