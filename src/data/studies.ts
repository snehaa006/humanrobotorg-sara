export type Study = {
  slug: string
  step: number
  name: string
  price?: string
  summary: string
  /** One-line answer to “when is this the right study?” */
  when: string
  whatHappens: string[]
  youBring: string[]
  outcome: string
}

/**
 * The four ways to work with Humane Robotics Labs, in the order a company
 * usually moves through them. Copy is drawn from the live site; nothing here
 * promises timelines, sample sizes or prices that the team has not published.
 */
export const studies: Study[] = [
  {
    slug: "discovery-call",
    step: 1,
    name: "Discovery call",
    price: "Free",
    summary:
      "We learn where you are and tell you which study fits, or whether you need one yet.",
    when: "Before anything else. 30 minutes, no pitch deck needed.",
    whatHappens: [
      "You tell us about your robot, who it will work around and where you are in deployment.",
      "We ask about the people your robot has to win over: buyers, staff and end users.",
      "We tell you which study fits — or if you don’t need one yet.",
    ],
    youBring: ["A short description of your robot", "Where you are: concept, prototype, pilot or deployed"],
    outcome: "A straight answer on whether a human-response study fits, and which one.",
  },
  {
    slug: "user-perception",
    step: 2,
    name: "User Perception Study",
    summary:
      "A targeted online study with the people your robot will meet. Works from video, prototypes or concepts — no hardware shipping needed.",
    when: "When you need early evidence of how people will respond, before hardware is in the field.",
    whatHappens: [
      "We recruit the people your robot will actually meet, by user group.",
      "Participants respond to your robot through video, prototypes or concepts.",
      "We look at whether people would accept it, use it and keep using it — and where each group pushes back.",
    ],
    youBring: ["Video, prototype material or a concept of your robot", "The settings and user groups you are targeting"],
    outcome: "Findings by user group, with prioritised recommendations for product, onboarding and messaging.",
  },
  {
    slug: "simulated-deployment",
    step: 3,
    name: "Simulated Deployment Study",
    summary:
      "Staff and end users interact with your robot’s behaviour in a simulated home, care or school setting, before you deploy hardware.",
    when: "When you want to see behaviour in context — before you commit to a deployment.",
    whatHappens: [
      "We build a simulated home, care or school setting around your use case.",
      "Staff and end users interact with your robot’s behaviour in that setting.",
      "We study how the robot fits their workflow, and where it creates friction.",
    ],
    youBring: ["A description of your robot’s behaviour and interactions", "The setting you plan to deploy into"],
    outcome: "Evidence on how behaviour lands with staff and end users, before hardware goes out.",
  },
  {
    slug: "real-life-deployment",
    step: 4,
    name: "Real-life deployment testing",
    summary: "We study how staff and end users respond to your robot where it is deployed.",
    when: "When your robot is in a pilot or live deployment and you need to know why usage holds — or drops.",
    whatHappens: [
      "We study staff and end users where your robot is deployed.",
      "We look at trust, comfort, attachment, and what makes people walk away.",
      "We show where the robot helps their work and where it gets in the way.",
    ],
    youBring: ["Access to a pilot or deployment site", "The questions your buyers and investors are asking"],
    outcome: "Evidence you can put in front of buyers and investors, from the real setting.",
  },
]

export const deliverables = [
  "A written report with findings by user group",
  "Prioritised recommendations for product, onboarding and messaging",
  "Evidence you can put in front of buyers and investors",
  "A working session with both founders to walk through results",
]

export const getStudy = (slug: string | undefined) => studies.find((s) => s.slug === slug)
