export type Faq = { q: string; a: string }

export const companyFaq: Faq[] = [
  {
    q: "What is Humane Robotics Labs?",
    a: "Humane Robotics Labs is the human layer of robotics. We run paid human-response studies for robotics companies: real-world data on how buyers, staff and end users respond to a robot before and during deployment. We work from Boston and Tokyo.",
  },
  {
    q: "What is a human-response study?",
    a: "A human-response study measures how the people around a robot actually respond to it: the buyers who decide to purchase it, the staff and operators who work beside it, and the end users it serves. Studies run before or during deployment and give a robotics company evidence for its customers and its fundraise.",
  },
  {
    q: "Who does Humane Robotics Labs work with?",
    a: "Mostly robotics startups that need human-response evidence for their customers and their fundraise. We also work with larger companies deploying robots around their staff and customers.",
  },
  {
    q: "What happens to the data from a study?",
    a: "Client findings and personal data never leave the client. Separately, every study adds to an anonymised dataset on how people respond to robots, which builds a broader picture of human response across robots, settings and cultures.",
  },
  {
    q: "What is the East–West Corridor?",
    a: "The East–West Corridor is how we bring the lessons of decades of robot deployment in Asia to Western builders. Japan, Korea and China have long experience with robots in homes, hospitals and factories; the US and Europe are building the next decade of embodied AI. Our research works across both.",
  },
  {
    q: "Who is on the Humane Robotics Labs team?",
    a: "The founders are Sara Filipčić (Co-Founder & CEO) and Roshni Lulla, PhD (Co-Founder & Chief Research Officer, neuroscience and AI alignment).",
  },
  {
    q: "How do we start working with Humane Robotics Labs?",
    a: "Get in touch to book a discovery call. Tell us about your robot, who it will work around and where you are in deployment, and we will tell you whether a human-response study fits.",
  },
]

export const studyFaq: Faq[] = [
  {
    q: "Do you certify robots?",
    a: "No. We run independent human-response research. Our findings help you prepare for buyers, insurers and regulators, but we don’t certify.",
  },
  {
    q: "Do we need to ship you hardware?",
    a: "Not to start. Perception studies work from video, prototypes or concepts; simulated studies test behaviour before hardware.",
  },
  { q: "Who sees our results?", a: "Only your team." },
  {
    q: "We’re early stage — is it too soon?",
    a: "Often it’s the cheapest moment to learn. The discovery call will tell you.",
  },
]

export const reasons = [
  {
    title: "Research-grade methods",
    text: "We build the human layer on decades of human-robot interaction literature. Studies designed by a PhD in affective neuroscience and moral cognition, not a survey tool.",
  },
  {
    title: "Social science meets AI alignment",
    text: "We study behaviour, trust and relationships, the layer engineering teams rarely have in-house.",
  },
  {
    title: "Independent",
    text: "We don’t build robots and we don’t sell yours. We tell you what people actually think.",
  },
]

/** The three groups of people every study looks at, from the outside in. */
export const layers = [
  {
    key: "buyers",
    name: "Buyers & decision-makers",
    short: "What they need to see before they sign, pilot or scale.",
    long: "What they need to see to sign, pilot and scale.",
  },
  {
    key: "staff",
    name: "Staff & operators",
    short: "Where the robot helps their work and where it gets in the way.",
    long: "How the robot fits their workflow, and where it creates friction.",
  },
  {
    key: "users",
    name: "End users",
    short: "Patients, residents, guests, families — trust, comfort and what makes them walk away.",
    long: "Patients, residents, guests, children and families: trust, comfort, attachment, and what makes them walk away.",
  },
] as const
