import { PageHero } from "@/components/site/page-hero"
import { Stagger, StaggerItem } from "@/components/site/motion"
import { site } from "@/data/site"
import { usePageMeta } from "@/lib/seo"

const sections = [
  {
    title: "What we collect",
    text: "If you contact us or book a discovery call, we store your name, email, optional organization, and message. If you register for a live session, we store the details you enter on the registration form. We use privacy-respecting analytics that do not use cookies or track you across sites.",
  },
  {
    title: "How we use it",
    text: "To reply to you, to arrange calls and sessions you asked for, and to understand which pages are useful. We do not sell or share your information with third parties for their own marketing.",
  },
  {
    title: "Your choices",
    text: `Email ${site.email} to access, correct, or delete anything we hold about you. Every email we send includes a way to unsubscribe.`,
  },
  {
    title: "Embedded videos",
    text: "Talks on this site play from YouTube’s privacy-enhanced domain (youtube-nocookie.com), and only after you choose to play one.",
  },
]

export default function PrivacyPage() {
  usePageMeta("Privacy", "How the Humane Robotics Labs website handles the information you share with us.")

  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy."
        lede="How the Humane Robotics Labs website handles the information you share with us."
      />
      <section className="bg-white">
        <Stagger gap={0.08} className="mx-auto max-w-[680px] px-6 py-12 md:px-12 md:py-[72px]">
          {sections.map((s) => (
            <StaggerItem key={s.title} className="mb-8">
              <h2 className="m-0 mb-3 text-[20px] leading-tight font-semibold">{s.title}</h2>
              <p className="m-0 text-[15px] leading-[1.6] text-ink-2">{s.text}</p>
            </StaggerItem>
          ))}
          <StaggerItem as="p" className="m-0 text-[13px] text-ink-2">
            This policy is a draft for review by Humane Robotics Labs before launch. Last updated 2026.
          </StaggerItem>
        </Stagger>
      </section>
    </>
  )
}
