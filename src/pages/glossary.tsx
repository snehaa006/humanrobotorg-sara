import { Search, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useDeferredValue, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { CtaBand } from "@/components/site/cta-band"
import { EASE, Reveal } from "@/components/site/motion"
import { PageHero } from "@/components/site/page-hero"
import { type GlossaryEntry, type GlossaryLevel, glossary, levelLabel, levels, topics } from "@/data/glossary"
import { usePageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"

const topicHints: Record<string, string> = {
  Basics: "starting-point ideas",
  "Robotics Hardware": "the physical parts of robots",
  "Robot Types": "kinds of robots",
  "AI Models": "kinds of AI systems",
  "Machine Learning": "how AI learns in general",
  "Robot Learning": "how robots learn skills",
  "Perception and Sensing": "how robots take in the world",
  "Control and Motion": "how robots move and balance",
  "Software and Compute": "code, chips, and systems",
  Safety: "keeping people physically safe",
  "Policy and Regulation": "laws, rules, and government",
  Ethics: "fairness, dignity, and right and wrong",
  "Human-Robot Interaction": "people and robots working together",
  "Society and Work": "jobs, the economy, and daily life",
  "Materials and Supply Chain": "what robots are made of and where it comes from",
  "Data and Privacy": "data handling and personal information",
  Standards: "technical standards and certification",
  Advanced: "expert-level material",
}

const sources = [
  "Momentic, chatbot market share using Similarweb data (May 2026)",
  "Gartner press release on data center electricity consumption (June 10, 2026)",
  "International Energy Agency, Rare Earth Elements analysis; European Parliament EPRS briefing on China's export restrictions",
  "S&P Global, rare earth supply bottlenecks in 2026",
  "Wikipedia and arXiv surveys on Vision-Language-Action models; Physical Intelligence (pi0), NVIDIA GR00T, and Figure Helix",
  "Zhao et al., ALOHA and ACT paper; Hugging Face LeRobot ACT documentation",
  "NVIDIA glossary on World Action Models; LaWAM and ABot-M0.5 arXiv papers",
  "ISO.org on ISO 25785-1; Automate.org and Engineering.com on ISO 10218 and ISO/TS 15066",
  "European Commission and Council of the EU on the AI Act and Machinery Regulation",
  "NIST AI Risk Management Framework 1.0 (January 2023)",
  "Xinhua and Robotics & Automation News on China's humanoid robot standard system (February 2026)",
  "SAE International J3016 levels of driving automation",
]

type TypeFilter = "all" | "question" | "term"

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")

function Chip({
  pressed,
  onClick,
  title,
  children,
}: {
  pressed: boolean
  onClick: () => void
  title?: string
  children: string
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      title={title}
      onClick={onClick}
      className={cn(
        "relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] leading-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2",
        pressed
          ? "border-ink text-white"
          : "border-rule-strong bg-white text-ink hover:border-teal hover:text-teal-text",
      )}
    >
      {pressed ? (
        <motion.span
          className="absolute inset-0 rounded-full bg-ink"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />
      ) : null}
      <span className="relative">{children}</span>
    </button>
  )
}

export default function GlossaryPage() {
  usePageMeta(
    "Glossary / FAQ",
    "Robots and AI in plain language: 153 terms and questions, searchable and filterable by type, level and topic.",
  )
  const [params, setParams] = useSearchParams()
  const [showTopics, setShowTopics] = useState(false)

  const q = params.get("q") ?? ""
  const type = (params.get("type") as TypeFilter | null) ?? "all"
  const level = params.get("level") as GlossaryLevel | null
  const picked = useMemo(() => (params.get("topics") ?? "").split(",").filter(Boolean), [params])
  const deferredQ = useDeferredValue(q)

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const toggleTopic = (t: string) => {
    const next = picked.includes(t) ? picked.filter((x) => x !== t) : [...picked, t]
    set("topics", next.join(","))
  }
  const clear = () => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })

  const results = useMemo(() => {
    const needle = normalize(deferredQ.trim())
    return glossary.filter(
      (e) =>
        (type === "all" || e.type === type) &&
        (!level || e.level === level) &&
        (picked.length === 0 || picked.every((t) => e.topics.includes(t))) &&
        (!needle || normalize(`${e.title} ${e.body} ${e.topics.join(" ")}`).includes(needle)),
    )
  }, [deferredQ, type, level, picked])

  const questions = results.filter((e) => e.type === "question")
  const terms = results.filter((e) => e.type === "term")
  const filtered = q !== "" || type !== "all" || level !== null || picked.length > 0
  const listKey = `${deferredQ}|${type}|${level}|${picked.join(",")}`

  return (
    <>
      <PageHero
        crumb="Glossary / FAQ"
        eyebrow="Glossary / FAQ"
        title="Robots and AI, in plain language."
        lede={`${glossary.length} terms and questions, written for people who know nothing about the field and still accurate for people who do. Search, or filter by type, level, and topic.`}
      />

      <section aria-label="Glossary" className="bg-paper">
        <div className="container-ihr py-12 md:py-16">
          <div className="grid gap-10 md:grid-cols-[300px_1fr] md:gap-14">
            <motion.aside
              aria-label="Search and filters"
              className="md:sticky md:top-[calc(var(--header-h)+24px)] md:self-start"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
            >
              <label htmlFor="glossary-search" className="label">
                Search
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-2"
                />
                <input
                  id="glossary-search"
                  type="search"
                  value={q}
                  onChange={(e) => set("q", e.target.value || null)}
                  placeholder="Try “cobot”, “privacy”, or “how do robots learn”"
                  className="field pl-10"
                  autoComplete="off"
                />
              </div>

              <fieldset className="m-0 mt-6 border-0 p-0">
                <legend className="label">Type</legend>
                <div className="flex flex-wrap gap-2" role="group">
                  {(
                    [
                      ["all", "All"],
                      ["question", "Questions"],
                      ["term", "Terms"],
                    ] as const
                  ).map(([v, label]) => (
                    <Chip key={v} pressed={type === v} onClick={() => set("type", v === "all" ? null : v)}>
                      {label}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <fieldset className="m-0 mt-6 border-0 p-0">
                <legend className="label">Level</legend>
                <div className="flex flex-wrap gap-2" role="group">
                  {levels.map((l) => (
                    <Chip key={l} pressed={level === l} onClick={() => set("level", level === l ? null : l)}>
                      {levelLabel(l)}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <fieldset className="m-0 mt-6 border-0 p-0">
                <div className="flex items-center justify-between">
                  <legend className="label">Topics</legend>
                  <button
                    type="button"
                    className="link mb-1.5 cursor-pointer text-[13px] md:hidden"
                    aria-expanded={showTopics}
                    aria-controls="glossary-topics"
                    onClick={() => setShowTopics((s) => !s)}
                  >
                    {showTopics ? "Hide" : "Show"}
                  </button>
                </div>
                <div
                  id="glossary-topics"
                  className={cn("flex-wrap gap-2 md:flex", showTopics ? "flex" : "hidden")}
                  role="group"
                >
                  {topics.map((t) => (
                    <Chip key={t} pressed={picked.includes(t)} title={topicHints[t]} onClick={() => toggleTopic(t)}>
                      {t}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <div className="mt-6 flex items-center justify-between gap-3 text-[13px] text-ink-2">
                <p className="m-0" role="status" aria-live="polite">
                  {results.length} of {glossary.length} entries
                </p>
                <AnimatePresence>
                  {filtered ? (
                    <motion.button
                      type="button"
                      onClick={clear}
                      className="link inline-flex cursor-pointer items-center gap-1"
                      initial={{ opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 6 }}
                    >
                      <X className="size-3.5" /> Clear
                    </motion.button>
                  ) : null}
                </AnimatePresence>
              </div>
            </motion.aside>

            <div className="min-w-0">
              {results.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-soft border border-rule-strong bg-white p-8"
                >
                  <p className="m-0 text-[18px] font-semibold">Nothing matches those filters.</p>
                  <p className="mt-2 mb-4 text-[15px] text-ink-2">
                    Try a shorter search, or remove a level or topic.
                  </p>
                  <button type="button" onClick={clear} className="pill-outline">
                    Clear all filters
                  </button>
                </motion.div>
              ) : (
                <div className="flex flex-col gap-12">
                  {questions.length ? (
                    <Group
                      id="faq-results"
                      title="Questions"
                      entries={questions}
                      listKey={listKey}
                      picked={picked}
                      onTopic={toggleTopic}
                    />
                  ) : null}
                  {terms.length ? (
                    <Group
                      id="term-results"
                      title="Terms"
                      entries={terms}
                      listKey={listKey}
                      picked={picked}
                      onTopic={toggleTopic}
                    />
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="glossary-sources" className="border-t border-rule bg-white">
        <div className="container-ihr grid gap-8 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-16">
          <Reveal>
            <p className="eyebrow m-0 mb-3 text-teal-text">About this glossary</p>
            <h2 id="glossary-sources" className="m-0 text-[24px] leading-tight font-semibold">
              Sources and a note on time-sensitive facts
            </h2>
            <p className="mt-4 mb-0 text-[14px] leading-[1.6] text-ink-2">
              Chatbot rankings, market share, rare earth export controls, data center energy figures, draft standards,
              and the list of leading robot models change quickly. They are accurate as of September 2026 and are
              reviewed regularly.
            </p>
          </Reveal>
          <Reveal
            as="ul"
            delay={0.1}
            className="m-0 list-disc columns-1 gap-8 pl-5 text-[13px] leading-[1.6] text-ink-2 md:columns-2"
          >
            {sources.map((s) => (
              <li key={s} className="mb-2 break-inside-avoid">
                {s}
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  )
}

function Group({
  id,
  title,
  entries,
  listKey,
  picked,
  onTopic,
}: {
  id: string
  title: string
  entries: GlossaryEntry[]
  listKey: string
  picked: string[]
  onTopic: (t: string) => void
}) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-5 flex items-baseline justify-between">
        <h2 id={id} className="m-0 text-[24px] leading-tight font-semibold">
          {title}
        </h2>
        <motion.p
          key={entries.length}
          className="eyebrow m-0 text-teal-text"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {entries.length}
        </motion.p>
      </div>
      <ul key={listKey} className="m-0 flex list-none flex-col gap-3 p-0">
        {entries.map((e, i) => (
          <motion.li
            key={e.slug}
            id={e.slug}
            className="card-lift group scroll-mt-28 rounded-soft border border-rule-strong bg-white p-5 md:p-6"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -5% 0px" }}
            transition={{ duration: 0.5, ease: EASE, delay: Math.min(i, 6) * 0.04 }}
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className={cn("eyebrow", e.type === "question" ? "text-coral-text" : "text-teal-text")}>
                {e.type === "question" ? "Question" : "Term"}
              </span>
              <span aria-hidden="true" className="text-[11px] text-ink-2/50">
                ·
              </span>
              <span className="eyebrow text-ink-2">{levelLabel(e.level)}</span>
            </div>
            <h3 className="m-0 text-[18px] leading-snug font-semibold">
              <Link className="text-ink transition-colors hover:text-teal-text" to={`/glossary/${e.slug}`}>
                {e.title}
              </Link>
            </h3>
            <p className="mt-2 mb-0 text-[15px] leading-[1.6] text-ink-2">{e.body}</p>
            <ul className="m-0 mt-4 flex list-none flex-wrap gap-1.5 p-0" aria-label="Topics">
              {e.topics.map((t) => (
                <li key={t}>
                  <button
                    type="button"
                    aria-pressed={picked.includes(t)}
                    onClick={() => onTopic(t)}
                    className={cn(
                      "cursor-pointer rounded-full px-2.5 py-1 text-[12px] leading-none transition-colors",
                      picked.includes(t)
                        ? "bg-teal-text text-white"
                        : "bg-paper text-ink-2 hover:bg-teal-text hover:text-white",
                    )}
                  >
                    {t}
                  </button>
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
