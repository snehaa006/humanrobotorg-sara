import roshniPhoto from "@/assets/images/roshni.webp"
import saraPhoto from "@/assets/images/sara.webp"

export type TeamLink = { label: string; href: string }

export type TeamMember = {
  slug: string
  name: string
  shortName: string
  role: string
  photo: string
  /** Surname as it appears in author lists, used to match publications. */
  authorKey: "Filipčić" | "Lulla"
  bio: string
  links: TeamLink[]
}

export const team: TeamMember[] = [
  {
    slug: "sara-filipcic",
    name: "Sara Filipčić",
    shortName: "Sara",
    role: "Co-Founder & CEO",
    photo: saraPhoto,
    authorKey: "Filipčić",
    bio: "Second-time founder and social worker (BSW, MSW) with 8+ years of building companies and researching technology’s impact on people. Previously founder/CEO of Be Human(e) (Techstars ’23). Women in AI Leader of the Year; Robotico 50 Women in Humanoid Robotics 2026. Speaker at Harvard, Stanford, WEF Davos and Humanoids Summit.",
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/filipcicsara/" },
      { label: "X", href: "https://x.com/humanerobotics" },
      { label: "Substack", href: "https://humanerobotics.substack.com/" },
      { label: "ResearchGate", href: "https://www.researchgate.net/profile/Sara-Filipcic" },
    ],
  },
  {
    slug: "roshni-lulla",
    name: "Roshni Lulla, PhD",
    shortName: "Roshni",
    role: "Co-Founder & Chief Research Officer",
    photo: roshniPhoto,
    authorKey: "Lulla",
    bio: "PhD from USC’s Brain and Creativity Institute under Antonio Damasio and Jonas Kaplan. Affective neuroscience, moral cognition and misalignment, with 10+ years of research in consumer behaviour. Speaker at Wharton, Affectiva and AI safety conferences.",
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/roshni-lulla/" },
      { label: "X", href: "https://x.com/roshlulla" },
      { label: "Substack", href: "https://substack.com/@lullaroshni" },
      { label: "Google Scholar", href: "https://scholar.google.com/citations?user=w-aFJ3MAAAAJ&hl=en" },
    ],
  },
]

export const getTeamMember = (slug: string | undefined) => team.find((m) => m.slug === slug)
