import { motion, useReducedMotion } from "motion/react"
import { useState } from "react"
import glassArc from "@/assets/images/glass-arc.webp"
import hands from "@/assets/images/hands.webp"
import { EASE, Reveal } from "@/components/site/motion"
import type { Essay } from "@/data/work"
import { cn } from "@/lib/utils"

/** Picture behind each essay's card, in order, with the part of it the card shows. */
const ART = [
  { src: glassArc, at: "74% 40%" },
  { src: hands, at: "50% 55%" },
]

const pad = (n: number) => String(n).padStart(2, "0")

/** A small arrow pointing up and to the right, for links that leave the site. */
function OutArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M5 11 L11 5 M6 5 H11 V10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Chevron({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("size-3.5", back && "rotate-180")} aria-hidden="true">
      <path d="M3 8 H12.5 M8.5 4 L12.5 8 L8.5 12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
  The journal as a short deck of picture cards beside the section's heading.
  The essay in front stands taller; the arrows, or the numbers at the top
  left, bring the next one forward, and the cards slide past each other.
*/
export function EssayCards({
  essays,
  id,
  eyebrow,
  title,
  note,
}: {
  essays: Essay[]
  id: string
  eyebrow: string
  title: string
  note: string
}) {
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  const n = essays.length
  const order = essays.map((_, k) => (active + k) % n)
  const go = (step: number) => setActive((a) => (a + step + n) % n)
  const ease = { duration: reduce ? 0 : 0.75, ease: EASE }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] lg:gap-14">
      <Reveal className="flex flex-col justify-between gap-10 lg:py-1">
        <div>
          {/* Which essay is in front, and a way to pick another. */}
          <div className="flex items-center gap-4">
            <span className="grid h-8 min-w-11 place-items-center rounded-full bg-white px-3 text-[12px] font-semibold text-ink ring-1 ring-rule-strong">
              {pad(active + 1)}
            </span>
            <span className="relative h-px flex-1 bg-rule-strong">
              <motion.span
                className="absolute inset-y-0 left-0 block bg-teal"
                initial={false}
                animate={{ width: `${((active + 1) / n) * 100}%` }}
                transition={ease}
              />
            </span>
            <span className="flex gap-2.5">
              {essays.map((e, i) => (
                <button
                  key={e.href}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show essay ${i + 1}`}
                  aria-pressed={i === active}
                  className={cn(
                    "cursor-pointer text-[13px] italic transition-colors",
                    i === active ? "text-teal-text" : "text-placeholder hover:text-ink",
                  )}
                >
                  {pad(i + 1)}
                </button>
              ))}
            </span>
          </div>
          <p className="mt-6 mb-0 max-w-[34ch] text-[14px] leading-[1.55] text-ink-2">{note}</p>
        </div>
        <div>
          <p className="eyebrow m-0 mb-3.5 text-teal-text">{eyebrow}</p>
          <h2 id={id} className="m-0 text-[34px] leading-[1.05] font-semibold tracking-[-0.025em] md:text-[46px]">
            {title}
          </h2>
        </div>
      </Reveal>

      <Reveal delay={0.1} className="relative pb-16 md:pb-0">
        <ul className="m-0 flex list-none items-start gap-4 overflow-hidden p-0 md:h-[470px]">
          {order.map((i, slot) => {
            const e = essays[i]
            const art = ART[i % ART.length]
            const front = slot === 0
            return (
              <motion.li
                key={e.href}
                layout={reduce ? false : "position"}
                transition={ease}
                initial={false}
                animate={{ height: front ? 470 : 400 }}
                className="relative w-[84%] shrink-0 md:w-[calc(50%-8px)]"
              >
                <a
                  href={e.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] bg-dark p-5 text-white md:p-6"
                >
                  <img
                    src={art.src}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.07]"
                    style={{ objectPosition: art.at }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,29,28,0.78)_0%,rgba(15,29,28,0.22)_34%,rgba(15,29,28,0.3)_52%,rgba(15,29,28,0.94)_100%)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 -bottom-6 text-[124px] leading-none font-light tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.2px_rgba(255,255,255,0.45)] md:text-[140px]"
                  >
                    {pad(i + 1)}
                  </span>

                  <div className="relative flex justify-between gap-3">
                    <p className="eyebrow m-0 text-white/85">Substack · Essay</p>
                    <p className="eyebrow m-0 text-white/70">{e.author}</p>
                  </div>

                  <div className="relative">
                    <h3 className="m-0 max-w-[20ch] text-[22px] leading-[1.12] font-semibold tracking-[-0.015em] md:text-[26px]">{e.title}</h3>
                    <p className="mt-2 mb-0 line-clamp-3 max-w-[34ch] text-[12.5px] leading-[1.5] text-white/72">{e.excerpt}</p>
                    <span className="mt-5 inline-flex items-center gap-3 rounded-full bg-white/14 py-1.5 pr-1.5 pl-4 text-[13px] font-medium ring-1 ring-white/25 backdrop-blur-md transition-colors duration-300 group-hover:bg-white/24">
                      Read
                      <span className="grid size-7 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45">
                        <OutArrow className="size-3.5" />
                      </span>
                    </span>
                  </div>
                </a>
              </motion.li>
            )
          })}
        </ul>

        {/* Under the card waiting behind, as in a deck. */}
        <div className="absolute right-0 bottom-0 flex justify-end gap-2 md:bottom-3.5 md:w-[calc(50%-8px)] md:justify-center">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous essay"
            className="grid size-10 cursor-pointer place-items-center rounded-full bg-white text-ink ring-1 ring-rule-strong transition-[transform,background-color] duration-200 hover:bg-paper active:scale-95"
          >
            <Chevron back />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next essay"
            className="grid size-10 cursor-pointer place-items-center rounded-full bg-ink text-white transition-[transform,background-color] duration-200 hover:bg-[#1d3a38] active:scale-95"
          >
            <Chevron />
          </button>
        </div>
      </Reveal>
    </div>
  )
}
