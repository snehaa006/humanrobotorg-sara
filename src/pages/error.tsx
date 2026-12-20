import { isRouteErrorResponse, Link, useRouteError } from "react-router"
import { Button } from "@/components/ui/button"

/** Shown when a page fails to load or render. Kept free of the site chrome so it always works. */
export function ErrorPage() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  return (
    <main className="grid min-h-dvh place-items-center bg-mist px-6 text-center">
      <div>
        <p className="text-kicker text-ink-2">{notFound ? "Page not found" : "Something went wrong"}</p>
        <h1 className="text-title mx-auto mt-3 max-w-[18ch] text-balance">
          {notFound ? "This page doesn’t exist." : "This page didn’t load."}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-ink-2">
          {notFound
            ? "Check the address, or start again from the home page."
            : "Reload to try again. If it keeps happening, write to contact@humanerobot.org."}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button variant="ink" size="pill" onClick={() => window.location.reload()}>
            Reload
          </Button>
          <Button asChild variant="outline" size="pill">
            <Link to="/">Go to the home page</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
