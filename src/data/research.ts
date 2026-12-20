export type Publication = {
  title: string
  authors: string
  venue: string
  year?: number
  href: string
  lead: "Lulla" | "Filipčić"
  note?: string
}

export const publications: Publication[] = [
  {
    title:
      "Empathy from dissimilarity: multivariate pattern analysis of neural activity during observation of somatosensory experience",
    authors: "Lulla, Christov-Moore, Vaccaro, Reggente, Iacoboni, Kaplan",
    venue: "Imaging Neuroscience",
    year: 2024,
    href: "https://doi.org/10.1162/imag_a_00110",
    lead: "Lulla",
  },
  {
    title:
      "Keep making that face and it will stay that way: cross-cohort prediction of empathy from task-relevant connectivity in task-free data",
    authors: "Reggente, Lulla, Durinski, Kaplan, Iacoboni, Christov-Moore",
    venue: "NeuroImaging",
    year: 2026,
    href: "https://doi.org/10.3390/neuroimaging1030011",
    lead: "Lulla",
  },
  {
    title: "Working memory and emotion regulation: overlapping neural mechanisms",
    authors: "Horner, Lulla, Wu, … Greening",
    venue: "Cognitive, Affective & Behavioral Neuroscience",
    href: "https://www.researchgate.net/profile/Roshni-Lulla-2",
    lead: "Lulla",
  },
  {
    title: "Preventive programs in support of socially and emotionally intelligent usage of technology",
    authors: "Filipčić",
    venue: "University of Zagreb",
    year: 2021,
    href: "https://www.researchgate.net/profile/Sara-Filipcic",
    lead: "Filipčić",
    note: "The research Be Human(e) was founded on",
  },
  {
    title: "Web3 & DAOs: an overview of the development and possibilities for implementation in research and education",
    authors: "Filipčić et al.",
    venue: "MIPRO 2022",
    year: 2022,
    href: "https://prvo.academia.edu/SaraFilip%C4%8Di%C4%87",
    lead: "Filipčić",
  },
]

export const audiences = [
  {
    name: "Robotics companies",
    text: "Findings on their own robot from buyers, staff and end users, before and during deployment.",
  },
  {
    name: "AI labs and robot platform teams",
    text: "Data on how people react to robot behavior, to inform the models that drive it.",
  },
  {
    name: "Insurers",
    text: "Evidence on adoption and human-facing risk for underwriting robot deployments.",
  },
  {
    name: "Testing and certification bodies",
    text: "Human-response evidence to sit alongside physical safety testing.",
  },
]

export const webinarTopics = [
  "Global robotics market",
  "Regulations & compliance",
  "Designing robots people keep using",
]

export const corridor = {
  east: {
    label: "East · Asia",
    text: "Decades of robots in homes, hospitals, factories and elder care.",
  },
  west: {
    label: "West · US & Europe",
    text: "The frontier of embodied AI — built and shipped here.",
  },
}
