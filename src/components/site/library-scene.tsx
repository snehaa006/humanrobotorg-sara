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

/** Each trip: lift off, fly, land. Fractions of the loop. */
const LEGS = [
  [0.1, 0.36],
  [0.6, 0.86],
] as const
const SPINE = 0.12

/**
  Keyframes for a book's covers over one loop: edge-on (just the spine) on
  the shelf, then open and beating slowly like wings while it flies.
*/
function wingbeat(dur: number) {
  const beat = 0.95 / dur / 2
  const pts: [number, number][] = [[0, SPINE]]
  for (const [a, b] of LEGS) {
    pts.push([a, SPINE], [a + 0.025, 1])
    let t = a + 0.025
    let down = true
    while (t + beat < b - 0.025) {
      t += beat
      pts.push([t, down ? 0.42 : 1])
      down = !down
    }
    if (!down) pts.push([b - 0.025, 1])
    pts.push([b, SPINE])
  }
  pts.push([1, SPINE])
  return {
    values: pts.map(([, v]) => `${v} 1`).join(";"),
    keyTimes: pts.map(([t]) => +t.toFixed(4)).join(";"),
    keySplines: splines(pts.length - 1),
  }
}

/**
  A book that lifts off one shelf, opens and flies like a bird behind the
  figures, folds shut and settles on a shelf across the room, then makes the
  trip back. Points are the middle of the book's foot, in picture units.
*/
function FlyingBook({ from, to, c1, c2, dur, delay }: { from: Pt; to: Pt; c1: Pt; c2: Pt; dur: number; delay: number }) {
  const W = 54
  const H = 78
  const loop = { dur: `${dur}s`, begin: `${-delay}s`, repeatCount: "indefinite" } as const
  const [[a1, b1], [a2, b2]] = LEGS
  const wings = wingbeat(dur)
  const flight = `0;${a1};${a1 + 0.015};${b1 - 0.015};${b1};${a2};${a2 + 0.015};${b2 - 0.015};${b2};1`
  const half = (side: -1 | 1) => (
    <g>
      <animateTransform {...loop} attributeName="transform" type="scale" calcMode="spline" {...wings} />
      <rect x={side < 0 ? -W : 0} y={-H} width={W} height={H} rx={3} fill="url(#lib-cover)" />
      <path
        d={side < 0 ? `M-3 ${-H + 5} Q${-W / 2} ${-H + 1} ${-W + 4} ${-H + 6} V-6 Q${-W / 2} -10 -3 -5 Z` : `M3 ${-H + 5} Q${W / 2} ${-H + 1} ${W - 4} ${-H + 6} V-6 Q${W / 2} -10 3 -5 Z`}
        fill="#fdf6f2"
      />
      {[18, 28, 38, 48].map((y) => (
        <rect key={y} x={side < 0 ? -W + 12 : 9} y={-H + y} width={W - 24} height={2.2} rx={1} fill="#ecd9d2" />
      ))}
    </g>
  )
  return (
    <g>
      <animateMotion
        {...loop}
        path={`M${from} C${c1} ${c2} ${to}`}
        keyPoints="0;0;1;1;0;0"
        keyTimes={`0;${a1};${b1};${a2};${b2};1`}
        calcMode="spline"
        keySplines={`0 0 1 1;${EASE_SPLINE};0 0 1 1;${EASE_SPLINE};0 0 1 1`}
      />
      <animateTransform
        {...loop}
        attributeName="transform"
        type="rotate"
        additive="sum"
        values={[0, 0, -12, 9, 0, 0, 12, -9, 0, 0].map((d) => `${d} 0 ${-H / 2}`).join(";")}
        keyTimes={`0;${a1};${a1 + 0.08};${b1 - 0.08};${b1};${a2};${a2 + 0.08};${b2 - 0.08};${b2};1`}
        calcMode="spline"
        keySplines={splines(9)}
      />
      <animateTransform
        {...loop}
        attributeName="transform"
        type="scale"
        additive="sum"
        values="1;1;1.15;.9;1;1;.9;1.15;1;1"
        keyTimes={`0;${a1};${a1 + 0.07};${b1 - 0.09};${b1};${a2};${a2 + 0.09};${b2 - 0.07};${b2};1`}
        calcMode="spline"
        keySplines={splines(9)}
      />
      {half(-1)}
      {half(1)}
      <g>
        <animate {...loop} attributeName="opacity" values="1;1;0;0;1;1;0;0;1;1" keyTimes={flight} />
        <rect x={-8} y={-H} width={16} height={H} rx={1.5} fill="#d3a194" />
        <rect x={-8} y={-H + 9} width={16} height={3.5} fill="#bd8577" />
        <rect x={-8} y={-17} width={16} height={3.5} fill="#bd8577" />
      </g>
    </g>
  )
}

/** Now and then a loose page slips from the reader's book and drifts down. */
function FallingPage({ dur, delay }: { dur: number; delay: number }) {
  const loop = { dur: `${dur}s`, begin: `${-delay}s`, repeatCount: "indefinite" } as const
  return (
    <g opacity={0}>
      <animateMotion
        {...loop}
        path="M612 236 C540 330 650 420 560 540 S470 720 520 860"
        keyPoints="0;1;1"
        keyTimes="0;.62;1"
        calcMode="spline"
        keySplines=".3 0 .6 1;0 0 1 1"
      />
      <animate {...loop} attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.05;.45;.62;1" />
      <animateTransform
        {...loop}
        attributeName="transform"
        type="rotate"
        additive="sum"
        values="-10;22;-18;16;-12;20;20"
        keyTimes="0;.12;.24;.36;.48;.62;1"
        calcMode="spline"
        keySplines={splines(6)}
      />
      <animateTransform
        {...loop}
        attributeName="transform"
        type="scale"
        additive="sum"
        values="1 1;.25 1;-1 1;-.25 1;1 1;.25 1;-1 1;-1 1"
        keyTimes="0;.09;.18;.27;.36;.45;.54;1"
        calcMode="spline"
        keySplines={splines(7)}
      />
      <path d="M-15 -20 H13 L17 -16 V20 H-15 Z" fill="#fdf6f2" stroke="#efcdbf" strokeWidth={1.5} />
      {[-10, -4, 2, 8].map((y) => (
        <rect key={y} x={-10} y={y} width={y > 4 ? 14 : 21} height={2} rx={1} fill="#ecd5cc" />
      ))}
    </g>
  )
}

/** Light falling across the room. */
function Light() {
  return <polygon points="860,0 1120,0 620,1400 300,1400" fill="url(#lib-beam)" className="lib-beam" />
}

/**
  The library picture, alive: books fly between the shelves behind the
  reader, a loose page drifts down, the ladder tips and the robot pulls it
  steady, and the room shifts gently in depth. A still picture when motion
  is reduced.
*/
export function LibraryScene() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const front = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { margin: "80px 0px" })
  useSvgPlay(svg, !reduce)
  useSvgPlay(front, !reduce)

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
              <linearGradient id="lib-cover" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#dfae9f" />
                <stop offset="1" stopColor="#cf9585" />
              </linearGradient>
              <linearGradient id="lib-beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".75" />
                <stop offset=".7" stopColor="#fff" stopOpacity=".15" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <Light />
            <FlyingBook from={[240, 664]} to={[1000, 745]} c1={[260, 120]} c2={[1080, 280]} dur={20} delay={0} />
            <FlyingBook from={[243, 849]} to={[942, 870]} c1={[400, 420]} c2={[880, 500]} dur={20} delay={13} />
            <FlyingBook from={[1022, 627]} to={[455, 1000]} c1={[1150, 160]} c2={[300, 520]} dur={20} delay={6.5} />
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
        {!reduce && (
          <svg ref={front} viewBox={`0 0 ${FRAME} ${FRAME}`} className={`${layer} h-full w-full`} aria-hidden="true">
            <FallingPage dur={15} delay={4} />
          </svg>
        )}
      </div>
    </motion.div>
  )
}
