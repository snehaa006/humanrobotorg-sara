import { useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { createFlightGlobe } from "@/lib/flight-globe-scene"
import { cn } from "@/lib/utils"

/** The flight globe, fading in once its scene is built. Drag to turn it. */
export default function FlightGlobe({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion() ?? false
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const globe = createFlightGlobe(host, { reduce, onReady: () => setReady(true) })
    return () => globe?.dispose()
  }, [reduce])

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label="A globe with flights from Tokyo, Beijing and Seoul to San Francisco, Boston and London"
      className={cn("transition-opacity duration-700", ready ? "opacity-100" : "opacity-0", className)}
    />
  )
}
