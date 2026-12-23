import { useReducedMotion } from "motion/react"
import { useEffect, useRef } from "react"
import { createFlightGlobe } from "@/lib/flight-globe-scene"

/** The corridor globe with its flights. Drag sideways to turn it. */
export default function FlightGlobe({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion() ?? false

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const globe = createFlightGlobe(host, { reduce })
    return () => globe?.dispose()
  }, [reduce])

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label="A globe with flights from Tokyo, Beijing and Seoul to San Francisco, Boston and London"
      className={className}
    />
  )
}
