import { Check, ChevronRight } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"
import glassArc from "@/assets/images/glass-arc.webp"
import { ClosingCTA } from "@/components/site/cta"
import { ChevronLink } from "@/components/site/links"
import { FaqList, LocalNav } from "@/components/site/page-parts"
import { Section, SectionHeading } from "@/components/site/section"
import { Button } from "@/components/ui/button"
import { layers, studyFaq } from "@/data/faq"
import { deliverables, studies } from "@/data/studies"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"

const problems = [
  { title: "Pilots stall.", text: "The robot performs in the demo, then staff work around it and usage drops." },
  {
    title: "Buyers want proof.",
    text: "Procurement asks how residents, patients or guests will respond. “We tested it internally” isn’t enough.",
  },
  { title: "Investors ask the same question.", text: "Will people actually use it, trust it and keep it?" },
]

const audiences = [
  "Companion & social robots",
  "Humanoids entering homes and workplaces",
  "Care & healthcare robots",
  "Hospitality & service robots",
]

export default function RoboticsCompaniesPage() {
  usePageMeta(
    "For Robotics Companies",
    "Human-response studies that show how buyers, staff and end users react to your robot — the evidence you need to win pilots, pass procurement and raise your next round.",
  )

  return (
    <>
      <header className="relative overflow-hidden bg-mist">
        <img
          src={glassArc}
          alt=""
          fetchPriority="high"
          className="pointer-events-none absolute inset-0 size-full object-cover object-[center_35%] opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(to bottom, transparent 55%, var(--color-mist))" }}
        />
        <div className="container-apple relative pt-28 pb-28 text-center md:pt-40 md:pb-36">
          <p className="text-kicker text-ink-2">For robotics companies</p>
          <h1 className="text-display mx-auto mt-4 max-w-[13ch] text-balance">Your robot works. Will people accept it?</h1>
          <p className="text-lede mx-auto mt-7 max-w-2xl text-pretty text-ink-2">
            Human-response studies that show how buyers, staff and end users react to your robot — the evidence you
            need to win pilots, pass procurement and raise your next round.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            <Button asChild variant="human" size="pill-lg">
              <Link to="/contact#book">Book a discovery call</Link>
            </Button>
            <ChevronLink to="#how-it-works">See how it works</ChevronLink>
          </div>
        </div>
      </header>

      <LocalNav
        title="Human-response studies"
        items={[
          { id: "problem", label: "The problem" },
          { id: "who", label: "Who we study" },
          { id: "how-it-works", label: "How it works" },
          { id: "deliverables", label: "What you get" },
          { id: "faq", label: "FAQ" },
        ]}
      />

      <Section id="problem" labelledBy="problem-title">
        <div className="container-apple">
          <SectionHeading
            id="problem-title"
            kicker="The problem"
            title="The bottleneck has moved from hardware to humans."
            size="title"
          />
          <ul className="mt-14 grid gap-5 md:grid-cols-3">
            {problems.map((p) => (
              <li key={p.title} className="rounded-tile bg-mist p-8">
                <h3 className="text-subtitle">{p.title}</h3>
                <p className="mt-3 text-pretty text-ink-2">{p.text}</p>
              </li>
            ))}
          </ul>
          <p className="text-title mt-20 max-w-[24ch] text-balance text-ink-3">
            The market leaders are building this capability in-house.{" "}
            <span className="text-ink">We give you it without the hire.</span>
          </p>
        </div>
      </Section>

      <Section id="who" tone="mist" labelledBy="who-title">
        <div className="container-apple">
          <SectionHeading
            id="who-title"
            kicker="Your customer’s customer"
            title="We study the people your robot has to win over."
            size="title"
          />
          <LayersExplorer />
        </div>
      </Section>

      <Section id="how-it-works" labelledBy="how-title">
        <div className="container-apple">
          <SectionHeading
            id="how-title"
            kicker="How it works"
            title="Start small. Go deeper when the findings say so."
            size="title"
            lede="Each step answers a bigger question than the last. Most teams start with a free call."
          />
          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {studies.map((s) => (
              <li key={s.slug}>
                <Link
                  to={`/studies/${s.slug}`}
                  className="group flex h-full flex-col rounded-tile bg-mist p-7 transition-colors duration-300 hover:bg-mist-2"
                >
                  <span className="flex items-center justify-between text-[13px] font-medium text-ink-2">
                    <span>Step {s.step}</span>
                    {s.price && <span className="rounded-full bg-human-soft px-2.5 py-0.5 text-human">{s.price}</span>}
                  </span>
                  <h3 className="text-subtitle mt-8">{s.name}</h3>
                  <p className="mt-3 text-[15px] text-pretty text-ink-2">{s.summary}</p>
                  <span className="mt-auto inline-flex items-center gap-0.5 pt-8 text-[15px] text-robot">
                    Learn more
                    <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="deliverables" tone="mist" labelledBy="deliverables-title">
        <div className="container-apple grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading
              id="deliverables-title"
              kicker="What you get"
              title="Evidence you can act on — and share."
              size="title"
            />
            <ul className="mt-10 space-y-5">
              {deliverables.map((d) => (
                <li key={d} className="flex gap-4 text-[17px]">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-robot text-white">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <ReportMock />
        </div>
      </Section>

      <Section labelledBy="for-title">
        <div className="container-apple grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeading id="for-title" kicker="Who it’s for" title="Built for robots that live and work with people." size="title" />
          <ul className="divide-y divide-hairline border-y border-hairline">
            {audiences.map((a) => (
              <li key={a} className="text-subtitle py-6">
                {a}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <section aria-labelledby="data-title" className="container-wide pb-24 md:pb-32">
        <div className="relative overflow-hidden rounded-tile bg-deep px-7 py-16 text-white md:px-16 md:py-24">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "radial-gradient(60% 80% at 100% 0%, rgb(127 209 196 / 0.18), transparent 70%)" }}
          />
          <div className="relative max-w-2xl">
            <p className="text-kicker text-white/60">Your data stays yours</p>
            <h2 id="data-title" className="text-title mt-3">
              Your findings stay yours.
            </h2>
            <p className="text-lede mt-6 text-white/70">
              Your product details, study findings and participants’ personal data never leave your engagement. We
              only learn from anonymised, aggregated patterns across studies.
            </p>
            <p className="mt-8 border-t border-white/15 pt-6 text-[15px] text-white/60">
              We’re researchers, not certifiers. We tell you what people think — we don’t issue safety verdicts.
            </p>
          </div>
        </div>
      </section>

      <Section id="faq" tone="mist" labelledBy="faq-title">
        <div className="container-apple grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading id="faq-title" kicker="FAQ" title="Questions teams ask us." size="title" />
          <FaqList items={studyFaq} />
        </div>
      </Section>

      <ClosingCTA text="30 minutes, no pitch deck needed." />
    </>
  )
}

/**
 * The three groups around a robot, drawn as rings from the outside in.
 * Choose a group to read what a study looks at for them.
 */
function LayersExplorer() {
  const [active, setActive] = useState(2)
  const layer = layers[active]

  return (
    <div className="mt-14 grid items-center gap-12 rounded-tile bg-paper p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:p-14">
      <div className="relative mx-auto aspect-square w-full max-w-[420px]">
        <svg viewBox="0 0 400 400" className="size-full" aria-hidden="true">
          {[190, 135, 80].map((r, i) => (
            <circle
              key={r}
              cx="200"
              cy="200"
              r={r}
              className="transition-[fill,stroke] duration-500"
              fill={i === active ? "var(--color-human-soft)" : i < active ? "var(--color-mist)" : "white"}
              stroke={i === active ? "var(--color-human-bright)" : "var(--color-hairline)"}
              strokeWidth={i === active ? 2 : 1}
            />
          ))}
          <circle cx="200" cy="200" r="26" fill="var(--color-robot-mid)" />
          <text x="200" y="205" textAnchor="middle" className="fill-white text-[13px] font-semibold">
            Robot
          </text>
        </svg>
        {layers.map((l, i) => (
          <span
            key={l.key}
            className={cn(
              "absolute left-1/2 -translate-x-1/2 text-center text-[12px] font-medium transition-colors",
              i === active ? "text-human" : "text-ink-2",
            )}
            style={{ top: `${[3.5, 17.5, 31][i]}%` }}
            aria-hidden="true"
          >
            {l.name}
          </span>
        ))}
      </div>

      <div>
        <div role="tablist" aria-label="Who we study" className="inline-flex flex-wrap gap-1 rounded-full bg-mist p-1">
          {layers.map((l, i) => (
            <button
              key={l.key}
              role="tab"
              id={`layer-tab-${l.key}`}
              aria-selected={i === active}
              aria-controls="layer-panel"
              onClick={() => setActive(i)}
              className={cn(
                "rounded-full px-4 py-2 text-[14px] transition-all duration-300",
                i === active ? "bg-white text-ink shadow-[0_1px_4px_rgb(0_0_0/0.12)]" : "text-ink-2 hover:text-ink",
              )}
            >
              {l.name.split(" & ")[0]}
            </button>
          ))}
        </div>
        <div id="layer-panel" role="tabpanel" aria-labelledby={`layer-tab-${layer.key}`} className="mt-8 min-h-40">
          <p className="text-[13px] font-medium text-ink-2">Layer {active + 1} of 3</p>
          <h3 className="text-title mt-2">{layer.name}</h3>
          <p className="text-lede mt-4 text-pretty text-ink-2">{layer.long}</p>
        </div>
      </div>
    </div>
  )
}

/** An illustrative report page. Shapes only — no real figures. */
function ReportMock() {
  const groups = [
    { name: "Buyers & decision-makers", bars: [0.72, 0.48, 0.6] },
    { name: "Staff & operators", bars: [0.55, 0.68, 0.38] },
    { name: "End users", bars: [0.82, 0.44, 0.7] },
  ]
  return (
    <figure className="relative">
      <div className="rotate-[1.5deg] rounded-[22px] bg-white p-7 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.35)] sm:p-9">
        <div className="flex items-center justify-between text-[12px] text-ink-2">
          <span className="font-semibold text-ink">Human-response study</span>
          <span>p. 12</span>
        </div>
        <p className="mt-6 text-[22px] font-semibold tracking-[-0.02em]">Findings by user group</p>
        <div className="mt-6 space-y-6">
          {groups.map((g) => (
            <div key={g.name}>
              <p className="text-[13px] font-medium">{g.name}</p>
              <div className="mt-2 space-y-1.5">
                {g.bars.map((b, i) => (
                  <div key={i} className="h-2 rounded-full bg-mist">
                    <div
                      className={cn("h-full rounded-full", i === 0 ? "bg-robot-mid" : i === 1 ? "bg-human-bright" : "bg-ink-3")}
                      style={{ width: `${b * 100}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-7 space-y-2 border-t border-hairline pt-5">
          <div className="h-2 w-11/12 rounded-full bg-mist" />
          <div className="h-2 w-4/5 rounded-full bg-mist" />
          <div className="h-2 w-2/3 rounded-full bg-mist" />
        </div>
      </div>
      <figcaption className="mt-6 text-center text-[13px] text-ink-2">Illustrative sample of a report page.</figcaption>
    </figure>
  )
}
