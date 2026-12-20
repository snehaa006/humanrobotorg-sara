import { FileText, ListChecks, Share, Users } from "lucide-react"
import { motion, useScroll, useTransform } from "motion/react"
import { useRef } from "react"
import { Link } from "react-router"
import { CtaBand } from "@/components/site/cta-band"
import { FaqList } from "@/components/site/faq"
import { Arrow, EASE, GridPanel, Reveal, SplitWords, Stagger, StaggerItem } from "@/components/site/motion"
import { layers, studyFaq } from "@/data/faq"
import { deliverables, studies } from "@/data/studies"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import glassArc from "@/assets/images/glass-arc.webp"

const problems = [
  { title: "Pilots stall.", text: "The robot performs in the demo, then staff work around it and usage drops." },
  {
    title: "Buyers want proof.",
    text: "Procurement asks how residents, patients or guests will respond. “We tested it internally” isn’t enough.",
  },
  { title: "Investors ask the same question.", text: "Will people actually use it, trust it and keep it?" },
]

const useCases = [
  "Companion & social robots",
  "Humanoids entering homes and workplaces",
  "Care & healthcare robots",
  "Hospitality & service robots",
]

const deliverableIcons = [FileText, ListChecks, Share, Users]

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE, delay },
})

function Head({ eyebrow, title, id }: { eyebrow: string; title: string; id: string }) {
  return (
    <Reveal>
      <p className="eyebrow m-0 mb-3.5 text-teal-text">{eyebrow}</p>
      <h2 id={id} className="m-0 mb-8 max-w-[720px] text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[34px]">
        {title}
      </h2>
    </Reveal>
  )
}

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"])
  const rotate = useTransform(scrollYProgress, [0, 1], [0, -4])
  return (
    <section
      ref={ref}
      aria-labelledby="page-title"
      className="relative flex min-h-[min(640px,calc(100svh-var(--header-h)))] flex-col overflow-hidden border-b border-rule bg-[linear-gradient(180deg,#F2F2F2_0%,#fff_100%)]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <motion.img
          src={glassArc}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-top select-none"
          style={{ y, rotate }}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 0.8, scale: 1 }}
          transition={{ duration: 1.8, ease: EASE }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_55%,rgba(255,255,255,.88),rgba(255,255,255,.35)_70%,transparent)]" />
      </div>
      <div className="container-ihr relative flex flex-1 flex-col items-center justify-center gap-5 py-16 text-center md:py-20">
        <motion.p className="eyebrow m-0 text-teal-text" {...fadeUp(0.1)}>
          For Robotics Companies
        </motion.p>
        <SplitWords
          id="page-title"
          text="Your robot works. Will people accept it?"
          delay={0.2}
          className="m-0 max-w-[820px] text-[40px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[58px]"
        />
        <motion.p className="m-0 max-w-[680px] text-[18px] leading-[1.45] text-ink-2 md:text-[20px]" {...fadeUp(0.6)}>
          Human-response studies that show how buyers, staff and end users react to your robot - the evidence you need to win
          pilots, pass procurement and raise your next round.
        </motion.p>
        <motion.div className="mt-2 flex flex-wrap items-center justify-center gap-3" {...fadeUp(0.75)}>
          <Link to="/contact#book" className="pill-coral">
            Book a discovery call
          </Link>
          <a href="#how-it-works" className="group pill-outline bg-white/60">
            See how it works <Arrow down />
          </a>
        </motion.div>
      </div>
    </section>
  )
}

function ReportSample() {
  const bars = [
    { h: "62%", c: "bg-teal" },
    { h: "88%", c: "bg-teal" },
    { h: "46%", c: "bg-coral" },
    { h: "76%", c: "bg-teal" },
    { h: "38%", c: "bg-teal" },
    { h: "96%", c: "bg-coral" },
  ]
  const lines = (n: number) =>
    Array.from({ length: n }, (_, i) => (
      <span key={i} className="block h-2.5 rounded-full bg-[#c9cfce]" style={{ width: `${[96, 88, 100, 72][i % 4]}%` }} />
    ))
  return (
    <Reveal as="figure" delay={0.1} className="m-0 mx-auto w-full max-w-[440px]">
      <motion.div
        aria-hidden="true"
        className="relative overflow-hidden rounded-[10px] bg-white p-7 shadow-panel md:p-9"
        whileHover={{ rotate: -1, y: -6 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
      >
        <p className="eyebrow m-0 text-teal-text">Human-response study</p>
        <p className="mt-2 mb-5 text-[20px] leading-tight font-semibold">Findings by user group</p>
        <div className="blur-[5px] select-none">
          <div className="mb-6 flex flex-col gap-2">{lines(4)}</div>
          <div className="mb-6 flex h-[120px] items-end gap-3 border-b border-rule-strong">
            {bars.map((b, i) => (
              <motion.span
                key={i}
                className={cn("block flex-1 origin-bottom rounded-t-[4px]", b.c)}
                style={{ height: b.h }}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.3 + i * 0.08 }}
              />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-[6px] bg-[#eef1f0] p-3">
                <span className="mb-2 block h-2 w-2/3 rounded-full bg-[#9fb0ad]" />
                <span className="mb-1.5 block h-2 rounded-full bg-[#c9cfce]" />
                <span className="block h-2 w-4/5 rounded-full bg-[#c9cfce]" />
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-2">{lines(4)}</div>
        </div>
      </motion.div>
      <figcaption className="mt-3 text-center text-[13px] text-ink-2">Illustrative sample of a report page.</figcaption>
    </Reveal>
  )
}

export default function RoboticsCompanies() {
  usePageMeta(
    "For Robotics Companies",
    "Human-response studies that show how buyers, staff and end users react to your robot - the evidence you need to win pilots, pass procurement and raise your next round.",
  )
  const layerLook = [
    { card: "border border-rule-strong bg-white", label: "text-coral-text", text: "text-ink-2" },
    { card: "bg-[#1d3a38] text-paper", label: "text-teal-light", text: "text-dark-text" },
    { card: "bg-ink text-paper", label: "text-teal-light", text: "text-dark-text" },
  ]
  const layerIds = ["buyers", "staff", "end-users"]
  const offsets = ["lg:mt-[84px]", "lg:mt-[56px]", "lg:mt-[28px]", "lg:mt-0"]

  return (
    <>
      <Hero />

      <section aria-labelledby="problem-title" className="bg-white">
        <div className="container-ihr py-12 md:py-[72px]">
          <Head eyebrow="The problem" title="The bottleneck has moved from hardware to humans." id="problem-title" />
          <Stagger as="ul" className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
            {problems.map((p, i) => (
              <StaggerItem as="li" key={p.title} className="card-lift rounded-soft bg-paper p-[26px]">
                <p className="eyebrow m-0 text-coral-text">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2.5 mb-2 text-[20px] leading-tight font-semibold">{p.title}</h3>
                <p className="m-0 text-[15px] leading-[1.5] text-ink-2">{p.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal as="p" className="mt-8 mb-0 max-w-[720px] border-l-2 border-rule-strong pl-4 text-[17px] leading-[1.5] font-semibold">
            The market leaders are building this capability in-house. We give you it without the hire.
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="audiences-title" id="who-we-study" className="scroll-mt-20 border-t border-rule bg-paper">
        <div className="container-ihr py-12 md:py-[72px]">
          <Head
            eyebrow="Who we study — your customer’s customer"
            title="We study the people your robot has to win over."
            id="audiences-title"
          />
          <Stagger
            as="ol"
            gap={0.14}
            className="m-0 grid list-none items-stretch gap-3 p-0 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:gap-4"
          >
            {layers.map((layer, i) => (
              <li key={layer.key} id={layerIds[i]} className="contents">
                {i > 0 ? (
                  <StaggerItem
                    as="span"
                    aria-hidden="true"
                    className="flex items-center justify-center text-[22px] text-teal-text max-md:rotate-90"
                  >
                    <motion.span
                      className="inline-block"
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
                    >
                      →
                    </motion.span>
                  </StaggerItem>
                ) : null}
                <StaggerItem className={cn("card-lift flex scroll-mt-24 flex-col rounded-soft p-[26px]", layerLook[i].card)}>
                  <p className={cn("eyebrow m-0", layerLook[i].label)}>Layer {i + 1}</p>
                  <h3 className="mt-2.5 mb-2 text-[20px] leading-tight font-semibold">{layer.name}</h3>
                  <p className={cn("m-0 text-[15px] leading-[1.5]", layerLook[i].text)}>{layer.long}</p>
                </StaggerItem>
              </li>
            ))}
          </Stagger>
        </div>
      </section>

      <section aria-labelledby="steps-title" id="how-it-works" className="scroll-mt-20 border-t border-rule bg-white">
        <div className="container-ihr py-12 md:py-[72px]">
          <Head eyebrow="How it works" title="Start small. Go deeper when the findings say so." id="steps-title" />
          <Stagger as="ol" gap={0.12} className="m-0 grid list-none items-stretch gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {studies.map((s, i) => (
              <StaggerItem as="li" key={s.slug} className={offsets[i]}>
                <Link
                  to={`/studies/${s.slug}`}
                  className={cn(
                    "card-lift group flex h-full flex-col rounded-soft border-t-[3px] bg-paper p-[26px]",
                    i === 0 ? "border-coral" : "border-teal",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className={cn("eyebrow m-0", i === 0 ? "text-coral-text" : "text-teal-text")}>
                      {String(s.step).padStart(2, "0")}
                    </p>
                    {s.price ? <span className="eyebrow rounded-full bg-coral px-2.5 py-[5px] text-ink">{s.price}</span> : null}
                  </div>
                  <h3 className="mt-2.5 mb-1.5 text-[18px] leading-tight font-semibold">{s.name}</h3>
                  <p className="m-0 text-[14px] leading-[1.5] text-ink-2">{s.summary}</p>
                  <p className="mt-auto mb-0 pt-4 text-[13px] text-teal-text">
                    Learn more <Arrow />
                  </p>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section aria-labelledby="outcomes-title" className="border-t border-rule bg-paper">
        <div className="container-ihr grid items-center gap-10 py-12 md:grid-cols-2 md:gap-14 md:py-[72px]">
          <div>
            <Reveal>
              <p className="eyebrow m-0 mb-3.5 text-teal-text">What you get</p>
              <h2 id="outcomes-title" className="m-0 mb-7 text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[34px]">
                Evidence you can act on — and share.
              </h2>
            </Reveal>
            <Stagger as="ul" className="m-0 grid list-none gap-3 p-0">
              {deliverables.map((d, i) => {
                const Icon = deliverableIcons[i % deliverableIcons.length]
                return (
                  <StaggerItem
                    as="li"
                    key={d}
                    className="group flex items-center gap-4 rounded-soft border border-rule-strong bg-white px-5 py-4 transition-[border-color,transform] duration-300 hover:translate-x-1 hover:border-teal/40"
                  >
                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[rgba(88,166,166,.14)] text-teal-text transition-colors duration-300 group-hover:bg-teal group-hover:text-white">
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="text-[16px] leading-[1.35] font-semibold">{d}</span>
                  </StaggerItem>
                )
              })}
            </Stagger>
          </div>
          <ReportSample />
        </div>
      </section>

      <section aria-labelledby="usecases-title" className="border-t border-rule bg-white">
        <div className="container-ihr py-12 md:py-[72px]">
          <Head eyebrow="Who it’s for" title="Built for robots that live and work with people." id="usecases-title" />
          <Stagger as="ul" className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {useCases.map((u, i) => (
              <StaggerItem
                as="li"
                key={u}
                className="card-lift flex min-h-[150px] flex-col justify-between rounded-soft bg-paper p-[26px]"
              >
                <p className="eyebrow m-0 text-teal-text">{String(i + 1).padStart(2, "0")}</p>
                <p className="m-0 text-[19px] leading-[1.2] font-semibold">{u}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <GridPanel as="section" aria-labelledby="data-title">
        <div className="container-ihr relative grid items-center gap-8 py-12 md:grid-cols-2 md:gap-14 md:py-16">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-light">Your data stays yours</p>
            <h2 id="data-title" className="m-0 text-[30px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[38px]">
              Your findings stay yours.
            </h2>
          </Reveal>
          <Reveal delay={0.12} className="flex flex-col gap-4">
            <p className="m-0 text-[17px] leading-[1.5] text-paper">
              Your product details, study findings and participants’ personal data never leave your engagement. We only learn
              from anonymised, aggregated patterns across studies.
            </p>
            <p className="m-0 border-t border-[rgba(242,242,242,.14)] pt-4 text-[14px] leading-[1.55] text-dark-text">
              We’re researchers, not certifiers. We tell you what people think — we don’t issue safety verdicts.
            </p>
          </Reveal>
        </div>
      </GridPanel>

      <section aria-labelledby="faq-title" id="faq" className="scroll-mt-20 bg-white">
        <div className="container-ihr grid gap-8 py-12 md:grid-cols-[1fr_1.6fr] md:gap-14 md:py-[72px]">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">FAQ</p>
            <h2 id="faq-title" className="m-0 text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[34px]">
              Questions teams ask us.
            </h2>
          </Reveal>
          <FaqList items={studyFaq} />
        </div>
      </section>

      <CtaBand lede="30 minutes, no pitch deck needed." />
    </>
  )
}
