import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useRef } from "react"
import { Link } from "react-router"
import handsImg from "@/assets/images/hands.webp"
import { ChevronLink } from "@/components/site/links"
import { Button } from "@/components/ui/button"

const ease = [0.28, 0.11, 0.32, 1] as const

/**
 * The signature moment of the site. A robot hand (teal) and a human hand
 * (coral) start apart and close the gap as you scroll; when they meet, the
 * line the company is built on appears beneath them.
 *
 * The photograph is drawn twice, each copy clipped to one half, so the two
 * hands can move independently while staying one image at rest.
 */
export function HandsHero() {
  const stageRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start 0.7", "end end"] })

  const gap = useTransform(scrollYProgress, [0, 0.7], ["13%", "0%"])
  const negGap = useTransform(gap, (v) => `-${v}`)
  const zoom = useTransform(scrollYProgress, [0, 0.75], [1.08, 1])
  const spark = useTransform(scrollYProgress, [0.58, 0.74, 1], [0, 1, 0.75])
  const sparkScale = useTransform(scrollYProgress, [0.58, 0.8], [0.4, 1.15])
  const caption = useTransform(scrollYProgress, [0.72, 0.86], [0, 1])
  const captionY = useTransform(scrollYProgress, [0.72, 0.86], [20, 0])

  return (
    <section aria-labelledby="hero-title" className="relative bg-mist">
      <div className="container-apple relative z-10 pt-[clamp(3rem,9vh,6rem)] text-center">
        <motion.h1
          id="hero-title"
          className="mx-auto max-w-[15ch] text-[clamp(2.6rem,7vw,6.25rem)] leading-[0.98] font-[650] tracking-[-0.045em] text-balance"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease }}
        >
          The human layer of robotics.
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 0.25 }}
        >
          <p className="text-lede mx-auto mt-6 max-w-[34ch] text-pretty text-ink-2">
            Real-world data on how people respond to robots, before your customers show you.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            <Button asChild variant="human" size="pill-lg">
              <Link to="/contact#book">Book a discovery call</Link>
            </Button>
            <ChevronLink to="/robotics-companies">How a study works</ChevronLink>
          </div>
        </motion.div>
      </div>

      <div ref={stageRef} className="relative -mt-[18vh] h-[170vh] md:-mt-[30vh] md:h-[210vh]">
        <div className="sticky top-13 h-[calc(100svh-3.25rem)] overflow-hidden">
          <motion.div
            className="absolute top-[50%] left-1/2 aspect-[2400/1340] w-[170%] -translate-x-1/2 -translate-y-1/2 md:top-0 md:left-0 md:aspect-auto md:size-full md:translate-x-0 md:translate-y-0 max-md:[mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]"
            style={reduce ? undefined : { scale: zoom }}
          >
            {/* Robot hand, left half */}
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { x: "-8%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 1.8, ease, delay: 0.15 }}
            >
              <motion.img
                src={handsImg}
                alt=""
                fetchPriority="high"
                className="absolute inset-0 size-full object-cover"
                style={{ clipPath: "inset(0 50% 0 0)", x: reduce ? 0 : negGap }}
              />
            </motion.div>
            {/* Human hand, right half */}
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { x: "8%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 1.8, ease, delay: 0.15 }}
            >
              <motion.img
                src={handsImg}
                alt=""
                className="absolute inset-0 size-full object-cover"
                style={{ clipPath: "inset(0 0 0 50%)", x: reduce ? 0 : gap }}
              />
            </motion.div>

            {/* Where they meet */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-[45%] left-1/2 aspect-square w-[16%] min-w-28 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
              style={{
                opacity: reduce ? 0.8 : spark,
                scale: reduce ? 1 : sparkScale,
                background:
                  "radial-gradient(circle, rgb(255 255 255 / 0.95) 0%, rgb(242 145 123 / 0.42) 38%, rgb(127 209 196 / 0.32) 58%, transparent 72%)",
              }}
            />
          </motion.div>

          {/* Feather the photo into the page so no edge ever shows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, var(--color-mist), transparent 18%, transparent 78%, var(--color-mist)), linear-gradient(to right, var(--color-mist), transparent 8%, transparent 92%, var(--color-mist))",
            }}
          />
          <p className="sr-only">
            A robot hand and a human hand reaching toward each other, in the manner of The Creation of Adam.
          </p>

          <motion.p
            className="text-subtitle absolute inset-x-0 bottom-[24%] px-6 md:bottom-[9%] text-center text-balance text-ink"
            style={reduce ? undefined : { opacity: caption, y: captionY }}
          >
            Robots don’t fail in the lab. They fail with people.
          </motion.p>
        </div>
      </div>
    </section>
  )
}
