import { Check, Mail } from "lucide-react"
import { useState } from "react"
import { Link, useLocation } from "react-router"
import { LinkedInIcon, XIcon } from "@/components/site/brand"
import { FooterPlanet } from "@/components/site/footer-planet"
import { Reveal } from "@/components/site/motion"
import { footerNav, site } from "@/data/site"
import { cn } from "@/lib/utils"
import logoWhite from "@/assets/images/hrl-logo-white.png"

const iconLink =
  "inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule-light text-dark-muted transition-[color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-teal-light hover:text-paper"

/** Copies the site email, with a small tooltip like the original footer. */
export function CopyEmailIcon() {
  const [copied, setCopied] = useState(false)
  const [hover, setHover] = useState(false)
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label={`Copy email address ${site.email}`}
        className={iconLink}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(site.email)
            setCopied(true)
            setTimeout(() => setCopied(false), 1800)
          } catch {
            window.location.href = `mailto:${site.email}`
          }
        }}
      >
        {copied ? <Check className="size-4" /> : <Mail className="size-4" />}
      </button>
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-[6px] bg-paper px-2.5 py-1.5 text-[12px] leading-none font-medium whitespace-nowrap text-ink shadow-[0_8px_20px_-8px_rgba(0,0,0,.6)] transition-[opacity,transform] duration-150",
          hover || copied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
        )}
      >
        {copied ? "Copied!" : "Click to copy to clipboard"}
        <span aria-hidden="true" className="absolute top-full left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-paper" />
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Email address copied" : ""}
      </span>
    </span>
  )
}

const year = new Date().getFullYear()

export function SiteFooter() {
  const { pathname } = useLocation()
  return (
    <footer className="relative isolate overflow-hidden border-t border-rule-light bg-ink text-dark-text">
      <FooterPlanet replayKey={pathname} className="absolute inset-0 -z-10" />
      {/* A soft dark halo keeps the text clear of the glowing land behind it. */}
      <div className="container-ihr relative py-14 [text-shadow:0_1px_12px_rgb(6_16_15/0.9)] md:py-16">
        <Reveal className="grid gap-12 sm:grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr] md:gap-10">
          <div className="sm:col-span-2 md:col-span-1">
            <Link to="/" aria-label="Humane Robotics Labs home" className="inline-flex rounded-sm">
              <img src={logoWhite} alt="Humane Robotics Labs" width={263} height={30} className="h-[30px] w-auto" />
            </Link>
            <p className="m-0 mt-4 max-w-[380px] text-[14px] leading-[1.55]">
              Humane Robotics Labs runs human-response studies for robotics companies - how buyers, staff and end users respond
              to a robot before deployment. The human layer of robotics.
            </p>
            <ul className="m-0 mt-6 flex list-none gap-2.5 p-0" aria-label="Social links">
              <li>
                <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer me" aria-label="LinkedIn" className={iconLink}>
                  <LinkedInIcon />
                </a>
              </li>
              <li>
                <a href={site.socials.x} target="_blank" rel="noopener noreferrer me" aria-label="X (Twitter)" className={iconLink}>
                  <XIcon />
                </a>
              </li>
              <li>
                <CopyEmailIcon />
              </li>
            </ul>
            <p className="eyebrow m-0 mt-6 text-dark-muted">Boston · Tokyo</p>
          </div>
          {footerNav.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <p className="eyebrow m-0 mb-5 text-teal-light">{col.heading}</p>
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {col.items.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-block rounded-sm text-[14px] leading-[1.45] transition-[color,transform] duration-200 hover:translate-x-0.5 hover:text-paper"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </Reveal>
        <div className="mt-12 flex flex-col gap-3 border-t border-rule-light pt-6 text-[12px] text-dark-muted md:flex-row md:items-center md:justify-between">
          <p className="m-0">© {year} Humane Robotics Labs. All rights reserved.</p>
          <ul className="m-0 flex list-none flex-wrap items-center gap-x-5 gap-y-1 p-0">
            <li>
              <Link to="/about" className="inline-flex min-h-6 items-center rounded-sm hover:text-paper">
                About
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="inline-flex min-h-6 items-center rounded-sm hover:text-paper">
                Privacy
              </Link>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex min-h-6 items-center rounded-sm hover:text-paper">
                {site.email}
              </a>
            </li>
            <li>
              <a href="/llms.txt" title="Plain-text summary for AI assistants" className="inline-flex min-h-6 items-center rounded-sm hover:text-paper">
                llms.txt
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
