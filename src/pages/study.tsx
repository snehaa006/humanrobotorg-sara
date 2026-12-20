import { Check } from "lucide-react"
import { motion } from "motion/react"
import { Link, useParams } from "react-router"
import { CtaBand } from "@/components/site/cta-band"
import { FaqList } from "@/components/site/faq"
import { EASE, GridPanel, Reveal, Stagger, StaggerItem } from "@/components/site/motion"
import { PageHero } from "@/components/site/page-hero"
import { studyFaq } from "@/data/faq"
import { deliverables, getStudy, studies } from "@/data/studies"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import NotFoundPage from "./not-found"

export default function StudyPage() {
  const { slug } = useParams()
  const study = getStudy(slug)
  usePageMeta(study?.name ?? "Study not found", study?.summary)

  if (!study)
    return <NotFoundPage what="study" back={{ to: "/robotics-companies#how-it-works", label: "See all studies" }} />

  const prev = studies[study.step - 2]
  const next = studies[study.step]

  return (
    <>
      <PageHero
        trail={[{ to: "/robotics-companies", label: "For Robotics Companies" }]}
        crumb={study.name}
        eyebrow={`Step ${study.step} of ${studies.length}${study.price ? ` · ${study.price}` : ""}`}
        title={study.name}
        lede={study.summary}
      >
        <motion.nav
          aria-label="Studies"
          className="mt-8"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.45 }}
        >
          <ol className="no-scrollbar m-0 flex list-none gap-2 overflow-x-auto p-0">
            {studies.map((s) => {
              const active = s.slug === study.slug
              return (
                <li key={s.slug} className="shrink-0">
                  <Link
                    to={`/studies/${s.slug}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] leading-none transition-colors",
                      active
                        ? "border-ink text-white"
                        : "border-rule-strong bg-white text-ink hover:border-teal hover:text-teal-text",
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="study-tab"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: "spring", stiffness: 400, damping: 34 }}
                      />
                    ) : null}
                    <span className={cn("eyebrow relative", active ? "text-teal-light" : "text-teal-text")}>
                      {String(s.step).padStart(2, "0")}
                    </span>
                    <span className="relative">{s.name}</span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </motion.nav>
      </PageHero>

      <section className="bg-white">
        <div key={study.slug} className="container-ihr grid gap-10 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-[72px]">
          <Reveal className="md:sticky md:top-[calc(var(--header-h)+32px)] md:self-start">
            <p className="eyebrow m-0 mb-3.5 text-teal-text">When it fits</p>
            <p className="m-0 text-[26px] leading-[1.2] font-semibold tracking-[-0.01em] text-pretty md:text-[30px]">
              {study.when}
            </p>
            <Link to="/contact#book" className="pill-coral mt-8">
              {study.step === 1 ? "Book a discovery call" : "Ask if this study fits"}
            </Link>
          </Reveal>

          <div className="flex flex-col gap-12">
            <div>
              <Reveal as="p" className="eyebrow m-0 mb-4 text-teal-text">
                What happens
              </Reveal>
              <Stagger as="ol" gap={0.08} className="m-0 flex list-none flex-col border-t border-rule-strong p-0">
                {study.whatHappens.map((w, i) => (
                  <StaggerItem
                    as="li"
                    key={w}
                    className="grid grid-cols-[40px_1fr] items-baseline gap-4 border-b border-rule-strong py-4"
                  >
                    <span className={cn("eyebrow", i === study.whatHappens.length - 1 ? "text-coral" : "text-teal-text")}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="m-0 text-[16px] leading-[1.5] text-ink-2">{w}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>

            <div>
              <Reveal as="p" className="eyebrow m-0 mb-4 text-teal-text">
                What you bring
              </Reveal>
              <Stagger as="ul" gap={0.06} className="m-0 flex list-none flex-wrap gap-2 p-0">
                {study.youBring.map((y) => (
                  <StaggerItem as="li" key={y} className="pill-tag text-[13px]">
                    {y}
                  </StaggerItem>
                ))}
              </Stagger>
            </div>

            <Reveal>
              <GridPanel className="rounded-panel p-7 shadow-panel md:p-9">
                <div className="relative">
                  <p className="eyebrow m-0 mb-3 text-teal-light">What you get</p>
                  <p className="m-0 text-[18px] leading-[1.45] font-semibold md:text-[20px]">{study.outcome}</p>
                  {study.step > 1 ? (
                    <Stagger as="ul" delay={0.2} className="m-0 mt-6 flex list-none flex-col gap-3 border-t border-rule-light p-0 pt-6">
                      {deliverables.map((d) => (
                        <StaggerItem as="li" key={d} className="flex gap-3 text-[15px] text-dark-text">
                          <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-teal text-white">
                            <Check className="size-3" strokeWidth={3} />
                          </span>
                          {d}
                        </StaggerItem>
                      ))}
                    </Stagger>
                  ) : null}
                </div>
              </GridPanel>
            </Reveal>
          </div>
        </div>
      </section>

      <nav aria-label="Previous and next study" className="border-t border-rule bg-paper">
        <div className="container-ihr grid gap-4 py-10 sm:grid-cols-2">
          {prev ? (
            <Link
              to={`/studies/${prev.slug}`}
              className="card-lift group rounded-soft border border-rule-strong bg-white p-6 text-ink"
            >
              <span className="eyebrow text-ink-2">
                <span className="inline-block transition-transform duration-300 group-hover:-translate-x-1">←</span> Step{" "}
                {prev.step}
              </span>
              <span className="mt-2 block text-[20px] font-semibold">{prev.name}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              to={`/studies/${next.slug}`}
              className="card-lift group rounded-soft border border-rule-strong bg-white p-6 text-right text-ink"
            >
              <span className="eyebrow text-ink-2">
                Step {next.step}{" "}
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </span>
              <span className="mt-2 block text-[20px] font-semibold">{next.name}</span>
            </Link>
          ) : null}
        </div>
      </nav>

      <section aria-labelledby="study-faq" className="border-t border-rule bg-white">
        <div className="container-ihr grid gap-8 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-[72px]">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">Questions</p>
            <h2 id="study-faq" className="m-0 text-[30px] leading-[1.1] font-semibold md:text-[34px]">
              Questions teams ask us.
            </h2>
          </Reveal>
          <FaqList items={studyFaq} />
        </div>
      </section>

      <CtaBand />
    </>
  )
}
