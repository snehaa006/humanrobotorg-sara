import { useEffect } from "react"
import { Link, useParams } from "react-router"
import { CtaBand } from "@/components/site/cta-band"
import { Reveal, Stagger, StaggerItem } from "@/components/site/motion"
import { PageHero } from "@/components/site/page-hero"
import { getEntry, levelLabel, neighbours, relatedEntries } from "@/data/glossary"
import { site } from "@/data/site"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import NotFoundPage from "./not-found"

export default function GlossaryEntryPage() {
  const { slug } = useParams()
  const entry = getEntry(slug)
  usePageMeta(entry?.title ?? "Entry not found", entry?.body)

  // Structured data, so search engines can show the answer or definition.
  useEffect(() => {
    if (!entry) return
    const script = document.createElement("script")
    script.type = "application/ld+json"
    script.text = JSON.stringify(
      entry.type === "question"
        ? {
            "@context": "https://schema.org",
            "@type": "QAPage",
            mainEntity: {
              "@type": "Question",
              name: entry.title,
              acceptedAnswer: { "@type": "Answer", text: entry.body },
            },
          }
        : {
            "@context": "https://schema.org",
            "@type": "DefinedTerm",
            name: entry.title,
            description: entry.body,
            inDefinedTermSet: `${site.url}/glossary`,
          },
    )
    document.head.appendChild(script)
    return () => script.remove()
  }, [entry])

  if (!entry) return <NotFoundPage what="glossary entry" back={{ to: "/glossary", label: "Browse the glossary" }} />

  const related = relatedEntries(entry)
  const { prev, next } = neighbours(entry)
  const isQ = entry.type === "question"

  return (
    <div key={entry.slug}>
      <PageHero
        trail={[{ to: "/glossary", label: "Glossary / FAQ" }]}
        crumb={entry.title}
        eyebrow={`${isQ ? "Question" : "Term"} · ${levelLabel(entry.level)}`}
        title={entry.title}
      />

      <section className="bg-white">
        <div className="container-ihr grid gap-10 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-[72px]">
          <Reveal>
            <p className={cn("eyebrow m-0 mb-3.5", isQ ? "text-coral-text" : "text-teal-text")}>
              {isQ ? "The short answer" : "Definition"}
            </p>
            <ul aria-label="Topics" className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
              {entry.topics.map((t) => (
                <li key={t}>
                  <Link
                    to={`/glossary?topics=${encodeURIComponent(t)}`}
                    className="inline-block rounded-full bg-paper px-2.5 py-1 text-[12px] leading-none text-ink-2 transition-colors hover:bg-teal-text hover:text-white"
                  >
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="m-0 text-[20px] leading-[1.55] text-pretty text-ink md:text-[22px]">{entry.body}</p>
            <p className="mt-8 mb-0 text-[14px]">
              <Link to="/glossary" className="link">
                ← All terms and questions
              </Link>
            </p>
          </Reveal>
        </div>
      </section>

      {related.length > 0 ? (
        <section aria-labelledby="related-title" className="border-t border-rule bg-paper">
          <div className="container-ihr py-12 md:py-[72px]">
            <Reveal>
              <p className="eyebrow m-0 mb-3.5 text-teal-text">Keep reading</p>
              <h2 id="related-title" className="m-0 mb-8 text-[28px] leading-[1.1] font-semibold md:text-[34px]">
                Related entries.
              </h2>
            </Reveal>
            <Stagger as="ul" gap={0.06} className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <StaggerItem as="li" key={r.slug}>
                  <Link
                    to={`/glossary/${r.slug}`}
                    className="card-lift group flex h-full flex-col rounded-soft border border-rule-strong bg-white p-5 text-ink md:p-6"
                  >
                    <span className={cn("eyebrow", r.type === "question" ? "text-coral-text" : "text-teal-text")}>
                      {r.type === "question" ? "Question" : "Term"}
                    </span>
                    <span className="mt-2 text-[17px] leading-snug font-semibold transition-colors group-hover:text-teal-text">
                      {r.title}
                    </span>
                    <span className="mt-2 line-clamp-2 text-[14px] leading-[1.55] text-ink-2">{r.body}</span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <nav aria-label="Previous and next entry" className="border-t border-rule bg-white">
        <div className="container-ihr grid gap-4 py-10 sm:grid-cols-2">
          {prev ? (
            <Link
              to={`/glossary/${prev.slug}`}
              className="card-lift group rounded-soft border border-rule-strong bg-white p-5 text-ink"
            >
              <span className="eyebrow text-ink-2">
                <span className="inline-block transition-transform duration-300 group-hover:-translate-x-1">←</span>{" "}
                Previous
              </span>
              <span className="mt-1.5 block font-semibold">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              to={`/glossary/${next.slug}`}
              className="card-lift group rounded-soft border border-rule-strong bg-white p-5 text-right text-ink"
            >
              <span className="eyebrow text-ink-2">
                Next{" "}
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </span>
              <span className="mt-1.5 block font-semibold">{next.title}</span>
            </Link>
          ) : null}
        </div>
      </nav>

      <CtaBand />
    </div>
  )
}
