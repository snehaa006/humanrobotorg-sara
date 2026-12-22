import { useInView } from "motion/react"
import { useEffect, type RefObject } from "react"

/**
  Runs an SVG's SMIL animations only while it is on screen and `on` is true,
  so drawings scrolled out of view stop costing frames.
*/
export function useSvgPlay(ref: RefObject<SVGSVGElement | null>, on = true) {
  const inView = useInView(ref, { margin: "80px 0px" })
  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    if (inView && on) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [inView, on, ref])
}
