import { useInView } from "motion/react"
import { lazy, Suspense, useRef } from "react"

const FlightGlobe = lazy(() => import("@/components/site/flight-globe"))

/**
 * The East–West corridor globe on its dark panel, as used on Home and
 * Research. Its flights load as the panel comes near the screen.
 */
export function GlobePanel() {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, { once: true, margin: "600px 0px" })
  return (
    <div
      ref={ref}
      className="relative isolate aspect-square w-full overflow-hidden rounded-panel bg-[radial-gradient(80%_80%_at_50%_50%,#10201e_0%,#071010_80%)] shadow-panel"
    >
      {near && (
        <Suspense fallback={null}>
          <FlightGlobe className="absolute inset-0" />
        </Suspense>
      )}
    </div>
  )
}
