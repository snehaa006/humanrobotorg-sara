import createGlobe, { type Globe as CobeGlobe } from "cobe"
import { useReducedMotion } from "motion/react"
import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const BOSTON: [number, number] = [42.36, -71.06]
const TOKYO: [number, number] = [35.68, 139.69]
const SEOUL: [number, number] = [37.57, 126.98]
const SF: [number, number] = [37.77, -122.42]
const NYC: [number, number] = [40.71, -74.0]
const LONDON: [number, number] = [51.51, -0.13]

const coral: [number, number, number] = [0.95, 0.62, 0.52]
const peach: [number, number, number] = [0.98, 0.76, 0.66]
const teal: [number, number, number] = [0.35, 0.65, 0.65]

/** Longitude → cobe’s phi, so we can start the globe facing a given city. */
const phiFor = (lon: number) => Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2)

/**
 * The East–West corridor: a slowly turning dotted globe with arcs from
 * Boston and Tokyo, where the team works, to the places it studies.
 * Drag to turn it. It pauses off-screen and stays still for reduced motion.
 */
export function Globe({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let globe: CobeGlobe | undefined
    let width = canvas.offsetWidth
    let phi = phiFor(160)
    let drag: number | null = null
    let dragDelta = 0
    let visible = false
    let raf = 0
    let progress = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const arcs = (p: number) => [
      { from: BOSTON, to: TOKYO, color: peach, progress: p },
      { from: TOKYO, to: SEOUL, color: peach, progress: p },
      { from: BOSTON, to: LONDON, color: peach, progress: p },
      { from: TOKYO, to: SF, color: peach, progress: p },
      { from: SEOUL, to: NYC, color: coral, progress: p },
    ]

    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: width * dpr,
        height: width * dpr,
        phi,
        theta: 0.32,
        dark: 1,
        diffuse: 2.4,
        mapSamples: 22000,
        mapBrightness: 3.2,
        mapBaseBrightness: 0.02,
        baseColor: [0.2, 0.3, 0.28],
        markerColor: coral,
        glowColor: [0.06, 0.16, 0.15],
        scale: 1.08,
        markers: [
          { location: BOSTON, size: 0.07, color: coral },
          { location: TOKYO, size: 0.07, color: coral },
          { location: SEOUL, size: 0.04, color: teal },
          { location: SF, size: 0.04, color: teal },
          { location: NYC, size: 0.035, color: teal },
          { location: LONDON, size: 0.04, color: teal },
        ],
        arcs: arcs(reduce ? 1 : 0),
        arcWidth: 0.55,
        arcHeight: 0.38,
        markerElevation: 0.01,
        opacity: 0.92,
      })
    } catch {
      return // No WebGL: the section still reads fine without the globe.
    }

    const tick = () => {
      if (!globe) return
      if (drag === null && !reduce) phi += 0.0022
      if (progress < 1 && visible) progress = Math.min(1, progress + 0.008)
      globe.update({ phi: phi + dragDelta, arcs: arcs(reduce ? 1 : easeInOut(progress)) })
      if (visible) raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(tick)
    })
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      width = canvas.offsetWidth
      globe?.update({ width: width * dpr, height: width * dpr })
    })
    ro.observe(canvas)

    const down = (e: PointerEvent) => {
      drag = e.clientX - dragDelta * 220
      canvas.style.cursor = "grabbing"
    }
    const move = (e: PointerEvent) => {
      if (drag !== null) {
        dragDelta = (e.clientX - drag) / 220
        if (!visible || reduce) globe?.update({ phi: phi + dragDelta })
      }
    }
    const up = () => {
      drag = null
      canvas.style.cursor = "grab"
    }
    canvas.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)

    requestAnimationFrame(() => (canvas.style.opacity = "1"))

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      globe?.destroy()
    }
  }, [reduce])

  return (
    <div className={cn("relative aspect-square w-full", className)}>
      <canvas
        ref={canvasRef}
        aria-label="A globe with arcs linking Boston and Tokyo to Seoul, San Francisco and London"
        role="img"
        className={cn("size-full touch-pan-y cursor-grab opacity-0 transition-opacity duration-1000 [contain:layout_paint_size]")}
      />
    </div>
  )
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}

/** The globe on its dark rounded panel, as used on Home and Research. */
export function GlobePanel() {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-panel bg-[radial-gradient(80%_80%_at_50%_50%,#10201e_0%,#071010_80%)] shadow-panel">
      <Globe className="absolute inset-[4%] w-auto" />
    </div>
  )
}
