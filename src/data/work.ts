import thumbs from "./video-thumbs"

export type PastEvent = { title: string; place: string; date?: string; href: string }

export const pastEvents: PastEvent[] = [
  {
    title: "How robots earn trust before they reach the public",
    place: "London",
    date: "Oct 14, 2026",
    href: "https://luma.com/vdozyl0h",
  },
  { title: "Japan–US Physical AI Co-Creation Dinner", place: "Tokyo", href: "https://peatix.com/us/event/5196284" },
  {
    title: "Studying Human Minds To Build Safer Machines",
    place: "New York",
    date: "Sep 16, 2026",
    href: "https://luma.com/gjih7ztx",
  },
  {
    title: "Physical AI Nexus Japan with KiQ Physical AI Meetup",
    place: "Japan",
    href: "https://peatix.com/us/event/5182923",
  },
]

export type Video = {
  id: string
  title: string
  /** Which founder is featured, when the title says so. */
  speaker?: "Sara" | "Roshni" | "Both"
}

export type Engagement = { venue: string; talks: (Video | { title: string; speaker?: Video["speaker"] })[] }

export const engagements: Engagement[] = [
  { venue: "Google for Startups Tokyo", talks: [{ id: "z0okxDC25Zs", title: "Humane Robotics Launch Event", speaker: "Both" }] },
  { venue: "Humanoids Summit Tokyo", talks: [{ id: "JlL0i6cHdjM", title: "Relational Risk in Humanoid Robots" }] },
  {
    venue: "MACHINA Summit",
    talks: [
      {
        id: "F4NOpAWNQow",
        title: "Sara moderating the “Creating Social Robots and Making People Accept Them” panel",
        speaker: "Sara",
      },
      { id: "YM9uzskTal4", title: "Relational Risk in Robotics: The Missing Layer in Human-Robot Design" },
    ],
  },
  { venue: "Humanoids Summit Seoul", talks: [{ id: "O8653Zkcnkc", title: "Relational Risk in Humanoid Robotics" }] },
  {
    venue: "The Economist Physical AI & Robotics Conference",
    talks: [
      { id: "P8OyJMwuiHg", title: "Sara on increasing autonomy without losing control", speaker: "Sara" },
      { id: "jmr99mBrePg", title: "Roshni on the Humans in the Loop panel", speaker: "Roshni" },
    ],
  },
  { venue: "TechExpo Physical AI Stage", talks: [{ title: "Fireside Chat: Can Robots Care?" }] },
  {
    venue: "NEXXTAI Summit",
    talks: [
      { id: "uB4A_MwtQ7s", title: "Sara on the “Guardrails or Roadblocks?” panel", speaker: "Sara" },
      { id: "69zIs1UjcQ8", title: "Roshni on the Embodied AI panel", speaker: "Roshni" },
      { id: "5bn3jbYC8EU", title: "Humane Robotics Masterclass: Agency by Design" },
    ],
  },
]

export type Feature = Video & { kind: string }

export const features: Feature[] = [
  { id: "tljQnwkLJeY", kind: "Podcast", title: "China draws the line on AI love" },
  { id: "gQP91r3kbj4", kind: "Talk", title: "Roshni Lulla x BSmAI: Darkness, Empathy, & AI", speaker: "Roshni" },
  { id: "emwoZcxjPtQ", kind: "Interview", title: "The Home Robot Risk Nobody Tests For: Emotional Attachment" },
  { id: "O8653Zkcnkc", kind: "Conference", title: "Relational Risk in Humanoid Robotics" },
]

export const press = {
  title: "Sara Filipčić named in the Robotico 50: Women in Humanoid Robotics & Embodied AI 2026",
  source: "Robotico",
  href: "https://robotico.market/news/top-50-women-in-humanoids-embodied-ai",
}

export const upcomingTalk = {
  title: "The Empathy Gap: Cognitive Security in Human-Robot Interaction",
  host: "Cognitive Security Institute",
  date: "Sep 9, 2026",
  note: "Recording coming soon",
}

export type Essay = { title: string; author: "Lulla" | "Filipčić"; excerpt: string; href: string }

export const essays: Essay[] = [
  {
    title: "A Map of Physical AI Safety Evaluations",
    author: "Lulla",
    excerpt:
      "Convergent Robotics’ Eval Atlas catalogues how physical AI is tested for safety today. We review the current landscape and where it falls short on relational risks.",
    href: "https://humanerobotics.substack.com/p/a-map-of-physical-ai-safety-evaluations",
  },
  {
    title: "From the Trolley Dilemma to Robot Sociopaths",
    author: "Lulla",
    excerpt:
      "How studying the failures of human intelligence led me to AI safety, and to what happens when empathy comes apart in artificial systems.",
    href: "https://lullaroshni.substack.com/p/from-the-trolley-dilemma-to-robot",
  },
]

/** Venues the founders have spoken at, for the “heard at” strip. */
export const stages = [
  "Harvard",
  "Stanford",
  "WEF Davos",
  "Humanoids Summit",
  "The Economist",
  "Google for Startups",
  "MACHINA Summit",
  "Wharton",
  "NEXXTAI Summit",
  "TechExpo",
]

export const videoThumb = (id: string) => thumbs[id]
export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`

export const isVideo = (t: Engagement["talks"][number]): t is Video => "id" in t && Boolean(t.id)
