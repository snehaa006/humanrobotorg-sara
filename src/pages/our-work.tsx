import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useState } from "react"
import { CtaBand } from "@/components/site/cta-band"
import { EASE, Reveal, SplitWords, Stagger, StaggerItem } from "@/components/site/motion"
import { SectionHead } from "@/components/site/page-hero"
import { EssayCards } from "@/components/site/essay-cards"
import { LibraryScene } from "@/components/site/library-scene"
import { TeamRow } from "@/components/site/team-row"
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
  const [list, setList] = useState<"past" | "talks">("past")
  const reduce = useReducedMotion()
  const rise = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, ease: EASE, delay: i * 0.06 },
        }
  const row =
    "rounded-[6px] border border-rule-strong bg-white p-5 transition-[border-color,box-shadow,transform] duration-300 md:grid-cols-[200px_minmax(0,1fr)_auto] md:gap-x-8 md:p-6"

  return (
    <section id="events" aria-labelledby="events-title" className="scroll-mt-20 border-t border-rule bg-white">
      <div className="container-ihr grid gap-10 py-12 md:py-[72px] lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
        <Reveal className="flex flex-col">
          <p className="eyebrow m-0 mb-3.5 text-teal-text">01 — Events</p>
          <h2 id="events-title" className="m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.01em] md:text-[34px]">
            Where we’ll be.
          </h2>
          <p className="mt-3 mb-0 text-[15px] leading-[1.5] text-ink-2">Nothing on the calendar right now. New dates are posted here first.</p>
          <span className="relative mt-6 inline-flex w-fit">
            <select
              value={list}
              onChange={(e) => setList(e.target.value as "past" | "talks")}
              aria-label="Event list"
              className="cursor-pointer appearance-none rounded-full border border-rule-strong bg-white py-2 pr-10 pl-4 text-[13px] font-medium text-ink shadow-[0_1px_2px_rgba(15,29,28,0.06)] transition-colors hover:border-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
            >
              <option value="past">Past Humane Robotics events</option>
              <option value="talks">Speaking engagements</option>
            </select>
            <svg viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 right-3.5 size-3 -translate-y-1/2 text-ink-2" aria-hidden="true">
              <path d="M3.5 6 L8 10.5 L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <a href="#past" className="group mt-6 text-[14px] text-teal-text lg:mt-auto">
            Past events and speaking{" "}
            <span className="inline-block transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
          </a>
        </Reveal>

        <div id="past" className="scroll-mt-24">
          <h3 className="sr-only">{list === "past" ? "Past Humane Robotics events" : "Speaking engagements"}</h3>
          <AnimatePresence mode="wait" initial={false}>
            {list === "past" ? (
              <motion.ul
                key="past"
                exit={reduce ? undefined : { opacity: 0, y: -8, transition: { duration: 0.2 } }}
                className="m-0 flex list-none flex-col gap-4 p-0"
              >
                {pastEvents.map((e, i) => (
                  <motion.li key={e.title} {...rise(i)}>
                    <a
                      href={e.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-5 gap-y-3 text-ink hover:-translate-y-0.5 hover:border-teal/45 hover:shadow-[0_18px_34px_-24px_rgba(15,29,28,0.45)] ${row}`}
                    >
                      <span className="block">
                        <span className="block text-[17px] leading-tight font-semibold">{e.place}</span>
                        {e.date ? (
                          <time dateTime={isoDate(e.date)} className="mt-1 block text-[12.5px] text-ink-2">
                            {e.date}
                          </time>
                        ) : null}
                      </span>
                      <span className="col-span-2 row-start-2 block max-w-[30ch] text-[19px] leading-[1.25] font-semibold tracking-[-0.01em] transition-colors group-hover:text-teal-text md:col-span-1 md:col-start-2 md:row-start-1 md:text-[21px]">
                        {e.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="col-start-2 row-start-1 grid h-9 w-14 place-items-center rounded-full border border-rule-strong text-[15px] text-ink-2 transition-[background-color,color,border-color] duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-white md:col-start-3 md:self-center"
                      >
                        <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                      </span>
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
            ) : (
              <motion.ul
                key="talks"
                exit={reduce ? undefined : { opacity: 0, y: -8, transition: { duration: 0.2 } }}
                className="m-0 flex list-none flex-col gap-4 p-0"
              >
                {engagements.map((g, i) => (
                  <motion.li key={g.venue} {...rise(i)} className={`grid gap-y-2.5 hover:border-teal/45 ${row}`}>
                    <p className="m-0 text-[17px] leading-[1.3] font-semibold">{g.venue}</p>
                    <ul className="m-0 flex list-none flex-col gap-1.5 p-0 md:col-span-2">
                      {g.talks.map((t) => (
                        <li key={t.title} className="text-[15px] leading-[1.45] text-ink-2">
                          {isVideo(t) ? (
                            <button type="button" onClick={() => onPlay(t)} className="link group cursor-pointer text-left">
                              {t.title}{" "}
                              <span aria-hidden="true" className="inline-block text-[11px] transition-transform duration-300 group-hover:scale-125">
                                ▶
                              </span>
                            </button>
                          ) : (
                            t.title
                          )}
                        </li>
                      ))}
                    </ul>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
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
