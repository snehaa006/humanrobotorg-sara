import createGlobe, { type Globe as CobeGlobe } from "cobe"
import { useReducedMotion } from "motion/react"
import { useEffect, useRef } from "react"
import { corridorArcs, corridorMarkers, easeInOut, globeLook, phiFor } from "@/lib/globe-corridor"
import { cn } from "@/lib/utils"

const INTRO_MS = 3600
const THETA = 0.78 // centres the footer on the corridor's latitudes
const FACING = phiFor(-34) // the North Atlantic: Boston on the left, London and Europe on the right
const BRIGHTNESS = 0.45
// cobe darkens the surface by ten; this lands the oceans on the footer's ink.
const SURFACE = [0.75, 1.25, 1.2] as [number, number, number]

/**
 * The globe for a footer of this size. Its disc is a little larger than the
 * footer's diagonal, so the footer is a window onto the surface with no edge
 * of the globe in view. cobe draws a radius of 0.4 × scale × height, and its
 * flat map is 2.51 × scale × height wide and 1.26 × scale × height tall.
 */
function place(w: number, h: number) {
  const radius = 0.53 * Math.hypot(w, h)
  return {
    scale: radius / (0.4 * h),
    flatScale: 1.04 * Math.max(w / (2.513 * h), 1 / 1.2566),
  }
}

/**
 * The footer is the globe. On reaching it, the footer starts as a flat dotted
 * world map tipped back in perspective, stands up, and swells into the
 * surface of a globe while it spins. The arcs draw last and the globe settles
 * into a slow turn. Each page replays it; reduced motion shows it at rest.
 */
export function FooterPlanet({ className, replayKey }: { className?: string; replayKey?: string }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const replayRef = useRef<() => void>(() => {})
  const reduce = useReducedMotion()

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    // A fresh canvas for each globe: cobe wraps the canvas it is given, and
    // a WebGL context reused after destroy() draws nothing.
    const canvas = document.createElement("canvas")
    canvas.className = "block size-full"
    stage.append(canvas)

    const playIntro = !reduce
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = canvas.offsetWidth
    let h = canvas.offsetHeight
    let spot = place(w, h)
    let phi = FACING
    let visible = false
    let ratio = 0
    let raf = 0
    let introAt: number | null = null
    let introDone = !playIntro
    let globe: CobeGlobe | undefined

    try {
      globe = createGlobe(canvas, {
        ...globeLook,
        baseColor: SURFACE,
        diffuse: 1.2,
        opacity: 1,
        devicePixelRatio: dpr,
        width: w,
        height: h,
        phi,
        theta: playIntro ? 0 : THETA,
        // cobe indexes its dots in 15 bits: past 32767 the southern ones vanish.
        mapSamples: 32000,
        mapBrightness: BRIGHTNESS,
        scale: playIntro ? spot.flatScale : spot.scale,
        flatten: playIntro ? 1 : 0,
        markers: corridorMarkers(playIntro ? 0 : 0.36),
        arcs: playIntro ? [] : corridorArcs(1),
        arcWidth: 0.12,
        arcHeight: 0.06,
      })
    } catch {
      stage.replaceChildren()
      return // No WebGL: the footer stays a plain dark footer.
    }

    /** One frame of the entrance, t from 0 to 1. */
    const introFrame = (t: number) => {
      const stand = easeOutCubic(clamp01(t / 0.38))
      const wrap = easeInOut(clamp01((t - 0.1) / 0.55))
      const spin = 1 - easeOutQuart(clamp01((t - 0.04) / 0.96))
      const flare = Math.sin(Math.PI * clamp01((t - 0.36) / 0.5))
      const pop = easeOutBack(clamp01((t - 0.6) / 0.2))
      const draw = easeInOut(clamp01((t - 0.62) / 0.38))
      globe?.update({
        flatten: 1 - wrap,
        theta: THETA * wrap,
        phi: phi - spin * 2.6,
        // Grow on a log scale so the swell reads evenly from map to globe.
        scale: spot.flatScale * Math.exp(Math.log(spot.scale / spot.flatScale) * wrap),
        mapBrightness: BRIGHTNESS + 0.8 * flare,
        markers: corridorMarkers(0.36 * pop),
        // An arc with nothing drawn yet still leaves a sliver, so leave them out.
        arcs: draw > 0 ? corridorArcs(draw) : [],
      })
      const lie = 1 - stand
      stage.style.opacity = String(clamp01(t / 0.1))
      stage.style.transform =
        t >= 1 ? "" : `perspective(1200px) translateY(${(lie * 28).toFixed(2)}px) rotateX(${(lie * 42).toFixed(2)}deg)`
    }

    const tick = (now: number) => {
      if (!globe) return
      if (!introDone) {
        if (introAt === null && ratio >= 0.35) introAt = now
        if (introAt !== null) {
          const t = Math.min(1, (now - introAt) / INTRO_MS)
          introFrame(t)
          introDone = t >= 1
        }
      } else if (!reduce) {
        phi += 0.0005
        globe.update({ phi })
      }
      if (visible && !(reduce && introDone)) raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        ratio = entry.intersectionRatio
        cancelAnimationFrame(raf)
        if (visible) raf = requestAnimationFrame(tick)
      },
      { threshold: [0, 0.35, 0.7] },
    )
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      // While a page loads the footer can be hidden; keep the last real size.
      if (!canvas.offsetWidth || !canvas.offsetHeight) return
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      spot = place(w, h)
      globe?.update({ width: w, height: h })
      if (introDone) globe?.update({ scale: spot.scale })
    })
    ro.observe(canvas)

    if (playIntro) introFrame(0)

    replayRef.current = () => {
      if (!playIntro || introAt === null) return
      introAt = null
      introDone = false
      introFrame(0)
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(tick)
    }

    return () => {
      replayRef.current = () => {}
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      globe?.destroy()
      stage.replaceChildren()
      stage.style.transform = ""
      stage.style.opacity = ""
    }
  }, [reduce])

  useEffect(() => {
    replayRef.current()
  }, [replayKey])

  return (
    <div aria-hidden="true" className={cn("pointer-events-none", className)}>
      <div ref={stageRef} className="size-full origin-bottom will-change-transform" />
    </div>
  )
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4
const easeOutBack = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2
