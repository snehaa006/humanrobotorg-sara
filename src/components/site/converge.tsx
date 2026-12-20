import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import { useRef } from "react"
import { EASE } from "@/components/site/motion"
import { cn } from "@/lib/utils"

/**
 * Two copies of one picture, each clipped to one side of `split`. Moving them
 * apart and back together lets the human and the robot meet in the middle.
 */
function Halves({
  src,
  alt,
  split,
  left,
  right,
  className,
  imgClassName,
  width,
  height,
  priority,
}: {
  src: string
  alt: string
  split: number
  left: MotionValue<string> | string
  right: MotionValue<string> | string
  className?: string
  imgClassName?: string
  width: number
  height: number
  priority?: boolean
}) {
  const img = cn("absolute inset-0 h-full w-full select-none", imgClassName)
  return (
    <div className={cn("relative", className)} role="img" aria-label={alt}>
      <motion.img
        src={src}
        alt=""
        width={width}
        height={height}
        draggable={false}
        fetchPriority={priority ? "high" : undefined}
        className={img}
        style={{ x: left, clipPath: `inset(0 ${100 - split}% 0 0)` }}
      />
      <motion.img
        src={src}
        alt=""
        width={width}
        height={height}
        draggable={false}
        className={img}
        style={{ x: right, clipPath: `inset(0 0 0 ${split}%)` }}
      />
    </div>
  )
}

/**
 * The hero handshake: the two figures glide in from the sides and meet as the page
 * loads, then drift slowly as the page scrolls. Sized like the original: full-bleed
 * cover on desktop, a masked band on phones.
 */
export function HeroHandshake({ src }: { src: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"])
  const from = reduce ? "0%" : "4%"
  const img = "absolute inset-0 h-full w-full select-none object-cover object-center"

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
      <motion.div
        className="relative aspect-[4752/2652] w-full max-md:scale-[1.35] max-md:[mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_80%,transparent)] md:absolute md:inset-0 md:aspect-auto"
        style={reduce ? undefined : { y }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <motion.img
          src={src}
          alt=""
          width={3200}
          height={1786}
          draggable={false}
          fetchPriority="high"
          className={img}
          style={{ clipPath: "inset(0 50% 0 0)" }}
          initial={{ x: `-${from}` }}
          animate={{ x: "0%" }}
          transition={{ duration: 2.2, ease: EASE, delay: 0.1 }}
        />
        <motion.img
          src={src}
          alt=""
          width={3200}
          height={1786}
          draggable={false}
          className={img}
          style={{ clipPath: "inset(0 0 0 50%)" }}
          initial={{ x: from }}
          animate={{ x: "0%" }}
          transition={{ duration: 2.2, ease: EASE, delay: 0.1 }}
        />
      </motion.div>
    </div>
  )
}

/** The robot hand and the human hand close the gap between them as the picture scrolls into view. */
export function ReachingHands({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 0.55"] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })
  const left = useTransform(p, [0, 1], reduce ? ["0%", "0%"] : ["-9%", "0%"])
  const right = useTransform(p, [0, 1], reduce ? ["0%", "0%"] : ["9%", "0%"])
  const opacity = useTransform(p, [0, 0.4], reduce ? [1, 1] : [0.2, 1])

  return (
    <motion.div ref={ref} className={cn("relative", className)} style={{ opacity }}>
      <Halves
        src={src}
        alt={alt}
        split={50.5}
        left={left}
        right={right}
        width={2400}
        height={1340}
        className="h-full w-full"
        imgClassName="object-cover"
      />
    </motion.div>
  )
}
