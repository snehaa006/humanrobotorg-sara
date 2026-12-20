import { BookOpen, CircleHelp, FileText, FlaskConical, Mail, User } from "lucide-react"
import { useNavigate } from "react-router"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { glossary } from "@/data/glossary"
import { primaryNav, site } from "@/data/site"
import { studies } from "@/data/studies"
import { team } from "@/data/team"

const pages = [
  { label: "Home", to: "/" },
  ...primaryNav,
  { label: "Contact", to: "/contact" },
  { label: "Privacy", to: "/privacy" },
]

/** Spotlight-style search across pages, studies, people and all 153 glossary entries. */
export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate()
  const go = (to: string) => {
    onOpenChange(false)
    if (to.startsWith("mailto:")) window.location.href = to
    else navigate(to)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search Humane Robotics Labs"
      description="Search pages, studies, people and the glossary"
      className="top-[12vh] translate-y-0 rounded-[22px]! sm:max-w-xl"
    >
      <CommandInput placeholder="Search pages, studies, terms…" />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>Nothing matches that. Try a broader word, like “safety” or “humanoid”.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pages.map((p) => (
            <CommandItem key={p.to} value={`page ${p.label}`} onSelect={() => go(p.to)}>
              <FileText />
              {p.label}
            </CommandItem>
          ))}
          <CommandItem value="email contact write to us" onSelect={() => go(`mailto:${site.email}`)}>
            <Mail />
            Email {site.email}
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Studies">
          {studies.map((s) => (
            <CommandItem key={s.slug} value={`study ${s.name} ${s.summary}`} onSelect={() => go(`/studies/${s.slug}`)}>
              <FlaskConical />
              {s.name}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="People">
          {team.map((m) => (
            <CommandItem key={m.slug} value={`person ${m.name} ${m.role}`} onSelect={() => go(`/team/${m.slug}`)}>
              <User />
              {m.name}
              <span className="ml-auto text-xs text-muted-foreground">{m.role}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Glossary and FAQ">
          {glossary.map((e) => (
            <CommandItem key={e.slug} value={`${e.title} ${e.topics.join(" ")}`} onSelect={() => go(`/glossary/${e.slug}`)}>
              {e.type === "question" ? <CircleHelp /> : <BookOpen />}
              <span className="truncate">{e.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
