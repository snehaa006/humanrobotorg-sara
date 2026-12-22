import { useReducedMotion } from "motion/react"
import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from "react"
import { G } from "./palette"
import { SCENES } from "./scene-meta"

/*
  Four short looping scenes, one per kind of robot we study, each starring the
  same glossy white robot in a bright, airy studio: it holds up a video call
  with a woman's family, walks in through a front door and maps the room,
  checks a patient's vitals on a glass tablet, and follows a light path across
  a lounge to serve a guest. Floating glass cards carry the details. Drawn in
  SVG and animated with SMIL; the card that holds a scene plays, pauses and
  restarts it, and a still frame stands in when motion is reduced.
*/

type Pt = readonly [number, number]

/** A looping animation: values over key times (fractions of dur, evenly spaced by default). */
type Loop = { values: string; times?: string; dur: number; begin?: number; linear?: boolean }

const Still = createContext(false)
const Ids = createContext("rs")
const EYE = "#8ff5e6" // the robot's lit eyes, behind dark glass
const RING = "#4cb8ac" // lit trim on white
const SEAM = "#c6d8d5"
const INK = "#13201f"
const SKIN = "#f1c4ad"
const CORAL = "#f2937e"
const FLOOR = 392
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
            <rect x="-5.6" y="25.4" width="11.2" height="2.8" rx="1.4" fill={RING} />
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
          <circle r="6.2" fill="none" stroke={EYE} strokeOpacity="0.6" strokeWidth="1" />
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

const HEAD = "M-46 -200 C-46 -232 -26 -248 0 -248 C26 -248 46 -232 46 -200 C46 -174 30 -161 0 -160 C-30 -161 -46 -174 -46 -200 Z"
const VISOR = "M-36 -202 C-36 -220 -21 -229 0 -229 C21 -229 36 -220 36 -202 C36 -185 24 -175 0 -174 C-24 -175 -36 -185 -36 -202 Z"

/**
  The robot, about 250 units tall, standing on (0, 0) and facing us: a large
  glossy helmet with a dark glass face, two lit eyes that glance about and
  smile, round ear pieces, a glowing core in its chest, and legs or a base
  that hovers.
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
      <ellipse cx="0" cy="3" rx={legs ? 40 : 48} ry="9" fill={url("shade")} />
      <g>
        {!legs && <Tf type="translate" values="0 0;0 -7;0 0" dur={3.6} />}
        {gait && <Tf type="translate" {...gait.bob} />}

        {legs ? (
          ([-1, 1] as const).map((s) => (
            <g key={s} transform={`translate(${12 * s} -72)`}>
              <g>
                {gait && <Tf type="translate" {...(s < 0 ? gait.left : gait.right)} />}
                <rect x="-8" y="0" width="16" height="33" rx="8" fill={url("shell")} />
                <rect x="-7" y="38" width="14" height="25" rx="7" fill={url("shell")} />
                <circle cy="36" r="6.6" fill={url("dark")} />
                <circle cy="36" r="6.6" fill="none" stroke={EYE} strokeOpacity="0.6" strokeWidth="1" />
                <path d="M-12 72 C-12 66 -8 62 0 62 C8 62 12 66 12 72 Z" fill={url("shell")} />
                <rect x="-12" y="70" width="24" height="2.4" rx="1.2" fill={url("dark")} />
              </g>
            </g>
          ))
        ) : (
          <g>
            <ellipse cx="0" cy="10" rx="32" ry="8" fill={url("pool")} opacity="0.7">
              <An values="0.5;1;0.5" dur={1.8} />
            </ellipse>
            <path
              d="M-22 -76 C-27 -54 -31 -34 -29 -19 C-27 -9 -18 -5 0 -5 C18 -5 27 -9 29 -19 C31 -34 27 -54 22 -76 Z"
              fill={url("shell")}
            />
            <path d="M-28.6 -28 C-14 -23 14 -23 28.6 -28" stroke={SEAM} strokeWidth="1" fill="none" />
            <path d="M-11 -66 C-13 -52 -13 -40 -11 -32" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <ellipse cx="0" cy="-6" rx="19" ry="3.2" fill="none" stroke={RING} strokeWidth="1.8" />
          </g>
        )}

        {/* Hips, waist and chest. */}
        <path d="M-23 -90 H23 C24 -82 20 -74 12 -71 H-12 C-20 -74 -24 -82 -23 -90 Z" fill={url("shell")} />
        <rect x="-16" y="-104" width="32" height="17" rx="6" fill={url("dark")} />
        <path d="M-12 -95.5 H12" stroke={EYE} strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" />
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
            <circle r="5" fill={EYE} filter={url("glow")}>
              <An values="0.55;1;0.55" dur={2} />
            </circle>
          )}
        </g>
        <rect x="-10" y="-168" width="20" height="16" rx="4" fill={url("dark")} />

        {/* The head. */}
        <g>
          {tilt && <Tf type="rotate" pivot={[0, -165]} {...tilt} />}
          <path d={HEAD} fill={url("shell")} />
          <path d={VISOR} fill={url("visor")} />
          <path d={VISOR} fill="none" stroke="#dfeae8" strokeWidth="1.2" />
          <path d="M-25 -214 C-17 -222 -5 -225 7 -224" stroke="#fff" strokeOpacity="0.3" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <rect x="-10" y="-244.6" width="20" height="3" rx="1.5" fill={RING} />
          <ellipse cx="-21" cy="-236" rx="11" ry="3.6" fill="#fff" transform="rotate(-18 -21 -236)" />
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${47 * s} -200)`}>
              <circle r="12.5" fill={url("shell")} />
              <circle r="8.4" fill={url("dark")} />
              <circle r="5" fill="none" stroke={EYE} strokeWidth="1.6" filter={url("glow")} />
            </g>
          ))}

          {/* Eyes: a soft bloom, then the lit shapes, glancing left and right. */}
          <g>
            <Tf type="translate" values="0 0;0 0;2.6 0;2.6 0;-2.6 0;-2.6 0;0 0" times="0;0.3;0.36;0.55;0.61;0.9;1" dur={6.4} />
            <ellipse cx="0" cy="-201" rx="34" ry="15" fill={url("bloom")} />
            <g opacity={happy ? 0 : 1} filter={url("glow")}>
              {plain && <An {...plain} />}
              {[-13.5, 13.5].map((x) => (
                <ellipse key={x} cx={x} cy="-201" rx="7" ry="5.2" fill={EYE}>
                  <An attr="ry" values="5.2;5.2;0.6;5.2" times="0;0.93;0.96;1" dur={4.4} />
                </ellipse>
              ))}
            </g>
            {happy && (
              <g stroke={EYE} strokeWidth="3.6" strokeLinecap="round" fill="none" filter={url("glow")}>
                <An {...happy} />
                <path d="M-20.5 -197 q7 -9 14 0" />
                <path d="M6.5 -197 q7 -9 14 0" />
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
      <Heart size={0.75} fill={EYE} />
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
        <stop offset="0.45" stopColor="#f3f7f6" />
        <stop offset="0.8" stopColor="#d2e0de" />
        <stop offset="1" stopColor="#a6bfbb" />
      </linearGradient>
      <linearGradient id={n("dark")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#35504e" />
        <stop offset="1" stopColor="#0f1d1c" />
      </linearGradient>
      <linearGradient id={n("visor")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2c5250" />
        <stop offset="0.55" stopColor="#0d1a19" />
        <stop offset="1" stopColor="#071010" />
      </linearGradient>
      <radialGradient id={n("bg")} cx="0.5" cy="0.36" r="0.8">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.6" stopColor="#f2f7f6" />
        <stop offset="1" stopColor="#e2ecea" />
      </radialGradient>
      <radialGradient id={n("aura")}>
        <stop offset="0" stopColor={G.d300} stopOpacity="0.3" />
        <stop offset="1" stopColor={G.d300} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={n("floor")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f1f7f6" />
        <stop offset="1" stopColor="#dde9e6" />
      </linearGradient>
      <linearGradient id={n("sky")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor={G.d100} />
      </linearGradient>
      <linearGradient id={n("tile")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={G.d50} />
        <stop offset="1" stopColor={G.d200} />
      </linearGradient>
      <linearGradient id={n("beam")} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor={RING} stopOpacity="0.32" />
        <stop offset="1" stopColor={RING} stopOpacity="0.02" />
      </linearGradient>
      <linearGradient id={n("trail")} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={RING} stopOpacity="0" />
        <stop offset="1" stopColor={RING} stopOpacity="0.22" />
      </linearGradient>
      <linearGradient id={n("door")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#dff5f0" />
      </linearGradient>
      <radialGradient id={n("plat")}>
        <stop offset="0" stopColor={RING} stopOpacity="0.32" />
        <stop offset="0.7" stopColor={RING} stopOpacity="0.08" />
        <stop offset="1" stopColor={RING} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={n("shade")}>
        <stop offset="0" stopColor={INK} stopOpacity="0.2" />
        <stop offset="0.6" stopColor={INK} stopOpacity="0.07" />
        <stop offset="1" stopColor={INK} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={n("pool")}>
        <stop offset="0" stopColor={RING} stopOpacity="0.6" />
        <stop offset="1" stopColor={RING} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={n("bloom")}>
        <stop offset="0" stopColor={EYE} stopOpacity="0.45" />
        <stop offset="1" stopColor={EYE} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={n("spill")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={n("cone")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff8ec" stopOpacity="0.9" />
        <stop offset="1" stopColor="#fff8ec" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={n("side")} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0.8" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <filter id={n("glow")} x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  )
}

/** The bright studio every scene sits in: a soft wall, a pale floor with faint lines. */
function Backdrop({ glow = [320, 250], children }: { glow?: Pt; children?: ReactNode }) {
  const url = useUrl()
  return (
    <g>
      <rect width="640" height="480" fill={url("bg")} />
      <circle cx={glow[0]} cy={glow[1]} r="200" fill={url("aura")} />
      {children}
      <rect y={FLOOR} width="640" height={480 - FLOOR} fill={url("floor")} />
      <g stroke={G.d300} strokeWidth="0.8" opacity="0.3">
        {Array.from({ length: 13 }, (_, k) => k - 6).map((k) => (
          <path key={k} d={`M${320 + k * 40} ${FLOOR} L${320 + k * 140} 480`} />
        ))}
        {[402, 418, 440, 470].map((y) => (
          <path key={y} d={`M0 ${y} H640`} />
        ))}
      </g>
      <path d={`M0 ${FLOOR} H640`} stroke={G.d300} strokeOpacity="0.55" strokeWidth="1" />
    </g>
  )
}

const MOTES: [number, number, number][] = [
  [70, 300, 0],
  [140, 170, 1.2],
  [220, 250, 2.5],
  [300, 120, 0.6],
  [370, 210, 3.1],
  [440, 150, 1.8],
  [520, 280, 0.3],
  [580, 130, 2.2],
  [190, 90, 2.9],
  [470, 90, 1.1],
]

/** Soft specks of light drifting upward. */
function Motes() {
  return (
    <g fill={G.d300}>
      {MOTES.map(([x, y, b], k) => (
        <circle key={k} cx={x} cy={y} r={k % 3 ? 1.6 : 2.6} opacity="0.4">
          <An values="0;0.7;0" dur={5} begin={b} />
          <Tf type="translate" values="0 0;6 -28" dur={5} begin={b} linear />
        </circle>
      ))}
    </g>
  )
}

/** A lit pad on the floor, its rings rippling outward. */
function Platform({ x, y = FLOOR + 2, w = 1 }: { x: number; y?: number; w?: number }) {
  const url = useUrl()
  return (
    <g transform={`translate(${x} ${y}) scale(${w})`}>
      <ellipse rx="80" ry="16" fill={url("plat")} />
      <ellipse rx="58" ry="11.5" fill="none" stroke={RING} strokeOpacity="0.55" strokeWidth="1.4" />
      <ellipse rx="42" ry="8.4" fill="none" stroke={RING} strokeOpacity="0.22" strokeWidth="7" />
      <ellipse rx="42" ry="8.4" fill="none" stroke={RING} strokeWidth="2.2" />
      {[0, 1.6].map((b) => (
        <ellipse key={b} rx="42" ry="8.4" fill="none" stroke={RING} strokeWidth="1.2" opacity="0">
          <An attr="rx" values="42;100" dur={3.2} begin={b} linear />
          <An attr="ry" values="8.4;20" dur={3.2} begin={b} linear />
          <An values="0.7;0" dur={3.2} begin={b} linear />
        </ellipse>
      ))}
    </g>
  )
}

/** A soft shadow under a rounded box, built from faint layers rather than a blur filter. */
function Shadow({ x, y, w, h, r }: { x: number; y: number; w: number; h: number; r: number }) {
  return (
    <g fill={INK}>
      {[
        [7, 9, 0.022],
        [4, 6, 0.03],
        [1.5, 3, 0.04],
      ].map(([g, dy, o]) => (
        <rect key={g} x={x - g} y={y + dy - g} width={w + 2 * g} height={h + 2 * g} rx={r + g} opacity={o} />
      ))}
    </g>
  )
}

/** A frosted glass card. */
function Glass({ x, y, w, h, r = 14 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return (
    <g>
      <Shadow x={x} y={y} w={w} h={h} r={r} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill="#fff" fillOpacity="0.9" />
      <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={G.d500} strokeOpacity="0.12" />
      <path d={`M${x + r} ${y + 1} H${x + w - r}`} stroke="#fff" strokeWidth="1.5" />
    </g>
  )
}

/** Eases its children in from slightly smaller at a, and away at b. */
function Appear({ dur, a, b, at, children }: { dur: number; a: number; b: number; at: Pt; children: ReactNode }) {
  return (
    <g opacity="1">
      <An {...track(dur, [[0, 0], [a, 0], [a + 0.05, 1], [b - 0.04, 1], [b, 0], [1, 0]])} />
      <g transform={`translate(${at[0]} ${at[1]})`}>
        <g>
          <Tf type="scale" {...track(dur, [[0, "0.9"], [a, "0.9"], [a + 0.06, "1"], [b - 0.04, "1"], [b, "0.96"], [1, "0.9"]])} />
          <g transform={`translate(${-at[0]} ${-at[1]})`}>{children}</g>
        </g>
      </g>
    </g>
  )
}

/** A small round check mark in teal. */
function Check({ x, y, r = 8 }: { x: number; y: number; r?: number }) {
  const k = r / 8
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={G.d500} />
      <path d={`M${-3.6 * k} ${0.2 * k} l${2.6 * k} ${2.6 * k} l${4.8 * k} ${-5.2 * k}`} stroke="#fff" strokeWidth={1.7 * k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/** A glass label with a check, for things the robot has found. */
function Tag({ x, y, text }: { x: number; y: number; text: string }) {
  const w = text.length * 6.4 + 34
  return (
    <g>
      <Glass x={x} y={y} w={w} h={24} r={12} />
      <Check x={x + 13} y={y + 12} r={6.5} />
      <text x={x + 25} y={y + 16} fontSize="11" fontWeight="600" fill={INK}>
        {text}
      </text>
    </g>
  )
}

/** A faceless person's head, with hair, at (x, y). */
function Head({ x, y, hair = G.d800, bun = false, side = 0 }: { x: number; y: number; hair?: string; bun?: boolean; side?: -1 | 0 | 1 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {bun && <circle cx="0" cy="-22" r="8" fill={hair} />}
      {side !== 0 && <path d={`M${-13 * side} -14 C${-25 * side} -4 ${-24 * side} 14 ${-14 * side} 22 L${-8 * side} 6 Z`} fill={hair} />}
      <circle r="19" fill={SKIN} />
      <path d="M-19 -2 C-20 -16 -10 -22 0 -22 C11 -22 20 -15 19 -3 C14 -10 6 -12 -2 -11 C-9 -10 -15 -7 -19 -2 Z" fill={hair} />
      <path d="M13 -10 C17 -4 17 4 12 11" stroke="#fff" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  )
}

function Heart({ size = 1, fill = G.d500 }: { size?: number; fill?: string }) {
  return <path transform={`scale(${size})`} d="M0 6 L-7 -0.6 A4 4 0 0 1 0 -5.4 A4 4 0 0 1 7 -0.6 Z" fill={fill} />
}

function Star({ fill = CORAL }: { fill?: string }) {
  return <path d="M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.6 8 L0 4.6 L-5.6 8 L-4 1.6 L-9 -2.6 L-2.6 -3 Z" fill={fill} />
}

/** An arm of a seated person, turning at the shoulder. */
function PersonArm({ at, rest, swing, color }: { at: Pt; rest: number; swing?: Loop; color: string }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <g transform={`rotate(${rest})`}>
        {swing && <Tf type="rotate" {...swing} />}
        <rect x="-6.5" y="0" width="13" height="40" rx="6.5" fill={color} />
        <circle cy="42" r="7" fill={SKIN} />
      </g>
    </g>
  )
}

/** An electrocardiogram trace, scrolling, inside a clip. */
function Trace({ x, y, w, h, clip, speed = 1.1 }: { x: number; y: number; w: number; h: number; clip: string; speed?: number }) {
  const step = 54
  const mid = h / 2
  const beat = (bx: number) => `H${bx + 22} L${bx + 26} ${mid - h * 0.42} L${bx + 31} ${mid + h * 0.38} L${bx + 36} ${mid - h * 0.16} L${bx + 40} ${mid}`
  const beats = Array.from({ length: Math.ceil(w / step) + 2 }, (_, k) => k * step)
  const d = `M0 ${mid} ${beats.map(beat).join(" ")} H${beats.length * step}`
  return (
    <g>
      <clipPath id={clip}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g transform={`translate(${x} ${y})`}>
          <Tf type="translate" values={`${x} ${y};${x - step} ${y}`} dur={speed} linear />
          <path d={d} stroke={G.d500} strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </g>
      </g>
    </g>
  )
}

/* ---------- 01: Companion & social robots ---------- */

function Companion() {
  const D = SCENES[0].dur
  const url = useUrl()
  const happy = track(D, [[0, 0], [0.3, 0], [0.34, 1], [0.82, 1], [0.86, 0], [1, 0]])
  const lift = track(D, [[0, 8], [0.06, 8], [0.13, 46], [0.86, 46], [0.93, 8], [1, 8]])
  const open = track(D, [[0, -10], [0.06, -10], [0.13, 76], [0.86, 76], [0.93, -10], [1, -10]])

  // The video call, drawn in the hand's own units (the robot is scaled 0.78).
  const call = (
    <g>
      <g opacity="0">
        <An {...win(D, 0.13, 0.86)} />
        <polygon points="0,-4 -214,-68 -14,-68" fill={url("beam")} />
      </g>
      <Appear dur={D} a={0.13} b={0.86} at={[-114, -68]}>
        <Glass x={-216} y={-214} w={204} h={148} r={18} />
        <text x="-202" y="-193" fontSize="12.5" fontWeight="600" fill={INK}>
          Family call
        </text>
        <circle cx="-108" cy="-197" r="3.4" fill={G.d500}>
          <An values="1;0.25;1" dur={1.4} />
        </circle>
        <text x="-26" y="-193" fontSize="11.5" fontWeight="500" fill={G.d600} textAnchor="end">
          04:12
        </text>
        <rect x="-206" y="-182" width="184" height="82" rx="12" fill={url("tile")} />
        {/* A parent and a child on the call, the child waving. */}
        <circle cx="-150" cy="-148" r="13" fill={SKIN} />
        <path d="M-163 -150 C-164 -160 -156 -164 -150 -164 C-142 -164 -136 -159 -137 -150 C-142 -156 -156 -156 -163 -150 Z" fill={G.d800} />
        <path d="M-176 -100 C-176 -121 -164 -130 -150 -130 C-136 -130 -124 -121 -124 -100 Z" fill={G.d500} />
        <circle cx="-96" cy="-136" r="10" fill={SKIN} />
        <path d="M-106 -138 C-106 -146 -100 -148 -96 -148 C-90 -148 -86 -145 -86 -138 C-90 -142 -101 -143 -106 -138 Z" fill={G.d700} />
        <path d="M-113 -100 C-113 -114 -106 -120 -96 -120 C-86 -120 -79 -114 -79 -100 Z" fill={G.d400} />
        <g transform="translate(-82 -114)">
          <g transform="rotate(-150)">
            <Tf type="rotate" values="-150;-118;-150" dur={0.8} />
            <rect x="-3.5" y="0" width="7" height="20" rx="3.5" fill={G.d400} />
            <circle cy="22" r="4" fill={SKIN} />
          </g>
        </g>
        <rect x="-58" y="-176" width="30" height="40" rx="8" fill="#fff" stroke={G.d100} />
        <rect x="-51" y="-168" width="16" height="13" rx="6" fill="#eef4f3" />
        <rect x="-48.5" y="-165" width="11" height="6" rx="3" fill={INK} />
        <rect x="-50" y="-153" width="14" height="11" rx="5" fill="#eef4f3" />
        {/* Call controls. */}
        {[-150, -114, -78].map((x, k) => (
          <g key={x} transform={`translate(${x} -84)`}>
            <circle r="10" fill={k === 2 ? CORAL : "#fff"} stroke={k === 2 ? "none" : G.d100} />
            {k === 0 && (
              <g fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round">
                <rect x="-2.3" y="-5.5" width="4.6" height="7.5" rx="2.3" fill={INK} stroke="none" />
                <path d="M-4.6 -0.6 a4.6 4.6 0 0 0 9.2 0 M0 4 V5.8" />
              </g>
            )}
            {k === 1 && (
              <g fill={INK}>
                <rect x="-5.5" y="-3.5" width="7.5" height="7" rx="1.6" />
                <path d="M2.6 -1.2 L5.6 -3.2 V3.2 L2.6 1.2 Z" />
              </g>
            )}
            {k === 2 && <path d="M-5 1.4 C-2 -2 2 -2 5 1.4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />}
          </g>
        ))}
        {[0, 1, 2].map((k) => (
          <g key={k} opacity="0">
            <An values="0;1;0" dur={2.6} begin={k * 0.85} />
            <g>
              <Tf type="translate" values={`${-150 + k * 34} -212;${-140 + k * 30} -270`} dur={2.6} begin={k * 0.85} linear />
              <Heart size={1.3} fill={k === 1 ? G.d400 : CORAL} />
            </g>
          </g>
        ))}
      </Appear>
    </g>
  )

  return (
    <g>
      <Backdrop glow={[470, 250]}>
        {/* An arched window full of daylight, and a plant. */}
        <g>
          <path d="M56 302 V150 A88 88 0 0 1 232 150 V302 Z" transform="translate(0 7)" fill={INK} opacity="0.05" stroke={INK} strokeWidth="8" strokeOpacity="0.05" />
          <path d="M56 302 V150 A88 88 0 0 1 232 150 V302 Z" fill={url("sky")} stroke="#fff" strokeWidth="8" />
          <path d="M144 62 V302 M56 196 H232" stroke="#fff" strokeWidth="5" />
          <path d="M70 302 L218 302 L300 392 L-10 392 Z" fill={url("spill")} opacity="0.6" />
        </g>
        <g transform="translate(596 392)">
          <path d="M-18 0 L-22 -40 H22 L18 0 Z" fill="#fff" stroke={G.d100} />
          {[
            [-20, -70, -24],
            [16, -78, 20],
            [-4, -96, -4],
            [-26, -52, -48],
            [24, -56, 44],
          ].map(([x, y, r], k) => (
            <ellipse key={k} cx={x} cy={y} rx="9" ry="26" fill={k % 2 ? G.d400 : G.d300} transform={`rotate(${r} ${x} ${y + 24})`}>
              <Tf type="rotate" values={`0 ${x} ${y + 24};${k % 2 ? 3 : -3} ${x} ${y + 24};0 ${x} ${y + 24}`} dur={4 + k * 0.4} />
            </ellipse>
          ))}
        </g>
      </Backdrop>
      <ellipse cx="226" cy="396" rx="170" ry="12" fill={INK} opacity="0.06" />

      {/* The sofa, and a woman sitting on it. */}
      <g>
        <rect x="100" y="262" width="252" height="90" rx="24" fill="#e2edeb" />
        <rect x="88" y="326" width="276" height="48" rx="16" fill="#d3e3e0" />
        <rect x="74" y="298" width="42" height="84" rx="18" fill="#e2edeb" />
        <rect x="336" y="298" width="42" height="84" rx="18" fill="#e2edeb" />
        <path d="M104 268 H346" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <rect x="100" y="380" width="10" height="12" rx="3" fill={G.d300} />
        <rect x="342" y="380" width="10" height="12" rx="3" fill={G.d300} />
        <rect x="126" y="292" width="56" height="40" rx="14" fill={G.d200} />
      </g>
      <g>
        <rect x="214" y="266" width="60" height="74" rx="24" fill={G.d500} />
        <rect x="214" y="322" width="64" height="24" rx="11" fill={G.d700} />
        <rect x="224" y="336" width="17" height="50" rx="8" fill={G.d700} />
        <rect x="250" y="336" width="17" height="50" rx="8" fill={G.d700} />
        <ellipse cx="231" cy="388" rx="12" ry="5" fill={G.d800} />
        <ellipse cx="259" cy="388" rx="12" ry="5" fill={G.d800} />
        <rect x="204" y="280" width="13" height="44" rx="6.5" fill={G.d500} transform="rotate(14 210 282)" />
        <Head x={244} y={244} hair={G.d800} bun />
        <PersonArm
          at={[270, 280]}
          rest={-24}
          color={G.d500}
          swing={track(D, [[0, -24], [0.36, -24], [0.42, -150], [0.48, -128], [0.54, -150], [0.6, -128], [0.66, -150], [0.74, -24], [1, -24]])}
        />
      </g>

      {/* The robot on its pad, holding up a call with her family. */}
      <Platform x={492} w={0.82} />
      <g>
        <g transform="translate(492 392) scale(0.78)">
          <Bot armL={{ swing: lift, bend: open, hold: call }} happy={happy} tilt={track(D, [[0, 0], [0.2, -6], [0.5, -2], [0.75, -7], [1, 0]])} core={<HeartCore />} />
        </g>
      </g>
      <Motes />
    </g>
  )
}

/* ---------- 02: Humanoids entering homes and workplaces ---------- */

function Arrival() {
  const D = SCENES[1].dur
  const url = useUrl()
  const steps = walk(D, 0.1, 0.4, 6)
  const sway = (s: number) => track(D, [[0, 8 * -s], [0.1, 8 * -s], [0.2, 16 * -s], [0.3, 0], [0.4, 8 * -s], [1, 8 * -s]])
  const [s0, s1, x0, x1] = [0.43, 0.66, 40, 600]
  const at = (x: number) => +(s0 + ((x - x0) / (x1 - x0)) * (s1 - s0)).toFixed(3)
  const lights = track(D, [[0, 0], [0.7, 0], [0.76, 1], [0.9, 1], [0.95, 0], [1, 0]])
  const eye: Pt = [292, 235]
  const fan = (x: number) => `${eye[0]},${eye[1]} ${x},140 ${x},${FLOOR}`

  // Outlines the scan picks out, each lighting as the scan line passes it.
  const found: { x: number; d: string; tag: string; tx: number; ty: number }[] = [
    { x: 56, d: "M54 390 V186 H166 V390", tag: "Door", tx: 76, ty: 156 },
    { x: 214, d: "M212 168 H334 V176 H212 Z M222 168 V140 H236 V168 M240 168 V146 H252 V168 M300 168 V132 L320 132 L314 168", tag: "Shelf", tx: 236, ty: 102 },
    { x: 372, d: "M374 304 H416 V318 H374 Z M378 250 V306 M394 318 V382", tag: "Chair 1.2 m", tx: 402, ty: 334 },
    { x: 430, d: "M430 312 H606 V324 H430 Z M442 324 V390 M594 324 V390 M472 230 H568 V296 H472 Z", tag: "Desk 2.4 m", tx: 476, ty: 194 },
  ]

  return (
    <g>
      <Backdrop glow={[300, 240]}>
        <g>
          <rect x="212" y="168" width="122" height="8" rx="2" fill="#fff" stroke={G.d200} />
          <rect x="222" y="140" width="14" height="28" rx="2" fill={G.d300} />
          <rect x="240" y="146" width="12" height="22" rx="2" fill={G.d200} />
          <path d="M300 168 V132 L320 132 L314 168 Z" fill={G.d100} stroke={G.d200} />
          <path d="M396 0 V84" stroke={G.d300} strokeWidth="1.5" />
          <path d="M372 106 Q396 74 420 106 Z" fill="#fff" stroke={G.d200} />
          <g opacity="0">
            <An {...lights} />
            <ellipse cx="396" cy="108" rx="20" ry="5" fill="#fff" />
            <path d="M376 106 L322 300 H470 L416 106 Z" fill={url("cone")} opacity="0.45" />
          </g>
        </g>
      </Backdrop>

      {/* Desk, screen and chair. */}
      <g>
        <ellipse cx="518" cy="394" rx="96" ry="6" fill={INK} opacity="0.05" />
        <rect x="430" y="312" width="176" height="12" rx="4" fill="#fff" stroke={G.d200} />
        <rect x="442" y="324" width="8" height="66" fill={G.d300} />
        <rect x="586" y="324" width="8" height="66" fill={G.d300} />
        <rect x="472" y="230" width="96" height="66" rx="7" fill="#fff" stroke={G.d200} />
        <rect x="477" y="235" width="86" height="56" rx="4" fill={G.d100} />
        <rect x="514" y="296" width="12" height="16" fill={G.d200} />
        <g opacity="0">
          <An {...lights} />
          <rect x="477" y="235" width="86" height="56" rx="4" fill="#fff" />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={487 + k * 18} y={250 + (3 - k) * 7} width="10" height={34 - (3 - k) * 7} rx="2" fill={k === 3 ? G.d500 : G.d200} />
          ))}
        </g>
        <rect x="374" y="304" width="42" height="12" rx="6" fill={G.d200} />
        <rect x="392" y="316" width="8" height="70" fill={G.d300} />
        <rect x="376" y="250" width="12" height="56" rx="6" fill={G.d200} />
      </g>

      {/* The front door, and the daylight pouring through it. */}
      <g>
        <Shadow x={50} y={186} w={120} h={206} r={4} />
        <rect x="50" y="186" width="120" height="206" rx="4" fill="#fff" stroke={G.d200} strokeWidth="1.5" />
        <rect x="58" y="194" width="104" height="198" fill={url("door")} />
        <g opacity="0">
          <An {...win(D, 0.02, 0.97, 1, 0.06)} />
          <path d="M58 392 L162 392 L360 480 L-80 480 Z" fill={url("spill")} />
          <path d="M162 194 L400 240 L400 392 L162 392 Z" fill={url("side")} opacity="0.45" />
        </g>
        <g transform="translate(58 194)">
          <g>
            <Tf type="scale" {...track(D, [[0, "1 1"], [0.07, "0.14 1"], [0.9, "0.14 1"], [0.98, "1 1"], [1, "1 1"]])} />
            <rect width="104" height="198" fill={G.d100} />
            <rect x="12" y="14" width="80" height="74" rx="4" fill={G.d50} stroke={G.d200} />
            <rect x="12" y="104" width="80" height="80" rx="4" fill={G.d50} stroke={G.d200} />
            <circle cx="88" cy="102" r="5" fill={G.d400} />
          </g>
        </g>
      </g>

      {/* The scan: a soft fan from the robot's eyes and a line sweeping the room. */}
      <g opacity="0">
        <An {...win(D, s0 - 0.01, s1 + 0.02)} />
        <polygon points={fan(x0)} fill={url("beam")}>
          <An attr="points" {...track(D, [[0, fan(x0)], [s0, fan(x0)], [s1, fan(x1)], [1, fan(x1)]], true)} />
        </polygon>
        <g transform={`translate(${x0} 0)`}>
          <Tf type="translate" {...track(D, [[0, `${x0} 0`], [s0, `${x0} 0`], [s1, `${x1} 0`], [1, `${x1} 0`]], true)} />
          <rect x="-70" y="140" width="70" height={FLOOR - 140} fill={url("trail")} />
          <path d={`M0 140 V${FLOOR}`} stroke={G.d500} strokeWidth="1.6" />
        </g>
      </g>
      {found.map((f) => (
        <g key={f.tag} opacity="0">
          <An {...track(D, [[0, 0], [at(f.x), 0], [at(f.x) + 0.03, 1], [0.9, 1], [0.94, 0], [1, 0]])} />
          <path d={f.d} stroke={G.d500} strokeWidth="1.3" fill="none" strokeDasharray="5 3" />
          <Tag x={f.tx} y={f.ty} text={f.tag} />
        </g>
      ))}

      {/* The robot steps in, walks to the middle, maps the room, and waves. */}
      <g opacity="1">
        <An values="0;0;1;1;0;0" times="0;0.05;0.1;0.9;0.95;1" dur={D} />
        <g>
          <g transform="translate(292 392)">
            <Tf type="translate" {...track(D, [[0, "110 392"], [0.1, "110 392"], [0.4, "292 392"], [0.95, "292 392"], [1, "110 392"]], true)} />
            <g transform="scale(0.78)">
              <Bot
                legs
                gait={steps}
                armL={{ swing: sway(-1) }}
                armR={{
                  swing: track(D, [[0, -8], [0.1, -8], [0.2, -16], [0.3, 0], [0.4, -8], [0.72, -8], [0.76, -150], [0.79, -126], [0.82, -150], [0.85, -126], [0.88, -8], [1, -8]]),
                  bend: track(D, [[0, 10], [0.72, 10], [0.76, -18], [0.79, -32], [0.82, -18], [0.85, -32], [0.88, 10], [1, 10]]),
                }}
                happy={track(D, [[0, 0], [0.72, 0], [0.75, 1], [0.88, 1], [0.91, 0], [1, 0]])}
                tilt={track(D, [[0, 0], [0.43, 0], [0.5, -5], [0.6, 5], [0.68, 0], [1, 0]])}
              />
            </g>
          </g>
        </g>
      </g>

      {/* Once it knows where everything is, a floor plan. */}
      <Appear dur={D} a={0.68} b={0.94} at={[540, 150]}>
        <Glass x={466} y={40} w={148} h={116} r={16} />
        <text x="480" y="62" fontSize="11.5" fontWeight="600" fill={INK}>
          Room mapped
        </text>
        <Check x={596} y={57} r={7} />
        <g transform="translate(480 74)">
          <rect width="120" height="70" rx="6" fill={G.d50} stroke={G.d300} />
          <path d="M0 22 H8 M0 46 H8" stroke="#fff" strokeWidth="3" />
          <rect x="10" y="6" width="40" height="6" rx="2" fill={G.d200} />
          <rect x="72" y="40" width="40" height="22" rx="3" fill={G.d200} />
          <rect x="58" y="46" width="9" height="9" rx="2" fill={G.d200} />
          <path d="M8 34 C24 34 32 40 44 40" stroke={G.d400} strokeDasharray="2 3" fill="none" />
          <circle cx="44" cy="40" r="4" fill={G.d500}>
            <An values="1;0.35;1" dur={1.2} />
          </circle>
        </g>
      </Appear>
      <Motes />
    </g>
  )
}

/* ---------- 03: Care & healthcare robots ---------- */

function Care() {
  const D = SCENES[2].dur
  const url = useUrl()
  const id = useContext(Ids)
  const raise = track(D, [[0, -8], [0.08, -8], [0.16, -56], [0.82, -56], [0.9, -8], [1, -8]])
  const fold = track(D, [[0, 10], [0.08, 10], [0.16, -56], [0.82, -56], [0.9, 10], [1, 10]])
  const done = win(D, 0.62, 0.9)
  const [s0, s1] = [0.2, 0.44]
  const eye: Pt = [241, 223]
  const fan = (y: number) => `${eye[0]},${eye[1]} 470,${y - 26} 470,${y + 26}`

  const tablet = (
    <g transform="translate(-2 -6)">
      <Shadow x={0} y={-70} w={96} h={68} r={11} />
      <rect x="0" y="-70" width="96" height="68" rx="11" fill="#fff" fillOpacity="0.95" stroke={G.d200} />
      <g transform="translate(20 -48)">
        <g>
          <Tf type="scale" values="1;1.28;1;1.12;1" dur={1.1} />
          <Heart size={1.6} fill={CORAL} />
        </g>
      </g>
      <text x="36" y="-42" fontSize="16" fontWeight="700" fill={INK}>
        72
      </text>
      <text x="60" y="-42" fontSize="9" fontWeight="500" fill={G.d600}>
        bpm
      </text>
      <Trace x={8} y={-32} w={80} h={22} clip={`${id}-tablet`} />
    </g>
  )

  return (
    <g>
      <Backdrop glow={[330, 230]}>
        <g>
          <Shadow x={50} y={80} w={158} h={158} r={13} />
          <rect x="54" y="84" width="150" height="150" rx="10" fill={url("sky")} stroke="#fff" strokeWidth="7" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path key={k} d={`M60 ${100 + k * 22} H198`} stroke="#fff" strokeWidth="3" />
          ))}
          <path d="M70 236 L200 236 L260 392 L20 392 Z" fill={url("spill")} opacity="0.55" />
        </g>
        {/* A side table with water and a pill cup. */}
        <g>
          <rect x="70" y="300" width="80" height="10" rx="4" fill="#fff" stroke={G.d200} />
          <rect x="78" y="310" width="6" height="82" fill={G.d300} />
          <rect x="136" y="310" width="6" height="82" fill={G.d300} />
          <path d="M92 300 L90 272 H108 L106 300 Z" fill={G.d50} stroke={G.d300} />
          <path d="M91 284 H107" stroke={G.d300} />
          <path d="M120 300 L118 288 H134 L132 300 Z" fill="#fff" stroke={G.d300} />
        </g>
      </Backdrop>

      {/* The patient, in a wheelchair, facing the robot. */}
      <g>
        <ellipse cx="440" cy="396" rx="78" ry="8" fill={INK} opacity="0.07" />
        <path d="M470 250 V322 M470 250 H486" stroke="#2f3b3a" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M404 322 H470 M404 300 H460 M392 384 H408 L404 322" stroke="#9fb3b0" strokeWidth="4" strokeLinecap="round" fill="none" />
        <rect x="420" y="250" width="44" height="76" rx="18" fill={G.d400} />
        <rect x="396" y="312" width="70" height="22" rx="10" fill={G.d600} />
        <rect x="392" y="322" width="18" height="60" rx="8" fill={G.d600} />
        <ellipse cx="396" cy="384" rx="12" ry="5" fill={G.d800} />
        <Head x={438} y={232} hair={G.d800} side={-1} />
        <PersonArm
          at={[428, 266]}
          rest={40}
          color={G.d400}
          swing={track(D, [[0, 40], [0.66, 40], [0.7, 150], [0.74, 132], [0.78, 150], [0.82, 132], [0.86, 40], [1, 40]])}
        />
        <circle cx="456" cy="344" r="46" fill="none" stroke="#2f3b3a" strokeWidth="6" />
        <circle cx="456" cy="344" r="38" fill="none" stroke="#c9d8d5" strokeWidth="2" />
        <g stroke="#c9d8d5" strokeWidth="1.2">
          {[0, 30, 60, 90, 120, 150].map((r) => (
            <path key={r} d="M456 306 V382" transform={`rotate(${r} 456 344)`} />
          ))}
        </g>
        <circle cx="456" cy="344" r="5" fill="#9fb3b0" />
        <circle cx="398" cy="386" r="6" fill="#2f3b3a" />
      </g>

      {/* The robot, showing her vitals on a glass tablet. */}
      <Platform x={230} w={0.8} />
      <g>
        <g transform="translate(230 392) scale(0.84)">
          <Bot
            core={<HeartCore />}
            happy={done}
            tilt={track(D, [[0, 0], [0.2, 6], [0.44, 6], [0.5, 0], [0.62, -6], [0.86, -6], [0.92, 0], [1, 0]])}
            armR={{ swing: raise, bend: fold, hold: tablet }}
          />
        </g>
      </g>

      {/* The scan: a soft fan from the robot's eyes over the patient. */}
      <g opacity="0">
        <An {...win(D, s0, s1)} />
        <polygon points={fan(250)} fill={url("beam")}>
          <An attr="points" {...track(D, [[0, fan(250)], [s0, fan(250)], [(s0 + s1) / 2, fan(370)], [s1, fan(250)], [1, fan(250)]])} />
        </polygon>
      </g>

      {/* Glass cards: heart rate, the live trace, and her medication. */}
      <Appear dur={D} a={0.12} b={0.94} at={[552, 92]}>
        <Glass x={494} y={40} w={118} h={64} />
        <text x="506" y="58" fontSize="9.5" fontWeight="600" fill={G.d600}>
          Heart rate
        </text>
        <text x="506" y="88" fontSize="24" fontWeight="700" fill={INK}>
          72
        </text>
        <text x="538" y="88" fontSize="10" fontWeight="500" fill={G.d600}>
          bpm
        </text>
        <g transform="translate(592 80)">
          <g>
            <Tf type="scale" values="1;1.3;1;1.14;1" dur={1.1} />
            <Heart size={1.3} fill={CORAL} />
          </g>
        </g>
      </Appear>
      <Appear dur={D} a={0.2} b={0.94} at={[552, 150]}>
        <Glass x={494} y={114} w={118} h={58} />
        <text x="506" y="132" fontSize="9.5" fontWeight="600" fill={G.d600}>
          Vital signs
        </text>
        <Trace x={504} y={138} w={98} h={26} clip={`${id}-vitals`} />
      </Appear>
      <Appear dur={D} a={0.56} b={0.94} at={[552, 210]}>
        <Glass x={494} y={182} w={118} h={50} />
        <text x="506" y="200" fontSize="9.5" fontWeight="600" fill={G.d600}>
          Medication
        </text>
        <text x="506" y="219" fontSize="11.5" fontWeight="600" fill={INK}>
          8:00 dose
        </text>
        <g opacity="0">
          <An {...win(D, 0.62, 0.94)} />
          <Check x={594} y={207} r={8} />
        </g>
      </Appear>
      <g opacity="0">
        <An {...done} />
        <g transform="translate(470 210)">
          <g>
            <Tf type="translate" values="0 0;0 -24" dur={1.6} linear />
            <An values="0;1;0" dur={1.6} />
            <Heart size={1.5} fill={CORAL} />
          </g>
        </g>
      </g>
      <Motes />
    </g>
  )
}

/* ---------- 04: Hospitality & service robots ---------- */

function Service() {
  const D = SCENES[3].dur
  const url = useUrl()
  const lid = track(D, [[0, "0 0"], [0.38, "0 0"], [0.45, "-6 -34"], [0.68, "-6 -34"], [0.74, "0 0"], [1, "0 0"]])
  const open = win(D, 0.42, 0.72)
  const praise = win(D, 0.46, 0.76)
  const path = "M700 446 C600 446 500 426 424 406"

  return (
    <g>
      <Backdrop glow={[420, 220]}>
        {/* Tall windows onto a bright day, and two pendant lights. */}
        <g>
          <rect x="20" y="20" width="600" height="300" rx="6" fill={url("sky")} />
          {[128, 256, 384, 512].map((x) => (
            <path key={x} d={`M${x} 20 V320`} stroke="#fff" strokeWidth="8" />
          ))}
          <path d="M20 170 H620" stroke="#fff" strokeWidth="6" />
          <rect x="20" y="20" width="600" height="300" rx="6" fill="none" stroke="#fff" strokeWidth="10" />
          <path d="M20 320 H620" stroke={G.d200} strokeWidth="2" />
          {[200, 470].map((x) => (
            <g key={x}>
              <path d={`M${x} 0 V70`} stroke={G.d300} strokeWidth="1.5" />
              <path d={`M${x - 26} 98 Q${x} 58 ${x + 26} 98 Z`} fill="#fff" stroke={G.d200} />
              <path d={`M${x - 22} 98 L${x - 78} 300 H${x + 78} L${x + 22} 98 Z`} fill={url("cone")} opacity="0.55" />
              <ellipse cx={x} cy="99" rx="14" ry="4" fill="#fff" />
            </g>
          ))}
        </g>
      </Backdrop>

      {/* The guest at a table, ordering from a glass menu. */}
      <g>
        <ellipse cx="200" cy="396" rx="120" ry="8" fill={INK} opacity="0.06" />
        <rect x="88" y="250" width="58" height="96" rx="18" fill={G.d200} />
        <rect x="96" y="268" width="56" height="72" rx="22" fill={G.d500} />
        <rect x="100" y="324" width="70" height="22" rx="10" fill={G.d700} />
        <rect x="150" y="332" width="16" height="54" rx="8" fill={G.d700} />
        <ellipse cx="164" cy="388" rx="12" ry="5" fill={G.d800} />
        <rect x="100" y="346" width="8" height="44" fill={G.d300} />
        <Head x={124} y={246} hair={G.d800} />
        <PersonArm
          at={[148, 282]}
          rest={-50}
          color={G.d500}
          swing={track(D, [[0, -50], [0.03, -122], [0.09, -122], [0.13, -50], [0.48, -50], [0.53, -150], [0.74, -150], [0.79, -50], [1, -50]])}
        />
      </g>
      <g>
        <rect x="232" y="336" width="12" height="54" fill={G.d300} />
        <ellipse cx="238" cy="391" rx="38" ry="5" fill={G.d300} />
        <ellipse cx="238" cy="330" rx="84" ry="14" fill={G.d200} />
        <ellipse cx="238" cy="326" rx="84" ry="12" fill="#fff" />
      </g>
      <Appear dur={D} a={0.01} b={0.2} at={[236, 300]}>
        <Glass x={176} y={196} w={122} h={98} r={14} />
        <text x="188" y="215" fontSize="11" fontWeight="600" fill={INK}>
          Table 4
        </text>
        <text x="286" y="215" fontSize="9.5" fontWeight="500" fill={G.d600} textAnchor="end">
          Menu
        </text>
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <rect x="186" y={224 + k * 21} width="102" height="17" rx="6" fill={G.d100} fillOpacity={k === 1 ? 0 : 0.6}>
              {k === 1 && <An attr="fill-opacity" {...track(D, [[0, 0.6], [0.05, 0.6], [0.08, 1], [1, 1]])} />}
            </rect>
            <rect x="193" y={230 + k * 21} width={34 + k * 12} height="5" rx="2.5" fill={k === 1 ? G.d500 : G.d300} />
            {k === 1 && (
              <g opacity="0">
                <An {...win(D, 0.07, 0.2)} />
                <Check x={278} y={232.5 + 21} r={5.5} />
              </g>
            )}
          </g>
        ))}
      </Appear>

      {/* The route to the table, lit on the floor. */}
      <g opacity="0">
        <An {...win(D, 0.1, 0.42)} />
        <path d={path} stroke={RING} strokeWidth="12" strokeOpacity="0.1" fill="none" strokeLinecap="round" />
        <path d={path} stroke={RING} strokeWidth="2.4" fill="none" strokeDasharray="10 8" strokeLinecap="round">
          <An attr="stroke-dashoffset" values="0;-36" dur={0.6} linear />
        </path>
        <g transform="translate(424 406)">
          <ellipse rx="30" ry="7" fill="none" stroke={RING} strokeWidth="1.8" />
          <ellipse rx="30" ry="7" fill="none" stroke={RING} strokeWidth="1">
            <Tf type="scale" values="1;1.8" dur={1.2} linear />
            <An values="0.9;0" dur={1.2} linear />
          </ellipse>
        </g>
      </g>

      {/* Five stars from the guest. */}
      <Appear dur={D} a={0.46} b={0.78} at={[130, 182]}>
        <Glass x={58} y={164} w={146} h={34} r={17} />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k} transform={`translate(${80 + k * 25} 181)`}>
            <g>
              <Tf type="scale" {...track(D, [[0, 0.2], [0.47 + k * 0.025, 0.2], [0.52 + k * 0.025, 1.3], [0.56 + k * 0.025, 1], [0.78, 1], [0.8, 0.2], [1, 0.2]])} />
              <Star />
            </g>
          </g>
        ))}
      </Appear>

      {/* The robot follows the route in with the dish, lifts the cover, and glides out. */}
      <g>
        <g transform="translate(430 396)">
          <Tf type="translate" {...track(D, [[0, "740 396"], [0.12, "740 396"], [0.36, "430 396"], [0.74, "430 396"], [0.96, "740 396"], [1, "740 396"]])} />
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
                    <ellipse cx="0" cy="-5" rx="30" ry="5" fill="#fff" stroke={G.d100} />
                    <g opacity="0">
                      <An {...open} />
                      <circle cx="-8" cy="-9" r="7" fill={G.d400} />
                      <circle cx="6" cy="-9" r="6" fill={CORAL} />
                      <path d="M-2 -14 C2 -20 10 -20 12 -16 C8 -14 4 -13 -2 -14 Z" fill={G.d300} />
                      {[-12, 0, 12].map((x, k) => (
                        <path key={x} d={`M${x} -22 c-4 -6 4 -10 0 -16 c-4 -6 4 -10 0 -16`} stroke={G.d300} strokeWidth="2.2" fill="none" strokeLinecap="round">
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
      </g>
      <Motes />
    </g>
  )
}

/** Glass status capsules along the bottom, each shown while its step is happening. */
function Status({ items }: { items: [string, Loop][] }) {
  const still = useContext(Still)
  return (
    <g>
      {items.map(([text, on], k) => (
        <g key={text} opacity={still && k === items.length - 1 ? 1 : 0}>
          <An {...on} />
          <Shadow x={44} y={404} w={text.length * 7.1 + 50} h={34} r={17} />
          <rect x="44" y="404" width={text.length * 7.1 + 50} height="34" rx="17" fill="#fff" fillOpacity="0.94" />
          <Check x={63} y={421} r={9} />
          <text x="80" y="425.6" fontSize="12.5" fontWeight="600" fill={INK}>
            {text}
          </text>
        </g>
      ))}
    </g>
  )
}

type Cut = { Scene: () => ReactNode; status: [string, Loop][] }

const CUTS: Cut[] = [
  {
    Scene: Companion,
    status: [
      ["Calling family", win(SCENES[0].dur, 0.04, 0.3)],
      ["Connected", win(SCENES[0].dur, 0.31, 0.86)],
    ],
  },
  {
    Scene: Arrival,
    status: [
      ["Mapping room", win(SCENES[1].dur, 0.43, 0.68)],
      ["Room mapped", win(SCENES[1].dur, 0.69, 0.92)],
    ],
  },
  {
    Scene: Care,
    status: [
      ["Checking vitals", win(SCENES[2].dur, 0.18, 0.56)],
      ["Medication delivered", win(SCENES[2].dur, 0.62, 0.9)],
    ],
  },
  {
    Scene: Service,
    status: [
      ["Order received", win(SCENES[3].dur, 0.04, 0.16)],
      ["On its way", win(SCENES[3].dur, 0.17, 0.38)],
      ["Served", win(SCENES[3].dur, 0.4, 0.76)],
    ],
  },
]

/**
  The scene for use case `index`, filling its box. It runs while `playing`,
  and starts again from the top whenever `epoch` changes.
*/
export function RobotScene({ index, className, playing = true, epoch = 0 }: { index: number; className?: string; playing?: boolean; epoch?: number }) {
  const id = `rs${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const still = !!useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const { Scene, status } = CUTS[index % CUTS.length]

  useEffect(() => {
    if (!still) ref.current?.setCurrentTime(0)
  }, [epoch, still])

  useEffect(() => {
    const svg = ref.current
    if (!svg || still) return
    if (playing) svg.unpauseAnimations()
    else svg.pauseAnimations()
  }, [playing, still])

  return (
    <svg ref={ref} viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" className={className} fontFamily="var(--font-sans)" aria-hidden="true">
      <Ids.Provider value={id}>
        <Still.Provider value={still}>
          <Defs />
          <Scene />
          <Status items={status} />
        </Still.Provider>
      </Ids.Provider>
    </svg>
  )
}
