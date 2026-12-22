import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { CtaBand } from "@/components/site/cta-band"
import { EASE, Reveal, SplitWords, Stagger, StaggerItem } from "@/components/site/motion"
import { SectionHead } from "@/components/site/page-hero"
import { EssayCards } from "@/components/site/essay-cards"
import { LibraryScene } from "@/components/site/library-scene"
import { TeamRow } from "@/components/site/team-row"
import { VideoDialog } from "@/components/site/video"
import { type TeamMember, team } from "@/data/team"
import {
  type Feature,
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
  return (
    <section aria-labelledby="page-title" className="overflow-hidden bg-paper">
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
        <LibraryScene />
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
            <Reveal as="p" className="eyebrow m-0 mb-3 text-teal-text">
              <span role="heading" aria-level={3}>
                Past Humane Robotics events
              </span>
            </Reveal>
            <Stagger as="ul" className="m-0 flex list-none flex-col gap-2.5 p-0">
              {pastEvents.map((e) => (
                <StaggerItem as="li" key={e.title}>
                  <a
                    href={e.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid grid-cols-[76px_minmax(0,1fr)_auto] items-center gap-4 rounded-[10px] border border-rule-strong bg-white px-4 py-3.5 text-ink transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-teal/45 hover:shadow-[0_16px_30px_-22px_rgba(15,29,28,0.5)] sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:px-5"
                  >
                    <span className="block self-start">
                      <span className="block text-[14px] leading-tight font-semibold">{e.place}</span>
                      {e.date ? (
                        <time dateTime={isoDate(e.date)} className="mt-1 block text-[12px] text-ink-2">
                          {e.date}
                        </time>
                      ) : null}
                    </span>
                    <span className="block text-[15px] leading-[1.3] font-semibold transition-colors group-hover:text-teal-text">
                      {e.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid size-9 place-items-center rounded-full border border-rule-strong text-[13px] text-ink-2 transition-[background-color,color,border-color] duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-white"
                    >
                      <span className="inline-block transition-transform duration-300 group-hover:translate-x-px group-hover:-translate-y-px">
                        ↗
                      </span>
                    </span>
                  </a>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <div>
            <Reveal as="p" delay={0.08} className="eyebrow m-0 mb-3 text-teal-text">
              <span role="heading" aria-level={3}>
                Speaking engagements
              </span>
            </Reveal>
            <Stagger as="ul" gap={0.06} className="m-0 flex list-none flex-col gap-2.5 p-0">
              {engagements.map((g) => (
                <StaggerItem
                  as="li"
                  key={g.venue}
                  className="grid gap-x-4 gap-y-2 rounded-[10px] border border-rule-strong bg-white px-4 py-3.5 transition-[border-color,box-shadow] duration-300 hover:border-teal/45 hover:shadow-[0_16px_30px_-22px_rgba(15,29,28,0.5)] sm:grid-cols-[112px_minmax(0,1fr)] sm:px-5"
                >
                  <p className="m-0 pt-px text-[14px] leading-tight font-semibold">{g.venue}</p>
                  <ul className="m-0 flex list-none flex-col p-0">
                    {g.talks.map((t) => {
                      const row = "flex w-full items-center justify-between gap-4 py-1 text-left text-[15px] leading-[1.3] font-semibold text-ink"
                      return (
                        <li key={t.title} className="border-t border-rule pt-2 first:border-t-0 first:pt-0 [&:not(:last-child)]:pb-2">
                          {isVideo(t) ? (
                            <button type="button" onClick={() => onPlay(t)} className={`group cursor-pointer ${row}`}>
                              <span className="transition-colors group-hover:text-teal-text">{t.title}</span>
                              <span
                                aria-hidden="true"
                                className="grid size-9 shrink-0 place-items-center rounded-full border border-rule-strong pl-px text-[10px] text-ink-2 transition-[background-color,color,border-color] duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-white"
                              >
                                <span className="inline-block transition-transform duration-300 group-hover:scale-110">▶</span>
                              </span>
                            </button>
                          ) : (
                            <p className={`m-0 min-h-11 ${row}`}>{t.title}</p>
                          )}
                        </li>
                      )
                    })}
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

/** The founders a video features, from its speaker field. */
const speakersOf = (f: Feature): TeamMember[] =>
  !f.speaker ? [] : f.speaker === "Both" ? team : team.filter((m) => m.name.startsWith(f.speaker as string))

function FeatureCard({ f, onPlay }: { f: Feature; onPlay: (v: Video) => void }) {
  const people = speakersOf(f)
  return (
    <button
      type="button"
      onClick={() => onPlay(f)}
      aria-label={`Play: ${f.title}`}
      className="card-lift group flex h-full w-full cursor-pointer flex-col rounded-[16px] border border-rule-strong bg-white p-2.5 text-left text-ink"
    >
      <span className="relative block aspect-[16/10] overflow-hidden rounded-[11px] bg-dark">
        <img
          src={videoThumb(f.id)}
          alt=""
          loading="lazy"
          width={480}
          height={360}
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]"
        />
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <span className="flex translate-y-1 items-center gap-2 rounded-full border border-white/40 bg-white/20 py-1.5 pr-1.5 pl-3.5 text-[12px] font-medium text-white opacity-0 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)] backdrop-blur-md transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
            Play
            <span className="grid size-6 place-items-center rounded-full bg-white pl-px text-[9px] text-ink">▶</span>
          </span>
        </span>
      </span>
      <span className="block px-1.5 pt-3.5 pb-4 text-[15px] leading-[1.3] font-semibold">{f.title}</span>
      <span className="mx-1.5 mt-auto flex items-center justify-between gap-3 border-t border-rule pt-3 pb-1">
        <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink-2">
          {people.length ? (
            <span className="flex -space-x-1.5">
              {people.map((m) => (
                <img
                  key={m.slug}
                  src={m.photo}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 rounded-full object-cover object-top ring-2 ring-white"
                />
              ))}
            </span>
          ) : (
            <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-ink-2" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
              <path d="M10 9.2v5.6l4.8-2.8z" fill="#fff" />
            </svg>
          )}
          <span className="truncate">{people.length ? people.map((m) => m.name).join(" & ") : "YouTube"}</span>
        </span>
        <span className="shrink-0 rounded-full border border-rule bg-paper px-2.5 py-1 text-[11px] text-ink-2">{f.kind}</span>
      </span>
    </button>
  )
}

function Catch({ onPlay }: { onPlay: (v: Video) => void }) {
  const kinds = [...new Set(features.map((f) => f.kind))]
  const [kind, setKind] = useState<string | null>(null)
  const shown = kind ? features.filter((f) => f.kind === kind) : features
  const reduce = useReducedMotion()

  return (
    <section id="catch" aria-labelledby="catch-title" className="scroll-mt-20 border-t border-rule bg-paper">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal>
          <SectionHead
            id="catch-title"
            eyebrow="02 — Catch us in"
            title="Talks, panels, and features."
            titleClassName="mb-6"
          />
        </Reveal>
        <Reveal delay={0.05}>
          <div role="group" aria-label="Show" className="mb-7 flex flex-wrap gap-2">
            {[null, ...kinds].map((k) => {
              const on = kind === k
              return (
                <button
                  key={k ?? "all"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setKind(k)}
                  className={cn(
                    "relative cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300",
                    on
                      ? "text-white"
                      : "bg-white text-ink shadow-[0_1px_2px_rgba(15,29,28,0.08),inset_0_0_0_1px_rgba(15,29,28,0.08)] hover:text-teal-text",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="kind-chip"
                      className="absolute inset-0 rounded-full bg-ink shadow-[0_6px_16px_-8px_rgba(15,29,28,0.7)]"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{k ?? "All"}</span>
                </button>
              )
            })}
          </div>
        </Reveal>
        <Reveal>
          <motion.ul layout={!reduce} className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((f) => (
                <motion.li
                  key={f.id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <FeatureCard f={f} onPlay={onPlay} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </Reveal>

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
    <section id="journal" aria-labelledby="journal-title" className="scroll-mt-20 overflow-hidden border-t border-rule bg-white">
      <div className="container-ihr py-12 md:py-[72px]">
        <EssayCards
          essays={essays}
          id="journal-title"
          eyebrow="03 — Journal"
          title="Writing from the team."
          note="Published on Substack"
        />
        <div className="mt-20 md:mt-28">
          <TeamRow team={team} label="Team presence" />
        </div>
      </div>
    </section>
  )
}
