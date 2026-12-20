import { AnimatePresence, motion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { EASE } from "@/components/site/motion"
import { report } from "@/data/site"

const KEY = "hrl-report-popup-seen"

/** The report announcement from the original home page, shown once per visit. */
export function ReportPopup() {
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (sessionStorage.getItem(KEY)) return
    const t = window.setTimeout(() => setOpen(true), 1400)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!open) return
    sessionStorage.setItem(KEY, "1")
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button
            type="button"
            aria-label="Close"
            tabIndex={-1}
            className="absolute inset-0 cursor-default bg-ink/45 backdrop-blur-[3px]"
            onClick={() => setOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-pop-title"
            className="panel-dark relative max-h-[calc(100svh-32px)] w-full max-w-[780px] overflow-y-auto rounded-[8px] border border-[rgba(88,166,166,.25)] text-paper shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] max-md:max-w-[360px]"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.2 } }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div
              aria-hidden="true"
              className="grid-teal animate-grid-drift pointer-events-none absolute inset-0"
              style={{ maskImage: "radial-gradient(80% 90% at 85% 10%,#000,transparent)" }}
            />
            <button
              ref={closeRef}
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="absolute top-3.5 right-3.5 z-[1] flex h-[34px] w-[34px] items-center justify-center rounded-[6px] border border-[rgba(242,242,242,.25)] text-[18px] leading-none text-paper transition-[background-color,transform] hover:rotate-90 hover:bg-[rgba(242,242,242,.1)] focus-visible:outline-teal-light"
            >
              ×
            </button>
            <div className="relative grid gap-6 p-6 pt-14 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-end md:gap-10 md:p-10">
              <div className="flex flex-col gap-3 md:gap-4">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-coral" />
                  </span>
                  <span className="eyebrow text-teal-light">Report · December 2026</span>
                </div>
                <h2 id="report-pop-title" className="m-0 text-[24px] leading-[1.08] font-semibold tracking-[-0.02em] text-pretty md:text-[30px]">
                  Get the Social Robots Landscape report
                </h2>
                <p className="m-0 text-[14px] leading-[1.55] text-pretty text-dark-text md:text-[15px]">{report.blurb}</p>
              </div>
              <div className="flex flex-col gap-5">
                <dl className="m-0 flex flex-col border-t border-[rgba(242,242,242,.14)]">
                  {report.dates.map((d, i) => (
                    <motion.div
                      key={d.label}
                      className="flex items-baseline justify-between gap-3 border-b border-[rgba(242,242,242,.14)] py-3 text-[14px]"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, ease: EASE, delay: 0.25 + i * 0.08 }}
                    >
                      <dt>{d.label}</dt>
                      <dd className="eyebrow m-0 text-teal-light">{d.date}</dd>
                    </motion.div>
                  ))}
                </dl>
                <Link
                  to="/research#report-access"
                  onClick={() => setOpen(false)}
                  className="group block rounded-[6px] bg-coral px-6 py-3.5 text-center text-[15px] font-semibold text-ink transition-colors hover:bg-coral-dark"
                >
                  Get the report <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
