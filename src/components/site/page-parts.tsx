import { motion } from "motion/react"
import { type ReactNode, useEffect, useState } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { Faq } from "@/data/faq"
import { cn } from "@/lib/utils"

/** Opening block for inner pages: page name, a headline, one sentence. */
export function PageHeader({
  eyebrow,
  title,
  lede,
  children,
  align = "left",
  className,
}: {
  eyebrow: string
  title: ReactNode
  lede?: ReactNode
  children?: ReactNode
  align?: "left" | "center"
  className?: string
}) {
  return (
    <header className={cn("container-apple pt-16 pb-14 md:pt-24 md:pb-20", align === "center" && "text-center", className)}>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.28, 0.11, 0.32, 1] }}
      >
        <p className="text-kicker text-ink-2">{eyebrow}</p>
        <h1 className={cn("text-headline mt-3 max-w-[18ch] text-balance", align === "center" && "mx-auto")}>{title}</h1>
        {lede && (
          <p className={cn("text-lede mt-6 max-w-2xl text-pretty text-ink-2", align === "center" && "mx-auto")}>{lede}</p>
        )}
        {children}
      </motion.div>
    </header>
  )
}

export function FaqList({ items, className }: { items: Faq[]; className?: string }) {
  return (
    <Accordion type="single" collapsible className={cn("border-t border-hairline", className)}>
      {items.map((f) => (
        <AccordionItem key={f.q} value={f.q} className="border-b border-hairline">
          <AccordionTrigger>{f.q}</AccordionTrigger>
          <AccordionContent>
            <p>{f.a}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

/**
 * Apple’s product “local nav”: a second sticky bar with the page name and
 * its sections. The current section is tracked as you scroll.
 */
export function LocalNav({ title, items }: { title: string; items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit) setActive(hit.target.id)
      },
      { rootMargin: "-120px 0px -60% 0px" },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items])

  return (
    <nav aria-label={`${title} sections`} className="glass sticky top-13 z-40 border-b border-black/5">
      <div className="container-apple flex h-12 items-center gap-6">
        <p className="hidden shrink-0 text-[17px] font-semibold tracking-[-0.02em] sm:block">{title}</p>
        <ul className="no-scrollbar -mx-2 flex flex-1 items-center gap-1 overflow-x-auto sm:justify-end">
          {items.map((i) => (
            <li key={i.id} className="shrink-0">
              <a
                href={`#${i.id}`}
                aria-current={active === i.id ? "true" : undefined}
                className={cn(
                  "block rounded-full px-3 py-1.5 text-[13px] transition-colors",
                  active === i.id ? "bg-ink text-white" : "text-ink-2 hover:text-ink",
                )}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
