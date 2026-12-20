import { ArrowUpRight, ChevronRight } from "lucide-react"
import { Link, useParams } from "react-router"
import { ClosingCTA } from "@/components/site/cta"
import { VideoCard } from "@/components/site/video"
import { publications } from "@/data/research"
import { getTeamMember, team } from "@/data/team"
import { engagements, essays, features, isVideo, type Video } from "@/data/work"
import { usePageMeta } from "@/lib/seo"
import NotFoundPage from "./not-found"

export default function TeamMemberPage() {
  const { slug } = useParams()
  const member = getTeamMember(slug)
  usePageMeta(member ? `${member.name}, ${member.role}` : "Person not found", member?.bio)

  if (!member) return <NotFoundPage what="profile" back={{ to: "/about#team", label: "Meet the team" }} />

  const pubs = publications.filter((p) => p.authors.includes(member.authorKey))
  const talks: (Video & { venue: string })[] = [
    ...engagements.flatMap((g) =>
      g.talks
        .filter(isVideo)
        .filter((t) => t.speaker === member.shortName || t.speaker === "Both")
        .map((t) => ({ ...t, venue: g.venue })),
    ),
    ...features.filter((f) => f.speaker === member.shortName).map((f) => ({ ...f, venue: f.kind })),
  ]
  const writing = essays.filter((e) => e.author === member.authorKey)
  const other = team.find((m) => m.slug !== member.slug)!

  return (
    <>
      <header className="bg-mist">
        <div key={member.slug} className="container-apple grid items-center gap-12 pt-14 pb-20 md:grid-cols-[minmax(0,22rem)_1fr] md:pt-20 md:pb-24">
          <img
            src={member.photo}
            alt={`Portrait of ${member.name}`}
            className="aspect-square w-full max-w-[22rem] rounded-tile object-cover"
          />
          <div>
            <Link to="/about#team" className="inline-flex items-center gap-1 text-[15px] text-robot hover:underline">
              Team
            </Link>
            <h1 className="text-headline mt-3 text-balance">{member.name}</h1>
            <p className="text-lede mt-3 text-ink-2">{member.role}</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {member.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-[14px] transition-colors hover:bg-mist-2"
                  >
                    {l.label} <ArrowUpRight className="size-3.5 text-ink-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      <section className="container-apple py-24 md:py-28">
        <h2 className="text-kicker text-ink-2">Background</h2>
        <p className="text-subtitle mt-4 max-w-3xl font-medium text-pretty">{member.bio}</p>
      </section>

      {talks.length > 0 && (
        <section aria-labelledby="talks-title" className="bg-mist py-24 md:py-28">
          <div className="container-apple">
            <h2 id="talks-title" className="text-title">
              Talks and panels
            </h2>
            <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {talks.map((t) => (
                <li key={t.id}>
                  <VideoCard id={t.id} title={t.title} meta={t.venue} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {(pubs.length > 0 || writing.length > 0) && (
        <section aria-labelledby="pubs-title" className="container-apple py-24 md:py-28">
          <h2 id="pubs-title" className="text-title">
            Research and writing
          </h2>
          <ul className="mt-10 border-t border-hairline">
            {[...writing.map((w) => ({ title: w.title, meta: "Essay on Substack", href: w.href })), ...pubs.map((p) => ({ title: p.title, meta: `${p.venue}${p.year ? `, ${p.year}` : ""}`, href: p.href }))].map((item) => (
              <li key={item.href + item.title} className="border-b border-hairline">
                <a href={item.href} target="_blank" rel="noreferrer" className="group flex items-start justify-between gap-6 py-6">
                  <span>
                    <span className="block text-[13px] text-ink-2">{item.meta}</span>
                    <span className="mt-1 block text-[19px] leading-snug font-semibold tracking-[-0.02em] text-pretty group-hover:text-robot">
                      {item.title}
                    </span>
                  </span>
                  <ArrowUpRight className="mt-6 size-4 shrink-0 text-ink-3 group-hover:text-robot" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-apple pb-24">
        <Link to={`/team/${other.slug}`} className="group flex items-center gap-5 rounded-tile bg-mist p-6 transition-colors hover:bg-mist-2 md:p-8">
          <img src={other.photo} alt="" loading="lazy" className="size-16 rounded-full object-cover" />
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] text-ink-2">Also on the team</span>
            <span className="text-subtitle block">{other.name}</span>
            <span className="block text-[15px] text-ink-2">{other.role}</span>
          </span>
          <ChevronRight className="size-5 text-ink-3 transition-transform group-hover:translate-x-1" />
        </Link>
      </section>

      <ClosingCTA />
    </>
  )
}
