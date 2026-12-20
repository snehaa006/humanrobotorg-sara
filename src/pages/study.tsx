import { Check, ChevronLeft, ChevronRight } from "lucide-react"
import { Link, useParams } from "react-router"
import { ClosingCTA } from "@/components/site/cta"
import { FaqList } from "@/components/site/page-parts"
import { Button } from "@/components/ui/button"
import { studyFaq } from "@/data/faq"
import { deliverables, getStudy, studies } from "@/data/studies"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import NotFoundPage from "./not-found"

export default function StudyPage() {
  const { slug } = useParams()
  const study = getStudy(slug)
  usePageMeta(study?.name ?? "Study not found", study?.summary)

  if (!study) return <NotFoundPage what="study" back={{ to: "/robotics-companies#how-it-works", label: "See all studies" }} />

  const prev = studies[study.step - 2]
  const next = studies[study.step]

  return (
    <>
      <div className="bg-mist">
        <nav aria-label="Studies" className="container-apple pt-8">
          <ol className="no-scrollbar flex gap-2 overflow-x-auto">
            {studies.map((s) => (
              <li key={s.slug} className="shrink-0">
                <Link
                  to={`/studies/${s.slug}`}
                  aria-current={s.slug === study.slug ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-full px-4 py-2 text-[13px] transition-colors",
                    s.slug === study.slug ? "bg-ink text-white" : "bg-white text-ink-2 hover:text-ink",
                  )}
                >
                  <span className="tabular-nums opacity-60">{s.step}</span>
                  {s.name}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <header key={study.slug} className="container-apple pt-16 pb-20 md:pt-24 md:pb-28">
          <p className="text-kicker text-ink-2">
            Step {study.step} of {studies.length}
            {study.price && <span className="ml-3 rounded-full bg-human-soft px-2.5 py-0.5 text-[13px] text-human">{study.price}</span>}
          </p>
          <h1 className="text-headline mt-4 max-w-[16ch] text-balance">{study.name}</h1>
          <p className="text-lede mt-6 max-w-2xl text-pretty text-ink-2">{study.summary}</p>
          <div className="mt-9">
            <Button asChild variant="human" size="pill-lg">
              <Link to="/contact#book">{study.step === 1 ? "Book a discovery call" : "Ask if this study fits"}</Link>
            </Button>
          </div>
        </header>
      </div>

      <section className="container-apple grid gap-16 py-24 md:py-32 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="text-kicker text-ink-2">When it fits</h2>
          <p className="text-title mt-3 text-balance">{study.when}</p>
        </div>
        <div className="space-y-14">
          <div>
            <h2 className="text-subtitle">What happens</h2>
            <ol className="mt-6 space-y-5">
              {study.whatHappens.map((w, i) => (
                <li key={w} className="flex gap-5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mist text-[14px] font-semibold tabular-nums">
                    {i + 1}
                  </span>
                  <p className="pt-1 text-pretty text-ink-2">{w}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-subtitle">What you bring</h2>
            <ul className="mt-6 space-y-3">
              {study.youBring.map((y) => (
                <li key={y} className="flex gap-3 text-ink-2">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-ink-3" />
                  {y}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-tile bg-mist p-8">
            <h2 className="text-subtitle">What you get</h2>
            <p className="mt-3 text-pretty text-ink-2">{study.outcome}</p>
            {study.step > 1 && (
              <ul className="mt-6 space-y-3 border-t border-hairline pt-6">
                {deliverables.map((d) => (
                  <li key={d} className="flex gap-3 text-[15px]">
                    <Check className="mt-0.5 size-4 shrink-0 text-robot" strokeWidth={2.5} />
                    {d}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <nav aria-label="Previous and next study" className="container-apple grid gap-4 pb-24 sm:grid-cols-2">
        {prev ? (
          <Link to={`/studies/${prev.slug}`} className="group rounded-tile bg-mist p-7 transition-colors hover:bg-mist-2">
            <span className="flex items-center gap-1 text-[13px] text-ink-2">
              <ChevronLeft className="size-4" /> Step {prev.step}
            </span>
            <span className="text-subtitle mt-2 block">{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to={`/studies/${next.slug}`}
            className="group rounded-tile bg-mist p-7 text-right transition-colors hover:bg-mist-2"
          >
            <span className="flex items-center justify-end gap-1 text-[13px] text-ink-2">
              Step {next.step} <ChevronRight className="size-4" />
            </span>
            <span className="text-subtitle mt-2 block">{next.name}</span>
          </Link>
        )}
      </nav>

      <section aria-labelledby="study-faq" className="bg-mist py-24 md:py-32">
        <div className="container-apple grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <h2 id="study-faq" className="text-title">
            Questions teams ask us.
          </h2>
          <FaqList items={studyFaq} />
        </div>
      </section>

      <ClosingCTA />
    </>
  )
}
