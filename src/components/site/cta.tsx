import { Link } from "react-router"
import handshake from "@/assets/images/handshake.webp"
import { CopyEmailButton } from "@/components/layout/site-footer"
import { Button } from "@/components/ui/button"
import { site } from "@/data/site"

/** Closing call to action, shared by every page. */
export function ClosingCTA({
  title = "See your robot through your customers’ eyes.",
  text = "Book a free discovery call. We’ll tell you which study fits where you are — or if you don’t need one yet.",
}: {
  title?: string
  text?: string
}) {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-mist">
      <div className="container-apple relative z-10 pt-24 text-center md:pt-32">
        <h2 id="cta-title" className="text-headline mx-auto max-w-[16ch] text-balance">
          {title}
        </h2>
        <p className="text-lede mx-auto mt-6 max-w-xl text-pretty text-ink-2">{text}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="human" size="pill-lg">
            <Link to="/contact#book">Book a discovery call</Link>
          </Button>
          <Button asChild variant="ghost" size="pill-lg" className="text-robot hover:bg-black/5 hover:text-robot">
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </Button>
        </div>
        <CopyEmailButton className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-ink-2 hover:text-ink" />
      </div>
      <div className="relative mx-auto -mt-4 max-w-[1440px]">
        <img src={handshake} alt="" loading="lazy" className="h-[clamp(280px,48vw,640px)] w-full object-cover object-[center_60%]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, var(--color-mist), transparent 30%), linear-gradient(to right, var(--color-mist), transparent 10%, transparent 90%, var(--color-mist))",
          }}
        />
      </div>
    </section>
  )
}
