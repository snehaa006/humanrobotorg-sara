import { CalendarClock, Mail, MapPin } from "lucide-react"
import { CopyEmailButton } from "@/components/layout/site-footer"
import { ContactForm } from "@/components/site/forms"
import { PageHeader } from "@/components/site/page-parts"
import { Button } from "@/components/ui/button"
import { site } from "@/data/site"
import { usePageMeta } from "@/lib/seo"

export default function ContactPage() {
  usePageMeta("Get in touch", "Book a discovery call with Humane Robotics Labs, or write to contact@humanerobot.org.")

  return (
    <div className="bg-mist">
      <PageHeader
        eyebrow="Get in touch"
        title="Let’s talk about the people around your robot."
        lede="Book a discovery call, or write to us below. Whoever you are and whatever your question, we would like to hear from you."
      />

      <div className="container-apple grid gap-5 pb-24 md:pb-32 lg:grid-cols-[1fr_1.35fr]">
        <div className="grid content-start gap-5">
          <section id="book" aria-labelledby="book-title" className="scroll-mt-32 rounded-tile bg-deep p-8 text-white md:p-10">
            <CalendarClock className="size-7 text-robot-bright" aria-hidden="true" />
            <h2 id="book-title" className="text-subtitle mt-6">
              Book a discovery call
            </h2>
            <p className="mt-3 text-pretty text-white/70">
              Tell us about your robot, who it will work around and where you are in deployment. Email us and we will
              come back with times for a call.
            </p>
            <p className="mt-3 text-[15px] text-white/50">It’s free, takes 30 minutes and needs no pitch deck.</p>
            <Button asChild variant="human" size="pill" className="mt-8">
              <a href={`mailto:${site.email}?subject=${encodeURIComponent("Discovery call")}`}>Email us to book</a>
            </Button>
          </section>

          <section aria-labelledby="email-title" className="rounded-tile bg-white p-8 md:p-10">
            <Mail className="size-7 text-ink-3" aria-hidden="true" />
            <h2 id="email-title" className="text-subtitle mt-6">
              Email
            </h2>
            <a href={`mailto:${site.email}`} className="mt-2 inline-block text-[19px] text-robot hover:underline">
              {site.email}
            </a>
            <div>
              <CopyEmailButton className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-ink-2 hover:text-ink" />
            </div>
            <div className="mt-8 flex gap-3 border-t border-hairline pt-6 text-ink-2">
              <MapPin className="mt-0.5 size-5 shrink-0 text-ink-3" aria-hidden="true" />
              <p className="text-[15px]">
                Boston and Tokyo, working with robotics companies across the US, Japan and Europe.
              </p>
            </div>
          </section>
        </div>

        <section id="write" aria-labelledby="write-title" className="rounded-tile bg-white p-8 md:p-12">
          <h2 id="write-title" className="text-title">
            Or write to us.
          </h2>
          <p className="mt-3 mb-10 text-ink-2">Robotics team, researcher, investor, press or simply curious: all welcome.</p>
          <ContactForm />
        </section>
      </div>
    </div>
  )
}
