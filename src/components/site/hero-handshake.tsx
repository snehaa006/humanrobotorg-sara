import { motion, useReducedMotion, useScroll, useTransform, type Transition } from "motion/react"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import claspSrc from "@/assets/images/handshake/clasp.webp"
import manArmSrc from "@/assets/images/handshake/manArm.webp"
import manBodySrc from "@/assets/images/handshake/manBody.webp"
import robotArmSrc from "@/assets/images/handshake/robotArm.webp"
import robotBodySrc from "@/assets/images/handshake/robotBody.webp"
import { EASE } from "@/components/site/motion"

/*
  The hero handshake: a 3D-animated render of a man and a robot shaking hands,
  cut into see-through layers (each body, each forearm, the clasp). They glide
  in from either side, their hands meet in a soft light, and the clasp pumps
  with the forearms turning about the elbows. Every part is placed in the
  render's own pixels (3072 × 1728).
*/

type Box = readonly [number, number, number, number]
type Pt = readonly [number, number]

const FRAME: Box = [0, 0, 3072, 1728]
const BOX = {
  manBody: [354, 260, 1008, 1728],
  manArm: [912, 1240, 1252, 1530],
  robotBody: [1532, 280, 2752, 1728],
  robotArm: [1524, 1252, 1988, 1508],
  clasp: [1216, 1314, 1560, 1582],
} as const satisfies Record<string, Box>

const union = (a: Box, b: Box): Box => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]
const MAN = union(BOX.manBody, BOX.manArm)
const ROBOT = union(BOX.robotBody, BOX.robotArm)

const ELBOW = { man: [840, 1380], robot: [1970, 1350] } as const satisfies Record<string, Pt>
/** How far each wrist sits from its elbow. */
const REACH = { man: 425, robot: 429 }
/** Where the hands meet. */
const MEET: Pt = [1400, 1444]

const pct = (v: number) => `${v * 100}%`
function place([x0, y0, x1, y1]: Box, [px0, py0, px1, py1]: Box = FRAME): CSSProperties {
  const w = px1 - px0
  const h = py1 - py0
  return { left: pct((x0 - px0) / w), top: pct((y0 - py0) / h), width: pct((x1 - x0) / w), height: pct((y1 - y0) / h) }
}
const pivot = ([x, y]: Pt, [x0, y0, x1, y1]: Box) => `${pct((x - x0) / (x1 - x0))} ${pct((y - y0) / (y1 - y0))}`
/** A box of the given size centred on a point. */
const around = ([x, y]: Pt, w: number, h: number): Box => [x - w / 2, y - h / 2, x + w / 2, y + h / 2]

/* ---------- The timeline, in seconds ---------- */

const START = 0.2
const ARRIVE = 2.2 // the bodies stop and the hands meet
const SHAKE = [2.6, 2.9, 3.2, 3.5, 3.8, 4.1] // the clasp pumps down, up, down, up and settles
const END = SHAKE[SHAKE.length - 1]
const DROP = [22, -16, 10, -4] // clasp travel on each pump, render pixels, down positive
const ENTER = 540 // how far in from the side each figure starts, render pixels

const at = (...s: number[]) => s.map((v) => v / END)
/** A transition over the whole timeline; its key times run from 0 to END. */
const tl = (times: number[], ease: Transition["ease"] = "easeInOut"): Transition => ({ duration: END, times: at(...times), ease, delay: START })
const deg = (rad: number) => +((rad * 180) / Math.PI).toFixed(2)

/** Each forearm rises a little as the figures close in, then turns about its elbow so its wrist rides with the clasp. */
const turn = (reach: number, sign: 1 | -1, low: number) => ({
  rotate: [low, low, 0, 0, ...DROP.map((d) => sign * deg(Math.asin(d / reach))), 0],
  transition: tl([0, 0.4, ARRIVE, ...SHAKE]),
})

const img = "pointer-events-none absolute h-full w-full max-w-none select-none"

const SOURCES = [manBodySrc, manArmSrc, robotBodySrc, robotArmSrc, claspSrc]
/** True once every layer has loaded and decoded, so the walk-in never plays before the render can be seen. */
function useDecoded() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let live = true
    const decode = (src: string) => {
      const image = new Image()
      image.src = src
      return image.decode().catch(() => undefined)
    }
    void Promise.all(SOURCES.map(decode)).then(() => live && setReady(true))
    return () => {
      live = false
    }
  }, [])
  return ready
}

function Figure({
  box,
  body,
  bodyBox,
  arm,
  armBox,
  elbow,
  reach,
  side,
  still,
  go,
}: {
  box: Box
  body: string
  bodyBox: Box
  arm: string
  armBox: Box
  elbow: Pt
  reach: number
  side: -1 | 1
  still: boolean
  go: boolean
}) {
  const from = pct((side * ENTER) / (box[2] - box[0]))
  const limb = side < 0 ? turn(reach, 1, 3) : turn(reach, -1, -4)
  return (
    <motion.div
      className="absolute will-change-transform"
      style={place(box)}
      initial={still ? false : { x: from, opacity: 0 }}
      animate={go ? { x: "0%", opacity: 1 } : undefined}
      transition={{
        x: { duration: ARRIVE, ease: [0.25, 0.6, 0.3, 1], delay: START },
        opacity: { duration: 1.1, ease: "easeOut", delay: START },
      }}
    >
      <img src={body} alt="" draggable={false} decoding="async" className={img} style={place(bodyBox, box)} />
      <motion.img
        src={arm}
        alt=""
        draggable={false}
        decoding="async"
        className={`${img} will-change-transform`}
        style={{ ...place(armBox, box), transformOrigin: pivot(elbow, armBox) }}
        initial={still ? false : { rotate: limb.rotate[0] }}
        animate={go ? { rotate: limb.rotate } : undefined}
        transition={limb.transition}
      />
    </motion.div>
  )
}

/**
 * The hero handshake behind the headline. On wide screens the render stands in
 * the hero's lower part; on phones it is a band under the buttons. It drifts as
 * the page scrolls, and is held at rest, clasped, when motion is reduced.
 */
export function HeroHandshake() {
  const still = !!useReducedMotion()
  const go = useDecoded() && !still
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"])
  const clasped = DROP.map((d) => pct(d / (BOX.clasp[3] - BOX.clasp[1])))

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none max-md:items-end">
      <motion.div
        className="relative aspect-[3072/1728] w-full [container-type:size] max-md:origin-bottom max-md:scale-[1.2] max-md:[mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)] md:absolute md:inset-0 md:aspect-auto"
        style={still ? undefined : { y }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="absolute bottom-[4%] left-1/2 aspect-[3072/1728] w-[min(150cqh,112cqw)] -translate-x-1/2 max-md:bottom-0 max-md:w-full">
          <Figure box={MAN} body={manBodySrc} bodyBox={BOX.manBody} arm={manArmSrc} armBox={BOX.manArm} elbow={ELBOW.man} reach={REACH.man} side={-1} still={still} go={go} />
          <Figure box={ROBOT} body={robotBodySrc} bodyBox={BOX.robotBody} arm={robotArmSrc} armBox={BOX.robotArm} elbow={ELBOW.robot} reach={REACH.robot} side={1} still={still} go={go} />
          <motion.img
            src={claspSrc}
            alt=""
            draggable={false}
            decoding="async"
            className={`${img} will-change-transform`}
            style={place(BOX.clasp)}
            initial={still ? false : { opacity: 0 }}
            animate={go ? { opacity: [0, 0, 1, 1], y: ["0%", "0%", ...clasped, "0%"] } : undefined}
            transition={{
              opacity: tl([0, ARRIVE - 0.25, ARRIVE + 0.1, END], "easeOut"),
              y: tl([0, ...SHAKE]),
            }}
          />
          {!still && (
            <>
              {/* A light where the hands meet: it veils their approach, gathers as they touch and clears. */}
              <motion.div
                className="absolute rounded-[50%] bg-[radial-gradient(closest-side,#fbfbfb_52%,rgb(251_251_251/0))] will-change-transform"
                style={place(around(MEET, 1680, 720))}
                initial={{ opacity: 1, scale: 1 }}
                animate={go ? { opacity: [1, 1, 0], scale: [1, 0.3, 0.2] } : undefined}
                transition={{ duration: ARRIVE + 0.5, times: [0, ARRIVE / (ARRIVE + 0.5), 1], ease: ["easeIn", "easeOut"], delay: START }}
              />
              <motion.div
                className="absolute rounded-[50%] bg-[radial-gradient(closest-side,rgb(92_225_230/.5),rgb(92_225_230/.18)_55%,rgb(92_225_230/0))] will-change-transform"
                style={place(around(MEET, 470, 330))}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={go ? { opacity: [0, 0, 1, 0, 0], scale: [0.6, 0.6, 1, 1.35, 1.35] } : undefined}
                transition={tl([0, ARRIVE - 0.15, ARRIVE + 0.2, ARRIVE + 1.4, END], "easeOut")}
              />
            </>
          )}
        </div>
        {/* The render fades out toward the foot of the hero. */}
        <div className="absolute inset-x-0 bottom-0 h-[10%] bg-[linear-gradient(to_bottom,rgb(255_255_255/0),#fff_85%)] max-md:hidden" />
      </motion.div>
      {/* A soft light behind the headline, so it reads over the render. */}
      <div className="absolute top-[52%] left-1/2 h-[min(500px,62%)] w-[min(820px,100%)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(248_248_248/.92),rgb(248_248_248/.78)_50%,rgb(248_248_248/.35)_75%,transparent)] max-md:opacity-50" />
    </div>
  )
}
