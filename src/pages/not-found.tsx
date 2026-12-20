import { Search } from "lucide-react"
import { Link } from "react-router"
import { useSearch } from "@/components/layout/search-context"
import { Button } from "@/components/ui/button"
import { usePageMeta } from "@/lib/seo"

/** 404 for unknown routes, and for dynamic routes whose slug doesn’t match anything. */
export default function NotFoundPage({
  what = "page",
  back = { to: "/", label: "Go to the home page" },
}: {
  what?: string
  back?: { to: string; label: string }
}) {
  const { open } = useSearch()
  usePageMeta("Not found")

  return (
    <section className="grid min-h-[70vh] place-items-center bg-mist px-6 py-24 text-center">
      <div>
        <p className="text-[clamp(5rem,16vw,10rem)] leading-none font-semibold tracking-[-0.06em] text-mist-2">404</p>
        <h1 className="text-title mt-4">This {what} doesn’t exist.</h1>
        <p className="mx-auto mt-4 max-w-md text-ink-2">
          The link may be old or mistyped. Search the site, or head back.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="ink" size="pill" onClick={open}>
            <Search /> Search the site
          </Button>
          <Button asChild variant="outline" size="pill" className="bg-transparent">
            <Link to={back.to}>{back.label}</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
