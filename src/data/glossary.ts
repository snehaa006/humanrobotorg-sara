import raw from "./glossary.json"

export type GlossaryType = "question" | "term"
export type GlossaryLevel = "beginner" | "intermediate" | "advanced"

export type GlossaryEntry = {
  slug: string
  type: GlossaryType
  level: GlossaryLevel
  title: string
  body: string
  topics: string[]
}

export const glossary = raw as GlossaryEntry[]

export const levels: GlossaryLevel[] = ["beginner", "intermediate", "advanced"]

export const topics = [
  "Basics",
  "Robotics Hardware",
  "Robot Types",
  "AI Models",
  "Machine Learning",
  "Robot Learning",
  "Perception and Sensing",
  "Control and Motion",
  "Software and Compute",
  "Safety",
  "Policy and Regulation",
  "Ethics",
  "Human-Robot Interaction",
  "Society and Work",
  "Materials and Supply Chain",
  "Data and Privacy",
  "Standards",
  "Advanced",
] as const

const bySlug = new Map(glossary.map((e) => [e.slug, e]))

export const getEntry = (slug: string | undefined) => (slug ? bySlug.get(slug) : undefined)

/** Entries that share the most topics with this one, questions and terms alike. */
export function relatedEntries(entry: GlossaryEntry, limit = 6) {
  return glossary
    .filter((e) => e.slug !== entry.slug)
    .map((e) => ({ e, score: e.topics.filter((t) => entry.topics.includes(t)).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.e.title.localeCompare(b.e.title))
    .slice(0, limit)
    .map(({ e }) => e)
}

/** Neighbours in the same list (questions with questions, terms with terms). */
export function neighbours(entry: GlossaryEntry) {
  const list = glossary.filter((e) => e.type === entry.type)
  const i = list.findIndex((e) => e.slug === entry.slug)
  return { prev: list[i - 1], next: list[i + 1] }
}

export const levelLabel = (l: GlossaryLevel) => l[0].toUpperCase() + l.slice(1)
