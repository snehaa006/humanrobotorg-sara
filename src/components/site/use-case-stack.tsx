import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"
import { useRef, useState } from "react"
import { Link } from "react-router"
import { EASE } from "@/components/site/motion"
import { cn } from "@/lib/utils"
import { RobotScene } from "./robot-scenes"
import { SCENES } from "./scene-meta"

type UseCase = { title: string; text: string }

/**
  The use cases as a deck of cards that stack as you scroll: each one pins
  under the header and the next slides up over it, while the ones beneath
  ease back. Scrolling up lifts them off again in reverse.
*/
export function UseCaseStack({ items }: { items: UseCase[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  return (
    <ol ref={ref} className="m-0 list-none p-0">
      {items.map((item, i) => (
        <Card key={item.title} item={item} index={i} total={items.length} progress={scrollYProgress} />
      ))}
    </ol>
  )
}

/**
  A scene in a rounded frame with a glass label and a round play/pause
  button whose ring fills once per loop. It plays while on screen, from the
  top each time it comes back, unless paused or covered by the next card.
*/
function Stage({ index, covered }: { index: number; covered: boolean }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 }) && !covered
  const [paused, setPaused] = useState(false)
  const [epoch, setEpoch] = useState(0)
  const [wasInView, setWasInView] = useState(inView)
  // Coming back into view restarts the scene (state adjusted during render, not in an effect).
  if (inView !== wasInView) {
    setWasInView(inView)
    if (inView) setEpoch(epoch + 1)
  }
  const playing = inView && !paused && !reduce
  const { dur, mode } = SCENES[index % SCENES.length]

  return (
    <div ref={ref} className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-white ring-1 ring-rule md:aspect-auto md:min-h-0">
      <RobotScene index={index} playing={playing} epoch={epoch} className="absolute inset-0 h-full w-full" />
      <span className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-white/70 py-1.5 pr-3.5 pl-3 text-[12px] font-semibold text-ink shadow-[0_6px_18px_-10px_rgba(15,29,28,0.4)] ring-1 ring-black/5 backdrop-blur-xl md:top-4 md:left-4">
        <span className={cn("size-1.5 rounded-full bg-teal", playing && "animate-pulse")} />
        Unit {String(index + 1).padStart(2, "0")}
        <span className="font-medium text-ink-2">{mode}</span>
      </span>
      {!reduce && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play animation" : "Pause animation"}
          className="absolute right-3 bottom-3 grid size-11 cursor-pointer place-items-center rounded-full bg-white/70 text-ink shadow-[0_8px_22px_-10px_rgba(15,29,28,0.45)] ring-1 ring-black/5 backdrop-blur-xl transition-[transform,background-color] duration-200 hover:scale-105 hover:bg-white/90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal md:right-4 md:bottom-4"
        >
          <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(19,32,31,0.1)" strokeWidth="2" />
            <circle
              key={epoch}
              cx="22"
              cy="22"
              r="18"
              fill="none"
              stroke="#3b8c84"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="113.1"
              strokeDashoffset="113.1"
              style={{ animation: `scene-ring ${dur}s linear infinite`, animationPlayState: playing ? "running" : "paused" }}
            />
          </svg>
          {paused ? (
            <svg viewBox="0 0 16 16" className="relative ml-0.5 size-3.5" aria-hidden="true">
              <path d="M4 2.6 C4 1.8 4.9 1.3 5.6 1.8 L13.2 7.1 C13.8 7.5 13.8 8.5 13.2 8.9 L5.6 14.2 C4.9 14.7 4 14.2 4 13.4 Z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="relative size-3.5" aria-hidden="true">
              <rect x="3.5" y="2" width="3" height="12" rx="1.2" fill="currentColor" />
              <rect x="9.5" y="2" width="3" height="12" rx="1.2" fill="currentColor" />
            </svg>
          )}
        </button>
      )}
    </div>
  )
}

function Card({ item, index, total, progress }: { item: UseCase; index: number; total: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion()
  const last = total - 1
  const settled = index / last
  const scale = useTransform(progress, [settled, 1], [1, 1 - (last - index) * 0.05])
  const shade = useTransform(progress, [settled, Math.min(1, (index + 1) / last)], [0, index === last ? 0 : 1])
  // Once the next card has all but covered this one, its scene stops drawing.
  const [covered, setCovered] = useState(false)
  useMotionValueEvent(progress, "change", (v) => setCovered(index < last && v > (index + 0.9) / last))
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { amount: 0.6 },
    transition: { duration: 0.8, ease: EASE, delay },
  })

  return (
    <li
      className="sticky flex h-[calc(100svh-var(--header-h))] items-start last:h-auto"
      style={{ top: "var(--header-h)", paddingTop: `calc(3vh + ${index * 18}px)` }}
    >
      <motion.article
        style={reduce ? undefined : { scale }}
        className={cn(
          "relative flex w-full origin-top flex-col-reverse gap-3 overflow-hidden md:h-[min(600px,calc(100svh-var(--header-h)-3vh-84px))]",
          "rounded-panel border border-rule bg-paper p-3 shadow-[0_-1px_0_rgba(255,255,255,.8),0_34px_60px_-44px_rgba(15,29,28,.55)]",
          "md:grid md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] md:gap-4 md:p-4",
        )}
      >
        <div className="flex shrink-0 flex-col justify-between gap-5 px-3 pt-1 pb-3 md:px-6 md:py-6">
          <motion.p {...(reduce ? {} : rise(0))} className="eyebrow m-0 text-teal-text max-md:hidden">
            {String(index + 1).padStart(2, "0")}
            <span className="text-placeholder"> / {String(total).padStart(2, "0")}</span>
          </motion.p>
          <div>
            <motion.h3
              {...(reduce ? {} : rise(0.05))}
              className="m-0 text-[24px] leading-[1.08] font-semibold tracking-[-0.02em] md:text-[38px]"
            >
              {item.title}
            </motion.h3>
            <motion.p {...(reduce ? {} : rise(0.14))} className="m-0 mt-3 max-w-[36ch] text-[15px] leading-[1.5] text-ink-2 md:mt-4 md:text-[17px]">
              {item.text}
            </motion.p>
            <motion.div {...(reduce ? {} : rise(0.22))} className="mt-5 flex flex-wrap items-center gap-2.5 md:mt-7">
              <Link
                to="/contact"
                className="rounded-full bg-teal px-5 py-2.5 text-[14px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_18px_-10px_rgba(59,140,132,0.9)] transition-[background-color,transform] duration-200 hover:bg-[#337871] active:scale-[0.97]"
              >
                Get in touch
              </Link>
              <a
                href="#how-it-works"
                className="group inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-[14px] font-medium text-teal-text ring-1 ring-teal/35 transition-[background-color,transform] duration-200 hover:bg-teal/[0.06] active:scale-[0.97]"
              >
                How it works
                <svg viewBox="0 0 16 16" className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
                  <path d="M6 3.5 L10.5 8 L6 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </motion.div>
          </div>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: total }, (_, k) => (
              <span key={k} className={cn("h-1 rounded-full", k === index ? "w-8 bg-teal" : "w-4 bg-rule-strong")} />
            ))}
            <span className="eyebrow ml-2 text-teal-text md:hidden">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
        </div>
        <Stage index={index} covered={covered} />
        {!reduce && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: shade }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[rgba(19,32,31,0.07)]"
          />
        )}
      </motion.article>
    </li>
  )
}
