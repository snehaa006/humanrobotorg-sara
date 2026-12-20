import { Menu, Search, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"
import { Link, NavLink, useLocation } from "react-router"
import { Logo } from "@/components/site/brand"
import { Button } from "@/components/ui/button"
import { primaryNav, report, site } from "@/data/site"
import { cn } from "@/lib/utils"
import { useSearch } from "./search-context"

export function Ribbon() {
  return (
    <div className="bg-mist text-center text-[13px] leading-5 text-ink-2">
      <p className="container-apple py-2.5">
        <span className="hidden sm:inline">{report.title} report: 62 robots made to live and work around people. </span>
        <span className="sm:hidden">New: {report.title} report. </span>
        <Link to="/research#report" className="text-robot underline-offset-4 hover:underline">
          Get the report
        </Link>
      </p>
    </div>
  )
}

export function SiteNav() {
  const { open: openSearch } = useSearch()
  const { pathname } = useLocation()
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const menuOpen = openOn === pathname
  const setMenuOpen = (open: boolean | ((v: boolean) => boolean)) =>
    setOpenOn((prev) => {
      const next = typeof open === "function" ? open(prev === pathname) : open
      return next ? pathname : null
    })
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : ""
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow] duration-500",
        menuOpen ? "bg-white" : "glass",
        scrolled && !menuOpen && "shadow-[0_1px_0_0_rgb(0_0_0/0.08)]",
      )}
    >
      <nav aria-label="Main" className="container-wide flex h-13 items-center gap-6">
        <Logo />

        <ul className="mx-auto hidden items-center gap-1 lg:flex">
          {primaryNav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-3 py-1.5 text-[13px] tracking-[-0.01em] transition-colors",
                    isActive ? "text-ink" : "text-ink-2 hover:text-ink",
                  )
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <Button
            variant="ghost"
            size="icon-pill"
            onClick={openSearch}
            aria-label="Search the site"
            aria-keyshortcuts="Meta+K Control+K"
            className="size-9 text-ink-2 hover:bg-black/5 hover:text-ink"
          >
            <Search className="size-[17px]" />
          </Button>
          <Button asChild variant="human" size="pill-sm" className="hidden sm:inline-flex">
            <Link to="/contact">Get in touch</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon-pill"
            className="size-9 text-ink hover:bg-black/5 lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            className="fixed inset-x-0 top-13 bottom-0 overflow-y-auto bg-white lg:hidden"
          >
            <motion.ul
              className="container-apple pt-6 pb-16"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.035, delayChildren: 0.05 } } }}
            >
              {[{ label: "Home", to: "/" }, ...primaryNav, { label: "Contact", to: "/contact" }].map((item) => (
                <motion.li
                  key={item.to}
                  variants={{ hidden: { opacity: 0, y: -8 }, show: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.45, ease: [0.28, 0.11, 0.32, 1] }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn("block py-2.5 text-[28px] font-semibold tracking-[-0.03em]", isActive ? "text-ink" : "text-ink/80")
                    }
                  >
                    {item.label}
                  </NavLink>
                </motion.li>
              ))}
              <motion.li
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
                className="mt-8 border-t border-hairline pt-6 text-[15px] text-ink-2"
              >
                <a href={`mailto:${site.email}`} className="text-robot">
                  {site.email}
                </a>
                <p className="mt-1">{site.locations}</p>
              </motion.li>
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
