import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import { useEffect, useRef } from "react"
import figures from "@/assets/images/library-figures.webp"
import shelves from "@/assets/images/library-shelves.webp"
import { EASE } from "@/components/site/motion"

const clamp = (v: number) => Math.max(-1, Math.min(1, v))

/**
  The library picture in depth: the shelves sit far back and the reader, the
  ladder and the robot holding it stand well in front, so the scene turns
  like a diorama. It follows the pointer, and drifts slowly on its own when
  the pointer is still. A still, flat picture when motion is reduced.
*/
export function LibraryScene() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 50, damping: 15, mass: 0.9 })
  const sy = useSpring(py, { stiffness: 50, damping: 15, mass: 0.9 })
  const rotateY = useTransform(sx, [-1, 1], [-16, 16])
  const rotateX = useTransform(sy, [-1, 1], [5, -5])
  const backX = useTransform(sx, [-1, 1], [14, -14])
  const frontX = useTransform(sx, [-1, 1], [-12, 12])
  const frontY = useTransform(sy, [-1, 1], [-4, 3])
  const shadowX = useTransform(sx, [-1, 1], [10, -10])
  const touched = useRef(-1e9)

  useEffect(() => {
    if (reduce) return
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !ref.current) return
      const r = ref.current.getBoundingClientRect()
      px.set(clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)))
      py.set(clamp((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)))
      touched.current = performance.now()
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => window.removeEventListener("pointermove", move)
  }, [reduce, px, py])

  // With the pointer still for a moment, the scene sways gently by itself.
  useAnimationFrame((t) => {
    if (reduce || !inView || performance.now() - touched.current < 2200) return
    px.set(Math.sin(t / 2600) * 0.6)
    py.set(Math.sin(t / 3900) * 0.35)
  })

  const box = "relative mx-auto aspect-square h-[280px] max-w-full md:h-[400px]"
  const layer = "absolute inset-0 h-full w-full object-contain object-bottom select-none"

  if (reduce)
    return (
      <div className={box}>
        <img src={shelves} alt="" className={`hero-mask ${layer}`} />
        <img src={figures} alt="A person reads atop a ladder held steady by a robot" className={layer} />
      </div>
    )

  return (
    <motion.div
      ref={ref}
      className={`${box} [perspective:1100px]`}
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.2, ease: EASE, delay: 0.15 }}
    >
      <motion.div className="absolute inset-0 origin-[50%_92%] [transform-style:preserve-3d]" style={{ rotateX, rotateY }}>
        <motion.img
          src={shelves}
          alt=""
          draggable={false}
          className={`hero-mask ${layer} will-change-transform`}
          style={{ x: backX, z: -90, scale: 1.14 }}
        />
        <motion.span
          aria-hidden="true"
          className="absolute bottom-[4%] left-[46%] h-[7%] w-[44%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(15,29,28,0.2),transparent)] will-change-transform"
          style={{ x: shadowX, z: 0 }}
        />
        <motion.img
          src={figures}
          alt="A person reads atop a ladder held steady by a robot"
          draggable={false}
          className={`${layer} drop-shadow-[0_22px_22px_rgba(15,29,28,0.16)] will-change-transform`}
          style={{ x: frontX, y: frontY, z: 70 }}
        />
      </motion.div>
    </motion.div>
  )
}
