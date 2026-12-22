import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"
import { useRef } from "react"
import { EASE } from "@/components/site/motion"
import { cn } from "@/lib/utils"
import { RobotScene } from "./robot-scenes"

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

function Card({ item, index, total, progress }: { item: UseCase; index: number; total: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion()
  const last = total - 1
  const settled = index / last
  const scale = useTransform(progress, [settled, 1], [1, 1 - (last - index) * 0.05])
  const shade = useTransform(progress, [settled, Math.min(1, (index + 1) / last)], [0, index === last ? 0 : 1])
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
        <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] bg-[#eef5f4] md:aspect-auto md:min-h-0">
          <RobotScene index={index} className="absolute inset-0 h-full w-full" />
        </div>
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
