import { ArrowUpRight, Play } from "lucide-react"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { videoThumb, youtubeUrl } from "@/data/work"
import { cn } from "@/lib/utils"

/** Opens a YouTube video in a dialog; the player only loads once asked for. */
export function VideoDialog({
  id,
  title,
  open,
  onOpenChange,
}: {
  id: string
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[min(92vw,1100px)] max-w-none! gap-0 overflow-hidden rounded-[22px]! border-0 bg-ink p-0 text-white ring-0 sm:max-w-none">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">Video player</DialogDescription>
        <div className="aspect-video w-full bg-black">
          {open && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="size-full"
            />
          )}
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-4 text-[15px]">
          <p className="truncate font-medium">{title}</p>
          <a
            href={youtubeUrl(id)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-robot-bright hover:underline"
          >
            YouTube <ArrowUpRight className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function VideoCard({
  id,
  title,
  meta,
  className,
  size = "md",
}: {
  id: string
  title: string
  meta?: string
  className?: string
  size?: "md" | "lg"
}) {
  const [open, setOpen] = useState(false)
  const thumb = videoThumb(id)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("group block w-full text-left", className)}
        aria-label={`Play video: ${title}`}
      >
        <span className="relative block aspect-video overflow-hidden rounded-card bg-mist-2">
          {thumb && (
            <img
              src={thumb}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-700 ease-(--ease-apple) group-hover:scale-[1.03]"
            />
          )}
          <span
            className={cn(
              "absolute bottom-3 left-3 grid place-items-center rounded-full bg-white/80 text-ink shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:scale-105",
              size === "lg" ? "size-12" : "size-10",
            )}
          >
            <Play className="size-4 translate-x-px fill-current" />
          </span>
        </span>
        {meta && <span className="mt-4 block text-[13px] font-medium text-ink-2">{meta}</span>}
        <span className={cn("mt-1 block text-pretty font-semibold tracking-[-0.02em]", size === "lg" ? "text-[21px] leading-tight" : "text-[17px] leading-snug")}>
          {title}
        </span>
      </button>
      <VideoDialog id={id} title={title} open={open} onOpenChange={setOpen} />
    </>
  )
}
