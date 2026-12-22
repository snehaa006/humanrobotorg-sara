import { motion, useInView, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { EASE } from "@/components/site/motion"
import { cn } from "@/lib/utils"

type Step = { title: string; text: string }

/**
  A numbered list that walks through its steps one at a time: the current
  step opens with a large teal number and its text, the others fold down to
  their titles with their numbers half hidden. It moves on by itself while on
  screen, pauses under the pointer or keyboard focus, and any step can be
  opened by clicking it.
*/
export function StepList({ steps, seconds = 3.6, className }: { steps: Step[]; seconds?: number; className?: string }) {
  const [active, setActive] = useState(0)
  const [held, setHeld] = useState(false)
  const ref = useRef<HTMLOListElement>(null)
  const inView = useInView(ref, { amount: 0.5 })
  const reduce = useReducedMotion()
  const running = inView && !held && !reduce

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setActive((a) => (a + 1) % steps.length), seconds * 1000)
    return () => clearTimeout(t)
  }, [running, active, seconds, steps.length])

  return (
    <ol
      ref={ref}
      className={cn("m-0 list-none overflow-hidden rounded-panel border border-rule-strong bg-white p-0", className)}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
    >
      {steps.map((s, i) => {
        const on = i === active
        return (
          <li key={s.title} className={cn(i > 0 && "border-t border-rule-strong")}>
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setActive(i)}
              className="grid w-full cursor-pointer grid-cols-[64px_minmax(0,1fr)] items-start gap-4 px-5 text-left md:grid-cols-[120px_minmax(0,1fr)] md:gap-6 md:px-8"
            >
              {/* The number: whole when open, its top half peeking out when folded. */}
              <motion.span
                aria-hidden="true"
                className="block overflow-hidden pt-4"
                initial={false}
                animate={{ height: on ? (reduce ? "auto" : 128) : 58 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <motion.span
                  className="block text-[60px] leading-[0.9] font-medium tracking-[-0.05em] tabular-nums md:text-[96px]"
                  initial={false}
                  animate={{ color: on ? "#3b8c84" : "#d2d8d7", y: on ? 0 : 4 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  {String(i + 1).padStart(2, "0")}
                </motion.span>
              </motion.span>
              <span className="block min-w-0 py-5 md:py-6">
                <motion.span
                  className="block text-[18px] leading-[1.25] font-semibold md:text-[21px]"
                  initial={false}
                  animate={{ color: on ? "#13201f" : "#3f4d4c" }}
                >
                  {s.title}
                </motion.span>
                <motion.span
                  className="block overflow-hidden"
                  initial={false}
                  animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }}
                  transition={{ duration: 0.55, ease: EASE }}
                >
                  <span className="block pt-2 text-[15px] leading-[1.5] text-ink-2 md:text-[16px]">{s.text}</span>
                  <span className={cn("mt-4 block h-[3px] w-full max-w-[220px] overflow-hidden rounded-full bg-rule", reduce && "hidden")}>
                    {on && running && (
                      <motion.span
                        key={active}
                        className="block h-full origin-left rounded-full bg-teal"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: seconds, ease: "linear" }}
                      />
                    )}
                  </span>
                </motion.span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
