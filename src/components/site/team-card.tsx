import { Link } from "react-router"
import type { TeamMember } from "@/data/team"

/** Founder card from the original site; the whole card opens the founder's profile. */
export function TeamCard({ member }: { member: TeamMember }) {
  return (
    <Link
      to={`/team/${member.slug}`}
      className="card-lift group grid h-full scroll-mt-24 items-start gap-5 rounded-soft border border-rule-strong bg-white p-5 sm:grid-cols-[180px_1fr] sm:gap-6 sm:p-6 md:grid-cols-[220px_1fr]"
    >
      <div className="aspect-square w-[160px] overflow-hidden rounded-card bg-[#ddd] sm:w-auto">
        <img
          src={member.photo}
          alt={`${member.name}, ${member.role}`}
          loading="lazy"
          width={640}
          height={640}
          className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-smooth)] group-hover:scale-[1.05]"
        />
      </div>
      <div>
        <h3 className="m-0 text-[18px] leading-tight font-semibold">{member.name}</h3>
        <p className="eyebrow mt-1.5 mb-3 text-teal-text">{member.role}</p>
        <p className="m-0 text-[14px] leading-[1.55] text-ink-2">{member.bio}</p>
        <p className="mt-4 mb-0 text-[13px] text-teal-text opacity-80 transition-opacity group-hover:opacity-100">
          Read profile <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
        </p>
      </div>
    </Link>
  )
}
