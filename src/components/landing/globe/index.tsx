"use client"

import dynamic from "next/dynamic"

// ssr:false so Three.js never runs during SSR/build — it stays purely client.
const GlobeScene = dynamic(() => import("./globe-scene"), {
  ssr: false,
  loading: () => null,
})

export function Globe() {
  return <GlobeScene />
}
