import { animate, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue, type Variants } from "motion/react"
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export const EASE = [0.22, 1, 0.36, 1] as const

type Tag = "div" | "li" | "ul" | "ol" | "section" | "p" | "dl" | "article" | "figure" | "span"

const VIEWPORT = { once: true, margin: "0px 0px -12% 0px" } as const

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

type RevealProps = {
  as?: Tag
  delay?: number
  y?: number
  className?: string
  children?: ReactNode
} & Omit<ComponentProps<"div">, "ref" | "children" | "className" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">

/** Fades and lifts its content into place the first time it scrolls into view. */
export function Reveal({ as = "div", delay = 0, y = 22, className, children, ...rest }: RevealProps) {
  const Comp = motion[as] as typeof motion.div
  return (
    <Comp
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.75, ease: EASE, delay }}
      className={className}
      {...rest}
    >
      {children}
    </Comp>
  )
}

/** A group whose `StaggerItem` children reveal one after another. */
export function Stagger({
  as = "div",
  gap = 0.08,
  delay = 0,
  className,
  children,
  ...rest
}: RevealProps & { gap?: number }) {
  const Comp = motion[as] as typeof motion.div
  return (
    <Comp
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
      className={className}
      {...rest}
    >
      {children}
    </Comp>
  )
}

export function StaggerItem({ as = "div", className, children, ...rest }: RevealProps) {
  const Comp = motion[as] as typeof motion.div
  return (
    <Comp variants={item} className={className} {...rest}>
      {children}
    </Comp>
  )
}

/** Headline that rises in word by word on load, or when it scrolls into view. Screen readers get the plain text. */
export function SplitWords({
  text,
  className,
  delay = 0,
  stagger = 0.06,
  as = "h1",
  id,
  onView = false,
}: {
  text: string
  className?: string
  delay?: number
  stagger?: number
  as?: "h1" | "h2"
  id?: string
  onView?: boolean
}) {
  const Comp = motion[as]
  const words = text.split(" ")
  return (
    <Comp
      id={id}
      aria-label={text}
      className={className}
      initial="hidden"
      {...(onView ? { whileInView: "show", viewport: VIEWPORT } : { animate: "show" })}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] align-top -mb-[0.12em]">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "105%", opacity: 0 },
              show: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: EASE } },
            }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? "\u00a0" : null}
        </span>
      ))}
    </Comp>
  )
}

/**
  A paragraph that brightens word by word as it scrolls up the screen, so it
  reads in as you read it. Screen readers get the plain text.
*/
export function ScrollWords({ text, className, dim = 0.16 }: { text: string; className?: string; dim?: number }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.5"] })
  const words = text.split(" ")
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {reduce
          ? text
          : words.map((w, i) => (
              <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} dim={dim}>
                {w}
                {i < words.length - 1 ? " " : ""}
              </Word>
            ))}
      </span>
    </p>
  )
}

function Word({ progress, range, dim, children }: { progress: MotionValue<number>; range: [number, number]; dim: number; children: ReactNode }) {
  const opacity = useTransform(progress, range, [dim, 1])
  const y = useTransform(progress, range, [6, 0])
  return <motion.span style={{ opacity, y, display: "inline-block", whiteSpace: "pre" }}>{children}</motion.span>
}

/** Counts up to the number at the start of `value` ("600+", "3 regions") when it scrolls into view. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" })
  const reduce = useReducedMotion()
  const match = value.match(/^(\d+)(.*)$/)
  const target = match ? Number(match[1]) : 0
  const suffix = match ? match[2] : value
  const [n, setN] = useState(match && !reduce ? 0 : target)

  useEffect(() => {
    if (!inView || !match || reduce) return
    const controls = animate(0, target, {
      duration: target > 20 ? 1.6 : 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
    })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, target])

  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden="true">
        {match ? n : ""}
        {suffix}
      </span>
    </span>
  )
}

/**
 * Dark teal panel with the site's grid texture. The grid drifts slowly and a soft
 * light follows the pointer, so the panel feels alive without moving its content.
 */
export function GridPanel({
  className,
  gridMask = "radial-gradient(70% 90% at 70% 50%, #000, transparent)",
  children,
  as = "div",
  spotlight = true,
  ...rest
}: {
  className?: string
  gridMask?: string
  children?: ReactNode
  as?: "div" | "section"
  spotlight?: boolean
} & Omit<ComponentProps<"div">, "children" | "className">) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`)
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  const Comp = as
  return (
    <Comp
      onPointerMove={spotlight ? onMove : undefined}
      className={cn("panel-dark group/panel relative overflow-hidden text-paper", className)}
      {...rest}
    >
      <div
        aria-hidden="true"
        className="grid-teal animate-grid-drift pointer-events-none absolute inset-0"
        style={{ maskImage: gridMask, WebkitMaskImage: gridMask }}
      />
      {spotlight ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100"
          style={{
            background:
              "radial-gradient(420px circle at var(--mx, 70%) var(--my, 30%), rgba(88,166,166,0.16), transparent 70%)",
          }}
        />
      ) : null}
      {children}
    </Comp>
  )
}

/** Arrow that nudges right when its link (`group`) is hovered. */
export function Arrow({ className, down = false }: { className?: string; down?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block transition-transform duration-300 ease-[var(--ease-smooth)]",
        down ? "group-hover:translate-y-0.5" : "group-hover:translate-x-1",
        className,
      )}
    >
      {down ? "↓" : "→"}
    </span>
  )
}
