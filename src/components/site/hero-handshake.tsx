import { motion, useReducedMotion, useScroll, useTransform, type Transition } from "motion/react"
import { useRef, type CSSProperties } from "react"
import clasp from "@/assets/images/handshake/clasp.webp"
import humanArm from "@/assets/images/handshake/human-arm.webp"
import humanBody from "@/assets/images/handshake/human-body.webp"
import humanHand from "@/assets/images/handshake/human-hand.webp"
import robotArm from "@/assets/images/handshake/robot-arm.webp"
import robotBody from "@/assets/images/handshake/robot-body.webp"
import robotHand from "@/assets/images/handshake/robot-hand.webp"
import { EASE } from "@/components/site/motion"

/*
  The hero handshake, in parts cut from the one picture (3200 × 1786): the
  person and the robot walk in from either side with their hands low, raise
  them as they close in, their open hands meet and close into the clasp, and
  they shake. Every part is placed in the picture's own units, so the parts
  line up exactly where the picture had them.
*/

type Pt = readonly [number, number]
type Box = readonly [number, number, number, number]

const FRAME: Box = [0, 0, 3200, 1786]
const BOX = {
  humanBody: [0, 16, 1600, 1786],
  humanArm: [1080, 1160, 1480, 1488],
  humanHand: [1424, 1232, 1696, 1440],
  robotBody: [1600, 16, 3200, 1786],
  robotArm: [1696, 1160, 2048, 1480],
  robotHand: [1488, 1200, 1752, 1408],
  clasp: [1424, 1232, 1752, 1536],
} as const satisfies Record<string, Box>

const union = (...bs: Box[]): Box => [
  Math.min(...bs.map((b) => b[0])),
  Math.min(...bs.map((b) => b[1])),
  Math.max(...bs.map((b) => b[2])),
  Math.max(...bs.map((b) => b[3])),
]
const HUMAN_LIMB = union(BOX.humanArm, BOX.humanHand)
const ROBOT_LIMB = union(BOX.robotArm, BOX.robotHand)
const HUMAN = union(BOX.humanBody, HUMAN_LIMB)
const ROBOT = union(BOX.robotBody, ROBOT_LIMB)

/** Elbows, and how far each sits from its wrist at the clasp. */
const ELBOW = { human: [1100, 1335], robot: [2010, 1318] } as const satisfies Record<string, Pt>
const REACH = { human: 352, robot: 288 }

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

const img = "pointer-events-none absolute max-w-none select-none"

function Figure({
  box,
  body,
  limbBox,
  arm,
  armBox,
  hand,
  handBox,
  elbow,
  side,
}: {
  box: Box
  body: [string, Box]
  limbBox: Box
  arm: string
  armBox: Box
  hand: string
  handBox: Box
  elbow: Pt
  side: -1 | 1
}) {
  const from = pct((side * ENTER) / (box[2] - box[0]))
  const limb = side < 0 ? turn(REACH.human, 1, 30) : turn(REACH.robot, -1, -30)
  return (
    <motion.div
      className="absolute"
      style={place(box)}
      initial={{ x: from, opacity: 0 }}
      animate={{ x: "0%", opacity: 1 }}
      transition={{
        x: { duration: ARRIVE, ease: [0.25, 0.6, 0.3, 1], delay: START },
        opacity: { duration: 1.1, ease: "easeOut", delay: START },
      }}
    >
      <img src={body[0]} alt="" draggable={false} fetchPriority="high" className={img} style={place(body[1], box)} />
      <motion.div className="absolute" style={{ ...place(limbBox, box), transformOrigin: pivot(elbow, limbBox) }} initial={{ rotate: limb.rotate[0] }} animate={{ rotate: limb.rotate }} transition={limb.transition}>
        <img src={arm} alt="" draggable={false} className={img} style={place(armBox, limbBox)} />
        <motion.img
          src={hand}
          alt=""
          draggable={false}
          className={img}
          style={place(handBox, limbBox)}
          animate={{ opacity: [1, 1, 0, 0] }}
          transition={tl([0, ARRIVE - 0.15, ARRIVE + 0.2, END], "easeOut")}
        />
      </motion.div>
    </motion.div>
  )
}

/**
 * The hero handshake behind the headline. Sized like the original: full-bleed
 * cover on desktop, a masked band on phones; it drifts as the page scrolls. A
 * still picture when motion is reduced.
 */
export function HeroHandshake({ src }: { src: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"])
  const clasped = DROP.map((d) => pct(d / (BOX.clasp[3] - BOX.clasp[1])))

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
      <motion.div
        className="relative aspect-[3200/1786] w-full [container-type:size] max-md:scale-[1.35] max-md:[mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_80%,transparent)] md:absolute md:inset-0 md:aspect-auto"
        style={reduce ? undefined : { y }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="absolute top-1/2 left-1/2 aspect-[3200/1786] w-[max(100cqw,calc(100cqh*3200/1786))] -translate-x-1/2 -translate-y-1/2">
          {reduce ? (
            <img src={src} alt="" width={3200} height={1786} draggable={false} className={`${img} inset-0 h-full w-full`} />
          ) : (
            <>
              <Figure
                box={HUMAN}
                body={[humanBody, BOX.humanBody]}
                limbBox={HUMAN_LIMB}
                arm={humanArm}
                armBox={BOX.humanArm}
                hand={humanHand}
                handBox={BOX.humanHand}
                elbow={ELBOW.human}
                side={-1}
              />
              <Figure
                box={ROBOT}
                body={[robotBody, BOX.robotBody]}
                limbBox={ROBOT_LIMB}
                arm={robotArm}
                armBox={BOX.robotArm}
                hand={robotHand}
                handBox={BOX.robotHand}
                elbow={ELBOW.robot}
                side={1}
              />
              <motion.img
                src={clasp}
                alt=""
                draggable={false}
                className={img}
                style={place(BOX.clasp)}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0, 1, 1], y: ["0%", "0%", ...clasped, "0%"] }}
                transition={{
                  opacity: tl([0, ARRIVE - 0.2, ARRIVE + 0.15, END], "easeOut"),
                  y: tl([0, ...SHAKE]),
                }}
              />
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
