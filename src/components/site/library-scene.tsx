import { motion, useInView, useReducedMotion } from "motion/react"
import { useRef } from "react"
import ladder from "@/assets/images/library-ladder.webp"
import reader from "@/assets/images/library-reader.webp"
import robot from "@/assets/images/library-robot.webp"
import shelves from "@/assets/images/library-shelves.webp"
import { EASE } from "@/components/site/motion"
import { useSvgPlay } from "@/components/site/use-svg-play"

/** The picture is 1400 × 1400; each figure was cut from it at these bounds. */
const FRAME = 1400
type Box = readonly [number, number, number, number]
const BOX = {
  reader: [553, 143, 806, 735],
  ladder: [574, 725, 976, 1310],
  robot: [610, 885, 880, 1297],
} as const satisfies Record<string, Box>

const pct = (v: number) => `${(v / FRAME) * 100}%`
const place = ([x0, y0, x1, y1]: Box) => ({ left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) })

type Pt = readonly [number, number]
const EASE_SPLINE = ".45 0 .25 1"
const splines = (n: number) => Array(n).fill(EASE_SPLINE).join(";")

/**
  A book that lifts off one shelf, floats behind the figures and settles on a
  shelf across the room, then makes the trip back. Points are the middle of
  the book's foot, in picture units.
*/
function FlyingBook({
  from,
  to,
  c1,
  c2,
  w,
  h,
  dur,
  delay,
}: {
  from: Pt
  to: Pt
  c1: Pt
  c2: Pt
  w: number
  h: number
  dur: number
  delay: number
}) {
  const mid = -h / 2
  const loop = { dur: `${dur}s`, begin: `${-delay}s`, repeatCount: "indefinite" } as const
  return (
    <g>
      <animateMotion
        {...loop}
        path={`M${from} C${c1} ${c2} ${to}`}
        keyPoints="0;0;1;1;0;0"
        keyTimes="0;.1;.4;.6;.9;1"
        calcMode="spline"
        keySplines={`0 0 1 1;${EASE_SPLINE};0 0 1 1;${EASE_SPLINE};0 0 1 1`}
      />
      <animateTransform
        {...loop}
        attributeName="transform"
        type="rotate"
        additive="sum"
        values={[0, 0, -16, 11, 0, 0, 15, -9, 0, 0].map((a) => `${a} 0 ${mid}`).join(";")}
        keyTimes="0;.1;.18;.31;.4;.6;.68;.81;.9;1"
        calcMode="spline"
        keySplines={splines(9)}
      />
      <animateTransform
        {...loop}
        attributeName="transform"
        type="scale"
        additive="sum"
        values="1;1;1.2;.88;1;1;.88;1.2;1;1"
        keyTimes="0;.1;.16;.3;.4;.6;.7;.84;.9;1"
        calcMode="spline"
        keySplines={splines(9)}
      />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={2.5} fill="url(#lib-book)" />
      <rect x={-w / 2} y={-h + 7} width={w} height={4} fill="#c4a097" opacity={0.75} />
      <rect x={-w / 2} y={-18} width={w} height={4} fill="#c4a097" opacity={0.75} />
    </g>
  )
}

/** Light falling across the room, with dust turning in it. */
function Light() {
  const motes = [
    [640, 980, 9, 0],
    [760, 820, 11, 3],
    [520, 1120, 10, 6],
    [880, 640, 12, 1.5],
    [700, 1220, 13, 8],
    [960, 520, 10, 4.5],
  ] as const
  return (
    <g>
      <polygon points="860,0 1120,0 620,1400 300,1400" fill="url(#lib-beam)" className="lib-beam" />
      {motes.map(([x, y, dur, delay], i) => {
        const loop = { dur: `${dur}s`, begin: `${-delay}s`, repeatCount: "indefinite" } as const
        return (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 4 : 5.5} fill="#f4c2b4" opacity={0}>
            <animate {...loop} attributeName="cy" values={`${y};${y - 260}`} />
            <animate {...loop} attributeName="cx" values={`${x};${x + 40};${x - 10}`} />
            <animate {...loop} attributeName="opacity" values="0;.8;.8;0" keyTimes="0;.2;.7;1" />
          </circle>
        )
      })}
    </g>
  )
}

/**
  The library picture, alive: books drift between the shelves behind the
  reader, the ladder tips and the robot pulls it steady, and the room shifts
  gently in depth. A still picture when motion is reduced.
*/
export function LibraryScene() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: "80px 0px" })
  useSvgPlay(svg, !reduce)

  const layer = "absolute inset-0"
  const img = "pointer-events-none absolute max-w-none select-none"

  return (
    <motion.div
      ref={ref}
      role="img"
      aria-label="A person reads atop a ladder held steady by a robot"
      className={`lib-scene relative mx-auto aspect-square h-[280px] max-w-full md:h-[400px] ${inView ? "" : "lib-paused"}`}
      initial={reduce ? false : { opacity: 0, y: 40, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.2, ease: EASE, delay: 0.15 }}
    >
      <div className={`${layer} hero-mask lib-back`}>
        <img src={shelves} alt="" draggable={false} className={`${img} inset-0 h-full w-full`} />
        {!reduce && (
          <svg ref={svg} viewBox={`0 0 ${FRAME} ${FRAME}`} className={`${layer} h-full w-full`} aria-hidden="true">
            <defs>
              <linearGradient id="lib-book" x1="0" x2="1">
                <stop offset="0" stopColor="#cfb0a9" />
                <stop offset=".45" stopColor="#e2cbc5" />
                <stop offset="1" stopColor="#d6bab3" />
              </linearGradient>
              <linearGradient id="lib-beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".75" />
                <stop offset=".7" stopColor="#fff" stopOpacity=".15" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <Light />
            <FlyingBook from={[240, 664]} to={[1000, 745]} c1={[260, 120]} c2={[1060, 300]} w={28} h={86} dur={16} delay={0} />
            <FlyingBook from={[243, 849]} to={[942, 870]} c1={[380, 430]} c2={[900, 520]} w={26} h={82} dur={16} delay={8} />
          </svg>
        )}
      </div>

      <div className={`${layer} lib-front`}>
        <div className={`${layer} lib-ladder`}>
          <img src={ladder} alt="" draggable={false} className={img} style={place(BOX.ladder)} />
          <div className={`${layer} lib-reader`}>
            <img src={reader} alt="" draggable={false} className={img} style={place(BOX.reader)} />
          </div>
        </div>
        <div className={`${layer} lib-robot`}>
          <img src={robot} alt="" draggable={false} className={img} style={place(BOX.robot)} />
        </div>
      </div>
    </motion.div>
  )
}
