import { Plus } from "lucide-react"
import { Link } from "react-router"
import { team } from "@/data/team"

/** Two founder tiles. Each opens the person’s own page. */
export function Founders() {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {team.map((m) => (
        <li key={m.slug}>
          <Link
            to={`/team/${m.slug}`}
            className="group relative flex h-full flex-col overflow-hidden rounded-tile bg-paper p-7 transition-shadow duration-500 hover:shadow-[0_24px_60px_-30px_rgb(0_0_0/0.25)] md:p-9"
          >
            <div className="flex items-start gap-5">
              <img
                src={m.photo}
                alt=""
                width={112}
                height={112}
                loading="lazy"
                className="size-24 shrink-0 rounded-full object-cover md:size-28"
              />
              <div className="pt-2">
                <h3 className="text-subtitle">{m.name}</h3>
                <p className="mt-1 text-[15px] text-ink-2">{m.role}</p>
              </div>
            </div>
            <p className="mt-7 line-clamp-4 text-pretty text-ink-2">{m.bio}</p>
            <span className="mt-auto flex items-center justify-between pt-8">
              <span className="text-[15px] text-robot">Read {m.shortName}’s profile</span>
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-full bg-ink text-white transition-transform duration-500 ease-(--ease-apple) group-hover:rotate-90"
              >
                <Plus className="size-4" />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
