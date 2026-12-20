import { Link } from "react-router"
import reportChart from "@/assets/images/report-chart.webp"
import { Carousel, CarouselItem } from "@/components/site/carousel"
import { ClosingCTA } from "@/components/site/cta"
import { Founders } from "@/components/site/founders"
import { Globe } from "@/components/site/globe"
import { HandsHero } from "@/components/site/hands-hero"
import { ChevronLink } from "@/components/site/links"
import { Section, SectionHeading } from "@/components/site/section"
import { VideoCard } from "@/components/site/video"
import { layers, reasons } from "@/data/faq"
import { corridor } from "@/data/research"
import { report } from "@/data/site"
import { essays, features, stages } from "@/data/work"
import { usePageMeta } from "@/lib/seo"

const figures = [
  { value: "600+", label: "conversations with robotics companies, researchers and buyers" },
  { value: "3 regions", label: "of research partners, across the US, Europe and Asia" },
  { value: "150+", label: "robotics companies reached through our Asia research partners" },
]

export default function HomePage() {
  usePageMeta(undefined)

  return (
    <>
      <HandsHero />

      {/* What a study tells you */}
      <Section labelledBy="companies-title" className="pb-16 md:pb-20">
        <div className="container-apple grid items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <SectionHeading
              id="companies-title"
              kicker="For robotics companies"
              title="Know how people will respond to your robot before your customers do."
              size="title"
              lede="Engineering proves the robot works. We show whether people will accept it, use it and keep using it — the evidence your buyers and investors are asking for."
            />
            <ChevronLink to="/robotics-companies" className="mt-7">
              How a study works
            </ChevronLink>
          </div>

          <LayerStack />
        </div>

        <div className="container-apple mt-20">
        <dl className="grid divide-y divide-hairline border-y border-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {figures.map((f) => (
            <div key={f.value} className="py-7 sm:px-8 sm:first:pl-0">
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="block text-[44px] leading-none font-semibold tracking-[-0.04em] tabular-nums">
                  {f.value}
                </span>
                <span className="mt-3 block max-w-[30ch] text-[15px] text-ink-2">{f.label}</span>
              </dd>
            </div>
          ))}
        </dl>
        </div>
      </Section>

      {/* The East–West corridor */}
      <Section tone="deep" labelledBy="corridor-title" className="overflow-hidden">
        <div className="container-apple grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              id="corridor-title"
              tone="dark"
              kicker="The East–West Corridor"
              title="Lessons from a world already living with robots."
              size="title"
              lede="Japan and Korea have decades of robots in homes, hospitals and care. We bring what people there have learned to the teams building the next wave in the US and Europe."
            />
            <dl className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {[corridor.east, corridor.west].map((c) => (
                <div key={c.label} className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt className="text-[15px] font-semibold text-white">{c.label}</dt>
                  <dd className="text-[15px] text-white/65">{c.text}</dd>
                </div>
              ))}
            </dl>
            <ChevronLink to="/research#corridor" tone="light" className="mt-7">
              How we use it in our studies
            </ChevronLink>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <Globe />
            <p className="mt-2 text-center text-[13px] text-white/45">
              <span className="mr-1.5 inline-block size-2 rounded-full bg-human-bright align-middle" />
              Boston and Tokyo, where we work. Drag to turn.
            </p>
          </div>
        </div>
      </Section>

      {/* Why it matters */}
      <Section labelledBy="why-title">
        <div className="container-apple">
          <SectionHeading
            id="why-title"
            kicker="Why it matters"
            title="Human–robot interaction is the industry’s next bottleneck."
            size="title"
            lede="Every study we run adds to an anonymised evidence base on how people respond to robots — so the whole industry can deploy with more confidence. Client findings and personal data never leave the client."
          />
          <ul className="mt-16 grid gap-10 border-t border-hairline pt-10 md:grid-cols-3 md:gap-12">
            {reasons.map((r) => (
              <li key={r.title}>
                <h3 className="text-subtitle">{r.title}</h3>
                <p className="mt-3 text-pretty text-ink-2">{r.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-20 text-center">
            <p className="text-[13px] text-ink-2">The founders have spoken at</p>
            <ul className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-x-7 gap-y-2 text-[19px] font-semibold tracking-[-0.02em] text-ink-3">
              {stages.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Team */}
      <Section tone="mist" id="team" labelledBy="team-title">
        <div className="container-apple">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <SectionHeading id="team-title" title="Meet the team." size="title" />
            <ChevronLink to="/about">About Humane Robotics Labs</ChevronLink>
          </div>
          <Founders />
        </div>
      </Section>

      {/* Research */}
      <Section labelledBy="research-title" className="overflow-hidden">
        <div className="container-apple mb-12 flex flex-wrap items-end justify-between gap-6">
          <SectionHeading id="research-title" title="Reports, webinars, podcasts and talks." size="title" />
          <ChevronLink to="/research">All research</ChevronLink>
        </div>
        <Carousel label="Research and media">
          <CarouselItem className="w-[86vw] sm:w-[440px]">
            <Link
              to="/research#report"
              className="group flex h-full min-h-[440px] flex-col overflow-hidden rounded-tile bg-deep text-white"
            >
              <div className="p-8 pb-0">
                <p className="text-[13px] font-medium text-human-bright">Report · Launching Dec 3</p>
                <h3 className="text-subtitle mt-2">{report.title}</h3>
                <p className="mt-3 text-[15px] text-white/65">{report.short} Launching in San Francisco.</p>
              </div>
              <div className="mt-auto overflow-hidden px-8 pt-8">
                <img
                  src={reportChart}
                  alt=""
                  loading="lazy"
                  className="w-full origin-bottom-left rounded-t-xl bg-white transition-transform duration-700 ease-(--ease-apple) group-hover:scale-[1.04]"
                />
              </div>
            </Link>
          </CarouselItem>
          <CarouselItem className="w-[86vw] sm:w-[340px]">
            <Link to="/research#webinars" className="flex h-full min-h-[440px] flex-col rounded-tile bg-mist p-8">
              <p className="text-[13px] font-medium text-ink-2">Webinars · Live · 60 min</p>
              <h3 className="text-subtitle mt-2">Human-response insights for robotics</h3>
              <p className="mt-3 text-[15px] text-ink-2">
                Our series on market, design and compliance for industry, investors and researchers.
              </p>
              <span className="mt-auto pt-8 text-[15px] text-robot">Upcoming sessions</span>
            </Link>
          </CarouselItem>
          {features.slice(0, 1).concat(features.slice(3)).map((v) => (
            <CarouselItem key={v.id} className="w-[86vw] sm:w-[400px]">
              <div className="flex h-full min-h-[440px] flex-col rounded-tile bg-mist p-4 pb-8">
                <VideoCard id={v.id} title={v.title} meta={`Catch us in · ${v.kind}`} className="[&>span:not(:first-child)]:px-4" />
              </div>
            </CarouselItem>
          ))}
          {essays.slice(0, 1).map((e) => (
            <CarouselItem key={e.href} className="w-[86vw] sm:w-[340px]">
              <a
                href={e.href}
                target="_blank"
                rel="noreferrer"
                className="flex h-full min-h-[440px] flex-col rounded-tile bg-mist p-8"
              >
                <p className="text-[13px] font-medium text-ink-2">Journal · Substack</p>
                <h3 className="text-subtitle mt-2">{e.title}</h3>
                <p className="mt-3 text-[15px] text-ink-2">{e.excerpt}</p>
                <span className="mt-auto pt-8 text-[15px] text-robot">Read on Substack</span>
              </a>
            </CarouselItem>
          ))}
        </Carousel>
      </Section>

      <ClosingCTA />
    </>
  )
}

/** The three groups every study covers, drawn as layers around the robot. */
function LayerStack() {
  return (
    <div className="relative overflow-hidden rounded-tile bg-deep p-6 sm:p-10" aria-label="Who we study">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(60% 50% at 85% 10%, rgb(127 209 196 / 0.25), transparent 70%), radial-gradient(50% 40% at 10% 100%, rgb(242 145 123 / 0.22), transparent 70%)",
        }}
      />
      <ol className="relative grid gap-3">
        {layers.map((l, i) => (
          <li
            key={l.key}
            className="glass-dark rounded-card border border-white/10 p-5 text-white sm:p-6"
            style={{ marginLeft: `${i * 8}%`, marginRight: `${(2 - i) * 8}%` }}
          >
            <p className="text-[15px] font-semibold">{l.name}</p>
            <p className="mt-1.5 text-[15px] text-white/65">{l.short}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
