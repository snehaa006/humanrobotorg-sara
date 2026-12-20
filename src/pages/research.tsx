import { ArrowUpRight, Expand } from "lucide-react"
import { useState } from "react"
import reportChart from "@/assets/images/report-chart.webp"
import { ClosingCTA } from "@/components/site/cta"
import { ReportSignupForm } from "@/components/site/forms"
import { Globe } from "@/components/site/globe"
import { ChevronLink } from "@/components/site/links"
import { LocalNav, PageHeader } from "@/components/site/page-parts"
import { Section, SectionHeading } from "@/components/site/section"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { audiences, corridor, publications, webinarTopics } from "@/data/research"
import { report, site } from "@/data/site"
import { usePageMeta } from "@/lib/seo"

const chartAlt =
  "Chart from the report: 62 active social and service robots plotted by relational design against task focus, coloured by who each robot is built for. Most sit in the companion robots quadrant."

export default function ResearchPage() {
  usePageMeta(
    "Research",
    "The Social Robots Landscape report, a live webinar series, the East–West Corridor and the founders’ published research.",
  )
  const [zoom, setZoom] = useState(false)

  return (
    <>
      <PageHeader
        eyebrow="Research"
        title="Robots are arriving faster than we understand how people respond."
        lede="Drawing on cognitive neuroscience, child development and AI alignment, we publish frameworks, briefings and reports built for use by robotics startups, frontier AI labs, insurers, policymakers and the public."
      />

      <LocalNav
        title="Research"
        items={[
          { id: "report", label: "Report" },
          { id: "webinars", label: "Webinars" },
          { id: "corridor", label: "East–West Corridor" },
          { id: "published", label: "Published research" },
        ]}
      />

      <Section labelledBy="serves-title" className="pt-20 md:pt-24">
        <div className="container-apple">
          <SectionHeading id="serves-title" kicker="Who the data serves" title="Evidence for everyone a robot depends on." size="title" />
          <dl className="mt-12 grid gap-px overflow-hidden rounded-tile bg-hairline sm:grid-cols-2">
            {audiences.map((a) => (
              <div key={a.name} className="bg-mist p-8">
                <dt className="text-subtitle">{a.name}</dt>
                <dd className="mt-3 text-pretty text-ink-2">{a.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section id="report" tone="deep" labelledBy="report-title">
        <div className="container-apple">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              id="report-title"
              tone="dark"
              kicker="Robotics landscape reports"
              title={`${report.title}.`}
              size="headline"
              lede={report.blurb}
            />
            <dl className="flex gap-10 text-[15px]">
              {report.dates.map((d) => (
                <div key={d.label}>
                  <dt className="text-white/55">{d.label}</dt>
                  <dd className="mt-1 font-semibold">{d.date}</dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="mt-14">
            <button
              type="button"
              onClick={() => setZoom(true)}
              className="group relative block w-full overflow-hidden rounded-tile bg-white"
              aria-label="Open the chart full size"
            >
              <img src={reportChart} alt={chartAlt} loading="lazy" className="w-full" />
              <span className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-ink/80 px-4 py-2 text-[13px] text-white backdrop-blur-md transition-transform group-hover:scale-105">
                <Expand className="size-3.5" /> View full size
              </span>
            </button>
            <figcaption className="mt-4 text-[13px] text-white/55">
              One page from the report: robots plotted by relational design against task focus.
            </figcaption>
          </figure>

          <div id="report-access" className="mt-16 grid scroll-mt-32 gap-10 rounded-tile bg-white p-8 text-ink md:grid-cols-[1fr_1.1fr] md:p-12">
            <div>
              <p className="text-[13px] font-medium text-human">Launching Dec 3</p>
              <h3 className="text-title mt-2">Sign up for full access to the report.</h3>
              <p className="mt-4 text-pretty text-ink-2">
                Leave your email and we will send you the full report when it is released.
              </p>
            </div>
            <ReportSignupForm />
          </div>
        </div>

        <Dialog open={zoom} onOpenChange={setZoom}>
          <DialogContent className="w-[96vw] max-w-none! gap-0 overflow-auto rounded-[22px]! bg-white p-0 sm:max-w-none">
            <DialogTitle className="sr-only">{report.title} chart</DialogTitle>
            <DialogDescription className="sr-only">{chartAlt}</DialogDescription>
            <img src={reportChart} alt={chartAlt} className="w-full min-w-[900px]" />
          </DialogContent>
        </Dialog>
      </Section>

      <Section id="webinars" labelledBy="webinars-title">
        <div className="container-apple grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <SectionHeading
              id="webinars-title"
              kicker="Webinar series"
              title="Learn what we’re hearing from robotics teams worldwide."
              size="title"
              lede="Live 60-minute sessions on the global robotics market, regulations & compliance, and designing robots people keep using. Built from our fieldwork across Japan, Korea, Europe and the US."
            />
            <Button asChild variant="ink" size="pill-lg" className="mt-9">
              <a href={site.webinarForm} target="_blank" rel="noreferrer">
                Reserve a seat <ArrowUpRight />
                <span className="sr-only"> (opens a registration form in a new tab)</span>
              </a>
            </Button>
          </div>
          <ul className="grid gap-3">
            {webinarTopics.map((t) => (
              <li key={t} className="flex items-center gap-5 rounded-card bg-mist px-6 py-5">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-robot-mid" />
                <span className="text-[19px] font-semibold tracking-[-0.02em]">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="corridor" tone="deep" labelledBy="corridor-title" className="overflow-hidden">
        <div className="container-apple grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
          <SectionHeading
            id="corridor-title"
            tone="dark"
            kicker="The East–West Corridor"
            title="Decades of experience, one learning curve."
            size="title"
            lede="Japan, Korea and China have spent decades normalizing robots in homes, hospitals, factories and elder care. The US and Europe are where the next decade of embodied AI will be built and shipped. The East has the experience; the West has the momentum. Our research works across both, so Western builders can learn from what people in Asia already know about living with robots."
          />
          <dl className="mt-10 grid gap-4 sm:grid-cols-2">
            {[corridor.west, corridor.east].map((c) => (
              <div key={c.label} className="rounded-card border border-white/10 p-7">
                <dt className="text-[15px] font-semibold">{c.label}</dt>
                <dd className="mt-2 text-white/65">{c.text}</dd>
              </div>
            ))}
          </dl>
          </div>
          <Globe className="mx-auto max-w-[520px]" />
        </div>
      </Section>

      <Section id="published" labelledBy="published-title">
        <div className="container-apple">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading id="published-title" kicker="Published research" title="The founders’ published research." size="title" />
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <ChevronLink to="https://scholar.google.com/citations?user=w-aFJ3MAAAAJ&hl=en">Roshni on Google Scholar</ChevronLink>
              <ChevronLink to="https://www.researchgate.net/profile/Sara-Filipcic">Sara on ResearchGate</ChevronLink>
            </div>
          </div>
          <ul className="mt-12 border-t border-hairline">
            {publications.map((p) => (
              <li key={p.title} className="border-b border-hairline">
                <a
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group grid gap-3 py-7 md:grid-cols-[1fr_auto] md:items-start md:gap-10"
                >
                  <span>
                    <span className="block text-[19px] leading-snug font-semibold tracking-[-0.02em] text-pretty group-hover:text-robot">
                      {p.title}
                    </span>
                    <span className="mt-2 block text-[15px] text-ink-2">
                      {p.authors} · <em className="not-italic text-ink">{p.venue}</em>
                      {p.year && `, ${p.year}`}
                      {p.note && <span className="block text-ink-3">{p.note}</span>}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[13px] text-ink-2 group-hover:text-robot">
                    {p.lead === "Lulla" ? "Lulla" : "Filipčić"}
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <ClosingCTA />
    </>
  )
}
