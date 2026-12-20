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

const THETA = 0.32
const SCALE = 1.08
const BRIGHTNESS = 3.2
const INTRO_MS = 3600

type GlobeProps = {
  className?: string
  /** Play the map-to-globe entrance the first time it scrolls into view. */
  intro?: boolean
  /** Changing this replays the entrance (the footer passes the route). */
  replayKey?: string
}

/**
 * The East–West corridor: a slowly turning dotted globe with arcs from
 * Boston and Tokyo, where the team works, to the places it studies.
 * Drag to turn it. It pauses off-screen and stays still for reduced motion.
 *
 * With `intro`, it first appears as a flat dotted map lying back in
 * perspective, stands up, wraps itself into the globe while spinning, then
 * draws its arcs and settles into the slow turn.
 */
export function Globe({ className, intro = false, replayKey }: GlobeProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const replayRef = useRef<() => void>(() => {})
  const reduce = useReducedMotion()

  useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!root || !stage || !canvas) return

    const playIntro = intro && !reduce
    let globe: CobeGlobe | undefined
    let width = canvas.offsetWidth
    let phi = phiFor(160)
    let drag: number | null = null
    let dragDelta = 0
    let visible = false
    let ratio = 0
    let raf = 0
    let progress = 0
    let introAt: number | null = null
    let introDone = !playIntro
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const markers = (k: number) => [
      { location: BOSTON, size: 0.07 * k, color: coral },
      { location: TOKYO, size: 0.07 * k, color: coral },
      { location: SEOUL, size: 0.04 * k, color: teal },
      { location: SF, size: 0.04 * k, color: teal },
      { location: NYC, size: 0.035 * k, color: teal },
      { location: LONDON, size: 0.04 * k, color: teal },
    ]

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
        theta: playIntro ? 0 : THETA,
        dark: 1,
        diffuse: 2.4,
        mapSamples: 22000,
        mapBrightness: BRIGHTNESS,
        mapBaseBrightness: 0.02,
        baseColor: [0.2, 0.3, 0.28],
        markerColor: coral,
        glowColor: [0.06, 0.16, 0.15],
        scale: SCALE,
        flatten: playIntro ? 1 : 0,
        markers: markers(playIntro ? 0 : 1),
        arcs: arcs(reduce ? 1 : 0),
        arcWidth: 0.55,
        arcHeight: 0.38,
        markerElevation: 0.01,
        opacity: 0.92,
      })
    } catch {
      return // No WebGL: the section still reads fine without the globe.
    }

    /** One frame of the entrance, t from 0 to 1. */
    const introFrame = (t: number) => {
      const stand = easeOutCubic(clamp01(t / 0.42))
      const wrap = easeInOut(clamp01((t - 0.16) / 0.44))
      const spin = 1 - easeOutQuart(clamp01((t - 0.05) / 0.95))
      const flare = Math.sin(Math.PI * clamp01((t - 0.38) / 0.5))
      const pop = easeOutBack(clamp01((t - 0.55) / 0.25))
      const draw = easeInOut(clamp01((t - 0.62) / 0.38))
      globe?.update({
        flatten: 1 - wrap,
        theta: THETA * wrap,
        phi: phi + dragDelta - spin * 3.6,
        scale: SCALE * (0.84 + 0.16 * wrap),
        mapBrightness: BRIGHTNESS + 3.4 * flare,
        markers: markers(pop),
        arcs: arcs(draw),
      })
      const lie = 1 - stand
      stage.style.setProperty("--wrap", wrap.toFixed(3))
      // Fade the canvas edge so the glow has no square rim; open it up while
      // the flat map is wider than the circle.
      const open = (1 - wrap) * 60
      canvas.style.maskImage = `radial-gradient(closest-side, #000 ${86 + open}%, transparent ${100 + open}%)`
      stage.style.opacity = String(clamp01(t / 0.12))
      stage.style.transform =
        t >= 1
          ? ""
          : `perspective(900px) translateY(${(lie * 48).toFixed(2)}px) rotateX(${(lie * 66).toFixed(2)}deg) scale(${(0.9 + 0.1 * stand).toFixed(4)})`
    }

    const tick = (now: number) => {
      if (!globe) return
      if (!introDone) {
        if (introAt === null && ratio >= 0.45) introAt = now
        if (introAt !== null) {
          const t = Math.min(1, (now - introAt) / INTRO_MS)
          introFrame(t)
          if (t >= 1) {
            introDone = true
            progress = 1
          }
        }
      } else {
        if (drag === null && !reduce) phi += 0.0022
        if (progress < 1 && visible) progress = Math.min(1, progress + 0.008)
        globe.update({ phi: phi + dragDelta, arcs: arcs(reduce ? 1 : easeInOut(progress)) })
      }
      if (visible) raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        ratio = entry.intersectionRatio
        cancelAnimationFrame(raf)
        if (visible) raf = requestAnimationFrame(tick)
      },
      { threshold: [0, 0.45, 0.8] },
    )
    io.observe(root)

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

    if (playIntro) {
      introFrame(0)
      canvas.style.opacity = "1"
    } else {
      requestAnimationFrame(() => (canvas.style.opacity = "1"))
    }

    replayRef.current = () => {
      if (!playIntro || introAt === null) return
      introAt = null
      introDone = false
      progress = 0
      introFrame(0)
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(tick)
    }

    return () => {
      replayRef.current = () => {}
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      globe?.destroy()
      stage.style.transform = ""
      stage.style.opacity = ""
      stage.style.removeProperty("--wrap")
    }
  }, [reduce, intro])

  useEffect(() => {
    replayRef.current()
  }, [replayKey])

  return (
    <div ref={rootRef} className={cn("relative aspect-square w-full", className)}>
      <div ref={stageRef} className={cn("relative size-full", intro && "will-change-transform")}>
        {intro && (
          <div
            aria-hidden="true"
            style={{ opacity: "var(--wrap, 1)" }}
            className="pointer-events-none absolute inset-[9%] rounded-full shadow-[0_0_70px_6px_rgba(88,166,166,0.16),inset_0_0_40px_rgba(88,166,166,0.08)]"
          />
        )}
        <canvas
          ref={canvasRef}
          aria-label="A globe with arcs linking Boston and Tokyo to Seoul, San Francisco and London"
          role="img"
          className={cn(
            "size-full touch-pan-y cursor-grab opacity-0 transition-opacity duration-1000 [contain:layout_paint_size]",
            intro && "[mask-image:radial-gradient(closest-side,#000_86%,transparent_100%)]",
          )}
        />
      </div>
    </div>
  )
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4
const easeOutBack = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2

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
