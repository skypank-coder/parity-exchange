"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import * as THREE from "three"

// Locked tokens — keep instrument-grade.
const LINE = "#232831"
const SIGNAL = "#e8b04b"
// Dot-grid Earth: --line is invisible on --ink, so use a faint but visible
// blue-gray for the sphere points (still quiet, still instrument-grade).
const DOT = "#5b6577"

const TOKYO: [number, number] = [35.7, 139.7]
const SEOUL: [number, number] = [37.6, 127.0]
const R = 1

function latLngToVec3(lat: number, lng: number, r = R): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lng + 180) * Math.PI) / 180
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  )
}

/** Great-circle interpolation between two unit vectors. */
function slerpVec(a: THREE.Vector3, b: THREE.Vector3, t: number): THREE.Vector3 {
  const dot = THREE.MathUtils.clamp(a.dot(b), -1, 1)
  const theta = Math.acos(dot) * t
  const rel = b.clone().sub(a.clone().multiplyScalar(a.dot(b)))
  if (rel.lengthSq() < 1e-8) return a.clone()
  rel.normalize()
  return a.clone().multiplyScalar(Math.cos(theta)).add(rel.multiplyScalar(Math.sin(theta)))
}

// ---- Dotted Earth (latitude-longitude grid, denser near equator) ----
function DottedEarth() {
  const positions = useMemo(() => {
    const pts: number[] = []
    for (let lat = -80; lat <= 80; lat += 6) {
      const circumference = Math.cos((lat * Math.PI) / 180)
      const count = Math.max(6, Math.round(60 * circumference))
      for (let i = 0; i < count; i++) {
        const lng = -180 + (360 * i) / count
        const v = latLngToVec3(lat, lng, R * 1.001)
        pts.push(v.x, v.y, v.z)
      }
    }
    return new Float32Array(pts)
  }, [])

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={DOT} size={0.021} sizeAttenuation transparent opacity={0.85} />
    </points>
  )
}

// ---- A region node: bright core + soft glow + pulsing ring ----
function RegionNode({ lat, lng }: { lat: number; lng: number }) {
  const pos = useMemo(() => latLngToVec3(lat, lng, R * 1.012), [lat, lng])
  const ringRef = useRef<THREE.Mesh>(null)

  // Orient the ring tangent to the sphere (normal pointing outward).
  useEffect(() => {
    ringRef.current?.lookAt(pos.clone().multiplyScalar(2))
  }, [pos])

  useFrame((state) => {
    const ring = ringRef.current
    if (!ring) return
    const t = (state.clock.elapsedTime % 2) / 2 // 0..1 every 2s
    const s = 1 + t * 2.4
    ring.scale.set(s, s, s)
    const mat = ring.material as THREE.MeshBasicMaterial
    mat.opacity = (1 - t) * 0.6
  })

  return (
    <group position={pos}>
      <mesh>
        <sphereGeometry args={[0.022, 16, 16]} />
        <meshBasicMaterial color={SIGNAL} />
      </mesh>
      {/* soft glow */}
      <mesh>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color={SIGNAL} transparent opacity={0.18} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* pulsing ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.03, 0.04, 32]} />
        <meshBasicMaterial color={SIGNAL} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

// ---- Settlement arc: a streak that travels A<->B, alternating each pass ----
function SettlementArc({ a, b, animate }: { a: THREE.Vector3; b: THREE.Vector3; animate: boolean }) {
  const headRef = useRef<THREE.Mesh>(null)
  const trail = useRef<THREE.Mesh[]>([])
  const state = useRef({ start: 0, dir: 1 })

  const TRAVEL = 1.0 // seconds in flight
  const INTERVAL = 1.5 // seconds between launches
  const BULGE = 0.28

  // Faint full arc, drawn once.
  const arcPositions = useMemo(() => {
    const segs = 64
    const out: number[] = []
    for (let i = 0; i <= segs; i++) {
      const t = i / segs
      const p = slerpVec(a, b, t).multiplyScalar(R * (1 + BULGE * Math.sin(Math.PI * t)))
      out.push(p.x, p.y, p.z)
    }
    return new Float32Array(out)
  }, [a, b])

  const pointAt = (t: number, dir: number) => {
    const tt = dir === 1 ? t : 1 - t
    return slerpVec(a, b, tt).multiplyScalar(R * (1 + BULGE * Math.sin(Math.PI * tt)))
  }

  useFrame((s) => {
    if (!animate) {
      headRef.current?.scale.setScalar(0)
      trail.current.forEach((m) => m?.scale.setScalar(0))
      return
    }
    if (state.current.start === 0) state.current.start = s.clock.elapsedTime
    const elapsed = s.clock.elapsedTime - state.current.start

    if (elapsed > INTERVAL) {
      state.current.start = s.clock.elapsedTime
      state.current.dir *= -1
      return
    }

    const inFlight = elapsed <= TRAVEL
    const t = Math.min(elapsed / TRAVEL, 1)
    const dir = state.current.dir

    if (headRef.current) {
      if (inFlight) {
        headRef.current.position.copy(pointAt(t, dir))
        headRef.current.scale.setScalar(1)
      } else {
        headRef.current.scale.setScalar(0)
      }
    }
    trail.current.forEach((m, i) => {
      if (!m) return
      const lag = (i + 1) * 0.06
      const tt = t - lag
      if (inFlight && tt > 0) {
        m.position.copy(pointAt(tt, dir))
        m.scale.setScalar(1 - (i + 1) * 0.22)
        ;(m.material as THREE.MeshBasicMaterial).opacity = 0.5 - i * 0.14
      } else {
        m.scale.setScalar(0)
      }
    })
  })

  return (
    <group>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[arcPositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={SIGNAL} transparent opacity={0.16} />
      </line>
      <mesh ref={headRef}>
        <sphereGeometry args={[0.018, 12, 12]} />
        <meshBasicMaterial color={SIGNAL} blending={THREE.AdditiveBlending} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) trail.current[i] = el
          }}
        >
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshBasicMaterial color={SIGNAL} transparent opacity={0.4} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  )
}

function World({ spin }: { spin: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const tokyo = useMemo(() => latLngToVec3(...TOKYO), [])
  const seoul = useMemo(() => latLngToVec3(...SEOUL), [])

  useFrame((_, delta) => {
    if (spin && groupRef.current) groupRef.current.rotation.y += delta * 0.08
  })

  return (
    <group ref={groupRef} rotation={[0.32, 0, 0.05]}>
      <DottedEarth />
      <RegionNode lat={TOKYO[0]} lng={TOKYO[1]} />
      <RegionNode lat={SEOUL[0]} lng={SEOUL[1]} />
      <SettlementArc a={tokyo} b={seoul} animate={spin} />
    </group>
  )
}

export default function GlobeScene() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(true)
  const [reduce, setReduce] = useState(false)

  // Respect prefers-reduced-motion (freeze rotation + arcs).
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => setReduce(mq.matches)
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  // Pause rendering when offscreen or tab hidden.
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    let inView = true
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      setActive(inView && !document.hidden)
    })
    io.observe(el)
    const onVis = () => setActive(inView && !document.hidden)
    document.addEventListener("visibilitychange", onVis)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [])

  const spin = active && !reduce

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0, 2.7], fov: 38 }}
        style={{ background: "transparent" }}
      >
        <World spin={spin} />
      </Canvas>
    </div>
  )
}
