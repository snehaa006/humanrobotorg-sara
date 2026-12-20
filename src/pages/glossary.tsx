import { Search, X } from "lucide-react"
import { type ReactNode, useDeferredValue, useMemo } from "react"
import { Link, useSearchParams } from "react-router"
import { PageHeader } from "@/components/site/page-parts"
import {
  type GlossaryEntry,
  type GlossaryLevel,
  type GlossaryType,
  glossary,
  levelLabel,
  levels,
  topics,
} from "@/data/glossary"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"

const typeOptions: { value: GlossaryType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "question", label: "Questions" },
  { value: "term", label: "Terms" },
]

export default function GlossaryPage() {
  usePageMeta(
    "Glossary and FAQ",
    "153 plain-language definitions and questions about robots and AI, written for people new to the field and still accurate for people who aren’t.",
  )
  const [params, setParams] = useSearchParams()
  const q = params.get("q") ?? ""
  const type = (params.get("type") as GlossaryType | null) ?? "all"
  const level = params.get("level") as GlossaryLevel | null
  const topic = params.get("topic")
  const query = useDeferredValue(q.trim().toLowerCase())

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value === null || value === "" || value === "all") next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const results = useMemo(
    () =>
      glossary.filter(
        (e) =>
          (type === "all" || e.type === type) &&
          (!level || e.level === level) &&
          (!topic || e.topics.includes(topic)) &&
          (!query || e.title.toLowerCase().includes(query) || e.body.toLowerCase().includes(query)),
      ),
    [type, level, topic, query],
  )
  const questions = results.filter((e) => e.type === "question")
  const terms = results.filter((e) => e.type === "term")
  const filtered = Boolean(q || level || topic || type !== "all")

  return (
    <>
      <div className="bg-mist">
        <PageHeader
          eyebrow="Glossary and FAQ"
          title="Robots and AI, in plain language."
          lede="153 terms and questions, written for people who know nothing about the field and still accurate for people who do."
          className="pb-10 md:pb-12"
        >
          <div className="relative mt-10 max-w-2xl">
            <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <label htmlFor="glossary-search" className="sr-only">
              Search the glossary
            </label>
            <input
              id="glossary-search"
              type="search"
              value={q}
              onChange={(e) => set("q", e.target.value)}
              placeholder="Search terms and questions"
              autoComplete="off"
              className="h-14 w-full rounded-full border border-transparent bg-white pr-12 pl-13 text-[17px] shadow-[0_1px_2px_rgb(0_0_0/0.06)] outline-none transition-[border-color,box-shadow] placeholder:text-ink-3 focus:border-robot-mid focus:shadow-[0_0_0_4px_rgb(47_143_131/0.15)] [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button
                type="button"
                onClick={() => set("q", null)}
                className="absolute top-1/2 right-4 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-mist text-ink-2 hover:text-ink"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </PageHeader>
      </div>

      <div className="glass sticky top-13 z-30 border-b border-black/5">
        <div className="container-apple flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:gap-6">
          <Segmented
            label="Type"
            value={type}
            options={typeOptions}
            onChange={(v) => set("type", v)}
          />
          <Segmented
            label="Level"
            value={level ?? "any"}
            options={[{ value: "any", label: "Any level" }, ...levels.map((l) => ({ value: l, label: levelLabel(l) }))]}
            onChange={(v) => set("level", v === "any" ? null : v)}
          />
          <div className="flex items-center gap-2 lg:ml-auto">
            <label htmlFor="glossary-topic" className="text-[13px] text-ink-2">
              Topic
            </label>
            <select
              id="glossary-topic"
              value={topic ?? ""}
              onChange={(e) => set("topic", e.target.value || null)}
              className="h-9 rounded-full border border-hairline bg-white px-3.5 pr-8 text-[13px] outline-none focus-visible:border-robot-mid"
            >
              <option value="">All topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="container-apple py-14 md:py-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[15px] text-ink-2" aria-live="polite">
            {results.length === glossary.length
              ? `${glossary.length} entries`
              : `${results.length} of ${glossary.length} entries`}
            {topic && (
              <>
                {" "}
                in <span className="font-medium text-ink">{topic}</span>
              </>
            )}
          </p>
          {filtered && (
            <button type="button" onClick={() => setParams({}, { replace: true })} className="text-[15px] text-robot hover:underline">
              Clear filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="mt-10 rounded-tile bg-mist p-10 text-center">
            <p className="text-subtitle">No entries match{q ? ` “${q}”` : " these filters"}.</p>
            <p className="mt-2 text-ink-2">Try a broader word, or clear the filters to see all 153.</p>
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="mt-6 rounded-full bg-ink px-5 py-2.5 text-[15px] text-white"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-16">
            {questions.length > 0 && (
              <EntryGroup title="Questions" count={questions.length} entries={questions} query={query} onTopic={(t) => set("topic", t)} />
            )}
            {terms.length > 0 && (
              <EntryGroup title="Terms" count={terms.length} entries={terms} query={query} onTopic={(t) => set("topic", t)} />
            )}
          </div>
        )}
      </div>
    </>
  )
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="no-scrollbar flex w-max max-w-full overflow-x-auto rounded-full bg-mist-2/70 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] transition-all duration-300",
            value === o.value ? "bg-white text-ink shadow-[0_1px_3px_rgb(0_0_0/0.14)]" : "text-ink-2 hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function EntryGroup({
  title,
  count,
  entries,
  query,
  onTopic,
}: {
  title: string
  count: number
  entries: GlossaryEntry[]
  query: string
  onTopic: (topic: string) => void
}) {
  return (
    <section aria-labelledby={`group-${title}`}>
      <div className="mb-6 flex items-baseline gap-3">
        <h2 id={`group-${title}`} className="text-title">
          {title}
        </h2>
        <span className="text-[15px] text-ink-3 tabular-nums">{count}</span>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {entries.map((e) => (
          <li key={e.slug} id={e.slug} className="flex flex-col rounded-card border border-hairline bg-white p-6 transition-colors hover:border-ink-3">
            <p className="text-[12px] text-ink-2">{levelLabel(e.level)}</p>
            <h3 className="mt-1.5 text-[19px] leading-snug font-semibold tracking-[-0.02em]">
              <Link to={`/glossary/${e.slug}`} className="hover:text-robot">
                <Highlight text={e.title} query={query} />
              </Link>
            </h3>
            <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-pretty text-ink-2">
              <Highlight text={e.body} query={query} />
            </p>
            <ul aria-label="Topics" className="mt-auto flex flex-wrap gap-1.5 pt-5">
              {e.topics.map((t) => (
                <li key={t}>
                  <button
                    type="button"
                    onClick={() => onTopic(t)}
                    className="rounded-full bg-mist px-2.5 py-1 text-[12px] text-ink-2 transition-colors hover:bg-robot hover:text-white"
                  >
                    {t}
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  if (!query) return text
  const i = text.toLowerCase().indexOf(query)
  if (i === -1) return text
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-robot-bright/40 text-inherit">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  )
}
