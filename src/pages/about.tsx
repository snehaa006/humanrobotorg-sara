import { Link } from "react-router";
import { CtaBand } from "@/components/site/cta-band";
import { Mission } from "@/components/site/mission";
import { Reveal, Stagger, StaggerItem } from "@/components/site/motion";
import { PageHero } from "@/components/site/page-hero";
import { TeamCard } from "@/components/site/team-card";
import { companyFaq } from "@/data/faq";
import { site } from "@/data/site";
import { team } from "@/data/team";
import { usePageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

const story = [
  {
    when: "Nov 2025",
    iso: "2025-11",
    title: "Started in Japan",
    text: "The work began in Japan, where people have lived and worked alongside robots for decades.",
  },
  {
    when: "May 2026",
    iso: "2026-05",
    title: "Incorporated",
    text: "Humane Robotics Labs was incorporated as a company.",
  },
  {
    when: "Today",
    title: "Boston + Tokyo",
    text: "We work from Boston and Tokyo with robotics companies across the US, Japan and Europe.",
  },
];

const otherWork = [
  {
    id: "education",
    eyebrow: "Education",
    title: "Education & workshops",
    text: "Workshops, talks and live sessions that help teams, institutions and the public understand what it takes to live and work well with robots.",
    to: "/research#webinars",
    cta: "Reserve a seat",
  },
  {
    id: "policy",
    eyebrow: "Policy",
    title: "Policy",
    text: "We share evidence and briefings with policymakers and the wider field on how people respond to robots, drawing on what we see in Japan, the US and Europe.",
    to: "/our-work",
    cta: "Events and talks",
  },
];

const h2 =
  "m-0 text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[34px]";

export default function AboutPage() {
  usePageMeta(
    "About",
    "Humane Robotics Labs runs human-response studies for robotics companies. Founding story, team, IEEE P7027 and frequently asked questions.",
  );

  return (
    <>
      <PageHero
        crumb="About"
        eyebrow="About"
        title="About Humane Robotics Labs"
        lede="The human layer of robotics. Real-world data on how people respond to robots."
      />

      <section aria-labelledby="in-100" className="bg-white">
        <div className="container-ihr grid gap-8 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-[72px]">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">Who we are</p>
            <h2 id="in-100" className={h2}>
              Who we are, in one breath.
            </h2>
          </Reveal>
          <Reveal
            delay={0.1}
            className="flex flex-col gap-4 text-[17px] leading-[1.55]"
          >
            <p className="m-0">
              Humane Robotics Labs runs human-response studies for robotics
              companies: how buyers, staff and end users actually respond to a
              robot, before and during deployment. Every study also adds to an
              anonymised dataset on how people respond to robots. Client
              findings and personal data never leave the client.
            </p>
            <p className="m-0 text-[14px]">
              <Link className="link group" to="/robotics-companies">
                What we do for robotics companies{" "}
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </p>
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="story-title"
        id="story"
        className="border-t border-rule bg-paper"
      >
        <div className="container-ihr py-12 md:py-[72px]">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">Founding story</p>
            <h2 id="story-title" className={cn(h2, "mb-8")}>
              From Japan to Boston and Tokyo.
            </h2>
          </Reveal>
          <Stagger
            as="ol"
            gap={0.14}
            className="m-0 grid list-none gap-4 p-0 md:grid-cols-3"
          >
            {story.map((s, i) => (
              <StaggerItem
                as="li"
                key={s.title}
                className="card-lift rounded-soft bg-white p-[26px]"
              >
                <p
                  className={cn(
                    "eyebrow m-0",
                    i === story.length - 1
                      ? "text-coral-text"
                      : "text-teal-text",
                  )}
                >
                  {s.iso ? <time dateTime={s.iso}>{s.when}</time> : s.when}
                </p>
                <h3 className="mt-2.5 mb-1.5 text-[20px] leading-tight font-semibold">
                  {s.title}
                </h3>
                <p className="m-0 text-[14px] leading-[1.5] text-ink-2">
                  {s.text}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <Mission eyebrow="Why it matters" />

      <section
        aria-labelledby="team-title"
        className="border-t border-rule bg-white"
      >
        <div className="container-ihr py-12 md:py-[72px]">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">Founders</p>
            <h2
              id="team-title"
              className="m-0 mb-9 text-[30px] leading-[1.1] font-semibold md:text-[34px]"
            >
              Meet the team.
            </h2>
          </Reveal>
          <Stagger
            as="ul"
            gap={0.12}
            className="m-0 grid list-none gap-6 p-0 md:grid-cols-2 md:gap-8"
          >
            {team.map((m) => (
              <StaggerItem
                as="li"
                key={m.slug}
                id={m.slug}
                className="scroll-mt-24"
              >
                <TeamCard member={m} />
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal
            as="article"
            id="leadership"
            aria-labelledby="leadership-title"
            className="mt-6 grid scroll-mt-24 gap-3 rounded-soft border border-rule-strong bg-paper p-6 md:mt-8 md:grid-cols-[220px_1fr] md:gap-8 md:p-8"
          >
            <div>
              <p className="eyebrow m-0 text-teal-text">
                Leadership · Volunteer role
              </p>
              <h3
                id="leadership-title"
                className="mt-2.5 mb-0 text-[18px] leading-tight font-semibold"
              >
                IEEE P7027 working group
              </h3>
            </div>
            <p className="m-0 text-[15px] leading-[1.55] text-ink-2">
              Our founders serve as chair and vice-chair of the IEEE P7027
              working group. It is unpaid, volunteer work, and it is separate
              from the studies Humane Robotics Labs runs for clients.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="other-work-title"
        id="other-work"
        className="scroll-mt-20 border-t border-rule bg-paper"
      >
        <div className="container-ihr py-12 md:py-[72px]">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">Other work</p>
            <h2 id="other-work-title" className={cn(h2, "mb-8")}>
              Beyond client studies.
            </h2>
          </Reveal>
          <Stagger
            as="ul"
            gap={0.12}
            className="m-0 grid list-none gap-4 p-0 md:grid-cols-2"
          >
            {otherWork.map((w) => (
              <StaggerItem
                as="li"
                key={w.id}
                id={w.id}
                className="card-lift group rounded-soft bg-white p-[26px]"
              >
                <p className="eyebrow m-0 text-teal-text">{w.eyebrow}</p>
                <h3 className="mt-2.5 mb-2 text-[20px] leading-tight font-semibold">
                  {w.title}
                </h3>
                <p className="m-0 text-[14px] leading-[1.5] text-ink-2">
                  {w.text}
                </p>
                <p className="mt-4 mb-0 text-[14px]">
                  <Link className="link" to={w.to}>
                    {w.cta}{" "}
                    <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section
        aria-labelledby="faq-title"
        id="faq"
        className="border-t border-rule bg-white"
      >
        <div className="container-ihr py-12 md:py-[72px]">
          <Reveal>
            <p className="eyebrow m-0 mb-3.5 text-teal-text">
              Frequently asked questions
            </p>
            <h2
              id="faq-title"
              className="m-0 mb-8 text-[30px] leading-[1.1] font-semibold md:text-[34px]"
            >
              Straight answers.
            </h2>
          </Reveal>
          <Stagger
            as="dl"
            gap={0.06}
            className="m-0 grid gap-x-14 gap-y-8 md:grid-cols-2"
          >
            {companyFaq.map((f) => (
              <StaggerItem
                key={f.q}
                className="border-t border-rule-strong pt-4"
              >
                <dt className="text-[17px] font-semibold">{f.q}</dt>
                <dd className="m-0 mt-2 text-[15px] leading-[1.55] text-ink-2">
                  {f.q.startsWith("How do we start") ? (
                    <>
                      <Link className="link" to="/contact">
                        Get in touch
                      </Link>{" "}
                      {f.a.replace(/^Get in touch\s*/, "")}
                    </>
                  ) : (
                    f.a
                  )}
                </dd>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal as="p" className="mt-10 mb-0 text-[14px] text-ink-2">
            Something else? Write to{" "}
            <a href={`mailto:${site.email}`} className="link">
              {site.email}
            </a>
            .
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
