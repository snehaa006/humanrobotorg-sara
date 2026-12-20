export const site = {
  name: "Humane Robotics Labs",
  shortName: "Humane Robotics",
  tagline: "The human layer of robotics.",
  summary: "Real-world data on how people respond to robots.",
  description:
    "Humane Robotics Labs runs human-response studies for robotics companies: how buyers, staff and end users respond to a robot before deployment. The human layer of robotics.",
  url: "https://www.humanerobot.org",
  email: "contact@humanerobot.org",
  locations: "Boston and Tokyo",
  socials: {
    linkedin: "https://www.linkedin.com/company/humane-robotics-labs/",
    x: "https://x.com/humanerobotics",
    substack: "https://humanerobotics.substack.com/",
  },
  webinarForm:
    "https://docs.google.com/forms/d/e/1FAIpQLScP6h8mU22ae61h_O8CqgUGUd31MlAMpGI7Pwp-hDVgkcAWjw/viewform",
} as const

export type NavItem = { label: string; to: string }

export const primaryNav: NavItem[] = [
  { label: "For Robotics Companies", to: "/robotics-companies" },
  { label: "Research", to: "/research" },
  { label: "Our Work", to: "/our-work" },
]

export const footerNav: { heading: string; items: NavItem[] }[] = [
  {
    heading: "About",
    items: [
      { label: "For Robotics Companies", to: "/robotics-companies" },
      { label: "Research", to: "/research" },
      { label: "Our Work", to: "/our-work" },
      { label: "Glossary / FAQ", to: "/glossary" },
    ],
  },
  {
    heading: "Contact Us",
    items: [
      { label: "Get access to the report", to: "/research#report-access" },
      { label: "Get in touch with the team", to: "/contact" },
      { label: "Events", to: "/our-work#events" },
    ],
  },
]

export const report = {
  title: "The Social Robots Landscape",
  blurb:
    "A field guide to 62 robots made to live and work around people: who builds them, who they are for, how they connect with us and what stands behind their tech stacks.",
  short: "62 active social and service robots mapped across business and tech stack.",
  dates: [
    { label: "San Francisco launch", date: "Dec 3, 2026" },
    { label: "Public release", date: "Dec 4, 2026" },
  ],
} as const
