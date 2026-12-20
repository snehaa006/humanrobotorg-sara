import { ChevronLeft, ChevronRight } from "lucide-react"
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * Apple-style gallery: cards scroll sideways with snap, the first card lines
 * up with the page content and the row bleeds off the right edge.
 */
export function Carousel({ children, label, className }: { children: ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }, [])

  useEffect(() => {
    update()
    const el = ref.current
    if (!el) return
    el.addEventListener("scroll", update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", update)
      ro.disconnect()
    }
  }, [update])

  const page = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const card = el.querySelector("li")
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * step, behavior: "smooth" })
  }

  return (
    <div className={cn("relative", className)}>
      <ul
        ref={ref}
        aria-label={label}
        className="no-scrollbar flex snap-x snap-mandatory scroll-pl-[max(1.25rem,calc((100vw-1120px)/2+2.5rem))] gap-5 overflow-x-auto overscroll-x-contain px-[max(1.25rem,calc((100vw-1120px)/2+2.5rem))] pb-4"
      >
        {children}
      </ul>
      <div className="container-apple mt-4 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => page(-1)}
          disabled={edges.start}
          aria-label="Previous"
          className="grid size-9 place-items-center rounded-full bg-mist-2 text-ink transition-opacity hover:bg-[#dcdce0] disabled:cursor-default disabled:opacity-40"
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => page(1)}
          disabled={edges.end}
          aria-label="Next"
          className="grid size-9 place-items-center rounded-full bg-mist-2 text-ink transition-opacity hover:bg-[#dcdce0] disabled:cursor-default disabled:opacity-40"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
    </div>
  )
}

export function CarouselItem({ children, className }: { children: ReactNode; className?: string }) {
  return <li className={cn("shrink-0 snap-start", className)}>{children}</li>
}
