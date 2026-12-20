import hands from "@/assets/images/hands.webp"
import { ReachingHands } from "@/components/site/converge"
import { Reveal, Stagger, StaggerItem } from "@/components/site/motion"
import { reasons } from "@/data/faq"
import { cn } from "@/lib/utils"

/** "Robots don’t fail in the lab" with the converging hands and the three reasons. Shared by Home and About. */
export function Mission({ eyebrow }: { eyebrow: string }) {
  return (
    <section aria-labelledby="mission-heading" className="border-t border-rule bg-paper">
      <div className="container-ihr pt-14 pb-12 md:pt-20 md:pb-[72px]">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <Stagger className="order-2 md:order-1">
            <StaggerItem as="p" className="eyebrow m-0 mb-3.5 text-teal-text">
              {eyebrow}
            </StaggerItem>
            <StaggerItem>
              <h2
                id="mission-heading"
                className="m-0 mb-5 text-[36px] leading-none font-semibold tracking-[-0.025em] md:text-[50px]"
              >
                <span className="text-coral">Robots</span> don’t fail in the lab. They fail with{" "}
                <span className="text-teal">people</span>.
              </h2>
            </StaggerItem>
            <StaggerItem as="p" className="m-0 max-w-[500px] text-[17px] leading-[1.55] text-ink-2">
              Human–robot interaction is becoming the industry’s next bottleneck. Every study we run adds to an anonymised
              evidence base on how people respond to robots — so the whole industry can deploy with more confidence. Client
              findings and personal data never leave the client.
            </StaggerItem>
          </Stagger>
          <ReachingHands
            src={hands}
            alt="A robot hand and a human hand reaching toward each other, in the manner of The Creation of Adam"
            className="order-1 aspect-[16/10] [mask-image:radial-gradient(70%_70%_at_50%_55%,#000_50%,transparent_100%)] md:order-2"
          />
        </div>
        <Reveal as="p" className="eyebrow m-0 mt-10 mb-4 text-teal-text md:mt-14">
          Why teams work with us
        </Reveal>
        <Stagger as="ol" gap={0.1} className="m-0 flex list-none flex-col border-t border-rule-strong p-0">
          {reasons.map((r, i) => (
            <StaggerItem as="li" key={r.title} className="group border-b border-rule-strong">
              <div className="grid grid-cols-[40px_1fr] items-baseline gap-x-4 gap-y-1 py-[22px] transition-transform duration-300 group-hover:translate-x-1.5 md:grid-cols-[60px_300px_1fr] md:gap-6">
                <span className={cn("eyebrow", i === reasons.length - 1 ? "text-coral" : "text-teal-text")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="m-0 text-[22px] leading-tight font-semibold">{r.title}</h3>
                <p className="col-start-2 m-0 text-[16px] leading-[1.5] text-ink-2 md:col-start-3">{r.text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
