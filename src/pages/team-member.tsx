import { motion } from "motion/react"
import { Link, useParams } from "react-router"
import { CtaBand } from "@/components/site/cta-band"
import { EASE, Reveal, SplitWords, Stagger, StaggerItem } from "@/components/site/motion"
import { VideoTile } from "@/components/site/video"
import { publications } from "@/data/research"
import { getTeamMember, team } from "@/data/team"
import { type Video, engagements, essays, features, isVideo } from "@/data/work"
import { usePageMeta } from "@/lib/seo"
import NotFoundPage from "./not-found"

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE, delay },
})

export default function TeamMemberPage() {
  const { slug } = useParams()
  const member = getTeamMember(slug)
  usePageMeta(member ? `${member.name}, ${member.role}` : "Person not found", member?.bio)

  if (!member) return <NotFoundPage what="profile" back={{ to: "/about", label: "Meet the team" }} />

  const pubs = publications.filter((p) => p.authors.includes(member.authorKey))
  const talks: (Video & { venue: string })[] = [
    ...engagements.flatMap((g) =>
      g.talks
        .filter(isVideo)
        .filter((t) => t.speaker === member.shortName || t.speaker === "Both")
        .map((t) => ({ ...t, venue: g.venue })),
    ),
    ...features.filter((f) => f.speaker === member.shortName).map((f) => ({ ...f, venue: `YouTube · ${f.kind}` })),
  ]
  const writing = essays.filter((e) => e.author === member.authorKey)
  const other = team.find((m) => m.slug !== member.slug)!
  const items = [
    ...writing.map((w) => ({ title: w.title, meta: "Substack · Essay", href: w.href })),
    ...pubs.map((p) => ({
      title: p.title,
      meta: `${p.authors} · ${p.venue}${p.year ? `, ${p.year}` : ""}`,
      href: p.href,
    })),
  ]

  return (
    <div key={member.slug}>
      <section
        aria-labelledby="page-title"
        className="border-b border-rule bg-[linear-gradient(180deg,#F2F2F2_0%,#fff_100%)]"
      >
        <div className="container-ihr grid items-center gap-10 py-14 md:grid-cols-[1fr_340px] md:gap-14 md:py-20">
          <div>
            <motion.nav aria-label="Breadcrumb" className="mb-6" {...fade(0)}>
              <ol className="m-0 flex flex-wrap items-center gap-2 p-0 text-[13px] text-ink-2">
                <li className="flex items-center gap-2">
                  <Link to="/" className="hover:text-teal-text">
                    Home
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">/</span>
                  <Link to="/about" className="hover:text-teal-text">
                    About
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">{member.name}</span>
                </li>
              </ol>
            </motion.nav>
            <motion.p className="eyebrow m-0 mb-4 text-teal-text" {...fade(0.05)}>
              {member.role}
            </motion.p>
            <SplitWords
              id="page-title"
              text={member.name}
              delay={0.1}
              className="m-0 max-w-[760px] text-[38px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[52px]"
            />
            <motion.p className="mt-5 mb-0 max-w-[640px] text-[17px] leading-[1.55] text-ink-2" {...fade(0.3)}>
              {member.bio}
            </motion.p>
            <motion.ul className="m-0 mt-7 flex list-none flex-wrap gap-2 p-0" {...fade(0.4)}>
              {member.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="jump-pill group">
                    {l.label}{" "}
                    <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </motion.ul>
          </div>
          <motion.div
            className="mx-auto w-full max-w-[300px] overflow-hidden rounded-panel bg-[#ddd] shadow-panel md:max-w-none"
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.15 }}
          >
            <img src={member.photo} alt={`Portrait of ${member.name}`} className="aspect-square w-full object-cover" />
          </motion.div>
        </div>
      </section>

      {talks.length > 0 ? (
        <section aria-labelledby="talks-title" className="bg-white">
          <div className="container-ihr py-12 md:py-[72px]">
            <Reveal>
              <p className="eyebrow m-0 mb-3.5 text-teal-text">Talks and panels</p>
              <h2 id="talks-title" className="m-0 mb-9 text-[30px] leading-[1.1] font-semibold md:text-[34px]">
                Catch {member.shortName} on stage.
              </h2>
            </Reveal>
            <Stagger as="ul" className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 md:grid-cols-4">
              {talks.map((t) => (
                <StaggerItem as="li" key={t.id}>
                  <VideoTile id={t.id} title={t.title} meta={t.venue} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      {items.length > 0 ? (
        <section aria-labelledby="pubs-title" className="border-t border-rule bg-paper">
          <div className="container-ihr grid gap-8 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-[72px]">
            <Reveal>
              <p className="eyebrow m-0 mb-3.5 text-teal-text">Research and writing</p>
              <h2 id="pubs-title" className="m-0 text-[30px] leading-[1.1] font-semibold md:text-[34px]">
                Published work.
              </h2>
            </Reveal>
            <Stagger className="flex flex-col border-t border-rule-strong">
              {items.map((item) => (
                <StaggerItem as="article" key={item.href + item.title} className="border-b border-rule-strong">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative grid grid-cols-[1fr_auto] gap-4 py-4 text-ink"
                  >
                    <div>
                      <h3 className="m-0 text-[15px] leading-[1.35] font-semibold transition-colors group-hover:text-teal-text">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 mb-0 text-[12px] text-ink-2">{item.meta}</p>
                    </div>
                    <span className="eyebrow self-start text-teal-text">
                      <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        ↗
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-teal transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100"
                    />
                  </a>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <section className="border-t border-rule bg-white">
        <div className="container-ihr py-10">
          <Reveal>
            <Link
              to={`/team/${other.slug}`}
              className="card-lift group grid grid-cols-[64px_1fr_auto] items-center gap-4 rounded-soft border border-rule-strong bg-paper p-5"
            >
              <span className="h-16 w-16 overflow-hidden rounded-full bg-[#ddd]">
                <img src={other.photo} alt="" loading="lazy" className="h-full w-full object-cover" />
              </span>
              <span className="min-w-0">
                <span className="eyebrow block text-teal-text">Also on the team</span>
                <span className="mt-1 block text-[18px] font-semibold">{other.name}</span>
                <span className="block text-[14px] text-ink-2">{other.role}</span>
              </span>
              <span className="text-[18px] text-teal-text transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </div>
  )
}
