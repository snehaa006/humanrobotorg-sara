import { Link } from "react-router"
import logoMark from "@/assets/images/logo-mark.png"
import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return <img src={logoMark} alt="" width={24} height={24} className={cn("size-6 object-contain", className)} />
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Link
      to="/"
      aria-label="Humane Robotics Labs, home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full text-[15px] font-semibold tracking-[-0.02em]",
        tone === "dark" ? "text-ink" : "text-white",
        className,
      )}
    >
      <LogoMark className="transition-transform duration-700 ease-(--ease-apple) group-hover:rotate-[-24deg]" />
      <span>
        Humane Robotics <span className={tone === "dark" ? "text-ink-2" : "text-white/60"}>Labs</span>
      </span>
    </Link>
  )
}

type IconProps = { className?: string }

export function LinkedInIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-4", className)} fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

export function XIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-4", className)} fill="currentColor">
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.63 7.58H.49l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41Z" />
    </svg>
  )
}

export function SubstackIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-4", className)} fill="currentColor">
      <path d="M22.54 8.25H1.46V5.4h21.08v2.85Zm-21.08 2.6V24L12 18.1 22.54 24V10.85H1.46ZM22.54 0H1.46v2.84h21.08V0Z" />
    </svg>
  )
}
