import { motion } from "motion/react"
import { useState } from "react"
import reportChart from "@/assets/images/report-chart.webp"
import { CtaBand } from "@/components/site/cta-band"
import { ReportSignupForm } from "@/components/site/forms"
import { GlobePanel } from "@/components/site/globe"
import { EASE, Reveal, Stagger, StaggerItem } from "@/components/site/motion"
import { PageHero, SectionHead } from "@/components/site/page-hero"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { audiences, corridor, publications, webinarTopics } from "@/data/research"
import { report, site } from "@/data/site"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"

const chartAlt =
  "Chart from the report: 62 active social and service robots plotted by relational design against task focus, coloured by who each robot is built for. Most sit in the companion robots quadrant."

const isoDate = (d: string) => {
  const t = new Date(`${d} 12:00 UTC`)
  return Number.isNaN(t.getTime()) ? undefined : t.toISOString().slice(0, 10)
}

export default function ResearchPage() {
  usePageMeta(
    "Research",
    "The Social Robots Landscape report, a live webinar series, the East–West Corridor and the founders’ published research.",
  )

  return (
    <>
      <PageHero
        crumb="Research"
        eyebrow="Research"
        title="Research"
        lede={site.description}
        jumps={[
          { href: "#published", label: "Published research" },
          { href: "#report", label: "Reports" },
          { href: "#webinars", label: "Webinar series" },
          { href: "#corridor", label: "East–West Corridor" },
        ]}
      />
      <Why />
      <Published />
      <Report />
      <Webinars />
      <Corridor />
      <CtaBand />
    </>
  )
}

function Why() {
  return (
    <section id="why" aria-labelledby="why-title" className="scroll-mt-20 bg-white">
      <div className="container-ihr grid gap-10 py-12 md:grid-cols-2 md:gap-14 md:py-[72px]">
        <Reveal>
          <h2
            id="why-title"
            className="m-0 mb-4 text-[30px] leading-[1.1] font-semibold tracking-[-0.01em] md:text-[34px]"
          >
            Why research matters now
          </h2>
          <p className="m-0 max-w-[520px] text-[17px] leading-[1.55] text-ink-2">
            Robots are arriving in people’s lives faster than we understand how people respond to them. Drawing on
            cognitive neuroscience, child development and AI alignment, we publish frameworks, briefings and reports
            built for use by robotics startups, frontier AI labs, insurers, policymakers and the public.
          </p>
        </Reveal>
        <div>
          <Reveal as="p" delay={0.1} className="eyebrow m-0 mb-1 text-teal-text">
            Who the data serves
          </Reveal>
          <Stagger as="dl" delay={0.15} className="m-0 border-b border-rule-strong">
            {audiences.map((a) => (
              <StaggerItem key={a.name} className="border-t border-rule-strong py-4 first:border-t-0">
                <dt className="text-[17px] font-semibold">{a.name}.</dt>
                <dd className="m-0 mt-1 text-[15px] leading-[1.5] text-ink-2">{a.text}</dd>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  )
}

function Published() {
  return (
    <section id="published" aria-labelledby="published-title" className="scroll-mt-20 border-t border-rule bg-white">
      <div className="container-ihr grid gap-8 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-[72px]">
        <Reveal className="md:sticky md:top-[calc(var(--header-h)+32px)] md:self-start">
          <SectionHead id="published-title" eyebrow="01 — Published research" title="The founders’ published research." />
          <p className="m-0 mt-5 flex flex-wrap gap-4 text-[13px]">
            <a
              href="https://scholar.google.com/citations?user=w-aFJ3MAAAAJ&hl=en"
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              Roshni on Google Scholar →
            </a>
            <a
              href="https://www.researchgate.net/profile/Sara-Filipcic"
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              Sara on ResearchGate →
            </a>
          </p>
        </Reveal>
        <Stagger gap={0.07} className="flex flex-col border-t border-rule-strong">
          {publications.map((p) => {
            const teal = p.lead === "Lulla"
            return (
              <StaggerItem as="article" key={p.title} className="border-b border-rule-strong">
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative grid grid-cols-[1fr_auto] gap-4 py-4 text-ink"
                >
                  <div>
                    <h3 className="m-0 text-[15px] leading-[1.35] font-semibold transition-colors group-hover:text-teal-text">
                      {p.title}
                    </h3>
                    <p className="mt-1.5 mb-0 text-[12px] text-ink-2">
                      {p.authors} · <i>{p.venue}</i>
                      {p.year ? `, ${p.year}` : ""}
                      {p.note ? ` — ${p.note.charAt(0).toLowerCase()}${p.note.slice(1)}` : ""}
                    </p>
                  </div>
                  <span className={cn("eyebrow self-start", teal ? "text-teal-text" : "text-coral-text")}>
                    {p.lead}{" "}
                    <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      ↗
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100",
                      teal ? "bg-teal" : "bg-coral",
                    )}
                  />
                </a>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

function Report() {
  const [zoom, setZoom] = useState(false)
  return (
    <section id="report" aria-labelledby="report-title" className="scroll-mt-20 border-t border-rule bg-paper">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal>
          <SectionHead
            id="report-title"
            eyebrow="02 — Robotics Landscape Reports"
            title="Sneak peek from our social robotics landscape report"
            titleClassName="mb-4 max-w-[760px]"
          />
          <p className="m-0 mb-8 max-w-[720px] text-[17px] leading-[1.55] text-ink-2">{report.blurb}</p>
        </Reveal>

        <motion.figure
          className="m-0"
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <a
            href={reportChart}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return
              e.preventDefault()
              setZoom(true)
            }}
            className="group block cursor-zoom-in overflow-hidden rounded-panel border border-rule-strong bg-[#faf7f3] shadow-panel"
          >
            <img
              src={reportChart}
              alt={chartAlt}
              loading="lazy"
              width={9600}
              height={3840}
              className="h-auto w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.015]"
            />
          </a>
          <figcaption className="mt-3 text-[13px] text-ink-2">
            One page from the report. Select the chart to open it full size.
          </figcaption>
        </motion.figure>

        <Dialog open={zoom} onOpenChange={setZoom}>
          <DialogContent className="max-w-[min(1400px,96vw)] gap-0 overflow-hidden rounded-panel bg-[#faf7f3] p-0 sm:max-w-[min(1400px,96vw)]">
            <DialogTitle className="sr-only">{report.title}: chart</DialogTitle>
            <DialogDescription className="sr-only">{chartAlt}</DialogDescription>
            <div className="max-h-[86vh] overflow-auto">
              <img src={reportChart} alt={chartAlt} className="h-auto w-full min-w-[900px]" />
            </div>
          </DialogContent>
        </Dialog>

        <Reveal
          id="report-access"
          className="mt-10 grid scroll-mt-24 gap-8 rounded-panel bg-white p-7 md:grid-cols-[1.1fr_1fr] md:gap-14 md:p-10"
        >
          <div>
            <p className="eyebrow m-0 mb-4 inline-flex items-center gap-2 rounded-full bg-coral px-2.5 py-[5px] text-ink">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink/40" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ink" />
              </span>
              Launching Dec 3
            </p>
            <h3 className="m-0 mb-3 text-[24px] leading-[1.15] font-semibold tracking-[-0.01em] md:text-[28px]">
              Sign up for full access to the report
            </h3>
            <p className="m-0 mb-5 max-w-[440px] text-[15px] leading-[1.55] text-ink-2">
              Leave your email and we will send you the full report when it is released.
            </p>
            <Stagger as="dl" delay={0.2} className="m-0 max-w-[440px] border-t border-rule-strong">
              {report.dates.map((d) => (
                <StaggerItem
                  key={d.label}
                  className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-rule-strong py-3"
                >
                  <dt className="text-[15px] font-semibold">{d.label}</dt>
                  <dd className="eyebrow m-0 text-teal-text">
                    <time dateTime={isoDate(d.date)}>{d.date}</time>
                  </dd>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <ReportSignupForm />
        </Reveal>
      </div>
    </section>
  )
}

function Webinars() {
  return (
    <section id="webinars" aria-labelledby="webinars-title" className="scroll-mt-20 border-t border-rule bg-white">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal>
          <SectionHead
            id="webinars-title"
            eyebrow="03 — Webinar series"
            title="Join a live session."
            titleClassName="mb-9"
          />
        </Reveal>
        <Reveal
          as="article"
          delay={0.08}
          aria-labelledby="live-sessions-title"
          className="card-lift grid gap-6 rounded-soft border border-rule-strong bg-white p-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-center md:gap-10 md:p-8"
        >
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-coral shadow-[0_0_0_4px_rgba(242,147,126,.2)]" />
              </span>
              <p className="eyebrow m-0 text-teal-text">Live sessions · 60 min</p>
            </div>
            <h3
              id="live-sessions-title"
              className="m-0 text-[22px] leading-[1.1] font-semibold tracking-[-0.02em] text-pretty md:text-[26px]"
            >
              Learn what we’re hearing from robotics teams worldwide
            </h3>
            <p className="mt-3 mb-0 text-[14px] leading-[1.55] text-pretty text-ink-2 md:text-[15px]">
              Live 60-minute sessions on the global robotics market, regulations &amp; compliance, and designing robots
              people keep using. Built from our fieldwork across Japan, Korea, Europe and the US.
            </p>
          </div>
          <div className="flex flex-col gap-5">
            <Stagger as="ol" delay={0.2} className="m-0 flex list-none flex-col border-t border-rule-strong p-0">
              {webinarTopics.map((t, i) => (
                <StaggerItem
                  as="li"
                  key={t}
                  className="grid grid-cols-[34px_1fr] items-center gap-3 border-b border-rule-strong py-3 text-[14px]"
                >
                  <span className={cn("eyebrow", i === 0 ? "text-teal-text" : "text-coral-text")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{t}</span>
                </StaggerItem>
              ))}
            </Stagger>
            <a href={site.webinarForm} target="_blank" rel="noopener noreferrer" className="pill-coral group self-start">
              Reserve a seat{" "}
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Corridor() {
  return (
    <section id="corridor" aria-labelledby="corridor-title" className="scroll-mt-20 border-t border-rule bg-paper">
      <div className="container-ihr grid items-center gap-12 py-12 md:grid-cols-2 md:gap-14 md:py-[72px]">
        <div>
          <Reveal>
            <SectionHead
              id="corridor-title"
              eyebrow="04 — The East–West Corridor"
              title="Decades of experience, one learning curve."
              titleClassName="mb-4"
            />
            <p className="m-0 mb-7 leading-[1.55] text-ink-2">
              Japan, Korea, and China have spent decades normalizing robots in homes, hospitals, factories, and elder
              care. The US and Europe are where the next decade of embodied AI will be built and shipped. The East has
              the experience; the West has the momentum. Our research works across both, so Western builders can learn
              from what people in Asia already know about living with robots.
            </p>
          </Reveal>
          <Stagger as="dl" delay={0.15} className="m-0 border-t border-rule-strong">
            {[
              { ...corridor.east, tone: "text-teal-text" },
              { ...corridor.west, tone: "text-coral-text" },
            ].map((c) => (
              <StaggerItem
                key={c.label}
                className="grid gap-2 border-b border-rule-strong py-4 sm:grid-cols-[200px_1fr] sm:gap-4"
              >
                <dt className={cn("eyebrow whitespace-nowrap", c.tone)}>{c.label}</dt>
                <dd className="m-0 text-[14px] text-ink-2">{c.text}</dd>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <motion.div
          className="mx-auto w-full max-w-[320px] md:mr-0 md:ml-auto md:max-w-[480px]"
          initial={{ opacity: 0, scale: 0.92, rotate: -4 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          <GlobePanel />
        </motion.div>
      </div>
    </section>
  )
}
