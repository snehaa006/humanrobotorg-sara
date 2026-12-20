import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { ContactForm } from "@/components/site/forms"
import { GridPanel, Reveal, Stagger, StaggerItem } from "@/components/site/motion"
import { PageHero } from "@/components/site/page-hero"
import { site } from "@/data/site"
import { usePageMeta } from "@/lib/seo"

const h2 = "m-0 text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[34px]"

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(site.email)
          setCopied(true)
          setTimeout(() => setCopied(false), 1800)
        } catch {
          window.location.href = `mailto:${site.email}`
        }
      }}
      className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-ink-2 transition-colors hover:text-teal-text"
    >
      {copied ? <Check className="size-3.5 text-teal" /> : <Copy className="size-3.5" />}
      <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
    </button>
  )
}

export default function ContactPage() {
  usePageMeta("Get in touch", "Book a discovery call with Humane Robotics Labs, or write to contact@humanerobot.org.")

  return (
    <>
      <PageHero
        crumb="Get in touch"
        eyebrow="Get in touch"
        title="Get in touch."
        lede="Book a discovery call, or write to us below. Whoever you are and whatever your question, we would like to hear from you."
      />

      <section aria-labelledby="book-title" id="book" className="scroll-mt-20 bg-white">
        <div className="container-ihr py-12 md:py-[72px]">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">01 — Discovery call</p>
            <h2 id="book-title" className={`${h2} mb-8`}>
              Book a discovery call.
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <GridPanel
              gridMask="radial-gradient(70% 90% at 80% 40%, #000, transparent)"
              className="rounded-panel p-7 shadow-panel sm:p-10 md:p-12"
            >
              <div className="relative grid items-center gap-8 md:grid-cols-[1.3fr_auto] md:gap-12">
                <div>
                  <p className="eyebrow m-0 mb-3 text-teal-light">Discovery call</p>
                  <p className="m-0 max-w-[520px] text-[22px] leading-[1.2] font-semibold tracking-[-0.01em] md:text-[26px]">
                    Tell us about your robot, who it will work around and where you are in deployment.
                  </p>
                  <p className="mt-3 mb-0 max-w-[480px] text-[15px] leading-[1.55] text-dark-text">
                    Email us and we will come back with times for a call.
                  </p>
                </div>
                <a
                  href={`mailto:${site.email}?subject=${encodeURIComponent("Discovery call")}`}
                  className="pill-coral animate-pulse-ring justify-self-start md:justify-self-end"
                >
                  Email us to book
                </a>
              </div>
            </GridPanel>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="form-title" id="message" className="scroll-mt-20 border-t border-rule bg-paper">
        <div className="container-ihr grid gap-12 py-12 md:grid-cols-[320px_1fr] md:gap-14 md:py-[72px]">
          <Stagger as="div" className="flex flex-col gap-6">
            <StaggerItem>
              <p className="eyebrow m-0 mb-3.5 text-teal-text">02 — Email</p>
              <h2 id="form-title" className={h2}>
                Or write to us.
              </h2>
            </StaggerItem>
            <StaggerItem className="card-lift rounded-soft bg-white p-6">
              <p className="eyebrow m-0 mb-2 text-teal-text">Email</p>
              <a href={`mailto:${site.email}`} className="link text-[15px] break-all">
                {site.email}
              </a>
              <div>
                <CopyEmail />
              </div>
            </StaggerItem>
            <StaggerItem className="card-lift rounded-soft bg-white p-6">
              <p className="eyebrow m-0 mb-2 text-teal-text">Where we are</p>
              <p className="m-0 text-[14px] leading-[1.5] text-ink-2">
                Boston and Tokyo, working with robotics companies across the US, Japan and Europe.
              </p>
            </StaggerItem>
          </Stagger>
          <Reveal delay={0.12} className="max-w-[640px]">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  )
}
