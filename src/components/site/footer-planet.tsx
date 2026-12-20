import createGlobe, { type Globe as CobeGlobe } from "cobe"
import { useReducedMotion } from "motion/react"
import { type CSSProperties, useEffect, useRef } from "react"
import { corridorArcs, corridorMarkers, easeInOut, globeLook, phiFor } from "@/lib/globe-corridor"
import { cn } from "@/lib/utils"

const INTRO_MS = 3600
const THETA = 0.78 // centres the footer on the corridor's latitudes
const THETA_RANGE = [0.15, 1.35] // how far a drag can tip the globe
const FACING = phiFor(-34) // the North Atlantic: Boston on the left, London and Europe on the right
const SPIN = 0.000032 // radians per millisecond, about one turn every three minutes
type RGB = [number, number, number]

// The same dark globe as the Research page: near-black oceans and teal land
// that fades toward the rim.
const BRIGHTNESS = 3
const MARKERS = 0.5

// The footer as a box set into the page: the globe is its back wall, this
// far behind the footer's face, seen through this much perspective.
const DEPTH = 140
const PERSPECTIVE = 900

const ROUTE: RGB = [0.62, 0.45, 0.4] // the corridor arcs at rest
const PULSE: RGB = [1, 0.97, 0.93] // light travelling along them
const PULSE_MS = 2600 // one crossing
const PULSE_LENGTH = 0.22 // of the arc
const PULSE_EVERY = 5200 // between crossings on the same route

/** The corridor arcs in their resting colour, drawn up to `progress`. */
const routes = (progress: number) => corridorArcs(progress).map((arc) => ({ ...arc, color: ROUTE }))

/** A short bright pulse on each route, staggered so they never cross in step. */
function pulses(now: number) {
  return corridorArcs(1).flatMap((arc, i) => {
    const t = ((now + i * 1370) % PULSE_EVERY) / PULSE_MS
    if (t >= 1) return []
    const head = easeInOut(t) * (1 + PULSE_LENGTH)
    const from = Math.max(0, head - PULSE_LENGTH)
    const to = Math.min(1, head)
    return to - from > 0.01 ? [{ ...arc, color: PULSE, progress: [from, to] as [number, number] }] : []
  })
}

/** City markers breathing gently, each in its own time. */
const breathing = (now: number) =>
  corridorMarkers(MARKERS).map((marker, i) => ({ ...marker, size: marker.size * (1 + 0.22 * Math.sin(now / 620 + i * 1.7)) }))

/**
 * The globe for a footer of this size. Its disc is a touch larger than the
 * footer's diagonal, so the footer is a window onto the surface with the rim
 * just past its corners. cobe draws a radius of 0.4 × scale × height, and its
 * flat map is 2.51 × scale × height wide and 1.26 × scale × height tall.
 */
function place(w: number, h: number) {
  const radius = 0.505 * Math.hypot(w, h)
  return {
    radius,
    scale: radius / (0.4 * h),
    flatScale: 1.04 * Math.max(w / (2.513 * h), 1 / 1.2566),
  }
}

/** Where a drag starting on this element should be left to the element. */
const isControl = (target: EventTarget | null) =>
  target instanceof Element && target.closest("a, button, input, select, textarea, [role='button']") !== null

/**
 * The footer is the globe. On reaching it, the footer starts as a flat dotted
 * world map tipped back in perspective, stands up, and swells into the
 * surface of a globe while it spins. The arcs draw last and the globe settles
 * into a slow turn. Each page replays it; reduced motion shows it at rest.
 *
 * Drag anywhere on the footer but its links to spin the globe; it keeps the
 * momentum, then eases back to its tilt. With a mouse it also leans gently
 * toward the pointer.
 */
export function FooterPlanet({ className, replayKey }: { className?: string; replayKey?: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const shadeRef = useRef<HTMLDivElement>(null)
  const replayRef = useRef<() => void>(() => {})
  const reduce = useReducedMotion()

  useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const shade = shadeRef.current
    const surface = root?.parentElement
    if (!root || !stage || !shade || !surface) return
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
    let theta = THETA
    let visible = false
    let ratio = 0
    let raf = 0
    let last: number | null = null
    let introAt: number | null = null
    let introDone = !playIntro
    let globe: CobeGlobe | undefined

    // Dragging and leaning.
    let press: { id: number; x: number; y: number; at: number } | null = null
    let dragging = false
    let vPhi = 0 // radians per millisecond
    let vTheta = 0
    let lean = { x: 0, y: 0 } // where the pointer is, -0.5 to 0.5 across the footer
    let leanNow = { x: 0, y: 0 }

    try {
      globe = createGlobe(canvas, {
        ...globeLook,
        diffuse: 2.2,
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
        markers: corridorMarkers(playIntro ? 0 : MARKERS),
        arcs: playIntro ? [] : routes(1),
        arcWidth: 0.14,
        arcHeight: 0.2,
      })
    } catch {
      stage.replaceChildren()
      return // No WebGL: the footer stays a plain dark footer.
    }

    // The light and the rim, laid over the globe and sized to it.
    const sizeShade = () => root.style.setProperty("--globe-r", `${spot.radius.toFixed(1)}px`)
    sizeShade()
    surface.style.cursor = "grab"
    surface.style.touchAction = "pan-y"

    const render = () => globe?.update({ phi: phi + leanNow.x * 0.16, theta: theta + leanNow.y * 0.1 })

    /**
     * Looks into the box from where the reader is: the middle of the window,
     * moved toward the pointer. Scrolling changes the angle you look in at,
     * so the walls shift and the globe moves like something set back.
     */
    root.style.perspectiveOrigin = "50% 30%"
    const look = () => {
      const box = root.getBoundingClientRect()
      const x = box.width / 2 + leanNow.x * box.width * 0.5
      const y = window.innerHeight / 2 - box.top + leanNow.y * box.height * 0.5
      const clamped = Math.min(box.height * 1.8, Math.max(-box.height * 0.8, y))
      root.style.perspectiveOrigin = `${x.toFixed(1)}px ${clamped.toFixed(1)}px`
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
        mapBrightness: BRIGHTNESS + 1.4 * flare,
        markers: corridorMarkers(MARKERS * pop),
        // An arc with nothing drawn yet still leaves a sliver, so leave them out.
        arcs: draw > 0 ? routes(draw) : [],
      })
      const lie = 1 - stand
      stage.style.opacity = String(clamp01(t / 0.1))
      stage.style.transform =
        t >= 1 ? "" : `perspective(1200px) translateY(${(lie * 28).toFixed(2)}px) rotateX(${(lie * 42).toFixed(2)}deg)`
      shade.style.opacity = String(wrap)
    }

    const tick = (now: number) => {
      if (!globe) return
      const dt = last === null ? 16 : Math.min(64, now - last)
      last = now
      if (!introDone) {
        if (introAt === null && ratio >= 0.35) introAt = now
        if (introAt !== null) {
          const t = Math.min(1, (now - introAt) / INTRO_MS)
          introFrame(t)
          introDone = t >= 1
        }
      } else if (!reduce) {
        if (!dragging) {
          // Carry the throw, let it die away, and ease back to the resting tilt.
          const fade = Math.exp(-dt / 360)
          phi += SPIN * dt + vPhi * dt
          theta += vTheta * dt
          vPhi *= fade
          vTheta *= fade
          theta += (THETA - theta) * (1 - Math.exp(-dt / 1100))
        }
        const follow = 1 - Math.exp(-dt / 260)
        leanNow = {
          x: leanNow.x + (lean.x - leanNow.x) * follow,
          y: leanNow.y + (lean.y - leanNow.y) * follow,
        }
        render()
        globe.update({ arcs: [...routes(1), ...pulses(now)], markers: breathing(now) })
      }
      if (!reduce) look()
      if (visible && !(reduce && introDone)) raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        ratio = entry.intersectionRatio
        cancelAnimationFrame(raf)
        last = null
        if (visible) raf = requestAnimationFrame(tick)
      },
      { threshold: [0, 0.35, 0.7] },
    )
    io.observe(root)

    const ro = new ResizeObserver(() => {
      // While a page loads the footer can be hidden; keep the last real size.
      if (!canvas.offsetWidth || !canvas.offsetHeight) return
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      spot = place(w, h)
      sizeShade()
      globe?.update({ width: w, height: h })
      if (introDone) globe?.update({ scale: spot.scale })
    })
    ro.observe(canvas)

    const onDown = (e: PointerEvent) => {
      if (!introDone || e.button !== 0 || isControl(e.target)) return
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp }
      vPhi = 0
      vTheta = 0
      // A drag, not a text selection. Safari selects even when pointerdown is cancelled.
      if (e.pointerType === "mouse") e.preventDefault()
      surface.style.userSelect = "none"
      surface.style.webkitUserSelect = "none"
    }
    const onSelectStart = (e: Event) => {
      if (press) e.preventDefault()
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !dragging && !reduce) {
        const box = surface.getBoundingClientRect()
        lean = { x: (e.clientX - box.left) / box.width - 0.5, y: (e.clientY - box.top) / box.height - 0.5 }
      }
      if (!press || e.pointerId !== press.id) return
      const dx = e.clientX - press.x
      const dy = e.clientY - press.y
      if (!dragging) {
        if (Math.hypot(dx, dy) < 4) return
        dragging = true
        surface.setPointerCapture(e.pointerId)
        surface.style.cursor = "grabbing"
      }
      // Turn by as much as the surface under the pointer moved, so it follows the hand.
      const dPhi = dx / (spot.radius * Math.max(0.35, Math.cos(theta)))
      const dTheta = dy / spot.radius
      const elapsed = Math.max(8, e.timeStamp - press.at)
      phi += dPhi
      theta = Math.min(THETA_RANGE[1], Math.max(THETA_RANGE[0], theta + dTheta))
      vPhi = vPhi * 0.4 + (dPhi / elapsed) * 0.6
      vTheta = vTheta * 0.4 + (dTheta / elapsed) * 0.6
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp }
      if (reduce) render()
    }
    const onUp = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return
      const still = e.timeStamp - press.at
      press = null
      surface.style.userSelect = ""
      surface.style.webkitUserSelect = ""
      if (!dragging) return
      dragging = false
      surface.style.cursor = "grab"
      if (surface.hasPointerCapture(e.pointerId)) surface.releasePointerCapture(e.pointerId)
      // A pointer held still before letting go throws nothing.
      if (still > 90 || reduce) {
        vPhi = 0
        vTheta = 0
      }
    }
    const onLeave = () => {
      lean = { x: 0, y: 0 }
    }
    surface.addEventListener("pointerdown", onDown)
    surface.addEventListener("pointermove", onMove)
    surface.addEventListener("pointerup", onUp)
    surface.addEventListener("pointercancel", onUp)
    surface.addEventListener("pointerleave", onLeave)
    surface.addEventListener("selectstart", onSelectStart)

    if (playIntro) introFrame(0)

    replayRef.current = () => {
      if (!playIntro || introAt === null) return
      introAt = null
      introDone = false
      theta = THETA
      vPhi = 0
      vTheta = 0
      introFrame(0)
      cancelAnimationFrame(raf)
      last = null
      if (visible) raf = requestAnimationFrame(tick)
    }

    return () => {
      replayRef.current = () => {}
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      surface.removeEventListener("pointerdown", onDown)
      surface.removeEventListener("pointermove", onMove)
      surface.removeEventListener("pointerup", onUp)
      surface.removeEventListener("pointercancel", onUp)
      surface.removeEventListener("pointerleave", onLeave)
      surface.removeEventListener("selectstart", onSelectStart)
      surface.style.userSelect = ""
      surface.style.webkitUserSelect = ""
      surface.style.cursor = ""
      surface.style.touchAction = ""
      globe?.destroy()
      stage.replaceChildren()
      stage.style.transform = ""
      stage.style.opacity = ""
      shade.style.opacity = ""
    }
  }, [reduce])

  useEffect(() => {
    replayRef.current()
  }, [replayKey])

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn("pointer-events-none", className)}
      style={{ perspective: `${PERSPECTIVE}px` }}
    >
      <div className="absolute inset-0 [transform-style:preserve-3d]">
        {/* The back wall: the globe. It overhangs, so the walls always meet it. */}
        <div className="absolute -inset-12" style={{ transform: `translateZ(${-DEPTH}px)` }}>
          <div ref={stageRef} className="size-full origin-bottom will-change-transform" />
          {/* A faint light from the upper left, with the edge and the underside falling into shadow. */}
          <div
            ref={shadeRef}
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle calc(var(--globe-r) * 1.1) at 30% 18%, rgb(110 230 205 / 0.04), transparent 70%), radial-gradient(circle var(--globe-r) at 50% 50%, transparent 45%, rgb(2 6 6 / 0.5) 100%), linear-gradient(to bottom, transparent 62%, rgb(2 6 6 / 0.35))",
            }}
          />
        </div>
        {/* The four inner walls, from the footer's edges back to the globe. */}
        <div className="absolute inset-x-0 top-0" style={wall("top")} />
        <div className="absolute inset-x-0 bottom-0" style={wall("bottom")} />
        <div className="absolute inset-y-0 left-0" style={wall("left")} />
        <div className="absolute inset-y-0 right-0" style={wall("right")} />
      </div>
      {/*
        The opening's lip: a thin catch of light on the top edge, and the
        shadow the edges throw into the box.
      */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: [
            "inset 0 1px 0 rgb(255 255 255 / 0.08)",
            "inset 0 0 0 1px rgb(255 255 255 / 0.025)",
            "inset 0 30px 40px -22px rgb(0 0 0 / 0.8)",
            "inset 36px 0 52px -30px rgb(0 0 0 / 0.6)",
            "inset -36px 0 52px -30px rgb(0 0 0 / 0.6)",
            "inset 0 -28px 44px -26px rgb(0 0 0 / 0.5)",
            "inset 0 0 120px rgb(0 0 0 / 0.3)",
          ].join(", "),
        }}
      />
    </div>
  )
}

type Side = "top" | "bottom" | "left" | "right"

/**
 * One inner wall, hinged on the footer's edge and turned to run back into the
 * page. It is dark at the opening and catches a little of the globe's light
 * toward the back, with faint lines across it so the depth reads.
 */
function wall(side: Side): CSSProperties {
  const toBack = { top: "to bottom", bottom: "to top", left: "to right", right: "to left" }[side]
  const turn = { top: "rotateX(-90deg)", bottom: "rotateX(90deg)", left: "rotateY(90deg)", right: "rotateY(-90deg)" }[side]
  const across = side === "top" || side === "bottom"
  const along = across ? "to right" : "to bottom"
  return {
    [across ? "height" : "width"]: DEPTH,
    transformOrigin: side,
    transform: turn,
    backfaceVisibility: "hidden",
    background: [
      // Where the wall meets the globe.
      `linear-gradient(${toBack}, transparent calc(100% - 1px), rgb(110 230 205 / 0.22) calc(100% - 1px))`,
      // Rails running back into the page, and rungs across them.
      `repeating-linear-gradient(${along}, transparent 0 47px, rgb(110 230 205 / 0.07) 47px 48px)`,
      `repeating-linear-gradient(${toBack}, transparent 0 23px, rgb(110 230 205 / 0.06) 23px 24px)`,
      // Light from the globe reaching up the wall.
      `linear-gradient(${toBack}, transparent 35%, rgb(60 150 135 / 0.12))`,
      `linear-gradient(${toBack}, rgb(2 6 6), rgb(9 22 21))`,
    ].join(", "),
  }
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4
const easeOutBack = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2
