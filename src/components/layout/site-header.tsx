import { AnimatePresence, motion } from "motion/react"
import { useEffect, useId, useState } from "react"
import { createPortal } from "react-dom"
import { Link, NavLink, useLocation } from "react-router"
import { EASE } from "@/components/site/motion"
import { primaryNav } from "@/data/site"
import { cn } from "@/lib/utils"
import hrlIcon from "@/assets/images/hrl-icon.png"

export function SiteHeader() {
  const { pathname } = useLocation()
  const menuId = useId()
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : ""
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-rule bg-paper/85 backdrop-blur-md transition-shadow duration-300 supports-[backdrop-filter]:bg-paper/80",
        scrolled && "shadow-[0_8px_24px_-18px_rgba(15,29,28,0.35)]",
      )}
    >
      <div className="container-ihr flex items-center justify-between py-[14px] md:py-[18px]">
        <Link to="/" aria-label="Humane Robotics Labs home" className="group relative flex items-center gap-2.5 rounded-sm">
          <img
            src={hrlIcon}
            alt=""
            width={34}
            height={34}
            className="h-[34px] w-[34px] transition-transform duration-700 ease-[var(--ease-smooth)] group-hover:rotate-[180deg]"
          />
          <span className="text-[12.5px] font-semibold tracking-[0.16em] uppercase md:text-[13.5px]">Humane Robotics Labs</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {primaryNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "relative rounded-sm py-1 text-[14px] text-ink transition-colors hover:text-teal-text",
                  isActive && "font-semibold",
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active"
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[3px] h-[2px] rounded-full bg-teal"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
          <Link
            to="/contact"
            className="rounded-full bg-ink px-[18px] py-[9px] text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-dark-2 active:scale-[0.97]"
          >
            Get in touch
          </Link>
        </nav>

        <button
          type="button"
          className="relative -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          <span aria-hidden="true" className="relative block h-[14px] w-[22px]">
            <span
              className={cn(
                "absolute left-0 block h-[2px] w-full bg-ink transition-transform duration-300",
                open ? "top-[6px] rotate-45" : "top-0",
              )}
            />
            <span
              className={cn(
                "absolute left-0 block h-[2px] w-full bg-ink transition-transform duration-300",
                open ? "top-[6px] -rotate-45" : "top-[12px]",
              )}
            />
          </span>
        </button>
      </div>

      {createPortal(
        <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            className="fixed inset-0 z-40 overflow-y-auto bg-paper md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.25 }}
          >
            <motion.nav
              aria-label="Mobile"
              className="container-ihr pt-[calc(var(--header-h)+24px)] pb-12"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}
            >
              <ul className="m-0 list-none p-0">
                {primaryNav.map((item) => (
                  <motion.li
                    key={item.to}
                    className="border-b border-rule"
                    variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
                  >
                    <NavLink
                      to={item.to}
                      className={({ isActive }) => cn("block py-5 text-[24px] leading-none", isActive && "font-semibold")}
                    >
                      {item.label}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
              >
                <Link to="/contact" className="pill-ink mt-8 px-6!">
                  Get in touch
                </Link>
              </motion.div>
            </motion.nav>
          </motion.div>
        ) : null}
        </AnimatePresence>,
        document.body,
      )}
    </header>
  )
}
