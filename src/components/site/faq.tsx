import { AnimatePresence, motion } from "motion/react"
import { useId, useState, type ReactNode } from "react"
import { EASE, Stagger, StaggerItem } from "@/components/site/motion"
import { cn } from "@/lib/utils"

export type FaqItem = { q: string; a: ReactNode }

/** The original site's "+" question list, with a smooth open and close. */
export function FaqList({ items, className }: { items: FaqItem[]; className?: string }) {
  return (
    <Stagger gap={0.06} className={cn("border-t border-rule-strong", className)}>
      {items.map((item) => (
        <StaggerItem key={item.q}>
          <FaqRow item={item} />
        </StaggerItem>
      ))}
    </Stagger>
  )
}

function FaqRow({ item }: { item: FaqItem }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="border-b border-rule-strong">
      <h3 className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="group flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] font-semibold transition-colors hover:text-teal-text"
        >
          {item.q}
          <span
            aria-hidden="true"
            className={cn(
              "text-[22px] leading-none font-normal text-teal-text transition-transform duration-300 ease-[var(--ease-smooth)]",
              open && "rotate-45",
            )}
          >
            +
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={id}
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="m-0 max-w-[620px] pb-5 text-[15px] leading-[1.55] text-ink-2">{item.a}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
