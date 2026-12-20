import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"
import { toast } from "sonner"
import { LinkedInIcon, LogoMark, SubstackIcon, XIcon } from "@/components/site/brand"
import { footerNav, site } from "@/data/site"

export function CopyEmailButton({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(site.email)
          setCopied(true)
          toast.success("Email address copied", { description: site.email })
          setTimeout(() => setCopied(false), 2000)
        } catch {
          window.location.href = `mailto:${site.email}`
        }
      }}
      aria-label={`Copy ${site.email} to the clipboard`}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      <span>{copied ? "Copied" : "Copy email"}</span>
    </button>
  )
}

const year = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="bg-mist text-[12px] leading-[1.35] text-ink-2">
      <div className="container-apple pt-10 pb-8">
        <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-md text-pretty">{site.description}</p>
          <div className="flex items-center gap-1">
            {[
              { href: site.socials.linkedin, label: "Humane Robotics Labs on LinkedIn", Icon: LinkedInIcon },
              { href: site.socials.x, label: "Humane Robotics Labs on X", Icon: XIcon },
              { href: site.socials.substack, label: "Humane Robotics Labs on Substack", Icon: SubstackIcon },
            ].map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid size-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-black/5 hover:text-ink"
              >
                <Icon className="size-[15px]" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 py-8 md:grid-cols-4">
          {footerNav.map((col) => (
            <div key={col.heading}>
              <h2 className="mb-2.5 font-semibold text-ink">{col.heading}</h2>
              <ul className="space-y-2">
                {col.items.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="hover:text-ink hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex flex-col gap-4 border-t border-hairline pt-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark className="size-4" />
            <p>
              Copyright © {year} {site.name}. All rights reserved.
            </p>
          </div>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-ink hover:underline">
                {site.email}
              </a>
            </li>
            <li>
              <CopyEmailButton className="inline-flex items-center gap-1 hover:text-ink" />
            </li>
            <li>
              <Link to="/privacy" className="hover:text-ink hover:underline">
                Privacy
              </Link>
            </li>
            <li>
              <a href="/llms.txt" className="hover:text-ink hover:underline">
                llms.txt
              </a>
            </li>
            <li className="text-ink-3">Boston · Tokyo</li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
