import createGlobe, { type Globe as CobeGlobe } from "cobe"
import { useReducedMotion } from "motion/react"
import { useEffect, useRef } from "react"
import { corridorArcs, corridorMarkers, easeInOut, globeLook, phiFor } from "@/lib/globe-corridor"
import { cn } from "@/lib/utils"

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

    try {
      // cobe multiplies width and height by devicePixelRatio itself.
      globe = createGlobe(canvas, {
        ...globeLook,
        devicePixelRatio: dpr,
        width,
        height: width,
        phi,
        theta: 0.32,
        mapSamples: 22000,
        mapBrightness: 3.2,
        scale: 1.08,
        markers: corridorMarkers(),
        arcs: corridorArcs(reduce ? 1 : 0),
        arcWidth: 0.55,
        arcHeight: 0.38,
      })
    } catch {
      return // No WebGL: the section still reads fine without the globe.
    }

    const tick = () => {
      if (!globe) return
      if (drag === null && !reduce) phi += 0.0022
      if (progress < 1 && visible) progress = Math.min(1, progress + 0.008)
      globe.update({ phi: phi + dragDelta, arcs: corridorArcs(reduce ? 1 : easeInOut(progress)) })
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
      globe?.update({ width, height: width })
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

/** The globe on its dark rounded panel, as used on Home and Research. */
export function GlobePanel() {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-panel bg-[radial-gradient(80%_80%_at_50%_50%,#10201e_0%,#071010_80%)] shadow-panel">
      <Globe className="absolute inset-[4%] w-auto" />
    </div>
  )
}
