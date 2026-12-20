import { ArrowUpRight, CalendarDays } from "lucide-react"
import library from "@/assets/images/library.webp"
import { LinkedInIcon } from "@/components/site/brand"
import { ClosingCTA } from "@/components/site/cta"
import { LocalNav } from "@/components/site/page-parts"
import { Section, SectionHeading } from "@/components/site/section"
import { VideoCard } from "@/components/site/video"
import { Button } from "@/components/ui/button"
import { site } from "@/data/site"
import { team } from "@/data/team"
import { engagements, essays, features, isVideo, pastEvents, press, upcomingTalk } from "@/data/work"
import { usePageMeta } from "@/lib/seo"

export default function OurWorkPage() {
  usePageMeta("Our Work", "Events, talks, appearances and writing from the Humane Robotics Labs team.")

  return (
    <>
      <header className="bg-mist">
        <div className="container-apple grid items-center gap-10 pt-16 pb-6 md:grid-cols-[1.15fr_1fr] md:pt-20">
          <div>
            <p className="text-kicker text-ink-2">Our Work</p>
            <h1 className="text-headline mt-3 max-w-[14ch] text-balance">Out in the field, and on stage.</h1>
            <p className="text-lede mt-6 max-w-xl text-pretty text-ink-2">
              Events, talks, appearances and writing from the Humane Robotics Labs team.
            </p>
          </div>
          <img
            src={library}
            alt="A person reads atop a ladder held steady by a robot"
            className="mx-auto w-full max-w-md mix-blend-multiply [mask-image:radial-gradient(closest-side,black_70%,transparent)]"
          />
        </div>
      </header>

      <LocalNav
        title="Our Work"
        items={[
          { id: "events", label: "Events" },
          { id: "speaking", label: "Speaking" },
          { id: "catch", label: "Catch us in" },
          { id: "journal", label: "Journal" },
        ]}
      />

      <Section id="events" labelledBy="events-title">
        <div className="container-apple">
          <SectionHeading id="events-title" kicker="Events" title="Where we’ll be." size="title" />
          <div className="mt-10 flex flex-col items-start gap-5 rounded-tile bg-mist p-8 sm:flex-row sm:items-center sm:justify-between md:p-10">
            <div className="flex items-start gap-4">
              <CalendarDays className="mt-1 size-6 shrink-0 text-ink-3" />
              <div>
                <p className="text-subtitle">Nothing on the calendar right now.</p>
                <p className="mt-1 text-ink-2">New dates are posted here first, and on LinkedIn.</p>
              </div>
            </div>
            <Button asChild variant="outline" size="pill" className="bg-transparent">
              <a href={site.socials.linkedin} target="_blank" rel="noreferrer">
                <LinkedInIcon /> Follow on LinkedIn
              </a>
            </Button>
          </div>

          <h3 id="past" className="text-subtitle mt-20 scroll-mt-32">
            Past Humane Robotics events
          </h3>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {pastEvents.map((e) => (
              <li key={e.href}>
                <a
                  href={e.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full items-start justify-between gap-6 rounded-card border border-hairline p-6 transition-colors hover:border-ink-3"
                >
                  <span>
                    <span className="block text-[13px] text-ink-2">
                      {e.place}
                      {e.date && ` · ${e.date}`}
                    </span>
                    <span className="mt-1.5 block text-[17px] font-semibold tracking-[-0.02em] text-pretty">{e.title}</span>
                  </span>
                  <ArrowUpRight className="mt-1 size-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="speaking" tone="mist" labelledBy="speaking-title">
        <div className="container-apple">
          <SectionHeading id="speaking-title" kicker="Speaking engagements" title="On stage." size="title" />
          <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {engagements.flatMap((g) =>
              g.talks.map((t) =>
                isVideo(t) ? (
                  <li key={t.id}>
                    <VideoCard id={t.id} title={t.title} meta={g.venue} />
                  </li>
                ) : (
                  <li key={t.title}>
                    <div className="flex aspect-video flex-col items-start justify-end rounded-card bg-deep p-5 text-white">
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-[12px] text-white/70">No recording</span>
                    </div>
                    <span className="mt-4 block text-[13px] font-medium text-ink-2">{g.venue}</span>
                    <span className="mt-1 block text-[17px] leading-snug font-semibold tracking-[-0.02em]">{t.title}</span>
                  </li>
                ),
              ),
            )}
          </ul>
        </div>
      </Section>

      <Section id="catch" labelledBy="catch-title">
        <div className="container-apple">
          <SectionHeading id="catch-title" kicker="Catch us in" title="Talks, panels, and features." size="title" />
          <ul className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2">
            {features.map((f) => (
              <li key={f.id + f.kind}>
                <VideoCard id={f.id} title={f.title} meta={`YouTube · ${f.kind}`} size="lg" />
              </li>
            ))}
          </ul>
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            <a
              href={press.href}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col rounded-tile bg-deep p-8 text-white md:p-10"
            >
              <span className="text-[13px] text-human-bright">Feature · {press.source}</span>
              <span className="text-subtitle mt-3 text-pretty">{press.title}</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-8 text-[15px] text-robot-bright">
                Read on {press.source} <ArrowUpRight className="size-4" />
              </span>
            </a>
            <div className="flex flex-col rounded-tile bg-mist p-8 md:p-10">
              <span className="text-[13px] text-ink-2">
                {upcomingTalk.date} · {upcomingTalk.host}
              </span>
              <span className="text-subtitle mt-3 text-pretty">{upcomingTalk.title}</span>
              <span className="mt-auto pt-8 text-[15px] text-ink-2">{upcomingTalk.note}</span>
            </div>
          </div>
        </div>
      </Section>

      <Section id="journal" tone="mist" labelledBy="journal-title">
        <div className="container-apple">
          <SectionHeading id="journal-title" kicker="Journal" title="Writing from the team." size="title" />
          <ul className="mt-12 grid gap-5 md:grid-cols-2">
            {essays.map((e) => (
              <li key={e.href}>
                <a
                  href={e.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full flex-col rounded-tile bg-paper p-8 md:p-10"
                >
                  <span className="text-[13px] text-ink-2">Essay by {e.author === "Lulla" ? "Roshni Lulla" : "Sara Filipčić"}</span>
                  <span className="text-title mt-3 text-balance group-hover:text-robot">{e.title}</span>
                  <span className="mt-4 text-pretty text-ink-2">{e.excerpt}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-8 text-[15px] text-robot">
                    Read on Substack <ArrowUpRight className="size-4" />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <ul className="mt-14 grid gap-5 md:grid-cols-2">
            {team.map((m) => (
              <li key={m.slug} className="flex items-center gap-5 rounded-card border border-hairline p-5">
                <img src={m.photo} alt="" loading="lazy" className="size-14 rounded-full object-cover" />
                <div className="min-w-0">
                  <p className="font-semibold">{m.name}</p>
                  <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
                    {m.links.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noreferrer" className="text-robot hover:underline">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <ClosingCTA />
    </>
  )
}
