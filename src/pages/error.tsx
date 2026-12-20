import { isRouteErrorResponse, Link, useRouteError } from "react-router"

/** Shown when a page fails to load or render. Kept free of the site chrome so it always works. */
export function ErrorPage() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  return (
    <main className="panel-dark grid min-h-dvh place-items-center px-6 text-paper">
      <div className="max-w-[560px]">
        <p className="eyebrow m-0 mb-4 text-teal-light">{notFound ? "Page not found" : "Something went wrong"}</p>
        <h1 className="m-0 text-[36px] leading-[1.05] font-semibold tracking-[-0.02em] md:text-[44px]">
          {notFound ? "This page doesn’t exist." : "This page didn’t load."}
        </h1>
        <p className="mt-4 mb-0 leading-[1.5] text-dark-text">
          {notFound
            ? "Check the address, or start again from the home page."
            : "Reload to try again. If it keeps happening, write to contact@humanerobot.org."}
        </p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <button type="button" className="pill-coral" onClick={() => window.location.reload()}>
            Reload
          </button>
          <Link to="/" className="pill-outline-light">
            Go to the home page
          </Link>
        </div>
      </div>
    </main>
  )
}
