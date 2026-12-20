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
    <article className="container-text py-20 md:py-28">
      <p className="text-kicker text-ink-2">Legal</p>
      <h1 className="text-headline mt-3">Privacy.</h1>
      <p className="text-lede mt-6 text-ink-2">How the Humane Robotics Labs website handles the information you share with us.</p>
      <div className="mt-14 space-y-12 border-t border-hairline pt-12">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-subtitle">{s.title}</h2>
            <p className="mt-3 text-pretty text-ink-2">{s.text}</p>
          </section>
        ))}
      </div>
      <p className="mt-16 rounded-card bg-mist p-6 text-[15px] text-ink-2">
        This policy is a draft for review by Humane Robotics Labs before launch. Last updated 2026.
      </p>
    </article>
  )
}
