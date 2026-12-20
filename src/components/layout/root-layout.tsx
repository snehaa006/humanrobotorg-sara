import { motion, MotionConfig } from "motion/react"
import { useEffect } from "react"
import { Outlet, ScrollRestoration, useLocation } from "react-router"
import { Toaster } from "@/components/ui/sonner"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"

/** Scrolls to `#hash` targets after navigation, waiting for lazy pages to render. */
function HashScroller() {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    let frame = 0
    const seek = () => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: tries === 0 ? "auto" : "smooth", block: "start" })
      else if (tries++ < 40) frame = requestAnimationFrame(seek)
    }
    frame = requestAnimationFrame(seek)
    return () => cancelAnimationFrame(frame)
  }, [hash, pathname])
  return null
}

export function RootLayout() {
  const { pathname } = useLocation()
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader />
        <motion.main
          key={pathname}
          id="main"
          tabIndex={-1}
          className="flex-1 outline-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <Outlet />
        </motion.main>
        <SiteFooter />
        <Toaster position="bottom-center" />
        <ScrollRestoration getKey={(location) => location.pathname} />
        <HashScroller />
      </div>
    </MotionConfig>
  )
}
