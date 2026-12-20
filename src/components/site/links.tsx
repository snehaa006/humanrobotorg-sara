import { ArrowUpRight, ChevronRight } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"
import { cn } from "@/lib/utils"

const isExternal = (to: string) => /^(https?:|mailto:|tel:)/.test(to)

/**
 * Apple’s “Learn more ›” link. Internal routes get a chevron; links that
 * leave the site get an arrow pointing out, so people know what happens.
 */
export function ChevronLink({
  to,
  children,
  className,
  tone = "robot",
}: {
  to: string
  children: ReactNode
  className?: string
  tone?: "robot" | "light" | "ink"
}) {
  const external = isExternal(to)
  const classes = cn(
    "group inline-flex items-center gap-0.5 rounded-sm text-[17px] font-normal tracking-[-0.015em] underline-offset-4 hover:underline",
    tone === "robot" && "text-robot",
    tone === "light" && "text-robot-bright",
    tone === "ink" && "text-ink",
    className,
  )
  const icon = external && !to.startsWith("mailto:") ? (
    <ArrowUpRight className="size-[0.9em] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
  ) : (
    <ChevronRight className="size-[0.95em] translate-y-px transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
  )

  if (external) {
    return (
      <a href={to} className={classes} {...(to.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
        {children}
        {icon}
        {to.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    )
  }
  return (
    <Link to={to} className={classes}>
      {children}
      {icon}
    </Link>
  )
}

/** A plain anchor that opens off-site links in a new tab with the right rel. */
export function SmartLink({ to, className, children, ...rest }: { to: string; className?: string; children: ReactNode } & Omit<React.ComponentProps<"a">, "href">) {
  if (isExternal(to)) {
    return (
      <a href={to} className={className} {...(to.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className={className} {...rest}>
      {children}
    </Link>
  )
}
