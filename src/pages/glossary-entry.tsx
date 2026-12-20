import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect } from "react"
import { Link, useParams } from "react-router"
import { getEntry, levelLabel, neighbours, relatedEntries } from "@/data/glossary"
import { site } from "@/data/site"
import { usePageMeta } from "@/lib/seo"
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
            mainEntity: { "@type": "Question", name: entry.title, acceptedAnswer: { "@type": "Answer", text: entry.body } },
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

  return (
    <>
      <article key={entry.slug} className="bg-mist">
        <div className="container-text pt-12 pb-20 md:pt-16 md:pb-28">
          <nav aria-label="Breadcrumb" className="text-[14px] text-ink-2">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link to="/glossary" className="text-robot hover:underline">
                  Glossary
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5" />
              </li>
              <li>
                <Link to={`/glossary?type=${entry.type}`} className="hover:text-ink hover:underline">
                  {entry.type === "question" ? "Questions" : "Terms"}
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="text-headline mt-6 text-balance">{entry.title}</h1>
          <p className="mt-4 text-[15px] text-ink-2">
            {entry.type === "question" ? "Question" : "Term"}, {levelLabel(entry.level).toLowerCase()} level
          </p>
          <p className="text-lede mt-10 text-pretty text-ink">{entry.body}</p>
          <ul aria-label="Topics" className="mt-10 flex flex-wrap gap-2">
            {entry.topics.map((t) => (
              <li key={t}>
                <Link
                  to={`/glossary?topic=${encodeURIComponent(t)}`}
                  className="inline-block rounded-full bg-white px-3.5 py-1.5 text-[13px] text-ink-2 transition-colors hover:bg-robot hover:text-white"
                >
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-apple py-20 md:py-24">
          <h2 id="related-title" className="text-title">
            Related
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  to={`/glossary/${r.slug}`}
                  className="flex h-full flex-col rounded-card border border-hairline p-6 transition-colors hover:border-ink-3"
                >
                  <span className="text-[12px] text-ink-2">{r.type === "question" ? "Question" : "Term"}</span>
                  <span className="mt-1.5 text-[17px] leading-snug font-semibold tracking-[-0.02em]">{r.title}</span>
                  <span className="mt-2 line-clamp-2 text-[15px] text-ink-2">{r.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Previous and next entry" className="container-apple grid gap-4 pb-24 sm:grid-cols-2">
        {prev ? (
          <Link to={`/glossary/${prev.slug}`} className="rounded-tile bg-mist p-6 transition-colors hover:bg-mist-2">
            <span className="flex items-center gap-1 text-[13px] text-ink-2">
              <ChevronLeft className="size-4" /> Previous
            </span>
            <span className="mt-1.5 block font-semibold tracking-[-0.02em]">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/glossary/${next.slug}`} className="rounded-tile bg-mist p-6 text-right transition-colors hover:bg-mist-2">
            <span className="flex items-center justify-end gap-1 text-[13px] text-ink-2">
              Next <ChevronRight className="size-4" />
            </span>
            <span className="mt-1.5 block font-semibold tracking-[-0.02em]">{next.title}</span>
          </Link>
        )}
      </nav>
    </>
  )
}
