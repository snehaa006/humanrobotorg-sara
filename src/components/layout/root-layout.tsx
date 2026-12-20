import { MotionConfig } from "motion/react"
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { Outlet, ScrollRestoration, useLocation } from "react-router"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SearchContext } from "./search-context"
import { SiteFooter } from "./site-footer"
import { Ribbon, SiteNav } from "./site-nav"

// The search index includes every glossary entry, so it loads on first use.
const CommandMenu = lazy(() => import("./command-menu").then((m) => ({ default: m.CommandMenu })))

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
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchUsed, setSearchUsed] = useState(false)
  const open = useCallback(() => {
    setSearchUsed(true)
    setSearchOpen(true)
  }, [])
  const ctx = useMemo(() => ({ open }), [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setSearchUsed(true)
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={300}>
        <SearchContext.Provider value={ctx}>
          <a
            href="#main"
            className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to content
          </a>
          <Ribbon />
          <SiteNav />
          <main id="main" tabIndex={-1} className="outline-none">
            <Outlet />
          </main>
          <SiteFooter />
          {searchUsed && (
            <Suspense fallback={null}>
              <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} />
            </Suspense>
          )}
          <Toaster position="bottom-center" />
          <ScrollRestoration getKey={(location) => location.pathname} />
          <HashScroller />
        </SearchContext.Provider>
      </TooltipProvider>
    </MotionConfig>
  )
}
