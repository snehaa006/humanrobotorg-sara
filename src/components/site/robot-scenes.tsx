import { useInView, useReducedMotion } from "motion/react"
import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from "react"
import { G } from "./palette"

/*
  Four short looping scenes, one per kind of robot we study, each starring the
  same glossy white robot: keeping someone company on the sofa, walking in
  through a front door, bringing medicine to a bedside, and serving a guest.
  Drawn in SVG and animated with SMIL; a scene restarts each time it scrolls
  into view and holds a still pose when motion is reduced.
*/

type Pt = readonly [number, number]

/** A looping animation: values over key times (fractions of dur, evenly spaced by default). */
type Loop = { values: string; times?: string; dur: number; begin?: number; linear?: boolean }

const Still = createContext(false)
const Ids = createContext("rs")
const EYE = "#d5fbf3"
const EASE_IO = ".45 0 .55 1"

const even = (n: number) => Array.from({ length: n }, (_, i) => +(i / (n - 1)).toFixed(4)).join(";")

/** A loop from [time, value] keyframes. */
function track(dur: number, frames: [number, number | string][], linear = false): Loop {
  return { dur, linear, times: frames.map(([t]) => t).join(";"), values: frames.map(([, v]) => v).join(";") }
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

/* ---------- The robot ---------- */

type Arm = {
  rotate?: number // at the shoulder; positive swings the hand outward on the left arm, inward on the right
  elbow?: number
  swing?: Loop // shoulder rotation over time
  bend?: Loop // elbow rotation over time
  hold?: ReactNode // drawn upright at the hand
}

function Limb({ side, arm }: { side: -1 | 1; arm: Arm }) {
  const id = useContext(Ids)
  const shell = `url(#${id}-shell)`
  const joint = `url(#${id}-joint)`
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
    <g transform={`translate(${40 * side} -128)`}>
      <g transform={`rotate(${r0})`}>
        {arm.swing && <Tf type="rotate" {...arm.swing} />}
        <rect x="-6.5" y="-2" width="13" height="37" rx="6.5" fill={shell} stroke={G.d200} strokeWidth="0.8" />
        <g transform="translate(0 35)">
          <g transform={`rotate(${e0})`}>
            {arm.bend && <Tf type="rotate" {...arm.bend} />}
            <rect x="-6" y="0" width="12" height="30" rx="6" fill={shell} stroke={G.d200} strokeWidth="0.8" />
            <circle cy="33" r="7.5" fill={joint} />
            {arm.hold && (
              <g transform="translate(0 33)">
                <g transform={`rotate(${-(r0 + e0)})`}>
                  {level && <Tf type="rotate" {...level} />}
                  {arm.hold}
                </g>
              </g>
            )}
          </g>
          <circle r="6.5" fill={joint} />
        </g>
        <circle r="9.5" fill={shell} stroke={G.d200} strokeWidth="0.8" />
      </g>
    </g>
  )
}

type Gait = { left: Loop; right: Loop; bob: Loop }

/**
  A white robot about 206 units tall, standing on (0, 0) and facing us: a
  rounded head with a dark visor and two lit eyes, a slim body, and either
  legs or a gliding base that hovers.
*/
function Bot({
  legs = false,
  gait,
  armL = {},
  armR = {},
  chest,
  badge,
  happy,
  tilt,
}: {
  legs?: boolean
  gait?: Gait
  armL?: Arm
  armR?: Arm
  chest?: ReactNode
  badge?: boolean
  happy?: Loop
  tilt?: Loop
}) {
  const id = useContext(Ids)
  const shell = `url(#${id}-shell)`
  const joint = `url(#${id}-joint)`
  const eyes = happy && { ...happy, values: happy.values.split(";").map((v) => 1 - Number(v)).join(";") }

  return (
    <g>
      <ellipse cx="0" cy="3" rx={legs ? 34 : 40} ry="6.5" fill={G.d900} opacity="0.13" />
      <g>
        {!legs && <Tf type="translate" values="0 0;0 -6;0 0" dur={3.2} />}
        {gait && <Tf type="translate" {...gait.bob} />}

        {legs ? (
          ([-1, 1] as const).map((s) => (
            <g key={s} transform={`translate(${11 * s} -72)`}>
              <g>
                {gait && <Tf type="translate" {...(s < 0 ? gait.left : gait.right)} />}
                <rect x="-7.5" y="0" width="15" height="37" rx="7.5" fill={shell} stroke={G.d200} strokeWidth="0.8" />
                <rect x="-7" y="38" width="14" height="27" rx="7" fill={shell} stroke={G.d200} strokeWidth="0.8" />
                <circle cy="37.5" r="6.5" fill={joint} />
                <rect x="-12.5" y="63" width="25" height="9" rx="4.5" fill={joint} />
              </g>
            </g>
          ))
        ) : (
          <g>
            <ellipse cx="0" cy="6" rx="24" ry="4" fill={G.d300} opacity="0.55" filter={`url(#${id}-blur)`} />
            <path
              d="M-20 -86 C-24 -62 -34 -36 -37 -17 C-38.5 -6 -32 -1 -24 -1 H24 C32 -1 38.5 -6 37 -17 C34 -36 24 -62 20 -86 Z"
              fill={shell}
              stroke={G.d200}
              strokeWidth="0.8"
            />
            <path d="M-34.5 -24 Q0 -17 34.5 -24" stroke={G.d200} strokeWidth="1.2" fill="none" />
            <rect x="-13" y="-52" width="26" height="4" rx="2" fill={G.d400} filter={`url(#${id}-glow)`}>
              <An values="0.55;1;0.55" dur={2.4} />
            </rect>
          </g>
        )}

        <rect x="-21" y="-86" width="42" height="17" rx="7.5" fill={joint} />
        <path
          d="M-35 -128 C-35 -136 -30 -139 -24 -139 H24 C30 -139 35 -136 35 -128 L29 -90 C28 -84 24 -82 18 -82 H-18 C-24 -82 -28 -84 -29 -90 Z"
          fill={shell}
          stroke={G.d200}
          strokeWidth="0.8"
        />
        <path d="M-24 -134 C-14 -137 4 -137 14 -134" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <rect x="-14" y="-126" width="28" height="22" rx="7" fill={G.d800} />
        <g transform="translate(0 -115)">
          {chest ?? (
            <circle r="3.6" fill={G.d300} filter={`url(#${id}-glow)`}>
              <An values="0.5;1;0.5" dur={2} />
            </circle>
          )}
        </g>
        <rect x="-8" y="-148" width="16" height="11" rx="3" fill={joint} />

        {/* The head. */}
        <g>
          {tilt && <Tf type="rotate" pivot={[0, -146]} {...tilt} />}
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={39 * s} cy="-174" r="9.5" fill={shell} stroke={G.d200} strokeWidth="0.8" />
              <circle cx={40 * s} cy="-174" r="4.4" fill={G.d400} filter={`url(#${id}-glow)`} />
            </g>
          ))}
          <rect x="-37" y="-206" width="74" height="62" rx="28" fill={shell} stroke={G.d200} strokeWidth="0.8" />
          <ellipse cx="-13" cy="-198" rx="14" ry="4.5" fill="#fff" transform="rotate(-10 -13 -198)" />
          <rect x="-28" y="-194" width="56" height="38" rx="17" fill={`url(#${id}-visor)`} />
          <path d="M-20 -188 C-12 -191 0 -191.5 8 -190" stroke="#fff" strokeOpacity="0.22" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <g filter={`url(#${id}-glow)`}>
            <g opacity={happy ? 0 : 1}>
              {eyes && <An {...eyes} />}
              {[-11, 11].map((x) => (
                <ellipse key={x} cx={x} cy="-176" rx="5" ry="6.4" fill={EYE}>
                  <An attr="ry" values="6.4;6.4;0.8;6.4" times="0;0.92;0.96;1" dur={4.2} />
                </ellipse>
              ))}
            </g>
            {happy && (
              <g opacity="1" stroke={EYE} strokeWidth="3.2" strokeLinecap="round" fill="none">
                <An {...happy} />
                <path d="M-16 -173 q5 -7.5 10 0" />
                <path d="M6 -173 q5 -7.5 10 0" />
              </g>
            )}
            <path d="M-5 -164 q5 3.6 10 0" stroke={EYE} strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
          {badge && (
            <g transform="translate(0 -206)">
              <circle r="9" fill="#fff" stroke={G.d200} strokeWidth="0.8" />
              <path d="M0 -4.6 V4.6 M-4.6 0 H4.6" stroke={G.d500} strokeWidth="2.6" strokeLinecap="round" />
            </g>
          )}
        </g>

        <Limb side={-1} arm={armL} />
        <Limb side={1} arm={armR} />
      </g>
    </g>
  )
}

/** Keyframes for walking from t0 to t1 (fractions of the loop) in a number of steps. */
function walk(dur: number, t0: number, t1: number, steps: number): Gait {
  const left: [number, string][] = [[0, "0 0"]]
  const right: [number, string][] = [[0, "0 0"]]
  const bob: [number, string][] = [[0, "0 0"]]
  for (let k = 0; k < steps; k++) {
    const a = t0 + ((t1 - t0) * k) / steps
    const m = t0 + ((t1 - t0) * (k + 0.5)) / steps
    for (const f of [left, right, bob]) f.push([a, "0 0"])
    left.push([m, k % 2 ? "0 0" : "0 -9"])
    right.push([m, k % 2 ? "0 -9" : "0 0"])
    bob.push([m, "0 -3"])
  }
  for (const f of [left, right, bob]) f.push([t1, "0 0"], [1, "0 0"])
  return { left: track(dur, left), right: track(dur, right), bob: track(dur, bob) }
}

/* ---------- Shared pieces ---------- */

function Defs() {
  const id = useContext(Ids)
  return (
    <defs>
      <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#f3f7f6" />
        <stop offset="1" stopColor="#cfdcda" />
      </linearGradient>
      <linearGradient id={`${id}-joint`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e4ebea" />
        <stop offset="1" stopColor="#b3c3c1" />
      </linearGradient>
      <linearGradient id={`${id}-visor`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={G.d700} />
        <stop offset="0.75" stopColor={G.d900} />
      </linearGradient>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eaf3f1" />
        <stop offset="1" stopColor="#f7fbfa" />
      </linearGradient>
      <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={G.d100} />
        <stop offset="1" stopColor="#eef5f4" />
      </linearGradient>
      <radialGradient id={`${id}-halo`}>
        <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <filter id={`${id}-glow`} x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="1.8" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </defs>
  )
}

function Room({ halo }: { halo: Pt }) {
  const id = useContext(Ids)
  return (
    <g>
      <rect width="640" height="480" fill={`url(#${id}-wall)`} />
      <circle cx={halo[0]} cy={halo[1]} r="190" fill={`url(#${id}-halo)`} />
      <rect y="384" width="640" height="8" fill="#e3eeec" />
      <rect y="392" width="640" height="88" fill={`url(#${id}-floor)`} />
      <path d="M0 392 H640" stroke={G.d200} strokeWidth="1.2" />
    </g>
  )
}

/** A faceless person in the site's greens; parts are positioned by each scene. */
function Head({ x, y, hair = G.d800, bun = false }: { x: number; y: number; hair?: string; bun?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {bun && <circle cx="0" cy="-22" r="8" fill={hair} />}
      <circle r="19" fill={G.d100} stroke={G.d200} strokeWidth="0.8" />
      <path d="M-19 -2 C-20 -16 -10 -22 0 -22 C11 -22 20 -15 19 -3 C14 -10 6 -12 -2 -11 C-9 -10 -15 -7 -19 -2 Z" fill={hair} />
    </g>
  )
}

function Heart({ size = 1, fill = G.d500 }: { size?: number; fill?: string }) {
  return (
    <path
      transform={`scale(${size})`}
      d="M0 6 L-7 -0.6 A4 4 0 0 1 0 -5.4 A4 4 0 0 1 7 -0.6 Z"
      fill={fill}
      strokeLinejoin="round"
    />
  )
}

function Bubble({ x, y, w, h, tail }: { x: number; y: number; w: number; h: number; tail: -1 | 1 }) {
  const tx = tail < 0 ? x + 18 : x + w - 18
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2.4} fill="#fff" stroke={G.d200} strokeWidth="1.2" />
      <path d={`M${tx - 8} ${y + h - 0.6} L${tx + tail * 4} ${y + h + 12} L${tx + 8} ${y + h - 0.6}`} fill="#fff" stroke={G.d200} strokeWidth="1.2" strokeLinejoin="round" />
      <path d={`M${tx - 7} ${y + h - 0.6} H${tx + 7}`} stroke="#fff" strokeWidth="2.4" />
    </g>
  )
}

function Plant({ x, s = 1 }: { x: number; s?: number }) {
  return (
    <g transform={`translate(${x} 392) scale(${s})`}>
      <g>
        <Tf type="rotate" values="-2;2;-2" dur={5} />
        <path d="M0 -38 C-6 -60 -24 -70 -34 -66 C-30 -54 -16 -42 0 -38 Z" fill={G.d400} />
        <path d="M0 -38 C4 -64 18 -80 30 -78 C30 -62 18 -46 0 -38 Z" fill={G.d500} />
        <path d="M0 -40 C-2 -58 0 -76 4 -90 C10 -76 8 -56 0 -40 Z" fill={G.d300} />
      </g>
      <path d="M-18 -40 H18 L13 0 H-13 Z" fill="#fff" stroke={G.d200} strokeWidth="1" />
      <path d="M-17 -32 H17" stroke={G.d100} strokeWidth="3" />
    </g>
  )
}

/* ---------- 01: Companion & social robots ---------- */

function Companion() {
  const D = 6
  const id = useContext(Ids)
  const robotTalk = track(D, [[0, 0], [0.05, 1], [0.44, 1], [0.49, 0], [1, 0]])
  const personTalk = track(D, [[0, 0], [0.5, 0], [0.55, 1], [0.93, 1], [0.98, 0], [1, 0]])
  const happy = track(D, [[0, 0], [0.5, 0], [0.54, 1], [0.94, 1], [0.98, 0], [1, 0]])
  return (
    <g>
      <Room halo={[330, 250]} />
      {/* A window and a floor lamp. */}
      <g>
        <rect x="74" y="96" width="128" height="156" rx="10" fill="#fff" stroke={G.d200} strokeWidth="5" />
        <rect x="82" y="104" width="112" height="140" rx="5" fill={G.d50} />
        <circle cx="160" cy="138" r="16" fill="#fff" />
        <path d="M138 104 V244 M82 174 H194" stroke={G.d200} strokeWidth="4" />
        <rect x="64" y="250" width="148" height="8" rx="4" fill={G.d200} />
      </g>
      <g>
        <path d="M584 392 V196" stroke={G.d600} strokeWidth="4" />
        <ellipse cx="584" cy="392" rx="20" ry="4" fill={G.d600} />
        <path d="M560 196 L568 160 H600 L608 196 Z" fill={G.d200} />
        <path d="M562 196 L526 330 H642 L606 196 Z" fill="#fff" opacity="0.55" filter={`url(#${id}-blur)`} />
      </g>
      <ellipse cx="270" cy="414" rx="200" ry="20" fill={G.d200} opacity="0.55" />

      {/* The sofa, and someone sitting on it. */}
      <g>
        <rect x="112" y="262" width="250" height="88" rx="24" fill={G.d500} />
        <rect x="102" y="326" width="270" height="48" rx="16" fill={G.d400} />
        <rect x="86" y="296" width="42" height="84" rx="18" fill={G.d600} />
        <rect x="346" y="296" width="42" height="84" rx="18" fill={G.d600} />
        <rect x="112" y="378" width="10" height="14" rx="3" fill={G.d800} />
        <rect x="352" y="378" width="10" height="14" rx="3" fill={G.d800} />
        <rect x="140" y="292" width="56" height="40" rx="14" fill={G.d300} />
      </g>
      <g>
        <rect x="226" y="266" width="60" height="74" rx="24" fill={G.d700} />
        <rect x="226" y="322" width="64" height="24" rx="11" fill={G.d800} />
        <rect x="236" y="336" width="17" height="50" rx="8" fill={G.d800} />
        <rect x="262" y="336" width="17" height="50" rx="8" fill={G.d800} />
        <ellipse cx="243" cy="388" rx="12" ry="5" fill={G.d900} />
        <ellipse cx="272" cy="388" rx="12" ry="5" fill={G.d900} />
        <rect x="216" y="280" width="13" height="44" rx="6.5" fill={G.d700} transform="rotate(14 222 282)" />
        <Head x={256} y={244} hair={G.d300} bun />
        {/* Waving back at the robot. */}
        <g transform="translate(282 280)">
          <g transform="rotate(-24)">
            <Tf type="rotate" {...track(D, [[0, -24], [0.52, -24], [0.6, -150], [0.68, -128], [0.76, -150], [0.84, -128], [0.92, -24], [1, -24]])} />
            <rect x="-6.5" y="0" width="13" height="42" rx="6.5" fill={G.d700} />
            <circle cy="44" r="7" fill={G.d100} stroke={G.d200} strokeWidth="0.8" />
          </g>
        </g>
      </g>

      {/* The companion robot, hovering beside the sofa. */}
      <g transform="translate(476 398) scale(0.82)">
        <Bot
          armL={{
            rotate: 8,
            elbow: -10,
            swing: track(D, [[0, 8], [0.06, 128], [0.13, 104], [0.2, 128], [0.27, 104], [0.34, 128], [0.42, 8], [1, 8]]),
            bend: track(D, [[0, -10], [0.06, 18], [0.13, 30], [0.2, 18], [0.27, 30], [0.34, 18], [0.42, -10], [1, -10]]),
          }}
          tilt={track(D, [[0, 0], [0.25, -7], [0.5, 0], [0.75, 6], [1, 0]])}
          happy={happy}
          chest={
            <g>
              <Tf type="scale" values="1;1.25;1;1.12;1" dur={1.1} />
              <Heart size={0.95} fill={G.d300} />
            </g>
          }
        />
      </g>

      {/* What they say to each other. */}
      <g opacity="1">
        <An {...robotTalk} />
        <Bubble x={430} y={92} w={104} h={50} tail={-1} />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={462 + k * 20} cy="117" r="5" fill={G.d400}>
            <Tf type="translate" values="0 0;0 -6;0 0" dur={0.9} begin={-k * 0.15} />
          </circle>
        ))}
      </g>
      <g opacity="0">
        <An {...personTalk} />
        <Bubble x={176} y={150} w={92} h={50} tail={1} />
        <g transform="translate(222 175)">
          <g>
            <Tf type="scale" values="1;1.2;1" dur={0.8} />
            <Heart size={1.5} />
          </g>
        </g>
      </g>

      {/* Hearts drifting up between them. */}
      {[0, 1, 2].map((k) => (
        <g key={k} transform="translate(372 300)" opacity="0">
          <Tf type="translate" values={`372 300;${360 + k * 14} 170`} dur={3} begin={-k} linear />
          <An values="0;0.9;0" dur={3} begin={-k} />
          <Heart size={0.8 + (k % 2) * 0.3} fill={k % 2 ? G.d300 : G.d400} />
        </g>
      ))}
    </g>
  )
}

/* ---------- 02: Humanoids entering homes and workplaces ---------- */

function Arrival() {
  const D = 8
  const id = useContext(Ids)
  const steps = walk(D, 0.14, 0.56, 6)
  const sway = (s: number) =>
    track(D, [[0, 8 * -s], [0.14, 8 * -s], [0.25, 14 * -s], [0.35, 2 * -s], [0.45, 14 * -s], [0.56, 8 * -s], [1, 8 * -s]])
  const on = track(D, [[0, 0], [0.54, 0], [0.6, 1], [0.9, 1], [0.95, 0], [1, 0]])
  return (
    <g>
      <Room halo={[320, 250]} />
      {/* Pictures on the wall. */}
      <g>
        <rect x="214" y="124" width="64" height="80" rx="6" fill="#fff" stroke={G.d200} strokeWidth="4" />
        <path d="M222 192 L238 168 L250 182 L258 172 L270 192 Z" fill={G.d300} />
        <circle cx="258" cy="148" r="7" fill={G.d200} />
        <rect x="290" y="150" width="46" height="54" rx="6" fill="#fff" stroke={G.d200} strokeWidth="4" />
        <circle cx="313" cy="177" r="11" fill={G.d100} />
      </g>

      {/* A desk with a screen that wakes when the robot arrives. */}
      <g>
        <path d="M514 0 V82" stroke={G.d600} strokeWidth="2" />
        <path d="M490 100 Q514 74 538 100 Z" fill={G.d600} />
        <path d="M492 98 L446 232 H582 L536 98 Z" fill="#fff" opacity="0" filter={`url(#${id}-blur)`}>
          <An {...on} values={on.values.split(";").map((v) => +v * 0.7).join(";")} />
        </path>
        <circle cx="514" cy="102" r="5" fill={G.d50}>
          <An attr="fill" {...on} values={on.values.split(";").map((v) => (v === "1" ? "#ffffff" : G.d200)).join(";")} />
        </circle>
        <rect x="430" y="314" width="176" height="12" rx="4" fill={G.d600} />
        <rect x="442" y="326" width="8" height="66" fill={G.d700} />
        <rect x="586" y="326" width="8" height="66" fill={G.d700} />
        <rect x="474" y="232" width="98" height="66" rx="7" fill={G.d800} />
        <rect x="518" y="298" width="10" height="16" fill={G.d700} />
        <rect x="500" y="312" width="46" height="4" rx="2" fill={G.d700} />
        <g opacity="0">
          <An {...on} />
          <rect x="479" y="237" width="88" height="56" rx="4" fill={G.d600} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={489 + k * 18} y={252 + (3 - k) * 7} width="10" height={32 - (3 - k) * 7} rx="2" fill={k === 3 ? G.d100 : G.d300} />
          ))}
        </g>
        <rect x="380" y="300" width="44" height="12" rx="6" fill={G.d500} />
        <rect x="398" y="312" width="8" height="70" fill={G.d700} />
        <rect x="384" y="250" width="12" height="56" rx="6" fill={G.d500} />
      </g>

      <Plant x={250} s={0.9} />

      {/* The front door, opening inward. */}
      <g>
        <rect x="64" y="196" width="112" height="196" rx="4" fill={G.d200} />
        <rect x="72" y="204" width="96" height="188" fill="#fff" />
        <path d="M72 392 L168 392 L210 430 L30 430 Z" fill="#fff" opacity="0.6">
          <An values="0;0.6;0.6;0" times="0;0.1;0.88;0.96" dur={D} />
        </path>
        <rect x="80" y="388" width="80" height="6" rx="3" fill={G.d300} />
        <g transform="translate(72 204)">
          <g>
            <Tf type="scale" {...track(D, [[0, "1 1"], [0.1, "0.16 1"], [0.88, "0.16 1"], [0.97, "1 1"], [1, "1 1"]])} />
            <rect width="96" height="188" fill={G.d500} />
            <rect x="12" y="14" width="72" height="70" rx="4" fill={G.d400} />
            <rect x="12" y="100" width="72" height="74" rx="4" fill={G.d400} />
            <circle cx="80" cy="100" r="5" fill={G.d100} />
          </g>
        </g>
      </g>

      {/* The robot steps in, walks to the room, and waves. */}
      <g opacity="1">
        <An values="0;0;1;1;0;0" times="0;0.08;0.15;0.86;0.92;1" dur={D} />
        <g transform="translate(318 396)">
          <Tf type="translate" {...track(D, [[0, "120 396"], [0.14, "120 396"], [0.56, "318 396"], [0.92, "318 396"], [1, "120 396"]], true)} />
          <g transform="scale(0.86)">
            <Bot
              legs
              gait={steps}
              armL={{ swing: sway(-1) }}
              armR={{
                swing: track(D, [[0, -8], [0.14, -8], [0.25, -14], [0.35, -2], [0.45, -14], [0.56, -8], [0.6, -150], [0.65, -126], [0.7, -150], [0.75, -126], [0.8, -150], [0.86, -8], [1, -8]]),
                bend: track(D, [[0, 10], [0.56, 10], [0.6, -18], [0.65, -30], [0.7, -18], [0.75, -30], [0.8, -18], [0.86, 10], [1, 10]]),
              }}
              happy={track(D, [[0, 0], [0.58, 0], [0.62, 1], [0.84, 1], [0.88, 0], [1, 0]])}
            />
          </g>
        </g>
      </g>
    </g>
  )
}

/* ---------- 03: Care & healthcare robots ---------- */

function Care() {
  const D = 6
  const reach = track(D, [[0, 12], [0.12, 12], [0.32, 74], [0.7, 74], [0.88, 12], [1, 12]])
  const fold = track(D, [[0, -12], [0.12, -12], [0.32, -26], [0.7, -26], [0.88, -12], [1, -12]])
  const served = track(D, [[0, 0], [0.34, 0], [0.4, 1], [0.72, 1], [0.78, 0], [1, 0]])
  // Five beats, 54 apart; sliding left by one beat per loop keeps it seamless.
  const trace =
    "M0 34 " + [0, 54, 108, 162, 216].map((x) => `H${x + 22} L${x + 26} 18 L${x + 31} 52 L${x + 36} 26 L${x + 40} 34`).join(" ") + " H270"
  const id = useContext(Ids)
  return (
    <g>
      <Room halo={[300, 240]} />
      {/* A window behind the bed. */}
      <g>
        <rect x="84" y="92" width="150" height="120" rx="10" fill="#fff" stroke={G.d200} strokeWidth="5" />
        <rect x="92" y="100" width="134" height="104" rx="5" fill={G.d50} />
        {[0, 1, 2, 3, 4].map((k) => (
          <path key={k} d={`M92 ${112 + k * 18} H226`} stroke={G.d100} strokeWidth="5" />
        ))}
      </g>

      {/* The vitals monitor, its trace sweeping across. */}
      <g>
        <path d="M546 392 V300" stroke={G.d600} strokeWidth="5" />
        <path d="M520 392 H572" stroke={G.d600} strokeWidth="5" strokeLinecap="round" />
        <rect x="478" y="196" width="140" height="104" rx="12" fill={G.d900} />
        <clipPath id={`${id}-screen`}>
          <rect x="488" y="206" width="120" height="84" rx="6" />
        </clipPath>
        <rect x="488" y="206" width="120" height="84" rx="6" fill={G.d800} />
        <g clipPath={`url(#${id}-screen)`}>
          <g transform="translate(488 224)">
            <Tf type="translate" values="488 224;434 224" dur={1.1} linear />
            <path d={trace} stroke={G.d300} strokeWidth="2.4" fill="none" strokeLinejoin="round" filter={`url(#${id}-glow)`} />
          </g>
        </g>
        <g transform="translate(502 280)">
          <g>
            <Tf type="scale" values="1;1.3;1;1.15;1" dur={1.1} />
            <Heart size={0.9} fill={G.d400} />
          </g>
        </g>
        <text x="598" y="285" textAnchor="end" fill={G.d200} fontFamily="var(--font-mono)" fontSize="14" fontWeight="600">
          72
        </text>
      </g>

      {/* The robot, standing behind the bed. */}
      <g transform="translate(332 374) scale(0.9)">
        <Bot
          badge
          tilt={track(D, [[0, 0], [0.14, 0], [0.32, -8], [0.7, -8], [0.88, 0], [1, 0]])}
          happy={served}
          chest={
            <g>
              <Tf type="scale" values="1;1.25;1;1.12;1" dur={1.1} />
              <Heart size={0.9} fill={G.d300} />
            </g>
          }
          armL={{
            rotate: 12,
            elbow: -12,
            swing: reach,
            bend: fold,
            hold: (
              <g transform="translate(0 -6)">
                <rect x="-24" y="0" width="48" height="5" rx="2.5" fill={`url(#${id}-joint)`} />
                <path d="M-16 0 V-14 C-16 -16 -14 -17 -12 -17 H-4 C-2 -17 0 -16 0 -14 V0 Z" fill="#fff" stroke={G.d300} strokeWidth="1" />
                <rect x="-14" y="-12" width="12" height="5" fill={G.d200} />
                <ellipse cx="10" cy="-3.5" rx="5" ry="3" fill={G.d400} />
                <ellipse cx="18" cy="-3" rx="3.4" ry="2.4" fill="#fff" stroke={G.d300} strokeWidth="0.8" />
              </g>
            ),
          }}
        />
      </g>

      {/* The bed and the patient in it. */}
      <g>
        <rect x="56" y="244" width="20" height="148" rx="8" fill={G.d300} />
        <rect x="410" y="296" width="16" height="96" rx="7" fill={G.d300} />
        <rect x="64" y="340" width="356" height="18" rx="6" fill={G.d400} />
        <rect x="70" y="316" width="346" height="30" rx="12" fill="#fff" stroke={G.d200} strokeWidth="1" />
        <rect x="84" y="290" width="76" height="32" rx="15" fill="#fff" stroke={G.d200} strokeWidth="1" />
        <Head x={124} y={290} hair={G.d700} />
        <path d="M150 314 C150 300 170 294 196 294 H402 C412 294 416 302 416 312 V332 H150 Z" fill={G.d400} />
        <path d="M150 314 C150 300 170 294 196 294 H222 V332 H150 Z" fill={G.d300} />
        <rect x="196" y="300" width="70" height="12" rx="6" fill={G.d100} transform="rotate(-6 196 306)" />
        {[96, 392].map((x) => (
          <circle key={x} cx={x} cy="380" r="9" fill={G.d600} stroke={G.d300} strokeWidth="3" />
        ))}
      </g>

      {/* Thanks from the bed. */}
      <g opacity="0">
        <An {...served} />
        <Bubble x={92} y={176} w={70} h={44} tail={1} />
        <g transform="translate(127 198)">
          <g>
            <Tf type="scale" values="1;1.2;1" dur={0.8} />
            <Heart size={1.3} />
          </g>
        </g>
      </g>
    </g>
  )
}

/* ---------- 04: Hospitality & service robots ---------- */

function Service() {
  const D = 7
  const id = useContext(Ids)
  const lid = track(D, [[0, "0 0"], [0.32, "0 0"], [0.4, "-6 -34"], [0.7, "-6 -34"], [0.76, "0 0"], [1, "0 0"]])
  const open = track(D, [[0, 0], [0.38, 0], [0.44, 1], [0.68, 1], [0.72, 0], [1, 0]])
  const praise = track(D, [[0, 0], [0.44, 0], [0.5, 1], [0.74, 1], [0.8, 0], [1, 0]])
  const ring = track(D, [[0, 0], [0.02, 1], [0.1, 0], [1, 0]])
  return (
    <g>
      <Room halo={[300, 230]} />
      {/* Panelled wall and two pendant lights. */}
      <g>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <rect key={k} x={40 + k * 96} y="236" width="80" height="140" rx="6" fill="none" stroke={G.d100} strokeWidth="3" />
        ))}
        {[190, 470].map((x) => (
          <g key={x}>
            <path d={`M${x} 0 V70`} stroke={G.d600} strokeWidth="2" />
            <path d={`M${x - 26} 98 Q${x} 58 ${x + 26} 98 Z`} fill={G.d600} />
            <path d={`M${x - 22} 98 L${x - 70} 250 H${x + 70} L${x + 22} 98 Z`} fill="#fff" opacity="0.5" filter={`url(#${id}-blur)`} />
            <circle cx={x} cy="99" r="5" fill="#fff" />
          </g>
        ))}
      </g>
      <Plant x={52} s={1.1} />

      {/* The guest at a table, ringing for service. */}
      <g>
        <rect x="88" y="250" width="58" height="96" rx="18" fill={G.d300} />
        <rect x="96" y="268" width="56" height="72" rx="22" fill={G.d700} />
        <rect x="100" y="324" width="70" height="22" rx="10" fill={G.d800} />
        <rect x="150" y="332" width="16" height="54" rx="8" fill={G.d800} />
        <ellipse cx="164" cy="388" rx="12" ry="5" fill={G.d900} />
        <rect x="100" y="346" width="8" height="46" fill={G.d500} />
        <Head x={124} y={246} hair={G.d800} />
        <g transform="translate(148 282)">
          <g transform="rotate(-50)">
            <Tf type="rotate" {...track(D, [[0, -60], [0.06, -50], [0.44, -50], [0.5, -150], [0.74, -150], [0.8, -50], [1, -60]])} />
            <rect x="-6.5" y="0" width="13" height="40" rx="6.5" fill={G.d700} />
            <circle cy="42" r="7" fill={G.d100} stroke={G.d200} strokeWidth="0.8" />
          </g>
        </g>
      </g>
      <g>
        <ellipse cx="238" cy="330" rx="84" ry="14" fill={G.d500} />
        <rect x="232" y="336" width="12" height="54" fill={G.d600} />
        <ellipse cx="238" cy="391" rx="38" ry="5" fill={G.d700} />
        <ellipse cx="238" cy="326" rx="84" ry="12" fill={G.d400} />
        <g transform="translate(206 322)">
          <path d="M-10 0 A10 10 0 0 1 10 0 Z" fill={G.d200} />
          <rect x="-13" y="-1" width="26" height="4" rx="2" fill={G.d300} />
          <circle cy="-11" r="2.4" fill={G.d300} />
          <g opacity="0" stroke={G.d400} strokeWidth="2" fill="none" strokeLinecap="round">
            <An {...ring} />
            <path d="M-18 -14 Q-22 -6 -18 2" />
            <path d="M18 -14 Q22 -6 18 2" />
            <path d="M-25 -18 Q-31 -6 -25 6" />
            <path d="M25 -18 Q31 -6 25 6" />
          </g>
        </g>
      </g>

      {/* Five stars from the guest. */}
      <g opacity="0">
        <An {...praise} />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k} transform={`translate(${78 + k * 24} 184)`}>
            <g>
              <Tf type="scale" {...track(D, [[0, 0.2], [0.44 + k * 0.02, 0.2], [0.49 + k * 0.02, 1.3], [0.53 + k * 0.02, 1], [0.76, 1], [0.8, 0.2], [1, 0.2]])} />
              <path d="M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.6 8 L0 4.6 L-5.6 8 L-4 1.6 L-9 -2.6 L-2.6 -3 Z" fill={G.d400} />
            </g>
          </g>
        ))}
      </g>

      {/* The robot glides in with the dish, lifts the cover, and glides out. */}
      <g transform="translate(436 400)">
        <Tf type="translate" {...track(D, [[0, "720 400"], [0.06, "720 400"], [0.28, "436 400"], [0.8, "436 400"], [1, "720 400"]])} />
        <g transform="scale(0.92)">
          <Bot
            happy={praise}
            tilt={track(D, [[0, 0], [0.3, 0], [0.4, -6], [0.74, -6], [0.82, 0], [1, 0]])}
            armL={{
              rotate: 70,
              elbow: 110,
              hold: (
                <g transform="translate(0 -6)">
                  <rect x="-40" y="-4" width="80" height="6" rx="3" fill={`url(#${id}-joint)`} />
                  <ellipse cx="0" cy="-5" rx="30" ry="5" fill="#fff" stroke={G.d200} strokeWidth="1" />
                  <g opacity="0">
                    <An {...open} />
                    <circle cx="-8" cy="-9" r="7" fill={G.d400} />
                    <circle cx="6" cy="-9" r="6" fill={G.d500} />
                    <path d="M-2 -14 C2 -20 10 -20 12 -16 C8 -14 4 -13 -2 -14 Z" fill={G.d300} />
                    {[-12, 0, 12].map((x, k) => (
                      <path key={x} d={`M${x} -22 c-4 -6 4 -10 0 -16 c-4 -6 4 -10 0 -16`} stroke={G.d200} strokeWidth="2.2" fill="none" strokeLinecap="round">
                        <Tf type="translate" values="0 4;0 -8" dur={1.6} begin={-k * 0.5} linear />
                        <An values="0;1;0" dur={1.6} begin={-k * 0.5} />
                      </path>
                    ))}
                  </g>
                  <g>
                    <Tf type="translate" {...lid} />
                    <path d="M-27 -6 C-27 -24 -14 -34 0 -34 C14 -34 27 -24 27 -6 Z" fill={`url(#${id}-shell)`} stroke={G.d200} strokeWidth="1" />
                    <path d="M-18 -14 C-16 -22 -10 -27 -3 -28" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
                    <circle cy="-37" r="4.5" fill={`url(#${id}-joint)`} />
                  </g>
                </g>
              ),
            }}
          />
        </g>
      </g>
    </g>
  )
}

const SCENES = [Companion, Arrival, Care, Service]

/** The scene for use case `index`, filling its box. */
export function RobotScene({ index, className }: { index: number; className?: string }) {
  const id = `rs${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const still = !!useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const seen = useInView(ref, { amount: 0.4 })
  const Scene = SCENES[index % SCENES.length]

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
          <Scene />
        </Still.Provider>
      </Ids.Provider>
    </svg>
  )
}
