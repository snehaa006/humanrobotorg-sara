import { motion, useReducedMotion, useScroll, useTransform, type Transition } from "motion/react"
import { useRef, type CSSProperties, type ReactNode } from "react"
import { Clasp, FigureDefs, ManArm, ManBody, ManHand, RobotArm, RobotBody, RobotHand } from "@/components/site/hero-figures"
import { ELBOW, PART, WRIST, type Box, type Pt } from "@/components/site/hero-geometry"
import { EASE } from "@/components/site/motion"

/*
  The hero handshake: a man and a robot walk in from either side with their
  hands low, raise them as they close in, their open hands meet and close into
  a clasp, and they shake. The figures are drawn in parts (hero-figures), each
  placed in the picture's own units (3200 × 1786).
*/

const FRAME: Box = [0, 0, 3200, 1786]

const union = (...bs: Box[]): Box => [
  Math.min(...bs.map((b) => b[0])),
  Math.min(...bs.map((b) => b[1])),
  Math.max(...bs.map((b) => b[2])),
  Math.max(...bs.map((b) => b[3])),
]
const MAN_LIMB = union(PART.manArm, PART.manHand)
const ROBOT_LIMB = union(PART.robotArm, PART.robotHand)
const MAN = union(PART.manBody, MAN_LIMB)
const ROBOT = union(PART.robotBody, ROBOT_LIMB)

/** How far each wrist sits from its elbow. */
const reach = ([x0, y0]: Pt, [x1, y1]: Pt) => Math.hypot(x1 - x0, y1 - y0)
const REACH = { man: reach(ELBOW.man, WRIST.man), robot: reach(ELBOW.robot, WRIST.robot) }

const pct = (v: number) => `${v * 100}%`
function place([x0, y0, x1, y1]: Box, [px0, py0, px1, py1]: Box = FRAME): CSSProperties {
  const w = px1 - px0
  const h = py1 - py0
  return { left: pct((x0 - px0) / w), top: pct((y0 - py0) / h), width: pct((x1 - x0) / w), height: pct((y1 - y0) / h) }
}
const pivot = ([x, y]: Pt, [x0, y0, x1, y1]: Box) => `${pct((x - x0) / (x1 - x0))} ${pct((y - y0) / (y1 - y0))}`

/* ---------- The timeline, in seconds ---------- */

const START = 0.2
const ARRIVE = 2.2 // the bodies stop and the open hands meet
const SHAKE = [2.5, 2.8, 3.1, 3.4, 3.7, 4] // the clasp pumps down, up, down, up and settles
const END = SHAKE[SHAKE.length - 1]
const DROP = [30, -21, 13, -5] // clasp travel on each pump, picture units, down positive
const ENTER = 560 // how far apart each figure starts, picture units

const at = (...s: number[]) => s.map((v) => v / END)
/** A transition over the whole timeline; its key times run from 0 to END. */
const tl = (times: number[], ease: Transition["ease"] = "easeInOut"): Transition => ({ duration: END, times: at(...times), ease, delay: START })
const deg = (rad: number) => +((rad * 180) / Math.PI).toFixed(2)

/** Each forearm turns about its elbow so its wrist rides with the clasp. */
const turn = (reach: number, sign: 1 | -1, low: number) => ({
  rotate: [low, low, 0, 0, ...DROP.map((d) => sign * deg(Math.asin(d / reach))), 0],
  transition: tl([0, 0.4, ARRIVE, ...SHAKE]),
})

/** A part, placed inside its parent box. */
function Layer({ box, parent, children }: { box: Box; parent: Box; children: ReactNode }) {
  return (
    <div className="absolute" style={place(box, parent)}>
      {children}
    </div>
  )
}

function Figure({
  box,
  limbBox,
  body,
  bodyBox,
  arm,
  armBox,
  hand,
  handBox,
  elbow,
  side,
  still,
}: {
  box: Box
  limbBox: Box
  body: ReactNode
  bodyBox: Box
  arm: ReactNode
  armBox: Box
  hand: ReactNode
  handBox: Box
  elbow: Pt
  side: -1 | 1
  still: boolean
}) {
  const from = pct((side * ENTER) / (box[2] - box[0]))
  const limb = side < 0 ? turn(REACH.man, 1, 30) : turn(REACH.robot, -1, -30)
  return (
    <motion.div
      className="absolute will-change-transform"
      style={place(box)}
      initial={still ? false : { x: from, opacity: 0 }}
      animate={{ x: "0%", opacity: 1 }}
      transition={{
        x: { duration: ARRIVE, ease: [0.25, 0.6, 0.3, 1], delay: START },
        opacity: { duration: 1.1, ease: "easeOut", delay: START },
      }}
    >
      <Layer box={bodyBox} parent={box}>
        {body}
      </Layer>
      <motion.div
        className="absolute will-change-transform"
        style={{ ...place(limbBox, box), transformOrigin: pivot(elbow, limbBox) }}
        initial={still ? false : { rotate: limb.rotate[0] }}
        animate={still ? undefined : { rotate: limb.rotate }}
        transition={limb.transition}
      >
        <Layer box={armBox} parent={limbBox}>
          {arm}
        </Layer>
        {!still && (
          <motion.div
            className="absolute will-change-[opacity]"
            style={place(handBox, limbBox)}
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={tl([0, ARRIVE - 0.15, ARRIVE + 0.2, END], "easeOut")}
          >
            {hand}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}

/**
 * The hero handshake behind the headline. Full-bleed cover on desktop, a
 * masked band on phones; it drifts as the page scrolls. Held at rest, clasped,
 * when motion is reduced.
 */
export function HeroHandshake() {
  const still = !!useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"])
  const clasped = DROP.map((d) => pct(d / (PART.clasp[3] - PART.clasp[1])))

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none">
      <FigureDefs />
      <motion.div
        className="relative aspect-[3200/1786] w-full [container-type:size] max-md:scale-[1.35] max-md:[mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_80%,transparent)] md:absolute md:inset-0 md:aspect-auto"
        style={still ? undefined : { y }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="absolute top-1/2 left-1/2 aspect-[3200/1786] w-[max(100cqw,calc(100cqh*3200/1786))] -translate-x-1/2 -translate-y-1/2 opacity-80">
          <Figure
            box={MAN}
            limbBox={MAN_LIMB}
            body={<ManBody />}
            bodyBox={PART.manBody}
            arm={<ManArm />}
            armBox={PART.manArm}
            hand={<ManHand />}
            handBox={PART.manHand}
            elbow={ELBOW.man}
            side={-1}
            still={still}
          />
          <Figure
            box={ROBOT}
            limbBox={ROBOT_LIMB}
            body={<RobotBody />}
            bodyBox={PART.robotBody}
            arm={<RobotArm />}
            armBox={PART.robotArm}
            hand={<RobotHand />}
            handBox={PART.robotHand}
            elbow={ELBOW.robot}
            side={1}
            still={still}
          />
          <motion.div
            className="absolute will-change-transform"
            style={place(PART.clasp)}
            initial={still ? false : { opacity: 0 }}
            animate={still ? undefined : { opacity: [0, 0, 1, 1], y: ["0%", "0%", ...clasped, "0%"] }}
            transition={{
              opacity: tl([0, ARRIVE - 0.2, ARRIVE + 0.15, END], "easeOut"),
              y: tl([0, ...SHAKE]),
            }}
          >
            <Clasp />
          </motion.div>
        </div>
        {/* The figures fade out toward the foot of the hero. */}
        <div className="absolute inset-x-0 bottom-0 h-[24%] bg-[linear-gradient(to_bottom,rgb(255_255_255/0),#fff_85%)]" />
      </motion.div>
      {/* A soft light behind the headline, so it reads over the figures. */}
      <div className="absolute top-[52%] left-1/2 h-[min(520px,70%)] w-[min(900px,100%)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(247_247_247/.85),rgb(247_247_247/.55)_55%,transparent)] max-md:opacity-50" />
    </div>
  )
}
