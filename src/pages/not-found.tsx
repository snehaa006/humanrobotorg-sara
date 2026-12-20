import { motion } from "motion/react"
import { Link } from "react-router"
import { EASE, GridPanel } from "@/components/site/motion"
import { usePageMeta } from "@/lib/seo"

/** 404 for unknown routes, and for dynamic routes whose slug doesn’t match anything. */
export default function NotFoundPage({
  what = "page",
  back = { to: "/", label: "Go to the home page" },
}: {
  what?: string
  back?: { to: string; label: string }
}) {
  usePageMeta("Not found")

  return (
    <section className="bg-paper">
      <div className="container-ihr py-14 md:py-20">
        <GridPanel className="rounded-panel px-7 py-16 shadow-panel sm:px-12 md:py-24">
          <div className="relative max-w-[620px]">
            <motion.p
              className="m-0 text-[96px] leading-none font-semibold tracking-[-0.04em] text-teal-light md:text-[140px]"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              404
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
            >
              <h1 className="mt-4 mb-3 text-[32px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[40px]">
                This {what} doesn’t exist.
              </h1>
              <p className="m-0 max-w-[480px] leading-[1.5] text-dark-text">
                The link may be old or mistyped. Head back, or get in touch and we will point you to it.
              </p>
              <div className="mt-8 flex flex-wrap gap-2.5">
                <Link to={back.to} className="pill-coral">
                  {back.label}
                </Link>
                <Link to="/contact" className="pill-outline-light">
                  Get in touch
                </Link>
              </div>
            </motion.div>
          </div>
        </GridPanel>
      </div>
    </section>
  )
}
