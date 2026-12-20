import { ArrowUpRight } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { useState } from "react"
import { videoThumb, youtubeUrl } from "@/data/work"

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
      <DialogContent className="w-[min(92vw,1100px)] max-w-none! gap-0 overflow-hidden rounded-[12px]! border border-[rgba(88,166,166,.25)] bg-dark p-0 text-paper ring-0 sm:max-w-none">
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
          <p className="m-0 truncate font-medium">{title}</p>
          <a
            href={youtubeUrl(id)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-teal-light hover:text-paper"
          >
            YouTube <ArrowUpRight className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** A video card that plays in a dialog: thumbnail, play button, label and title. */
export function VideoTile({ id, title, meta }: { id: string; title: string; meta: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Play: ${title}`}
        className="card-lift group block h-full w-full cursor-pointer overflow-hidden rounded-soft border border-rule-strong bg-white text-left text-ink"
      >
        <div className="relative aspect-video overflow-hidden bg-dark">
          <img
            src={videoThumb(id)}
            alt=""
            loading="lazy"
            width={480}
            height={270}
            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
          />
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coral pl-[3px] text-[14px] text-ink shadow-[0_8px_20px_-6px_rgba(0,0,0,.5)] transition-transform duration-300 group-hover:scale-110">
              ▶
            </span>
          </span>
        </div>
        <div className="p-4">
          <p className="eyebrow m-0 text-coral-text">{meta}</p>
          <h3 className="mt-1.5 mb-0 text-[15px] leading-[1.3] font-semibold">{title}</h3>
        </div>
      </button>
      <VideoDialog id={id} title={title} open={open} onOpenChange={setOpen} />
    </>
  )
}
