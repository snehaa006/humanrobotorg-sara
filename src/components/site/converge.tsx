import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import { useRef } from "react"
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
