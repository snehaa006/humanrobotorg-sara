import { useInView, useReducedMotion } from "motion/react"
import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from "react"
import { G } from "./palette"

/*
  Four short looping "videos", one per kind of robot we study, each starring
  the same glossy white robot in a night-lit room: it calls a woman's family
  on a hologram, walks in through a front door and maps the room, scans a
  patient's vitals and brings their medicine, and follows a light path across
  a lounge to serve a guest. Drawn in SVG and animated with SMIL; a scene
  restarts each time it scrolls into view and holds a still frame when motion
  is reduced.
*/

type Pt = readonly [number, number]

/** A looping animation: values over key times (fractions of dur, evenly spaced by default). */
type Loop = { values: string; times?: string; dur: number; begin?: number; linear?: boolean }

const Still = createContext(false)
const Ids = createContext("rs")
const H = "#8ff5e6" // hologram light
const SEAM = "#9dbcb7"
const FLOOR = 390
const EASE_IO = ".45 0 .55 1"

const even = (n: number) => Array.from({ length: n }, (_, i) => +(i / (n - 1)).toFixed(4)).join(";")

/** A loop from [time, value] keyframes. */
function track(dur: number, frames: [number, number | string][], linear = false): Loop {
  return { dur, linear, times: frames.map(([t]) => t).join(";"), values: frames.map(([, v]) => v).join(";") }
}

/** On from a to b (fractions of the loop), fading over f either side. */
function win(dur: number, a: number, b: number, peak = 1, f = 0.03): Loop {
  return track(dur, [[0, 0], [a, 0], [a + f, peak], [b - f, peak], [b, 0], [1, 0]])
}

function timing({ values, times, dur, begin = 0, linear }: Loop) {
  const count = values.split(";").length
  return {
    keyTimes: times ?? even(count),
    dur: `${dur}s`,
    begin: `${-begin}s`,
    repeatCount: "indefinite",
    calcMode: linear ? "linear" : "spline",
    keySplines: linear ? undefined : Array(count - 1).fill(EASE_IO).join(";"),
  }
}

/** A looping transform; rotations turn about pivot. Nothing when motion is reduced. */
function Tf({ type, pivot, ...loop }: Loop & { type: "rotate" | "translate" | "scale"; pivot?: Pt }) {
  if (useContext(Still)) return null
  const values = pivot ? loop.values.split(";").map((v) => `${v} ${pivot[0]} ${pivot[1]}`).join(";") : loop.values
  return <animateTransform attributeName="transform" type={type} {...timing(loop)} values={values} />
}

/** A looping attribute, opacity by default. */
function An({ attr = "opacity", ...loop }: Loop & { attr?: string }) {
  if (useContext(Still)) return null
  return <animate attributeName={attr} {...timing(loop)} values={loop.values} />
}

const useUrl = () => {
  const id = useContext(Ids)
  return (name: string) => `url(#${id}-${name})`
}

/* ---------- The robot ---------- */

type Arm = {
  rotate?: number // at the shoulder; positive swings the hand outward on the left arm, inward on the right
  elbow?: number
  swing?: Loop
  bend?: Loop
  hold?: ReactNode // drawn upright at the hand
}

function Limb({ side, arm }: { side: -1 | 1; arm: Arm }) {
  const url = useUrl()
  const r0 = arm.rotate ?? 8 * -side
  const e0 = arm.elbow ?? 10 * side
  const sw = arm.swing?.values.split(";").map(Number)
  const bd = arm.bend?.values.split(";").map(Number)
  const lead = arm.swing ?? arm.bend
  // Turn the held thing back by the arm's own turn so it stays level.
  const level =
    arm.hold && lead
      ? { ...lead, values: (sw ?? bd)!.map((_, i) => -((sw?.[i] ?? r0) + (bd?.[i] ?? e0))).join(";") }
      : undefined

  return (
    <g transform={`translate(${42 * side} -145)`}>
      <g transform={`rotate(${r0})`}>
        {arm.swing && <Tf type="rotate" {...arm.swing} />}
        <rect x="-6.5" y="2" width="13" height="32" rx="6.5" fill={url("shell")} />
        <g transform="translate(0 36)">
          <g transform={`rotate(${e0})`}>
            {arm.bend && <Tf type="rotate" {...arm.bend} />}
            <path d="M-6.4 3 C-6.4 0 6.4 0 6.4 3 L5.4 27 H-5.4 Z" fill={url("shell")} />
            <rect x="-5.6" y="26" width="11.2" height="2.6" rx="1.3" fill={H} filter={url("glow")} />
            <circle cy="34" r="6.2" fill={url("dark")} />
            <ellipse cx={-4.6 * side} cy="31" rx="2.4" ry="3.6" fill={url("dark")} transform={`rotate(${30 * side} ${-4.6 * side} 31)`} />
            {arm.hold && (
              <g transform="translate(0 34)">
                <g transform={`rotate(${-(r0 + e0)})`}>
                  {level && <Tf type="rotate" {...level} />}
                  {arm.hold}
                </g>
              </g>
            )}
          </g>
          <circle r="6.2" fill={url("dark")} />
          <circle r="6.2" fill="none" stroke={H} strokeOpacity="0.55" strokeWidth="1" />
        </g>
        <ellipse cx="0" cy="1" rx="12.5" ry="11.5" fill={url("shell")} />
        <path d={`M${-7 * side} -6 C${-2 * side} -9 ${4 * side} -8 ${7 * side} -5`} stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
    </g>
  )
}

type Gait = { left: Loop; right: Loop; bob: Loop }

/** Keyframes for walking from t0 to t1 (fractions of the loop) in a number of steps. */
function walk(dur: number, t0: number, t1: number, steps: number): Gait {
  const left: [number, string][] = [[0, "0 0"]]
  const right: [number, string][] = [[0, "0 0"]]
  const bob: [number, string][] = [[0, "0 0"]]
  for (let k = 0; k < steps; k++) {
    const a = t0 + ((t1 - t0) * k) / steps
    const m = t0 + ((t1 - t0) * (k + 0.5)) / steps
    for (const f of [left, right, bob]) f.push([a, "0 0"])
    left.push([m, k % 2 ? "0 0" : "0 -10"])
    right.push([m, k % 2 ? "0 -10" : "0 0"])
    bob.push([m, "0 -3"])
  }
  for (const f of [left, right, bob]) f.push([t1, "0 0"], [1, "0 0"])
  return { left: track(dur, left), right: track(dur, right), bob: track(dur, bob) }
}

/**
  The robot, about 230 units tall, standing on (0, 0) and facing us: a glossy
  white helmet with a dark glass face and two lit eyes that glance about, a
  glowing core in its chest, lit rings at the joints, and legs or a base that
  hovers over a pool of light.
*/
function Bot({
  legs = false,
  gait,
  armL = {},
  armR = {},
  core,
  happy,
  tilt,
}: {
  legs?: boolean
  gait?: Gait
  armL?: Arm
  armR?: Arm
  core?: ReactNode
  happy?: Loop
  tilt?: Loop
}) {
  const url = useUrl()
  const plain = happy && { ...happy, values: happy.values.split(";").map((v) => 1 - Number(v)).join(";") }

  return (
    <g>
      <ellipse cx="0" cy="3" rx={legs ? 30 : 36} ry="6" fill="#000" opacity="0.5" filter={url("blur")} />
      <g>
        {!legs && <Tf type="translate" values="0 0;0 -7;0 0" dur={3.4} />}
        {gait && <Tf type="translate" {...gait.bob} />}

        {legs ? (
          ([-1, 1] as const).map((s) => (
            <g key={s} transform={`translate(${12 * s} -72)`}>
              <g>
                {gait && <Tf type="translate" {...(s < 0 ? gait.left : gait.right)} />}
                <rect x="-8" y="0" width="16" height="33" rx="8" fill={url("shell")} />
                <rect x="-7" y="38" width="14" height="25" rx="7" fill={url("shell")} />
                <circle cy="36" r="6.6" fill={url("dark")} />
                <circle cy="36" r="6.6" fill="none" stroke={H} strokeOpacity="0.55" strokeWidth="1" />
                <path d="M-12 72 C-12 66 -8 62 0 62 C8 62 12 66 12 72 Z" fill={url("shell")} />
                <rect x="-12" y="70" width="24" height="2.4" rx="1.2" fill={url("dark")} />
              </g>
            </g>
          ))
        ) : (
          <g>
            <ellipse cx="0" cy="12" rx="26" ry="6" fill={H} opacity="0.5" filter={url("blur")}>
              <An values="0.3;0.65;0.3" dur={1.7} />
            </ellipse>
            <path
              d="M-22 -76 C-27 -54 -31 -34 -29 -19 C-27 -9 -18 -5 0 -5 C18 -5 27 -9 29 -19 C31 -34 27 -54 22 -76 Z"
              fill={url("shell")}
            />
            <path d="M-28.6 -28 C-14 -23 14 -23 28.6 -28" stroke={SEAM} strokeWidth="1" fill="none" />
            <path d="M-11 -66 C-13 -52 -13 -40 -11 -32" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <ellipse cx="0" cy="-6" rx="19" ry="3.2" fill="none" stroke={H} strokeWidth="1.6" filter={url("glow")} />
          </g>
        )}

        {/* Hips, waist and chest. */}
        <path d="M-23 -90 H23 C24 -82 20 -74 12 -71 H-12 C-20 -74 -24 -82 -23 -90 Z" fill={url("shell")} />
        <rect x="-16" y="-104" width="32" height="17" rx="6" fill={url("dark")} />
        <path d="M-12 -95.5 H12" stroke={H} strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" />
        <path
          d="M-36 -140 C-36 -150 -26 -155 0 -155 C26 -155 36 -150 36 -140 L32 -114 C30 -104 18 -100 0 -100 C-18 -100 -30 -104 -32 -114 Z"
          fill={url("shell")}
        />
        <path d="M-24 -151 C-18 -137 -10 -130 0 -129 C10 -130 18 -137 24 -151" stroke={SEAM} strokeWidth="0.9" fill="none" />
        <path d="M-30 -112 C-16 -106 16 -106 30 -112" stroke={SEAM} strokeWidth="0.9" fill="none" />
        <path d="M-26 -147 C-14 -152 6 -152 16 -149" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cy="-119" r="9" fill={url("dark")} />
        <g transform="translate(0 -119)">
          {core ?? (
            <circle r="5" fill={H} filter={url("glow")}>
              <An values="0.55;1;0.55" dur={2} />
            </circle>
          )}
        </g>
        <rect x="-9" y="-166" width="18" height="14" rx="4" fill={url("dark")} />
        <path d="M-9 -161 H9 M-9 -157 H9" stroke="#3d5654" strokeWidth="1" />

        {/* The head. */}
        <g>
          {tilt && <Tf type="rotate" pivot={[0, -160]} {...tilt} />}
          {[-1, 1].map((s) => (
            <g key={s}>
              <rect x={s < 0 ? -46 : 37} y="-206" width="9" height="28" rx="4.5" fill={url("dark")} />
              <rect x={s < 0 ? -43.4 : 39.6} y="-201" width="3.8" height="18" rx="1.9" fill={H} filter={url("glow")} />
            </g>
          ))}
          <path d="M-38 -192 C-38 -216 -22 -230 0 -230 C22 -230 38 -216 38 -192 C38 -172 28 -160 0 -158 C-28 -160 -38 -172 -38 -192 Z" fill={url("shell")} />
          <path d="M-30 -194 C-30 -210 -17 -218 0 -218 C17 -218 30 -210 30 -194 C30 -178 21 -168 0 -167 C-21 -168 -30 -178 -30 -194 Z" fill={url("visor")} />
          <path d="M-30 -194 C-30 -210 -17 -218 0 -218 C17 -218 30 -210 30 -194 C30 -178 21 -168 0 -167 C-21 -168 -30 -178 -30 -194 Z" fill="none" stroke="#dbe9e6" strokeWidth="1.2" />
          <path d="M-22 -205 C-14 -212 -2 -214 8 -213" stroke="#fff" strokeOpacity="0.28" strokeWidth="3" strokeLinecap="round" fill="none" />
          <rect x="-9" y="-226.5" width="18" height="2.6" rx="1.3" fill={H} filter={url("glow")} />
          <ellipse cx="-17" cy="-220" rx="10" ry="3.4" fill="#fff" transform="rotate(-16 -17 -220)" />

          {/* Eyes: a soft bloom, then the lit shapes, glancing left and right. */}
          <g>
            <Tf type="translate" values="0 0;0 0;2.6 0;2.6 0;-2.6 0;-2.6 0;0 0" times="0;0.3;0.36;0.55;0.61;0.9;1" dur={6.4} />
            <ellipse cx="0" cy="-192" rx="24" ry="9" fill={H} opacity="0.32" filter={url("blur")} />
            <g opacity={happy ? 0 : 1} filter={url("glow")}>
              {plain && <An {...plain} />}
              {[-11.5, 11.5].map((x) => (
                <ellipse key={x} cx={x} cy="-192" rx="6.6" ry="4.6" fill={H}>
                  <An attr="ry" values="4.6;4.6;0.6;4.6" times="0;0.93;0.96;1" dur={4.4} />
                </ellipse>
              ))}
            </g>
            {happy && (
              <g stroke={H} strokeWidth="3.4" strokeLinecap="round" fill="none" filter={url("glow")}>
                <An {...happy} />
                <path d="M-18 -190 q6.5 -7.5 13 0" />
                <path d="M5 -190 q6.5 -7.5 13 0" />
              </g>
            )}
          </g>
        </g>

        <Limb side={-1} arm={armL} />
        <Limb side={1} arm={armR} />
      </g>
    </g>
  )
}

/** The robot's chest core drawn as a beating heart. */
function HeartCore() {
  const url = useUrl()
  return (
    <g filter={url("glow")}>
      <Tf type="scale" values="1;1.3;1;1.14;1" dur={1.1} />
      <Heart size={0.75} fill={H} />
    </g>
  )
}

/* ---------- Shared pieces ---------- */

function Defs() {
  const id = useContext(Ids)
  const n = (s: string) => `${id}-${s}`
  return (
    <defs>
      <linearGradient id={n("shell")} x1="0" y1="0" x2="1" y2="0.35">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.42" stopColor="#f0f6f5" />
        <stop offset="0.8" stopColor="#bcd6d2" />
        <stop offset="1" stopColor="#6fa8a1" />
      </linearGradient>
      <linearGradient id={n("dark")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2c4644" />
        <stop offset="1" stopColor="#0b1514" />
      </linearGradient>
      <linearGradient id={n("visor")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a504d" />
        <stop offset="0.55" stopColor="#0c1918" />
        <stop offset="1" stopColor="#060d0c" />
      </linearGradient>
      <radialGradient id={n("bg")} cx="0.5" cy="0.32" r="0.85">
        <stop offset="0" stopColor="#21494a" />
        <stop offset="0.55" stopColor="#13201f" />
        <stop offset="1" stopColor="#080f0e" />
      </radialGradient>
      <linearGradient id={n("floor")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#173230" />
        <stop offset="1" stopColor="#070e0d" />
      </linearGradient>
      <linearGradient id={n("sky")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0d1c1b" />
        <stop offset="1" stopColor="#24504c" />
      </linearGradient>
      <linearGradient id={n("cone")} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor={H} stopOpacity="0.55" />
        <stop offset="1" stopColor={H} stopOpacity="0.04" />
      </linearGradient>
      <linearGradient id={n("trail")} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={H} stopOpacity="0" />
        <stop offset="1" stopColor={H} stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id={n("door")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#c9f7ef" />
      </linearGradient>
      <linearGradient id={n("fade")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id={n("reflect")} maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="480">
        <rect x="0" y={FLOOR} width="640" height="80" fill={`url(#${n("fade")})`} />
      </mask>
      <pattern id={n("scan")} width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="1.3" fill={H} opacity="0.18" />
      </pattern>
      <filter id={n("glow")} x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id={n("blur")} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter id={n("haze")} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
    </defs>
  )
}

const MOTES: [number, number, number][] = [
  [60, 300, 0],
  [130, 180, 1.2],
  [210, 260, 2.5],
  [280, 120, 0.6],
  [350, 220, 3.1],
  [420, 160, 1.8],
  [500, 280, 0.3],
  [560, 140, 2.2],
  [600, 240, 3.6],
  [180, 90, 2.9],
  [460, 90, 1.1],
  [330, 320, 0.9],
]

/** The night room every scene sits in: a glowing back wall, a glossy floor with a grid, and drifting dust. */
function Backdrop({ grid, children }: { grid?: Loop; children?: ReactNode }) {
  const url = useUrl()
  return (
    <g>
      <rect width="640" height="480" fill={url("bg")} />
      {children}
      <rect y={FLOOR} width="640" height={480 - FLOOR} fill={url("floor")} />
      <g stroke={H} strokeWidth="0.8" opacity="0.08">
        {grid && <An {...grid} />}
        {Array.from({ length: 17 }, (_, k) => k - 8).map((k) => (
          <path key={k} d={`M${320 + k * 30} ${FLOOR} L${320 + k * 110} 480`} />
        ))}
        {[398, 410, 426, 448, 476].map((y) => (
          <path key={y} d={`M0 ${y} H640`} />
        ))}
      </g>
      <path d={`M0 ${FLOOR} H640`} stroke={H} strokeOpacity="0.25" strokeWidth="1" />
    </g>
  )
}

function Dust() {
  return (
    <g fill={H}>
      {MOTES.map(([x, y, b], k) => (
        <circle key={k} cx={x} cy={y} r={k % 3 ? 1 : 1.7} opacity="0.4">
          <An values="0;0.75;0" dur={4.4} begin={b} />
          <Tf type="translate" values="0 0;7 -26" dur={4.4} begin={b} linear />
        </circle>
      ))}
    </g>
  )
}

/** A glossy-floor reflection of its children, then the children themselves. */
function Mirror({ children, y = FLOOR + 4 }: { children: ReactNode; y?: number }) {
  const url = useUrl()
  return (
    <>
      <g mask={url("reflect")} opacity="0.3">
        <g transform={`translate(0 ${2 * y}) scale(1 -1)`}>{children}</g>
      </g>
      {children}
    </>
  )
}

/** Gently pushes the camera in and out over the loop. */
function Camera({ dur, children }: { dur: number; children: ReactNode }) {
  return (
    <g transform="translate(320 250)">
      <g>
        <Tf type="scale" values="1;1.045;1" dur={dur} />
        <g transform="translate(-320 -250)">{children}</g>
      </g>
    </g>
  )
}

/** The video feed's overlay: corner marks, the unit's name, status lines and a progress bar. */
function Hud({ unit, mode, dur, status = [] }: { unit: string; mode: string; dur: number; status?: [string, Loop][] }) {
  const url = useUrl()
  const corner = (x: number, y: number, sx: number, sy: number) => <path d={`M${x} ${y + 16 * sy} V${y} H${x + 16 * sx}`} />
  return (
    <g fontFamily="var(--font-mono)" fontSize="10.5" letterSpacing="1.6" fontWeight="500">
      <g stroke={H} strokeOpacity="0.5" strokeWidth="1.4" fill="none">
        {corner(30, 30, 1, 1)}
        {corner(610, 30, -1, 1)}
        {corner(30, 450, 1, -1)}
        {corner(610, 450, -1, -1)}
      </g>
      <circle cx="47" cy="47" r="3.4" fill={H} filter={url("glow")}>
        <An values="1;0.2;1" dur={1.4} />
      </circle>
      <text x="57" y="51" fill={H} fillOpacity="0.92">
        {unit}
      </text>
      <text x="593" y="51" textAnchor="end" fill={H} fillOpacity="0.55">
        {mode}
      </text>
      {status.map(([text, on]) => (
        <g key={text} opacity="0">
          <An {...on} />
          <path d="M47 417 l3 3 l6 -6.5" stroke={H} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="62" y="422" fill={H}>
            {text}
          </text>
        </g>
      ))}
      <path d="M47 434 H593" stroke={H} strokeOpacity="0.16" strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(47 0)">
        <g>
          <Tf type="scale" values="0 1;1 1" dur={dur} linear />
          <path d="M0 434 H546" stroke={H} strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
    </g>
  )
}

/** A hologram panel: tinted glass with scan lines and a bright edge. */
function Panel({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const url = useUrl()
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" fill={H} fillOpacity="0.08" />
      <rect x={x} y={y} width={w} height={h} rx="10" fill={url("scan")} />
      <rect x={x} y={y} width={w} height={h} rx="10" fill="none" stroke={H} strokeOpacity="0.75" strokeWidth="1.4" filter={url("glow")} />
    </g>
  )
}

/** Wraps a hologram so it unfolds from its bottom edge at a and folds away at b. */
function Unfold({ dur, a, b, at, children }: { dur: number; a: number; b: number; at: Pt; children: ReactNode }) {
  return (
    <g opacity="1">
      <An {...track(dur, [[0, 0], [a, 0], [a + 0.015, 0.5], [a + 0.025, 0.2], [a + 0.045, 1], [b - 0.03, 1], [b, 0], [1, 0]])} />
      <g transform={`translate(${at[0]} ${at[1]})`}>
        <g>
          <Tf type="scale" {...track(dur, [[0, "1 0.02"], [a, "1 0.02"], [a + 0.05, "1 1"], [b - 0.04, "1 1"], [b, "1 0.02"], [1, "1 0.02"]])} />
          <g transform={`translate(${-at[0]} ${-at[1]})`}>{children}</g>
        </g>
      </g>
    </g>
  )
}

/** A faceless person in the site's greens. */
function Head({ x, y, hair = G.d800, face = G.d200, bun = false }: { x: number; y: number; hair?: string; face?: string; bun?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {bun && <circle cx="0" cy="-22" r="8" fill={hair} />}
      <circle r="19" fill={face} />
      <path d="M-19 -2 C-20 -16 -10 -22 0 -22 C11 -22 20 -15 19 -3 C14 -10 6 -12 -2 -11 C-9 -10 -15 -7 -19 -2 Z" fill={hair} />
      <path d="M13 -10 C17 -4 17 4 12 11" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  )
}

function Heart({ size = 1, fill = G.d500 }: { size?: number; fill?: string }) {
  return <path transform={`scale(${size})`} d="M0 6 L-7 -0.6 A4 4 0 0 1 0 -5.4 A4 4 0 0 1 7 -0.6 Z" fill={fill} />
}

function Star({ fill = H }: { fill?: string }) {
  return <path d="M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.6 8 L0 4.6 L-5.6 8 L-4 1.6 L-9 -2.6 L-2.6 -3 Z" fill={fill} />
}

/** An arm of a seated person, turning at the shoulder. */
function PersonArm({ at, rest, swing, color }: { at: Pt; rest: number; swing?: Loop; color: string }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <g transform={`rotate(${rest})`}>
        {swing && <Tf type="rotate" {...swing} />}
        <rect x="-6.5" y="0" width="13" height="40" rx="6.5" fill={color} />
        <circle cy="42" r="7" fill={G.d200} />
      </g>
    </g>
  )
}

/* ---------- 01: Companion & social robots ---------- */

function Companion() {
  const D = 8
  const url = useUrl()
  const happy = track(D, [[0, 0], [0.3, 0], [0.34, 1], [0.8, 1], [0.84, 0], [1, 0]])
  const lift = track(D, [[0, 8], [0.06, 8], [0.13, 46], [0.84, 46], [0.91, 8], [1, 8]])
  const open = track(D, [[0, -10], [0.06, -10], [0.13, 76], [0.84, 76], [0.91, -10], [1, -10]])

  // The family call, drawn in the hand's own units (the robot is scaled 0.78).
  const call = (
    <g>
      <g opacity="0">
        <An {...win(D, 0.13, 0.86, 0.85)} />
        <polygon points="0,-4 -206,-76 -14,-76" fill={url("cone")} />
      </g>
      <Unfold dur={D} a={0.12} b={0.86} at={[-110, -76]}>
        <Panel x={-206} y={-200} w={192} h={124} />
        <g fontFamily="var(--font-mono)" fontSize="11" letterSpacing="1.4" fill={H}>
          <circle cx="-192" cy="-184" r="3.2">
            <An values="1;0.25;1" dur={1.2} />
          </circle>
          <text x="-184" y="-180">
            FAMILY CALL
          </text>
          <text x="-26" y="-180" textAnchor="end" fillOpacity="0.6">
            04:12
          </text>
        </g>
        {/* Two people on the call, the smaller one waving. */}
        <g fill={H} fillOpacity="0.35" stroke={H} strokeWidth="1.4">
          <circle cx="-148" cy="-134" r="15" />
          <path d="M-178 -82 C-178 -104 -164 -114 -148 -114 C-132 -114 -118 -104 -118 -82 Z" />
          <circle cx="-82" cy="-124" r="11.5" />
          <path d="M-104 -82 C-104 -98 -94 -106 -82 -106 C-70 -106 -60 -98 -60 -82 Z" />
          <g transform="translate(-64 -100)">
            <g transform="rotate(-150)">
              <Tf type="rotate" values="-150;-120;-150" dur={0.7} />
              <rect x="-3.5" y="0" width="7" height="24" rx="3.5" />
            </g>
          </g>
        </g>
        {[0, 1, 2].map((k) => (
          <g key={k} opacity="0">
            <An values="0;1;0" dur={2.4} begin={k * 0.8} />
            <g transform="translate(-110 -196)">
              <Tf type="translate" values={`${-130 + k * 28} -196;${-120 + k * 24} -262`} dur={2.4} begin={k * 0.8} linear />
              <g filter={url("glow")}>
                <Heart size={1.3} fill={H} />
              </g>
            </g>
          </g>
        ))}
      </Unfold>
    </g>
  )

  return (
    <g>
      <Backdrop>
        {/* A night window with the city beyond and moonlight on the floor. */}
        <g>
          <rect x="52" y="74" width="184" height="222" rx="10" fill="#0b1615" stroke={G.d700} strokeWidth="5" />
          <rect x="60" y="82" width="168" height="206" rx="5" fill={url("sky")} />
          <circle cx="190" cy="120" r="15" fill="#e6f2ef" filter={url("glow")} />
          <path d="M60 288 V236 H80 V216 H98 V242 H116 V198 H136 V226 H150 V208 H170 V248 H188 V224 H206 V238 H228 V288 Z" fill="#0a1514" />
          {[
            [86, 226],
            [122, 210],
            [126, 230],
            [158, 220],
            [176, 256],
            [212, 246],
            [104, 252],
          ].map(([x, y], k) => (
            <rect key={k} x={x} y={y} width="4" height="4" fill={H} opacity="0.6">
              <An values="0.2;0.8;0.2" dur={3 + (k % 3)} begin={k * 0.7} />
            </rect>
          ))}
          <path d="M144 82 V288 M60 186 H228" stroke={G.d700} strokeWidth="4" />
          <rect x="44" y="294" width="200" height="8" rx="4" fill={G.d700} />
        </g>
        <path d="M66 302 L232 302 L300 480 L0 480 Z" fill="#d6efea" opacity="0.06" filter={url("blur")} />
        <g>
          <path d="M600 390 V200" stroke={G.d700} strokeWidth="4" />
          <path d="M578 200 L586 166 H614 L622 200 Z" fill={G.d300} />
          <path d="M582 200 L530 390 H670 L618 200 Z" fill="#fff" opacity="0.07" filter={url("blur")} />
          <ellipse cx="600" cy="202" rx="18" ry="5" fill="#fff" opacity="0.7" filter={url("blur")} />
        </g>
      </Backdrop>
      <ellipse cx="600" cy="392" rx="20" ry="4" fill={G.d700} />
      <ellipse cx="236" cy="420" rx="200" ry="20" fill={G.d800} opacity="0.8" />

      {/* The sofa, and a woman sitting on it. */}
      <g>
        <rect x="100" y="262" width="252" height="90" rx="24" fill={G.d800} stroke={G.d700} strokeWidth="1.5" />
        <rect x="88" y="326" width="276" height="48" rx="16" fill={G.d700} />
        <rect x="74" y="298" width="42" height="84" rx="18" fill={G.d800} stroke={G.d700} strokeWidth="1.5" />
        <rect x="336" y="298" width="42" height="84" rx="18" fill={G.d800} stroke={G.d700} strokeWidth="1.5" />
        <rect x="100" y="380" width="10" height="12" rx="3" fill="#050a0a" />
        <rect x="342" y="380" width="10" height="12" rx="3" fill="#050a0a" />
        <rect x="126" y="292" width="56" height="40" rx="14" fill={G.d600} />
      </g>
      <g>
        <rect x="214" y="266" width="60" height="74" rx="24" fill={G.d500} />
        <path d="M268 280 C274 296 274 318 270 336" stroke={H} strokeOpacity="0.5" strokeWidth="2" fill="none">
          <An {...win(D, 0.14, 0.86, 1)} />
        </path>
        <rect x="214" y="322" width="64" height="24" rx="11" fill={G.d600} />
        <rect x="224" y="336" width="17" height="50" rx="8" fill={G.d600} />
        <rect x="250" y="336" width="17" height="50" rx="8" fill={G.d600} />
        <ellipse cx="231" cy="388" rx="12" ry="5" fill="#050a0a" />
        <ellipse cx="259" cy="388" rx="12" ry="5" fill="#050a0a" />
        <rect x="204" y="280" width="13" height="44" rx="6.5" fill={G.d500} transform="rotate(14 210 282)" />
        <Head x={244} y={244} hair={G.d300} bun />
        <PersonArm
          at={[270, 280]}
          rest={-24}
          color={G.d500}
          swing={track(D, [[0, -24], [0.36, -24], [0.42, -150], [0.48, -128], [0.54, -150], [0.6, -128], [0.66, -150], [0.74, -24], [1, -24]])}
        />
      </g>

      {/* The robot, holding up a call with her family. */}
      <Mirror>
        <g transform="translate(492 394) scale(0.78)">
          <Bot
            armL={{ swing: lift, bend: open, hold: call }}
            happy={happy}
            tilt={track(D, [[0, 0], [0.2, -6], [0.5, -2], [0.75, -7], [1, 0]])}
            core={<HeartCore />}
          />
        </g>
      </Mirror>
      <Dust />
    </g>
  )
}

/* ---------- 02: Humanoids entering homes and workplaces ---------- */

function Arrival() {
  const D = 9
  const url = useUrl()
  const steps = walk(D, 0.1, 0.42, 6)
  const sway = (s: number) => track(D, [[0, 8 * -s], [0.1, 8 * -s], [0.2, 16 * -s], [0.31, 0], [0.42, 8 * -s], [1, 8 * -s]])
  const [s0, s1, x0, x1] = [0.45, 0.68, 40, 600]
  const at = (x: number) => +(s0 + ((x - x0) / (x1 - x0)) * (s1 - s0)).toFixed(3)
  const lights = track(D, [[0, 0], [0.72, 0], [0.78, 1], [0.9, 1], [0.95, 0], [1, 0]])
  const eye: Pt = [292, 245]
  const fan = (x: number) => `${eye[0]},${eye[1]} ${x},150 ${x},${FLOOR}`

  // Outlines the scan picks out, each lighting as the scan line passes it.
  const found: { x: number; d: string; tag: string; tx: number; ty: number }[] = [
    { x: 56, d: "M54 390 V194 H166 V390", tag: "DOOR", tx: 80, ty: 178 },
    { x: 214, d: "M212 168 H334 V176 H212 Z M222 168 V140 H236 V168 M240 168 V146 H252 V168 M300 168 V132 L320 132 L314 168", tag: "SHELF", tx: 232, ty: 118 },
    { x: 372, d: "M374 304 H416 V318 H374 Z M378 250 V306 M394 318 V382", tag: "CHAIR", tx: 392, ty: 238 },
    { x: 430, d: "M430 312 H606 V324 H430 Z M442 324 V390 M594 324 V390 M472 230 H568 V296 H472 Z", tag: "DESK 2.4 M", tx: 480, ty: 214 },
  ]

  return (
    <g>
      <Backdrop grid={track(D, [[0, 0.08], [0.46, 0.08], [0.52, 0.32], [0.86, 0.32], [0.93, 0.08], [1, 0.08]])}>
        <g>
          <rect x="212" y="168" width="122" height="8" rx="2" fill={G.d700} />
          <rect x="222" y="140" width="14" height="28" fill={G.d700} />
          <rect x="240" y="146" width="12" height="22" fill={G.d800} />
          <path d="M300 168 V132 L320 132 L314 168 Z" fill={G.d800} />
          <path d="M514 0 V84" stroke={G.d700} strokeWidth="2" />
          <path d="M492 104 Q514 78 536 104 Z" fill={G.d700} />
        </g>
      </Backdrop>

      {/* Desk, screen and chair, dark until the lights come on. */}
      <g>
        <rect x="430" y="312" width="176" height="12" rx="4" fill={G.d800} stroke={G.d700} strokeWidth="1" />
        <rect x="442" y="324" width="8" height="66" fill="#0c1716" />
        <rect x="586" y="324" width="8" height="66" fill="#0c1716" />
        <rect x="472" y="230" width="96" height="66" rx="7" fill="#0a1413" stroke={G.d700} strokeWidth="1" />
        <rect x="514" y="296" width="12" height="16" fill={G.d800} />
        <g opacity="0">
          <An {...lights} />
          <rect x="477" y="235" width="86" height="56" rx="4" fill={G.d700} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={487 + k * 18} y={250 + (3 - k) * 7} width="10" height={34 - (3 - k) * 7} rx="2" fill={k === 3 ? H : G.d300} />
          ))}
        </g>
        <rect x="374" y="304" width="42" height="12" rx="6" fill={G.d800} />
        <rect x="392" y="316" width="8" height="70" fill="#0c1716" />
        <rect x="376" y="250" width="12" height="56" rx="6" fill={G.d800} />
      </g>

      {/* The front door, and the light pouring through it. */}
      <g>
        <rect x="50" y="190" width="120" height="200" rx="4" fill={G.d800} />
        <rect x="58" y="198" width="104" height="192" fill={url("door")} />
        <g opacity="0">
          <An {...win(D, 0.02, 0.97, 1, 0.06)} />
          <path d="M58 390 L162 390 L340 480 L-60 480 Z" fill="#e8fffa" opacity="0.22" filter={url("blur")} />
          <path d="M162 198 L380 250 L380 390 L162 390 Z" fill="#e8fffa" opacity="0.07" filter={url("haze")} />
        </g>
        <g transform="translate(58 198)">
          <g>
            <Tf type="scale" {...track(D, [[0, "1 1"], [0.07, "0.14 1"], [0.9, "0.14 1"], [0.98, "1 1"], [1, "1 1"]])} />
            <rect width="104" height="192" fill={G.d700} />
            <rect x="12" y="14" width="80" height="72" rx="4" fill={G.d800} />
            <rect x="12" y="102" width="80" height="76" rx="4" fill={G.d800} />
            <circle cx="88" cy="100" r="5" fill={G.d300} />
          </g>
        </g>
      </g>

      {/* The scan: a fan from the robot's eyes and a line sweeping the room. */}
      <g opacity="0">
        <An {...win(D, s0 - 0.01, s1 + 0.02)} />
        <polygon points={fan(x0)} fill={url("cone")} opacity="0.4">
          <An attr="points" {...track(D, [[0, fan(x0)], [s0, fan(x0)], [s1, fan(x1)], [1, fan(x1)]], true)} />
        </polygon>
        <g transform={`translate(${x0} 0)`}>
          <Tf type="translate" {...track(D, [[0, `${x0} 0`], [s0, `${x0} 0`], [s1, `${x1} 0`], [1, `${x1} 0`]], true)} />
          <rect x="-60" y="140" width="60" height={FLOOR - 140} fill={url("trail")} />
          <path d={`M0 140 V${FLOOR}`} stroke="#fff" strokeWidth="2" filter={url("glow")} />
        </g>
      </g>
      {found.map((f) => (
        <g key={f.tag} opacity="0">
          <An {...track(D, [[0, 0], [at(f.x), 0], [at(f.x) + 0.02, 1], [0.9, 1], [0.94, 0], [1, 0]])} />
          <path d={f.d} stroke={H} strokeWidth="1.3" fill="none" strokeDasharray="5 3" filter={url("glow")} />
          <g fontFamily="var(--font-mono)" fontSize="9.5" letterSpacing="1.2">
            <rect x={f.tx} y={f.ty - 11} width={f.tag.length * 7.4 + 14} height="17" rx="3" fill="#0b1615" stroke={H} strokeOpacity="0.7" />
            <text x={f.tx + 7} y={f.ty + 1} fill={H}>
              {f.tag}
            </text>
          </g>
        </g>
      ))}

      {/* The robot steps in, walks to the room, maps it, and waves. */}
      <g opacity="1">
        <An values="0;0;1;1;0;0" times="0;0.05;0.1;0.9;0.95;1" dur={D} />
        <Mirror>
          <g transform="translate(292 394)">
            <Tf type="translate" {...track(D, [[0, "110 394"], [0.1, "110 394"], [0.42, "292 394"], [0.95, "292 394"], [1, "110 394"]], true)} />
            <g transform="scale(0.78)">
              <Bot
                legs
                gait={steps}
                armL={{ swing: sway(-1) }}
                armR={{
                  swing: track(D, [[0, -8], [0.1, -8], [0.2, -16], [0.31, 0], [0.42, -8], [0.74, -8], [0.78, -150], [0.81, -126], [0.84, -150], [0.87, -126], [0.9, -8], [1, -8]]),
                  bend: track(D, [[0, 10], [0.74, 10], [0.78, -18], [0.81, -32], [0.84, -18], [0.87, -32], [0.9, 10], [1, 10]]),
                }}
                happy={track(D, [[0, 0], [0.74, 0], [0.77, 1], [0.88, 1], [0.91, 0], [1, 0]])}
                tilt={track(D, [[0, 0], [0.45, 0], [0.52, -5], [0.62, 5], [0.7, 0], [1, 0]])}
              />
            </g>
          </g>
        </Mirror>
      </g>

      {/* The room lights come on once it knows where everything is. */}
      <rect width="640" height="480" fill="#c8f1ea" opacity="0">
        <An {...track(D, [[0, 0], [0.74, 0], [0.8, 0.1], [0.9, 0.1], [0.95, 0], [1, 0]])} />
      </rect>
      <Dust />
    </g>
  )
}

/* ---------- 03: Care & healthcare robots ---------- */

function Care() {
  const D = 9
  const url = useUrl()
  const reach = track(D, [[0, 12], [0.48, 12], [0.58, 74], [0.84, 74], [0.92, 12], [1, 12]])
  const fold = track(D, [[0, -12], [0.48, -12], [0.58, -28], [0.84, -28], [0.92, -12], [1, -12]])
  const served = win(D, 0.6, 0.88)
  const [s0, s1] = [0.08, 0.42]
  const eye: Pt = [330, 220]
  const fan = (x: number) => `${eye[0]},${eye[1]} ${x - 22},318 ${x + 22},318`
  const beat = (x: number) => `H${x + 22} L${x + 26} 18 L${x + 31} 52 L${x + 36} 26 L${x + 40} 34`
  const trace = `M0 34 ${[0, 54, 108, 162, 216].map(beat).join(" ")} H270`
  const id = useContext(Ids)
  const vitals: [string, string, number][] = [
    ["HR", "72 BPM", 0.62],
    ["SPO2", "98 %", 0.86],
    ["TEMP", "36.8 C", 0.5],
  ]

  return (
    <g>
      <Backdrop>
        <g>
          <rect x="400" y="66" width="150" height="104" rx="8" fill="#0b1615" stroke={G.d700} strokeWidth="4" />
          <rect x="406" y="72" width="138" height="92" rx="4" fill={url("sky")} />
          <circle cx="516" cy="96" r="11" fill="#e6f2ef" filter={url("glow")} />
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M406 ${84 + k * 18} H544`} stroke={G.d800} strokeWidth="5" />
          ))}
        </g>
      </Backdrop>

      {/* The vitals monitor, its trace sweeping across. */}
      <g transform="translate(-16 0)">
        <path d="M560 392 V300" stroke={G.d700} strokeWidth="5" />
        <path d="M534 392 H586" stroke={G.d700} strokeWidth="5" strokeLinecap="round" />
        <rect x="492" y="196" width="136" height="104" rx="12" fill="#060c0c" stroke={G.d700} strokeWidth="1.5" />
        <clipPath id={`${id}-screen`}>
          <rect x="500" y="204" width="120" height="88" rx="6" />
        </clipPath>
        <rect x="500" y="204" width="120" height="88" rx="6" fill="#0c1a19" />
        <g clipPath={`url(#${id}-screen)`}>
          <g transform="translate(500 222)">
            <Tf type="translate" values="500 222;446 222" dur={1.1} linear />
            <path d={trace} stroke={H} strokeWidth="2.2" fill="none" strokeLinejoin="round" filter={url("glow")} />
          </g>
        </g>
        <g transform="translate(514 280)">
          <g filter={url("glow")}>
            <Tf type="scale" values="1;1.3;1;1.15;1" dur={1.1} />
            <Heart size={0.9} fill={H} />
          </g>
        </g>
        <text x="610" y="285" textAnchor="end" fill={H} fontFamily="var(--font-mono)" fontSize="14" fontWeight="600">
          72
        </text>
      </g>

      {/* The patient's vitals, read off the scan. */}
      <Unfold dur={D} a={0.12} b={0.86} at={[160, 232]}>
        <Panel x={70} y={90} w={180} h={142} />
        <g fontFamily="var(--font-mono)" letterSpacing="1.3" fill={H}>
          <text x="84" y="110" fontSize="10">
            VITALS
          </text>
          <text x="236" y="110" fontSize="10" textAnchor="end" fillOpacity="0.6">
            LIVE
          </text>
          {/* A body outline with its heart beating. */}
          <g fill={H} fillOpacity="0.16" stroke={H} strokeWidth="1.2">
            <circle cx="104" cy="136" r="9" />
            <path d="M90 214 V170 C90 156 96 150 104 150 C112 150 118 156 118 170 V214 M96 214 V186 M112 214 V186" />
          </g>
          <g transform="translate(107 164)" filter={url("glow")}>
            <g>
              <Tf type="scale" values="1;1.35;1;1.15;1" dur={1.1} />
              <Heart size={0.55} fill={H} />
            </g>
          </g>
          {vitals.map(([k, v, f], i) => (
            <g key={k} transform={`translate(132 ${134 + i * 32})`}>
              <text fontSize="9" fillOpacity="0.6">
                {k}
              </text>
              <text x="104" fontSize="11" textAnchor="end" fontWeight="600">
                {v}
              </text>
              <rect y="7" width="104" height="3" rx="1.5" fillOpacity="0.18" />
              <g>
                <Tf type="scale" {...track(D, [[0, "0 1"], [0.16 + i * 0.05, "0 1"], [0.3 + i * 0.05, `${f} 1`], [1, `${f} 1`]])} />
                <rect y="7" width="104" height="3" rx="1.5" />
              </g>
            </g>
          ))}
        </g>
      </Unfold>

      {/* The robot, standing behind the bed. */}
      <Mirror>
        <g transform="translate(330 384) scale(0.84)">
          <Bot
            tilt={track(D, [[0, 0], [0.08, -10], [0.42, -10], [0.5, 0], [0.58, -8], [0.84, -8], [0.92, 0], [1, 0]])}
            happy={served}
            core={<HeartCore />}
            armL={{
              rotate: 12,
              elbow: -12,
              swing: reach,
              bend: fold,
              hold: (
                <g transform="translate(0 -6)">
                  <rect x="-24" y="0" width="48" height="5" rx="2.5" fill={url("shell")} />
                  <path d="M-16 0 V-14 C-16 -16 -14 -17 -12 -17 H-4 C-2 -17 0 -16 0 -14 V0 Z" fill="#fff" fillOpacity="0.85" />
                  <rect x="-14" y="-12" width="12" height="5" fill={H} opacity="0.7" />
                  <ellipse cx="10" cy="-3.5" rx="5" ry="3" fill={H} filter={url("glow")} />
                  <ellipse cx="18" cy="-3" rx="3.4" ry="2.4" fill="#fff" />
                </g>
              ),
            }}
          />
        </g>
      </Mirror>

      {/* The bed and the patient in it. */}
      <g>
        <rect x="50" y="244" width="22" height="148" rx="8" fill={G.d700} />
        <rect x="406" y="296" width="16" height="96" rx="7" fill={G.d700} />
        <rect x="58" y="340" width="360" height="18" rx="6" fill={G.d600} />
        <rect x="64" y="316" width="350" height="30" rx="12" fill="#cfe1de" />
        <rect x="80" y="290" width="76" height="32" rx="15" fill="#e4efed" />
        <Head x={120} y={290} hair={G.d700} />
        <path d="M146 314 C146 300 166 294 192 294 H400 C410 294 414 302 414 312 V332 H146 Z" fill={G.d500} />
        <path d="M146 314 C146 300 166 294 192 294 H218 V332 H146 Z" fill={G.d400} />
        <path d="M192 294 H400 C410 294 414 302 414 312" stroke={H} strokeOpacity="0.35" strokeWidth="1.4" fill="none" />
        <rect x="192" y="300" width="70" height="12" rx="6" fill={G.d300} transform="rotate(-6 192 306)" />
        {[92, 390].map((x) => (
          <circle key={x} cx={x} cy="380" r="9" fill="#0b1615" stroke={G.d500} strokeWidth="3" />
        ))}
      </g>

      {/* The scan: a fan from the robot's eyes sweeping head to toe. */}
      <g opacity="0">
        <An {...win(D, s0, s1)} />
        <polygon points={fan(110)} fill={url("cone")} opacity="0.5">
          <An attr="points" {...track(D, [[0, fan(110)], [s0, fan(110)], [(s0 + s1) / 2, fan(396)], [s1, fan(110)], [1, fan(110)]])} />
        </polygon>
        <g transform="translate(110 0)">
          <Tf type="translate" {...track(D, [[0, "110 0"], [s0, "110 0"], [(s0 + s1) / 2, "396 0"], [s1, "110 0"], [1, "110 0"]])} />
          <path d="M0 280 V348" stroke="#fff" strokeWidth="2.2" filter={url("glow")} />
        </g>
      </g>

      {/* Thanks from the bed. */}
      <g opacity="0">
        <An {...served} />
        <Panel x={150} y={240} w={60} h={38} />
        <g transform="translate(180 259)" filter={url("glow")}>
          <g>
            <Tf type="scale" values="1;1.25;1" dur={0.8} />
            <Heart size={1.4} fill={H} />
          </g>
        </g>
      </g>
      <Dust />
    </g>
  )
}

/* ---------- 04: Hospitality & service robots ---------- */

function Service() {
  const D = 8
  const url = useUrl()
  const lid = track(D, [[0, "0 0"], [0.38, "0 0"], [0.45, "-6 -34"], [0.68, "-6 -34"], [0.74, "0 0"], [1, "0 0"]])
  const open = win(D, 0.42, 0.72)
  const praise = win(D, 0.46, 0.76)
  const path = "M700 446 C600 446 500 426 424 406"
  const bokeh: [number, number, number][] = [
    [40, 120, 9],
    [92, 70, 5],
    [150, 160, 7],
    [250, 90, 10],
    [330, 150, 6],
    [400, 70, 8],
    [470, 170, 5],
    [540, 110, 9],
    [600, 60, 6],
    [610, 180, 7],
  ]

  return (
    <g>
      <Backdrop>
        {/* Floor-to-ceiling windows onto the city, and two pendant lights. */}
        <g>
          {bokeh.map(([x, y, r], k) => (
            <circle key={k} cx={x} cy={y} r={r} fill={k % 3 ? H : "#fff"} opacity={k % 2 ? 0.16 : 0.24} filter={url("glow")}>
              <An values={k % 2 ? "0.1;0.28;0.1" : "0.3;0.14;0.3"} dur={3 + (k % 4)} />
            </circle>
          ))}
          {[128, 256, 384, 512].map((x) => (
            <path key={x} d={`M${x} 20 V${FLOOR}`} stroke="#091211" strokeWidth="8" />
          ))}
          <path d="M0 236 H640" stroke="#091211" strokeWidth="6" />
          {[200, 470].map((x) => (
            <g key={x}>
              <path d={`M${x} 0 V70`} stroke={G.d600} strokeWidth="2" />
              <path d={`M${x - 26} 98 Q${x} 58 ${x + 26} 98 Z`} fill={G.d600} />
              <path d={`M${x - 22} 98 L${x - 78} 300 H${x + 78} L${x + 22} 98 Z`} fill="#fff" opacity="0.08" filter={url("blur")} />
              <ellipse cx={x} cy="99" rx="14" ry="5" fill="#fff" filter={url("glow")} />
            </g>
          ))}
        </g>
      </Backdrop>

      {/* The guest at a table, ordering from a hologram menu. */}
      <g>
        <rect x="88" y="250" width="58" height="96" rx="18" fill={G.d700} />
        <rect x="96" y="268" width="56" height="72" rx="22" fill={G.d500} />
        <rect x="100" y="324" width="70" height="22" rx="10" fill={G.d600} />
        <rect x="150" y="332" width="16" height="54" rx="8" fill={G.d600} />
        <ellipse cx="164" cy="388" rx="12" ry="5" fill="#050a0a" />
        <rect x="100" y="346" width="8" height="44" fill={G.d700} />
        <Head x={124} y={246} hair={G.d800} />
        <PersonArm
          at={[148, 282]}
          rest={-50}
          color={G.d500}
          swing={track(D, [[0, -50], [0.03, -122], [0.09, -122], [0.13, -50], [0.48, -50], [0.53, -150], [0.74, -150], [0.79, -50], [1, -50]])}
        />
      </g>
      <g>
        <ellipse cx="238" cy="330" rx="84" ry="14" fill={G.d800} />
        <rect x="232" y="336" width="12" height="54" fill="#0c1716" />
        <ellipse cx="238" cy="391" rx="38" ry="5" fill="#0c1716" />
        <ellipse cx="238" cy="326" rx="84" ry="12" fill={G.d700} stroke={G.d500} strokeWidth="1" />
      </g>
      <Unfold dur={D} a={0.01} b={0.16} at={[230, 300]}>
        <Panel x={180} y={222} w={100} h={78} />
        <g fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.2" fill={H}>
          <text x="192" y="240">
            MENU
          </text>
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x="190" y={248 + k * 15} width="80" height="11" rx="3" fill={H} fillOpacity={k === 1 ? 0.35 : 0.08}>
                {k === 1 && <An attr="fill-opacity" {...track(D, [[0, 0.08], [0.05, 0.08], [0.07, 0.6], [1, 0.6]])} />}
              </rect>
              <rect x="195" y={252 + k * 15} width={30 + k * 10} height="3" rx="1.5" fillOpacity="0.7" />
            </g>
          ))}
        </g>
      </Unfold>

      {/* The route to the table, lit on the floor. */}
      <g opacity="0">
        <An {...win(D, 0.1, 0.42)} />
        <path d={path} stroke={H} strokeWidth="6" strokeOpacity="0.2" fill="none" filter={url("blur")} />
        <path d={path} stroke={H} strokeWidth="2.4" fill="none" strokeDasharray="10 8" strokeLinecap="round" filter={url("glow")}>
          <An attr="stroke-dashoffset" values="0;-36" dur={0.6} linear />
        </path>
        <g transform="translate(424 406)">
          <ellipse rx="30" ry="7" fill="none" stroke={H} strokeWidth="1.6" filter={url("glow")} />
          <ellipse rx="30" ry="7" fill="none" stroke={H} strokeWidth="1">
            <Tf type="scale" values="1;1.8" dur={1.2} linear />
            <An values="0.9;0" dur={1.2} linear />
          </ellipse>
        </g>
      </g>

      {/* Five stars from the guest. */}
      <g opacity="0" filter={url("glow")}>
        <An {...praise} />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k} transform={`translate(${74 + k * 24} 180)`}>
            <g>
              <Tf type="scale" {...track(D, [[0, 0.2], [0.46 + k * 0.02, 0.2], [0.51 + k * 0.02, 1.35], [0.55 + k * 0.02, 1], [0.76, 1], [0.8, 0.2], [1, 0.2]])} />
              <Star />
            </g>
          </g>
        ))}
      </g>

      {/* The robot follows the route in with the dish, lifts the cover, and glides out. */}
      <Mirror>
        <g transform="translate(430 398)">
          <Tf type="translate" {...track(D, [[0, "740 398"], [0.12, "740 398"], [0.36, "430 398"], [0.74, "430 398"], [0.96, "740 398"], [1, "740 398"]])} />
          <g transform="scale(0.84)">
            <Bot
              happy={praise}
              tilt={track(D, [[0, 0], [0.36, 0], [0.44, -7], [0.74, -7], [0.8, 0], [1, 0]])}
              armL={{
                rotate: 70,
                elbow: 110,
                hold: (
                  <g transform="translate(0 -6)">
                    <rect x="-40" y="-4" width="80" height="6" rx="3" fill={url("shell")} />
                    <ellipse cx="0" cy="-5" rx="30" ry="5" fill="#eef5f4" />
                    <g opacity="0">
                      <An {...open} />
                      <ellipse cx="0" cy="-12" rx="34" ry="14" fill={H} opacity="0.3" filter={url("blur")} />
                      <circle cx="-8" cy="-9" r="7" fill={G.d400} />
                      <circle cx="6" cy="-9" r="6" fill={G.d500} />
                      <path d="M-2 -14 C2 -20 10 -20 12 -16 C8 -14 4 -13 -2 -14 Z" fill={G.d300} />
                      {[-12, 0, 12].map((x, k) => (
                        <path key={x} d={`M${x} -22 c-4 -6 4 -10 0 -16 c-4 -6 4 -10 0 -16`} stroke="#e8fffa" strokeWidth="2.2" fill="none" strokeLinecap="round">
                          <Tf type="translate" values="0 4;0 -8" dur={1.6} begin={k * 0.5} linear />
                          <An values="0;0.9;0" dur={1.6} begin={k * 0.5} />
                        </path>
                      ))}
                    </g>
                    <g>
                      <Tf type="translate" {...lid} />
                      <path d="M-27 -6 C-27 -24 -14 -34 0 -34 C14 -34 27 -24 27 -6 Z" fill={url("shell")} />
                      <path d="M-18 -14 C-16 -22 -10 -27 -3 -28" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
                      <circle cy="-37" r="4.5" fill={url("dark")} />
                    </g>
                  </g>
                ),
              }}
            />
          </g>
        </g>
      </Mirror>
      <Dust />
    </g>
  )
}

type Cut = { Scene: () => ReactNode; dur: number; unit: string; mode: string; status: [string, Loop][] }

const CUTS: Cut[] = [
  { Scene: Companion, dur: 8, unit: "UNIT 01", mode: "COMPANION", status: [["CALLING FAMILY", win(8, 0.14, 0.84)]] },
  {
    Scene: Arrival,
    dur: 9,
    unit: "UNIT 02",
    mode: "HOME + WORK",
    status: [
      ["MAPPING ROOM", win(9, 0.45, 0.7)],
      ["ROOM MAPPED", win(9, 0.71, 0.92)],
    ],
  },
  {
    Scene: Care,
    dur: 9,
    unit: "UNIT 03",
    mode: "CARE",
    status: [
      ["SCANNING VITALS", win(9, 0.08, 0.44)],
      ["MEDICATION DELIVERED", win(9, 0.6, 0.88)],
    ],
  },
  {
    Scene: Service,
    dur: 8,
    unit: "UNIT 04",
    mode: "SERVICE",
    status: [
      ["ORDER RECEIVED", win(8, 0.04, 0.16)],
      ["EN ROUTE", win(8, 0.17, 0.38)],
      ["SERVED", win(8, 0.4, 0.76)],
    ],
  },
]

/** The scene for use case `index`, filling its box. */
export function RobotScene({ index, className }: { index: number; className?: string }) {
  const id = `rs${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const still = !!useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const seen = useInView(ref, { amount: 0.4 })
  const { Scene, dur, unit, mode, status } = CUTS[index % CUTS.length]

  // Play only while on screen, from the top each time it comes back.
  useEffect(() => {
    const svg = ref.current
    if (!svg || still) return
    if (seen) {
      svg.setCurrentTime(0)
      svg.unpauseAnimations()
    } else svg.pauseAnimations()
  }, [seen, still])

  return (
    <svg ref={ref} viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <Ids.Provider value={id}>
        <Still.Provider value={still}>
          <Defs />
          <Camera dur={dur}>
            <Scene />
          </Camera>
          <Hud unit={unit} mode={mode} dur={dur} status={status} />
        </Still.Provider>
      </Ids.Provider>
    </svg>
  )
}
