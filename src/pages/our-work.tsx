import { motion, useScroll, useTransform } from "motion/react"
import { useRef, useState } from "react"
import library from "@/assets/images/library.webp"
import { CtaBand } from "@/components/site/cta-band"
import { EASE, Reveal, SplitWords, Stagger, StaggerItem } from "@/components/site/motion"
import { SectionHead } from "@/components/site/page-hero"
import { VideoDialog } from "@/components/site/video"
import { team } from "@/data/team"
import {
  type Video,
  engagements,
  essays,
  features,
  isVideo,
  pastEvents,
  press,
  upcomingTalk,
  videoThumb,
} from "@/data/work"
import { usePageMeta } from "@/lib/seo"

const isoDate = (d?: string) => {
  if (!d) return undefined
  const t = new Date(`${d} 12:00 UTC`)
  return Number.isNaN(t.getTime()) ? undefined : t.toISOString().slice(0, 10)
}

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE, delay },
})

export default function OurWorkPage() {
  usePageMeta("Our Work", "Events, talks, appearances and writing from the Humane Robotics Labs team.")
  const [playing, setPlaying] = useState<Video | null>(null)

  return (
    <>
      <Hero />
      <Events onPlay={setPlaying} />
      <Catch onPlay={setPlaying} />
      <Journal />
      <CtaBand />
      {playing ? (
        <VideoDialog
          id={playing.id}
          title={playing.title}
          open
          onOpenChange={(o) => {
            if (!o) setPlaying(null)
          }}
        />
      ) : null}
    </>
  )
}

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "10%"])

  return (
    <section ref={ref} aria-labelledby="page-title" className="overflow-hidden bg-paper">
      <div className="container-ihr grid items-center gap-8 pt-8 md:grid-cols-[1fr_420px] md:gap-12">
        <div className="pb-10">
          <motion.p className="eyebrow m-0 mb-3.5 text-teal-text" {...fade(0)}>
            Our Work
          </motion.p>
          <SplitWords
            id="page-title"
            text="Our Work"
            delay={0.08}
            className="m-0 mb-3.5 text-[44px] leading-[1.02] font-semibold tracking-[-0.025em] md:text-[58px]"
          />
          <motion.p className="m-0 mb-7 max-w-[480px] text-[18px] leading-[1.5] text-ink-2" {...fade(0.25)}>
            Events, talks, appearances and writing from the Humane Robotics Labs team.
          </motion.p>
          <motion.nav aria-label="Jump to section" {...fade(0.35)}>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {[
                ["#events", "Events"],
                ["#catch", "Catch us in"],
                ["#journal", "Journal"],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="jump-pill">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        </div>
        <motion.div
          style={{ y }}
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.15 }}
        >
          <img
            src={library}
            alt="A person reads atop a ladder held steady by a robot"
            width={2560}
            height={2560}
            className="hero-mask mx-auto h-[280px] w-auto max-w-full object-contain object-bottom md:h-[400px]"
          />
        </motion.div>
      </div>
    </section>
  )
}

function Events({ onPlay }: { onPlay: (v: Video) => void }) {
  return (
    <section id="events" aria-labelledby="events-title" className="scroll-mt-20 border-t border-rule bg-white">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal>
          <p className="eyebrow m-0 mb-3.5 text-teal-text">01 — Events</p>
          <div className="mb-9 flex flex-wrap items-baseline justify-between gap-3">
            <h2
              id="events-title"
              className="m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.01em] md:text-[34px]"
            >
              Where we’ll be.
            </h2>
            <a href="#past" className="group text-[14px] text-ink-2 hover:text-teal-text">
              Past events and speaking{" "}
              <span className="inline-block transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
            </a>
          </div>
          <p className="m-0 text-[15px] text-ink-2">Nothing on the calendar right now. New dates are posted here first.</p>
        </Reveal>

        <div id="past" className="mt-12 grid scroll-mt-20 gap-10 md:grid-cols-2 md:gap-14">
          <div>
            <Reveal as="p" className="eyebrow m-0 mb-1 text-teal-text">
              <span role="heading" aria-level={3}>
                Past Humane Robotics events
              </span>
            </Reveal>
            <Stagger as="ul" className="m-0 list-none border-b border-rule-strong p-0">
              {pastEvents.map((e) => (
                <StaggerItem as="li" key={e.title} className="border-t border-rule-strong first:border-t-0">
                  <a
                    href={e.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block py-4 text-ink transition-[padding] duration-300 hover:pl-2"
                  >
                    <span className="block text-[16px] leading-[1.35] font-semibold transition-colors group-hover:text-teal-text">
                      {e.title}{" "}
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        ↗
                      </span>
                    </span>
                    <span className="mt-1 block text-[13px] text-ink-2">
                      {e.date ? (
                        <time dateTime={isoDate(e.date)}>
                          {e.place} · {e.date}
                        </time>
                      ) : (
                        e.place
                      )}
                    </span>
                  </a>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <div>
            <Reveal as="p" delay={0.08} className="eyebrow m-0 mb-1 text-teal-text">
              <span role="heading" aria-level={3}>
                Speaking engagements
              </span>
            </Reveal>
            <Stagger as="ul" gap={0.06} className="m-0 list-none border-b border-rule-strong p-0">
              {engagements.map((g) => (
                <StaggerItem as="li" key={g.venue} className="border-t border-rule-strong py-4 first:border-t-0">
                  <p className="m-0 text-[16px] leading-[1.35] font-semibold">{g.venue}</p>
                  <ul className="m-0 mt-1.5 flex list-none flex-col gap-1 p-0">
                    {g.talks.map((t) => (
                      <li key={t.title} className="text-[14px] leading-[1.45] text-ink-2">
                        {isVideo(t) ? (
                          <button
                            type="button"
                            onClick={() => onPlay(t)}
                            className="link group cursor-pointer text-left"
                          >
                            {t.title}{" "}
                            <span
                              aria-hidden="true"
                              className="inline-block text-[11px] transition-transform duration-300 group-hover:scale-125"
                            >
                              ▶
                            </span>
                          </button>
                        ) : (
                          t.title
                        )}
                      </li>
                    ))}
                  </ul>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  )
}

function Catch({ onPlay }: { onPlay: (v: Video) => void }) {
  return (
    <section id="catch" aria-labelledby="catch-title" className="scroll-mt-20 border-t border-rule bg-paper">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal>
          <SectionHead
            id="catch-title"
            eyebrow="02 — Catch us in"
            title="Talks, panels, and features."
            titleClassName="mb-9"
          />
        </Reveal>
        <Stagger as="ul" className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 md:grid-cols-4">
          {features.map((f) => (
            <StaggerItem as="li" key={f.id}>
              <button
                type="button"
                onClick={() => onPlay(f)}
                aria-label={`Play: ${f.title}`}
                className="card-lift group block h-full w-full cursor-pointer overflow-hidden rounded-soft border border-rule-strong bg-white text-left text-ink"
              >
                <div className="relative aspect-video overflow-hidden bg-dark">
                  <img
                    src={videoThumb(f.id)}
                    alt=""
                    loading="lazy"
                    width={480}
                    height={360}
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-dark/0 transition-colors duration-500 group-hover:bg-dark/20"
                  />
                  <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coral pl-[3px] text-[14px] text-ink shadow-[0_8px_20px_-6px_rgba(0,0,0,.5)] transition-transform duration-300 group-hover:scale-110">
                      ▶
                    </span>
                  </span>
                </div>
                <div className="p-4">
                  <p className="eyebrow m-0 text-coral-text">YouTube · {f.kind}</p>
                  <h3 className="mt-1.5 mb-0 text-[15px] leading-[1.3] font-semibold">{f.title}</h3>
                </div>
              </button>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal>
          <a
            href={press.href}
            target="_blank"
            rel="noopener noreferrer"
            className="card-lift group mt-4 grid items-center gap-3 rounded-soft bg-white px-6 py-5 text-ink md:grid-cols-[auto_1fr_auto] md:gap-5"
          >
            <span className="eyebrow text-coral-text">Feature</span>
            <span className="text-[15px] font-semibold">{press.title}</span>
            <span className="text-[13px] text-teal-text">
              {press.source}{" "}
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                ↗
              </span>
            </span>
          </a>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="mt-4 grid items-center gap-3 rounded-soft bg-white px-6 py-5 md:grid-cols-[auto_1fr_auto] md:gap-5">
            <p className="eyebrow m-0 text-teal-text">
              <time dateTime={isoDate(upcomingTalk.date)}>{upcomingTalk.date}</time>
            </p>
            <p className="m-0 text-[15px]">
              <span className="font-semibold">{upcomingTalk.title}</span>
              <span className="text-ink-2"> — {upcomingTalk.host}</span>
            </p>
            <p className="m-0 text-[13px] text-ink-2">
              {upcomingTalk.note} · {upcomingTalk.date}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Journal() {
  return (
    <section id="journal" aria-labelledby="journal-title" className="scroll-mt-20 border-t border-rule bg-white">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal>
          <p className="eyebrow m-0 mb-3.5 text-teal-text">03 — Journal</p>
          <div className="mb-9 flex flex-wrap items-baseline justify-between gap-3">
            <h2
              id="journal-title"
              className="m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.01em] md:text-[34px]"
            >
              Writing from the team.
            </h2>
            <p className="m-0 text-[13px] text-ink-2">Published on Substack</p>
          </div>
        </Reveal>
        <Stagger as="ul" gap={0.1} className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
          {essays.map((e) => (
            <StaggerItem as="li" key={e.href}>
              <a
                href={e.href}
                target="_blank"
                rel="noopener noreferrer"
                className="card-lift group relative flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-soft border border-rule-strong bg-paper p-[26px] text-ink"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-teal transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100"
                />
                <div>
                  <div className="flex justify-between gap-3">
                    <p className="eyebrow m-0 text-teal-text">Substack · Essay</p>
                    <p className="eyebrow m-0 text-ink-2">{e.author}</p>
                  </div>
                  <h3 className="mt-[18px] mb-0 text-[22px] leading-[1.15] font-semibold">{e.title}</h3>
                  <p className="mt-2.5 mb-0 text-[13px] leading-[1.5] text-ink-2">{e.excerpt}</p>
                </div>
                <span className="mt-4 text-[14px] text-teal-text">
                  Read <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </a>
            </StaggerItem>
          ))}
        </Stagger>

        <Stagger as="ul" gap={0.1} className="m-0 mt-14 grid list-none gap-4 p-0 md:grid-cols-2" aria-label="Team presence">
          {team.map((m) => (
            <StaggerItem
              as="li"
              key={m.slug}
              className="grid grid-cols-[64px_1fr] items-start gap-4 rounded-soft border border-rule-strong bg-paper p-5"
            >
              <div className="h-16 w-16 overflow-hidden rounded-full bg-[#ddd]">
                <img
                  src={m.photo}
                  alt={m.name}
                  loading="lazy"
                  width={128}
                  height={128}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <h3 className="m-0 text-[15px] font-semibold">{m.name}</h3>
                <p className="eyebrow mt-[3px] mb-2.5 text-teal-text">{m.role}</p>
                <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                  {m.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="jump-pill">
                        {l.label === "Google Scholar" ? "Scholar" : l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
