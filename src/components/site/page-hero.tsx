import { motion } from "motion/react"
import type { ReactNode } from "react"
import { Link } from "react-router"
import { EASE, SplitWords } from "@/components/site/motion"
import { cn } from "@/lib/utils"

type Jump = { href: string; label: string }
type Crumb = { to: string; label: string }

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE, delay },
})

/** Inner-page header from the original site: breadcrumb, label, title, lede and jump links. */
export function PageHero({
  crumb,
  trail = [],
  eyebrow,
  title,
  lede,
  jumps,
  className,
  children,
}: {
  crumb?: string
  /** Links between Home and the current page, for nested pages. */
  trail?: Crumb[]
  eyebrow: string
  title: string
  lede?: ReactNode
  jumps?: Jump[]
  className?: string
  children?: ReactNode
}) {
  return (
    <section
      aria-labelledby="page-title"
      className={cn("relative overflow-hidden border-b border-rule bg-[linear-gradient(180deg,#F2F2F2_0%,#fff_100%)]", className)}
    >
      <div className="container-ihr relative py-14 md:py-20">
        {crumb ? (
          <motion.nav aria-label="Breadcrumb" className="mb-6" {...fade(0)}>
            <ol className="m-0 flex flex-wrap items-center gap-2 p-0 text-[13px] text-ink-2">
              <li className="flex items-center gap-2">
                <Link to="/" className="hover:text-teal-text">
                  Home
                </Link>
              </li>
              {trail.map((c) => (
                <li key={c.to} className="flex items-center gap-2">
                  <span aria-hidden="true">/</span>
                  <Link to={c.to} className="hover:text-teal-text">
                    {c.label}
                  </Link>
                </li>
              ))}
              <li className="flex min-w-0 items-center gap-2">
                <span aria-hidden="true">/</span>
                <span aria-current="page" className="truncate">
                  {crumb}
                </span>
              </li>
            </ol>
          </motion.nav>
        ) : null}
        <motion.p className="eyebrow m-0 mb-4 text-teal-text" {...fade(0.05)}>
          {eyebrow}
        </motion.p>
        <SplitWords
          id="page-title"
          text={title}
          delay={0.1}
          className="m-0 max-w-[760px] text-[38px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[52px]"
        />
        {lede ? (
          <motion.p className="mt-5 mb-0 max-w-[640px] text-[17px] leading-[1.5] text-ink-2 md:text-[18px]" {...fade(0.3)}>
            {lede}
          </motion.p>
        ) : null}
        {jumps?.length ? (
          <motion.nav aria-label="Jump to section" className="mt-7" {...fade(0.4)}>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {jumps.map((j) => (
                <li key={j.href}>
                  <a href={j.href} className="jump-pill">
                    {j.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
        {children}
      </div>
    </section>
  )
}

/** Section label + heading used across the site ("01 — Published research"). */
export function SectionHead({
  eyebrow,
  title,
  id,
  tone = "teal",
  className,
  titleClassName,
}: {
  eyebrow?: string
  title: ReactNode
  id?: string
  tone?: "teal" | "light"
  className?: string
  titleClassName?: string
}) {
  return (
    <div className={className}>
      {eyebrow ? (
        <p className={cn("eyebrow m-0 mb-3.5", tone === "light" ? "text-teal-light" : "text-teal-text")}>{eyebrow}</p>
      ) : null}
      <h2
        id={id}
        className={cn("m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.01em] md:text-[34px]", titleClassName)}
      >
        {title}
      </h2>
    </div>
  )
}
