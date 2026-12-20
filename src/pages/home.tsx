import { motion } from "motion/react"
import { useState } from "react"
import { Link } from "react-router"
import { HeroHandshake } from "@/components/site/converge"
import { CtaBand } from "@/components/site/cta-band"
import { GlobePanel } from "@/components/site/globe"
import { Arrow, CountUp, EASE, GridPanel, Reveal, SplitWords, Stagger, StaggerItem } from "@/components/site/motion"
import { Mission } from "@/components/site/mission"
import { ReportPopup } from "@/components/site/report-popup"
import { TeamCard } from "@/components/site/team-card"
import { VideoDialog } from "@/components/site/video"
import { layers } from "@/data/faq"
import { corridor } from "@/data/research"
import { team } from "@/data/team"
import { features, videoThumb } from "@/data/work"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import handshake from "@/assets/images/handshake.webp"
import hrlIcon from "@/assets/images/hrl-icon.png"

const stats = [
  { value: "600+", label: "conversations with robotics companies, researchers and buyers" },
  { value: "3 regions", label: "research partners across the US, Europe and Asia" },
  { value: "150+", label: "robotics companies reached through our Asia research partners" },
]

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE, delay },
})

function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-[calc(100svh-var(--header-h))] flex-col overflow-hidden bg-[linear-gradient(180deg,#F2F2F2_0%,#fff_100%)]"
    >
      <HeroHandshake src={handshake} />
      <div className="container-ihr relative flex flex-1 flex-col items-center justify-center gap-5 py-16 text-center md:py-20">
        <motion.img
          src={hrlIcon}
          alt=""
          width={84}
          height={84}
          className="h-[84px] w-[84px]"
          initial={{ opacity: 0, scale: 0.6, rotate: -120 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.2, ease: EASE }}
        />
        <motion.p className="eyebrow m-0 text-teal-text" {...fadeUp(0.25)}>
          Humane Robotics Labs
        </motion.p>
        <SplitWords
          id="hero-title"
          text="The human layer of robotics."
          delay={0.35}
          stagger={0.07}
          className="m-0 max-w-[760px] text-[40px] leading-[1.05] font-semibold tracking-[-0.02em] [text-shadow:0_1px_2px_rgba(19,32,31,0.10)] md:text-[58px]"
        />
        <motion.p className="m-0 max-w-[640px] text-[18px] leading-[1.45] text-ink-2 md:text-[21px]" {...fadeUp(0.75)}>
          Real-world data on how people respond to robots.
        </motion.p>
        <motion.div className="mt-2 flex flex-wrap justify-center gap-3" {...fadeUp(0.9)}>
          <Link to="/contact" className="pill-coral">
            Get in touch
          </Link>
          <Link to="/robotics-companies" className="pill-outline">
            For Robotics Companies
          </Link>
        </motion.div>
      </div>
      <motion.a
        href="#offer-title"
        aria-label="Scroll to the next section"
        className="absolute bottom-6 left-1/2 hidden h-10 w-6 -translate-x-1/2 items-start justify-center rounded-full border border-ink/25 pt-2 md:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
      >
        <motion.span
          className="block h-2 w-[3px] rounded-full bg-ink/50"
          animate={{ y: [0, 10, 0], opacity: [1, 0.2, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.a>
    </section>
  )
}

const layerCard = [
  {
    pos: "md:left-[calc(100%_-_300px)] md:top-0",
    look: "border border-paper/[0.14] bg-paper/[0.06] text-paper shadow-float backdrop-blur-[6px]",
    label: "text-teal-light",
    text: "text-dark-text",
    delay: "2.4s",
  },
  {
    pos: "md:left-[calc((100%_-_300px)_*_0.5)] md:top-[120px]",
    look: "border border-teal-light/35 bg-[rgba(29,58,56,.85)] text-paper shadow-[0_20px_40px_-20px_rgba(0,0,0,.7)]",
    label: "text-teal-light",
    text: "text-dark-text",
    delay: "1.2s",
  },
  {
    pos: "md:left-0 md:top-[240px]",
    look: "bg-paper text-ink shadow-float-strong",
    label: "text-coral-text",
    text: "text-ink-2",
    delay: "0s",
  },
]

function Offer() {
  // Outermost layer first, as on the original: end users, staff, buyers.
  const ordered = [layers[2], layers[1], layers[0]]
  return (
    <section aria-labelledby="offer-title" className="border-t border-rule bg-white">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal>
          <GridPanel className="rounded-panel p-7 shadow-panel sm:p-10 md:p-14">
            <div className="relative grid items-center gap-10 md:grid-cols-2 md:gap-14">
              <Stagger>
                <StaggerItem as="p" className="eyebrow m-0 mb-3.5 text-teal-light">
                  01 — For robotics companies
                </StaggerItem>
                <StaggerItem>
                  <h2
                    id="offer-title"
                    className="m-0 mb-3.5 scroll-mt-28 text-[30px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[38px]"
                  >
                    Know how people will respond to your robot before your customers do.
                  </h2>
                </StaggerItem>
                <StaggerItem as="p" className="m-0 mb-6 max-w-[440px] leading-[1.5] text-dark-text">
                  Engineering proves the robot works. We show whether people will accept it, use it and keep using it — the
                  evidence your buyers and investors are asking for.
                </StaggerItem>
                <StaggerItem>
                  <Link to="/robotics-companies" className="group pill-coral px-6! py-[13px]!">
                    How a study works <Arrow />
                  </Link>
                </StaggerItem>
              </Stagger>
              <Stagger as="ul" gap={0.15} delay={0.2} className="relative m-0 flex list-none flex-col gap-4 p-0 md:block md:h-[352px]">
                {ordered.map((layer, i) => (
                  <StaggerItem
                    as="li"
                    key={layer.key}
                    className={cn("w-full md:absolute md:w-[300px]", layerCard[i].pos)}
                  >
                    <div
                      className={cn(
                        "rounded-soft px-[22px] py-5 transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.02] md:animate-float",
                        layerCard[i].look,
                      )}
                      style={{ animationDelay: layerCard[i].delay }}
                    >
                      <p className={cn("eyebrow m-0", layerCard[i].label)}>{layer.name}</p>
                      <p className={cn("mt-2 mb-0 text-[14px] leading-[1.45]", layerCard[i].text)}>{layer.short}</p>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </GridPanel>
        </Reveal>
        <Stagger as="dl" className="m-0 mt-8 grid border-t border-rule-strong md:mt-10 md:grid-cols-3">
          {stats.map((s) => (
            <StaggerItem
              key={s.value}
              className="flex flex-col-reverse gap-1.5 border-b border-rule-strong py-5 md:border-b-0 md:px-6 md:not-first:border-l md:first:pl-0 md:last:pr-0"
            >
              <dt className="max-w-[300px] text-[14px] leading-[1.45] text-ink-2">{s.label}</dt>
              <dd className="m-0 text-[34px] leading-none font-semibold tracking-[-0.02em] md:text-[40px]">
                <CountUp value={s.value} />
              </dd>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

function Corridor() {
  return (
    <section aria-labelledby="corridor-title" className="border-t border-rule bg-paper">
      <div className="container-ihr grid items-center gap-12 py-12 md:grid-cols-2 md:gap-14 md:py-[72px]">
        <Stagger>
          <StaggerItem as="p" className="eyebrow m-0 mb-3.5 text-teal-text">
            02 — The East–West Corridor
          </StaggerItem>
          <StaggerItem>
            <h2 id="corridor-title" className="m-0 mb-4 text-[30px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[38px]">
              Lessons from a world already living with robots.
            </h2>
          </StaggerItem>
          <StaggerItem as="p" className="m-0 mb-7 leading-[1.5] text-ink-2">
            Japan and Korea have decades of robots in homes, hospitals and care. We bring what people there have learned to the
            teams building the next wave in the US and Europe.
          </StaggerItem>
          <StaggerItem as="dl" className="m-0 border-t border-rule-strong">
            {[
              { ...corridor.east, tone: "text-teal-text" },
              { ...corridor.west, tone: "text-coral-text" },
            ].map((row) => (
              <div key={row.label} className="grid gap-2 border-b border-rule-strong py-4 sm:grid-cols-[200px_1fr] sm:gap-4">
                <dt className={cn("eyebrow whitespace-nowrap", row.tone)}>{row.label}</dt>
                <dd className="m-0 text-[14px] text-ink-2">{row.text}</dd>
              </div>
            ))}
          </StaggerItem>
          <StaggerItem as="p" className="mt-[22px] mb-0 text-[14px]">
            <Link to="/research#corridor" className="link group">
              How we use it in our studies <Arrow />
            </Link>
          </StaggerItem>
        </Stagger>
        <Reveal delay={0.15} className="mx-auto w-full max-w-[320px] md:mr-0 md:ml-auto md:max-w-[520px]">
          <GlobePanel />
        </Reveal>
      </div>
    </section>
  )
}


function Team() {
  return (
    <section aria-labelledby="team-title" className="border-t border-rule bg-paper">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal>
          <p className="eyebrow m-0 mb-3.5 text-teal-text">04 — Core team</p>
          <h2 id="team-title" className="m-0 mb-9 text-[30px] leading-[1.1] font-semibold md:text-[34px]">
            Meet the team.
          </h2>
        </Reveal>
        <Stagger as="ul" gap={0.12} className="m-0 grid list-none gap-6 p-0 md:grid-cols-2 md:gap-8">
          {team.map((m) => (
            <StaggerItem as="li" key={m.slug}>
              <TeamCard member={m} />
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal as="p" className="mt-8 mb-0 text-[14px]">
          <Link to="/about" className="link group">
            About Humane Robotics Labs <Arrow />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

function VideoCard({ id, eyebrow, title, more, moreHref }: { id: string; eyebrow: string; title: string; more: string; moreHref: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card-lift group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-soft border border-rule-strong bg-white text-ink">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Play: ${title}`}
        className="relative h-[140px] shrink-0 overflow-hidden bg-dark"
      >
        <img
          src={videoThumb(id)}
          alt=""
          loading="lazy"
          width={480}
          height={270}
          className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-smooth)] group-hover:scale-[1.06]"
        />
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coral pl-[3px] text-[14px] text-ink shadow-[0_8px_20px_-6px_rgba(0,0,0,.5)] transition-transform duration-300 group-hover:scale-110">
            ▶
          </span>
        </span>
      </button>
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow m-0 text-coral-text">{eyebrow}</p>
        <h3 className="mt-1.5 mb-0 text-[18px] leading-[1.2] font-semibold">{title}</h3>
        <Link to={moreHref} className="mt-auto mb-0 pt-3 text-[14px] text-teal-text hover:text-coral-text">
          {more} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>
      <VideoDialog id={id} title={title} open={open} onOpenChange={setOpen} />
    </div>
  )
}

function Resources() {
  const podcast = features.find((f) => f.id === "tljQnwkLJeY")!
  const talk = features.find((f) => f.id === "O8653Zkcnkc")!
  return (
    <section aria-labelledby="resources-title" className="border-t border-rule bg-white">
      <div className="container-ihr py-12 md:py-[72px]">
        <Reveal className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">05 — Research</p>
            <h2 id="resources-title" className="m-0 text-[30px] leading-[1.1] font-semibold md:text-[34px]">
              Reports, webinars, podcasts and talks.
            </h2>
          </div>
          <Link to="/research" className="link group text-[14px]">
            All research <Arrow />
          </Link>
        </Reveal>
        <Stagger as="ul" gap={0.1} className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          <StaggerItem as="li">
            <Link to="/research#report-access" className="card-lift group block h-full rounded-soft">
              <GridPanel
                className="flex h-full min-h-[300px] flex-col justify-between gap-6 rounded-soft p-6"
                gridMask="radial-gradient(80% 90% at 80% 20%, #000, transparent)"
              >
                <div className="relative flex flex-wrap items-center justify-between gap-2">
                  <p className="eyebrow m-0 text-teal-light">Report</p>
                  <p className="eyebrow m-0 rounded-full bg-coral px-2.5 py-[5px] text-ink">Launching Dec 3</p>
                </div>
                <div className="relative">
                  <h3 className="m-0 text-[20px] leading-[1.15] font-semibold tracking-[-0.01em]">The Social Robots Landscape</h3>
                  <p className="mt-2 mb-0 text-[13px] leading-[1.5] text-dark-text">
                    62 active social and service robots mapped across business and tech stack. Launching December 3, San
                    Francisco.
                  </p>
                  <p className="mt-3 mb-0 text-[14px] text-teal-light">
                    Request the report <Arrow />
                  </p>
                </div>
              </GridPanel>
            </Link>
          </StaggerItem>
          <StaggerItem as="li">
            <Link
              to="/research#webinars"
              className="card-lift group flex h-full min-h-[300px] flex-col justify-between gap-6 rounded-soft border border-rule-strong bg-white p-6 text-ink"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <p className="eyebrow m-0 text-teal-text">Webinars</p>
                <p className="eyebrow m-0 flex items-center gap-1.5 text-coral-text">
                  <span aria-hidden="true" className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-coral" />
                  </span>
                  Live · 60 min
                </p>
              </div>
              <div>
                <h3 className="m-0 text-[20px] leading-[1.15] font-semibold">Human-response insights for robotics</h3>
                <p className="mt-2 mb-0 text-[13px] leading-[1.5] text-ink-2">
                  Our series on market, design and compliance for industry, investors and researchers.
                </p>
                <p className="mt-3 mb-0 text-[14px] text-teal-text">
                  Upcoming sessions <Arrow />
                </p>
              </div>
            </Link>
          </StaggerItem>
          <StaggerItem as="li">
            <VideoCard id={podcast.id} eyebrow="Catch us in · Podcast" title={podcast.title} more="Podcasts and features" moreHref="/our-work#catch" />
          </StaggerItem>
          <StaggerItem as="li">
            <VideoCard id={talk.id} eyebrow="Talk" title={talk.title} more="Events and talks" moreHref="/our-work#catch" />
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  )
}

export default function Home() {
  usePageMeta(undefined)
  return (
    <>
      <ReportPopup />
      <Hero />
      <Offer />
      <Corridor />
      <Mission eyebrow="03 — Why it matters" />
      <Team />
      <Resources />
      <CtaBand />
    </>
  )
}
