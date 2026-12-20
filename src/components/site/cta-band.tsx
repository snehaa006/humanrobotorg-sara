import { Link } from "react-router"
import { Reveal } from "@/components/site/motion"
import { site } from "@/data/site"

/** The dark "See your robot through your customers' eyes" band that closes most pages. */
export function CtaBand({
  lede = "Book a free discovery call. We’ll tell you which study fits where you are — or if you don’t need one yet.",
}: {
  lede?: string
}) {
  return (
    <section aria-labelledby="contact-title" className="relative overflow-hidden bg-ink text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-1/2 -right-1/4 h-[160%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(88,166,166,0.14),transparent)] blur-2xl"
      />
      <div className="container-ihr relative grid items-center gap-8 py-12 md:grid-cols-[1.2fr_1fr] md:gap-10 md:py-[72px]">
        <Reveal>
          <h2
            id="contact-title"
            className="m-0 mb-3 max-w-[560px] text-[32px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[40px]"
          >
            See your robot through your customers’ eyes.
          </h2>
          <p className="m-0 max-w-[480px] leading-[1.5] text-dark-text">{lede}</p>
        </Reveal>
        <Reveal delay={0.12} className="flex flex-wrap gap-2.5 md:flex-nowrap md:justify-end">
          <a href={`mailto:${site.email}`} className="pill-outline-light">
            {site.email}
          </a>
          <Link to="/contact#book" className="pill-coral animate-pulse-ring">
            Book a discovery call
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
