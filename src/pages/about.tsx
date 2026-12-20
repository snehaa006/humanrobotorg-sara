import { ArrowUpRight } from "lucide-react"
import hands from "@/assets/images/hands.webp"
import { ClosingCTA } from "@/components/site/cta"
import { Founders } from "@/components/site/founders"
import { ChevronLink } from "@/components/site/links"
import { FaqList, PageHeader } from "@/components/site/page-parts"
import { Section, SectionHeading } from "@/components/site/section"
import { companyFaq, reasons } from "@/data/faq"
import { site } from "@/data/site"
import { usePageMeta } from "@/lib/seo"

const story = [
  { when: "Nov 2025", title: "Started in Japan", text: "The work began in Japan, where people have lived and worked alongside robots for decades." },
  { when: "May 2026", title: "Incorporated", text: "Humane Robotics Labs was incorporated as a company." },
  { when: "Today", title: "Boston + Tokyo", text: "We work from Boston and Tokyo with robotics companies across the US, Japan and Europe." },
]

export default function AboutPage() {
  usePageMeta(
    "About",
    "Humane Robotics Labs runs human-response studies for robotics companies. Founding story, team, IEEE P7027 and frequently asked questions.",
  )

  return (
    <>
      <div className="bg-mist">
        <PageHeader
          eyebrow="About"
          title="About Humane Robotics Labs."
          lede="The human layer of robotics. Real-world data on how people respond to robots."
          align="center"
        />
        <div className="relative mx-auto max-w-[1440px]">
          <img src={hands} alt="A robot hand and a human hand reaching toward each other" className="w-full" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, var(--color-mist), transparent 25%, transparent 75%, white), linear-gradient(to right, var(--color-mist), transparent 10%, transparent 90%, var(--color-mist))",
            }}
          />
        </div>
      </div>

      <Section labelledBy="who-title" className="pt-10 md:pt-12">
        <div className="container-apple">
          <h2 id="who-title" className="text-kicker text-ink-2">
            Who we are, in one breath
          </h2>
          <p className="text-title mt-5 max-w-[30ch] text-pretty">
            Humane Robotics Labs runs human-response studies for robotics companies: how buyers, staff and end users{" "}
            <span className="text-ink-3">
              actually respond to a robot, before and during deployment. Every study also adds to an anonymised dataset
              on how people respond to robots.
            </span>
          </p>
          <p className="mt-8 max-w-xl text-ink-2">Client findings and personal data never leave the client.</p>
          <ChevronLink to="/robotics-companies" className="mt-6">
            What we do for robotics companies
          </ChevronLink>
        </div>
      </Section>

      <Section tone="mist" labelledBy="story-title">
        <div className="container-apple">
          <SectionHeading id="story-title" kicker="Founding story" title="From Japan to Boston and Tokyo." size="title" />
          <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
            <span aria-hidden="true" className="absolute top-[7px] right-0 left-0 hidden h-px bg-hairline md:block" />
            {story.map((s, i) => (
              <li key={s.when} className="relative">
                <span
                  aria-hidden="true"
                  className={
                    i === story.length - 1
                      ? "relative block size-[15px] rounded-full bg-human-bright ring-4 ring-human-soft"
                      : "relative block size-[15px] rounded-full border-2 border-ink-3 bg-mist"
                  }
                />
                <p className="mt-6 text-[13px] font-medium text-ink-2">{s.when}</p>
                <h3 className="text-subtitle mt-1">{s.title}</h3>
                <p className="mt-3 text-pretty text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section labelledBy="matters-title">
        <div className="container-apple">
          <SectionHeading
            id="matters-title"
            kicker="Why it matters"
            title="Robots don’t fail in the lab. They fail with people."
            size="title"
            lede="Human–robot interaction is becoming the industry’s next bottleneck. Every study we run adds to an anonymised evidence base on how people respond to robots — so the whole industry can deploy with more confidence."
          />
          <ul className="mt-14 grid gap-10 border-t border-hairline pt-10 md:grid-cols-3">
            {reasons.map((r) => (
              <li key={r.title}>
                <h3 className="text-subtitle">{r.title}</h3>
                <p className="mt-3 text-pretty text-ink-2">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="team" tone="mist" labelledBy="team-title">
        <div className="container-apple">
          <SectionHeading id="team-title" kicker="Founders" title="Meet the team." size="title" />
          <div className="mt-12">
            <Founders />
          </div>
          <div className="mt-5 grid gap-6 rounded-tile bg-deep p-8 text-white md:grid-cols-[1fr_2fr] md:p-10">
            <div>
              <p className="text-[13px] text-white/55">Leadership · Volunteer role</p>
              <h3 className="text-subtitle mt-2">IEEE P7027 working group</h3>
            </div>
            <p className="text-pretty text-white/70">
              Our founders serve as chair and vice-chair of the IEEE P7027 working group. It is unpaid, volunteer work,
              and it is separate from the studies Humane Robotics Labs runs for clients.
            </p>
          </div>
        </div>
      </Section>

      <Section labelledBy="other-title">
        <div className="container-apple">
          <SectionHeading id="other-title" kicker="Other work" title="Beyond client studies." size="title" />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div className="flex flex-col rounded-tile bg-mist p-8 md:p-10">
              <p className="text-[13px] text-ink-2">Education</p>
              <h3 className="text-subtitle mt-2">Education & workshops</h3>
              <p className="mt-3 text-pretty text-ink-2">
                Workshops, talks and live sessions that help teams, institutions and the public understand what it takes
                to live and work well with robots.
              </p>
              <a
                href={site.webinarForm}
                target="_blank"
                rel="noreferrer"
                className="mt-auto inline-flex items-center gap-1 pt-8 text-robot hover:underline"
              >
                Reserve a seat <ArrowUpRight className="size-4" />
              </a>
            </div>
            <div className="flex flex-col rounded-tile bg-mist p-8 md:p-10">
              <p className="text-[13px] text-ink-2">Policy</p>
              <h3 className="text-subtitle mt-2">Policy</h3>
              <p className="mt-3 text-pretty text-ink-2">
                We share evidence and briefings with policymakers and the wider field on how people respond to robots,
                drawing on what we see in Japan, the US and Europe.
              </p>
              <ChevronLink to="/our-work" className="mt-auto pt-8">
                Events and talks
              </ChevronLink>
            </div>
          </div>
        </div>
      </Section>

      <Section id="faq" tone="mist" labelledBy="faq-title">
        <div className="container-apple grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <SectionHeading id="faq-title" kicker="Frequently asked questions" title="Straight answers." size="title" />
            <p className="mt-6 text-ink-2">
              Something else? Write to{" "}
              <a href={`mailto:${site.email}`} className="text-robot hover:underline">
                {site.email}
              </a>
              .
            </p>
          </div>
          <FaqList items={companyFaq} />
        </div>
      </Section>

      <ClosingCTA />
    </>
  )
}
