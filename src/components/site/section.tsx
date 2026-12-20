import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Tone = "paper" | "mist" | "deep" | "ink"

const toneClass: Record<Tone, string> = {
  paper: "bg-paper text-ink",
  mist: "bg-mist text-ink",
  deep: "bg-deep text-white",
  ink: "bg-ink text-white",
}

export function Section({
  id,
  tone = "paper",
  className,
  children,
  labelledBy,
}: {
  id?: string
  tone?: Tone
  className?: string
  children: ReactNode
  labelledBy?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-tone={tone}
      className={cn("relative py-24 md:py-32", toneClass[tone], className)}
    >
      {children}
    </section>
  )
}

/**
 * Heading block for a section. The kicker is optional and in sentence case:
 * use it only when it names something the headline doesn’t.
 */
export function SectionHeading({
  id,
  kicker,
  title,
  lede,
  align = "left",
  className,
  tone = "light",
  as: As = "h2",
  size = "headline",
}: {
  id?: string
  kicker?: ReactNode
  title: ReactNode
  lede?: ReactNode
  align?: "left" | "center"
  className?: string
  tone?: "light" | "dark"
  as?: "h1" | "h2" | "h3"
  size?: "display" | "headline" | "title"
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {kicker && (
        <p className={cn("text-kicker mb-3", tone === "light" ? "text-ink-2" : "text-white/60")}>{kicker}</p>
      )}
      <As
        id={id}
        className={cn(
          "text-balance",
          size === "display" && "text-display",
          size === "headline" && "text-headline",
          size === "title" && "text-title",
        )}
      >
        {title}
      </As>
      {lede && (
        <p
          className={cn(
            "text-lede mt-6 text-pretty",
            tone === "light" ? "text-ink-2" : "text-white/70",
            align === "center" && "mx-auto max-w-2xl",
          )}
        >
          {lede}
        </p>
      )}
    </div>
  )
}
