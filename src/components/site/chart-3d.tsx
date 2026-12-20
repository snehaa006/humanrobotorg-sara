import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "motion/react"
import { useRef, useState, type MouseEventHandler, type PointerEvent } from "react"
import baseSm from "@/assets/images/report-3d/base-1600.webp"
import base from "@/assets/images/report-3d/base.webp"
import dataSm from "@/assets/images/report-3d/data-1600.webp"
import data from "@/assets/images/report-3d/data.webp"
import plotSm from "@/assets/images/report-3d/plot-1600.webp"
import plot from "@/assets/images/report-3d/plot.webp"
import shadowA from "@/assets/images/report-3d/shadow-a.webp"
import shadowB from "@/assets/images/report-3d/shadow-b.webp"
import sideSm from "@/assets/images/report-3d/side-1600.webp"
import side from "@/assets/images/report-3d/side.webp"
import { cn } from "@/lib/utils"

/* The report chart, split into depth layers that line up pixel for pixel
   when flat. Each layer is pushed forward with translateZ and scaled back by
   the same perspective factor, so with no tilt the chart looks exactly like
   the original page; tilting it shows the depth.

   Browsers rasterise layers inside a perspective a little soft, so the 3D
   scene only runs while something moves it (scrolling in or out, or the
   pointer). Once it comes to rest it swaps back to plain flat images, which
   look identical and stay sharp for reading. */

const PERSPECTIVE = 1600

// Small screens get the 1600px set: a 3200px texture squeezed onto a phone
// aliases once it is transformed in 3D.
const srcSet = (sm: string, lg: string) => `${sm} 1600w, ${lg} 3200w`
const SIZES = "(min-width: 1280px) 1200px, 94vw"

type Layer = { src: string; srcSet?: string; z: number; shadow?: boolean }

const layers: Layer[] = [
  { src: shadowA, z: 1, shadow: true },
  { src: plot, srcSet: srcSet(plotSm, plot), z: 18 },
  { src: shadowB, z: 38, shadow: true },
  { src: side, srcSet: srcSet(sideSm, side), z: 30 },
  { src: data, srcSet: srcSet(dataSm, data), z: 46 },
]

function depthTransform(z: number) {
  return (m: number) => {
    const d = z * m
    return `translateZ(${d.toFixed(2)}px) scale(${((PERSPECTIVE - d) / PERSPECTIVE).toFixed(5)})`
  }
}

function DepthLayer({
  src,
  srcSet,
  z,
  shadow,
  depth,
  live,
}: Layer & { depth: MotionValue<number>; live: boolean }) {
  const transform = useTransform(depth, depthTransform(z))
  const opacity = useTransform(depth, [0, 1], [0, 1])
  return (
    <motion.img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? SIZES : undefined}
      alt=""
      aria-hidden
      draggable={false}
      decoding="async"
      style={{ transform: live ? transform : "none", opacity: shadow ? opacity : 1 }}
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    />
  )
}

export function Chart3D({
  href,
  alt,
  onOpen,
}: {
  href: string
  alt: string
  onOpen: MouseEventHandler<HTMLAnchorElement>
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const reduce = useReducedMotion()

  // Scroll: tipped back and spread apart as it rises into view, flat while
  // it sits mid-screen, tipping away again as it leaves.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const scrollTilt = useTransform(scrollYProgress, [0, 0.35, 0.65, 1], [22, 0, 0, -12])
  const scrollDepth = useTransform(scrollYProgress, [0, 0.35, 0.65, 1], [1.9, 1, 1, 1.4])

  // Pointer: the card follows the cursor, and the layers spread on hover.
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const hover = useMotionValue(0)
  const feel = { stiffness: 150, damping: 20, mass: 0.6 }
  const tiltX = useSpring(useTransform(py, (v) => v * -8), feel)
  const tiltY = useSpring(useTransform(px, (v) => v * 9), feel)
  const lift = useSpring(hover, { stiffness: 120, damping: 18 })

  const rotateX = useTransform(() => scrollTilt.get() + tiltX.get())
  const depth = useTransform(() => scrollDepth.get() + lift.get() * 0.7)
  const flat = useMotionValue(0)

  const [moving, setMoving] = useState(false)
  function settle() {
    const p = scrollYProgress.get()
    setMoving(
      p < 0.35 ||
        p > 0.65 ||
        hover.get() > 0 ||
        lift.get() > 0.001 ||
        Math.abs(tiltX.get()) > 0.01 ||
        Math.abs(tiltY.get()) > 0.01,
    )
  }
  useMotionValueEvent(scrollYProgress, "change", settle)
  useMotionValueEvent(hover, "change", settle)
  useMotionValueEvent(lift, "change", settle)
  useMotionValueEvent(tiltX, "change", settle)
  useMotionValueEvent(tiltY, "change", settle)
  const live = moving && !reduce

  const glareX = useTransform(px, (v) => 50 + v * 40)
  const glareY = useTransform(py, (v) => 50 + v * 40)
  const glare = useMotionTemplate`radial-gradient(900px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.42), rgba(255,255,255,0) 55%)`
  const glareOpacity = useTransform(lift, [0, 1], [0, 1])
  const glareTransform = useTransform(depth, depthTransform(60))

  function track(e: PointerEvent<HTMLAnchorElement>) {
    if (reduce || e.pointerType === "touch") return
    const r = e.currentTarget.getBoundingClientRect()
    px.set(((e.clientX - r.left) / r.width - 0.5) * 2)
    py.set(((e.clientY - r.top) / r.height - 0.5) * 2)
    hover.set(1)
  }
  function release() {
    px.set(0)
    py.set(0)
    hover.set(0)
  }

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onOpen}
      onPointerMove={track}
      onPointerLeave={release}
      style={{ perspective: PERSPECTIVE }}
      className="block cursor-zoom-in rounded-panel outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      <motion.div
        style={live ? { rotateX, rotateY: tiltY } : { rotateX: 0, rotateY: 0 }}
        className={cn(
          "relative aspect-[5/2] rounded-panel border border-rule-strong bg-[#fbf7f4] shadow-panel",
          live && "will-change-transform [transform-style:preserve-3d]",
        )}
      >
        <img
          src={base}
          srcSet={srcSet(baseSm, base)}
          sizes={SIZES}
          alt={alt}
          width={3200}
          height={1280}
          draggable={false}
          className="absolute inset-0 h-full w-full select-none rounded-panel"
        />
        {layers.map((layer) => (
          <DepthLayer key={layer.src} {...layer} depth={reduce ? flat : depth} live={live} />
        ))}
        {live && (
          <motion.div
            aria-hidden
            style={{ background: glare, opacity: glareOpacity, transform: glareTransform }}
            className="pointer-events-none absolute inset-0 rounded-panel"
          />
        )}
      </motion.div>
    </a>
  )
}
