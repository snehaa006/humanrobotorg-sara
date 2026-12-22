import { motion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { Reveal, StaggerItem } from "@/components/site/motion"
import type { TeamLink, TeamMember } from "@/data/team"
import { cn } from "@/lib/utils"

/** A small mark for each kind of profile link. */
function LinkIcon({ label, className }: { label: string; className?: string }) {
  const common = { viewBox: "0 0 16 16", className, "aria-hidden": true as const }
  if (label === "LinkedIn")
    return (
      <svg {...common}>
        <rect x="1" y="1" width="14" height="14" rx="3" fill="currentColor" />
        <circle cx="4.9" cy="4.8" r="1.15" fill="#fff" />
        <path d="M4 7 H5.8 V12 H4 Z M7.4 7 H9.1 V7.8 C9.5 7.2 10.2 6.85 11 6.85 C12.3 6.85 12.9 7.7 12.9 9.1 V12 H11.2 V9.5 C11.2 8.8 10.95 8.4 10.35 8.4 C9.7 8.4 9.1 8.85 9.1 9.7 V12 H7.4 Z" fill="#fff" />
      </svg>
    )
  if (label === "X")
    return (
      <svg {...common}>
        <path d="M2.5 2.5 L13.5 13.5 M13.5 2.5 L2.5 13.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  if (label === "Substack")
    return (
      <svg {...common}>
        <path d="M3 2.5 H13 V4 H3 Z M3 5.5 H13 V7 H3 Z M3 8.5 H13 V14 L8 11.2 L3 14 Z" fill="currentColor" />
      </svg>
    )
  if (label === "Google Scholar")
    return (
      <svg {...common}>
        <path d="M8 2 L15 6.5 L8 11 L1 6.5 Z" fill="currentColor" />
        <path d="M4 8.6 V11.5 C5 12.8 6.4 13.4 8 13.4 C9.6 13.4 11 12.8 12 11.5 V8.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    )
  return (
    <svg {...common}>
      <text x="8" y="11.2" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="currentColor" fontFamily="var(--font-sans)">
        RG
      </text>
    </svg>
  )
}

function Chevron({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("size-3", back && "rotate-180")} aria-hidden="true">
      <path d="M6 3.5 L10.5 8 L6 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0]

/**
  A founder's photo with a white card floating over its foot: name, role
  and a LinkedIn button. Hovering lifts the card to show the first line of
  their bio and their other profiles. The name opens their page.
*/
function MemberCard({ member }: { member: TeamMember }) {
  const linkedIn = member.links.find((l) => l.label === "LinkedIn")
  const others = member.links.filter((l) => l !== linkedIn)
  return (
    <div className="group relative aspect-[15/16] overflow-hidden rounded-[18px] bg-[#e3ebe9]">
      <img
        src={member.photo}
        alt={`${member.name}, ${member.role}`}
        loading="lazy"
        width={640}
        height={640}
        className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]"
      />
      <div className="absolute inset-x-3 bottom-3 rounded-[14px] bg-white/95 p-3.5 shadow-[0_12px_30px_-14px_rgba(15,29,28,0.45)] ring-1 ring-black/5 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="m-0 text-[15px] leading-tight font-semibold">
              <Link to={`/team/${member.slug}`} className="text-ink after:absolute after:inset-0 after:content-[''] hover:text-teal-text">
                {member.name}
              </Link>
            </h3>
            <p className="mt-1 mb-0 truncate text-[12px] text-ink-2">{member.role}</p>
          </div>
          {linkedIn && <Social link={linkedIn} name={member.shortName} big />}
        </div>
        <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <p className="m-0 pt-3 text-[12.5px] leading-[1.5] text-ink-2">{firstSentence(member.bio)}</p>
            <div className="flex items-center gap-1.5 pt-3">
              {others.map((l) => (
                <Social key={l.href} link={l} name={member.shortName} />
              ))}
              <span className="ml-auto text-[12px] font-medium text-teal-text">Read profile →</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Social({ link, name, big = false }: { link: TeamLink; name: string; big?: boolean }) {
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} on ${link.label}`}
      className={cn(
        "relative z-10 grid shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-rule-strong transition-[transform,background-color,color] duration-200 hover:bg-ink hover:text-white active:scale-95",
        big ? "size-9" : "size-7",
      )}
    >
      <LinkIcon label={link.label} className={big ? "size-4" : "size-3.5"} />
    </a>
  )
}

/**
  The team as a row of photo cards, under a heading when given one, with
  arrows to slide the row along where it runs past the edge of the screen.
*/
export function TeamRow({
  team,
  eyebrow,
  title,
  id,
  label,
  anchors = false,
}: {
  team: TeamMember[]
  eyebrow?: string
  title?: string
  id?: string
  /** Names the row when it has no heading. */
  label?: string
  /** Give each founder's card an id, so links can jump to it. */
  anchors?: boolean
}) {
  const track = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })

  useEffect(() => {
    const el = track.current
    if (!el) return
    const check = () => setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 })
    check()
    el.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => {
      el.removeEventListener("scroll", check)
      window.removeEventListener("resize", check)
    }
  }, [])

  const slide = (dir: 1 | -1) => {
    const el = track.current
    const card = el?.firstElementChild as HTMLElement | null
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: "smooth" })
  }

  return (
    <div>
      <Reveal className={cn("flex flex-wrap items-end justify-between gap-6", title ? "mb-8 md:mb-10" : "mb-4", !title && edge.start && edge.end && "hidden")}>
        {title && (
          <div className="max-w-[560px]">
            <p className="eyebrow m-0 mb-3.5 flex items-center gap-2 text-teal-text">
              <span className="size-1.5 rounded-full bg-teal" aria-hidden="true" />
              {eyebrow}
            </p>
            <h2 id={id} className="m-0 text-[30px] leading-[1.08] font-semibold tracking-[-0.02em] md:text-[40px]">
              {title}
            </h2>
          </div>
        )}
        <div className={cn("ml-auto flex gap-2", edge.start && edge.end && "invisible")}>
          {([-1, 1] as const).map((dir) => {
            const off = dir < 0 ? edge.start : edge.end
            return (
              <button
                key={dir}
                type="button"
                onClick={() => slide(dir)}
                disabled={off}
                aria-label={dir < 0 ? "Previous card" : "Next card"}
                className="grid size-9 cursor-pointer place-items-center rounded-full bg-white text-ink ring-1 ring-rule-strong transition-[background-color,color,opacity,transform] duration-200 enabled:hover:bg-ink enabled:hover:text-white enabled:active:scale-95 disabled:cursor-default disabled:opacity-40"
              >
                <Chevron back={dir < 0} />
              </button>
            )
          })}
        </div>
      </Reveal>
      <motion.ul
        ref={track}
        aria-label={label}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
        className="m-0 -mx-1 flex list-none snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {team.map((m) => (
          <StaggerItem
            as="li"
            key={m.slug}
            id={anchors ? m.slug : undefined}
            className="w-[78%] shrink-0 scroll-mt-24 snap-start sm:w-[calc(50%-8px)] lg:w-[calc((100%-32px)/3)]"
          >
            <MemberCard member={m} />
          </StaggerItem>
        ))}
      </motion.ul>
    </div>
  )
}
