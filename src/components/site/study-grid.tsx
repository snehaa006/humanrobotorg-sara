import { motion, useReducedMotion } from "motion/react"
import { useId, useRef, type ReactNode } from "react"
import { Link } from "react-router"
import { Arrow, EASE, Reveal } from "@/components/site/motion"
import type { Study } from "@/data/studies"
import { cn } from "@/lib/utils"
import { G } from "./palette"
import { useSvgPlay } from "./use-svg-play"

const INK = "#13201f"
const SKIN = "#f1c4ad"
const EYE = "#8ff5e6"
const SPLINE = ".45 0 .55 1"

type Art = { still: boolean; u: (name: string) => string }

/** Bobs its children up and down, slowly; still when motion is reduced. */
function Float({ still, dy = 4, dur = 5, begin = 0, children }: { still: boolean; dy?: number; dur?: number; begin?: number; children: ReactNode }) {
  return (
    <g>
      {!still && (
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`0 0;0 ${-dy};0 0`}
          keyTimes="0;0.5;1"
          calcMode="spline"
          keySplines={`${SPLINE};${SPLINE}`}
          dur={`${dur}s`}
          begin={`${-begin}s`}
          repeatCount="indefinite"
        />
      )}
      {children}
    </g>
  )
}

/** Pops its children in at a point, holds, and lets them go, on a loop. */
function Pop({ still, at, dur, from, to, children }: { still: boolean; at: [number, number]; dur: number; from: number; to: number; children: ReactNode }) {
  const t = [0, from, from + 0.06, from + 0.1, to, to + 0.06, 1].map((n) => +n.toFixed(3)).join(";")
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <g>
        {!still && (
          <animateTransform
            attributeName="transform"
            type="scale"
            values="0;0;1.18;1;1;0;0"
            keyTimes={t}
            calcMode="spline"
            keySplines={Array(6).fill(SPLINE).join(";")}
            dur={`${dur}s`}
            repeatCount="indefinite"
          />
        )}
        {children}
      </g>
    </g>
  )
}

/* ---------- Isometric helpers ---------- */

type Iso = (x: number, y: number, z?: number) => string
const iso =
  (ox: number, oy: number): Iso =>
  (x, y, z = 0) =>
    `${(ox + (x - y) * 0.866).toFixed(1)},${(oy + (x + y) * 0.5 - z).toFixed(1)}`

function Box({ P, x, y, w, d, h, top, left, right }: { P: Iso; x: number; y: number; w: number; d: number; h: number; top: string; left: string; right: string }) {
  return (
    <g>
      <polygon points={[P(x, y + d), P(x + w, y + d), P(x + w, y + d, h), P(x, y + d, h)].join(" ")} fill={left} />
      <polygon points={[P(x + w, y), P(x + w, y + d), P(x + w, y + d, h), P(x + w, y, h)].join(" ")} fill={right} />
      <polygon points={[P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)].join(" ")} fill={top} />
    </g>
  )
}

/** A small standing person whose feet are at (x, y). */
function Person({ x, y, shirt }: { x: number; y: number; shirt: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="6" ry="2.4" fill={INK} opacity="0.12" />
      <rect x="-4.5" y="-17" width="9" height="16" rx="4.5" fill={shirt} />
      <circle cy="-21.5" r="4.4" fill={SKIN} />
      <path d="M-4.4 -22.5 C-4.4 -26.5 -2 -27 0 -27 C2.5 -27 4.4 -26 4.4 -22.5 C2.5 -24 -1.5 -24.4 -4.4 -22.5 Z" fill={G.d800} />
    </g>
  )
}

/** A tiny white robot whose base is at (0, 0). */
function TinyBot() {
  return (
    <g>
      <ellipse rx="8" ry="3" fill={G.d400} opacity="0.35" />
      <rect x="-6" y="-17" width="12" height="15" rx="6" fill="#fff" stroke={G.d200} strokeWidth="0.8" />
      <rect x="-6.5" y="-29" width="13" height="11" rx="5.5" fill="#fff" stroke={G.d200} strokeWidth="0.8" />
      <rect x="-4.6" y="-26.6" width="9.2" height="5.4" rx="2.7" fill={INK} />
      <circle cx="-2" cy="-23.9" r="1.1" fill={EYE} />
      <circle cx="2" cy="-23.9" r="1.1" fill={EYE} />
      <circle cy="-10" r="1.6" fill={G.d400} />
    </g>
  )
}

/* ---------- The four drawings ---------- */

/** 01: a conversation, with a reply being typed and the call's length. */
function Talk({ still, u }: Art) {
  return (
    <>
      <circle cx="120" cy="104" r="84" fill={u("glow")} />
      <Float still={still} begin={0}>
        <g filter={u("shadow")}>
          <rect x="22" y="44" width="146" height="58" rx="18" fill="#fff" />
          <path d="M40 98 L32 116 L58 100 Z" fill="#fff" />
        </g>
        <circle cx="48" cy="73" r="14" fill={G.d100} />
        <circle cx="48" cy="69" r="4.6" fill={SKIN} />
        <path d="M39.5 82 a8.5 7.5 0 0 1 17 0" fill={G.d500} />
        <rect x="70" y="62" width="78" height="8" rx="4" fill={G.d200} />
        <rect x="70" y="77" width="52" height="8" rx="4" fill={G.d100} />
      </Float>
      <Float still={still} begin={2.5}>
        <g filter={u("shadow")}>
          <rect x="74" y="118" width="144" height="54" rx="18" fill={u("teal")} />
          <path d="M200 168 L210 186 L182 170 Z" fill={G.d600} />
        </g>
        {[130, 146, 162].map((x, k) => (
          <circle key={x} cx={x} cy="145" r="5" fill="#fff" opacity="0.5">
            {!still && (
              <>
                <animate attributeName="opacity" values="0.4;1;0.4" dur="1.2s" begin={`${-1.2 + k * 0.2}s`} repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="1.2s" begin={`${-1.2 + k * 0.2}s`} repeatCount="indefinite" />
              </>
            )}
          </circle>
        ))}
      </Float>
      <Float still={still} begin={1.2} dy={3}>
        <g filter={u("shadow")}>
          <rect x="146" y="12" width="78" height="28" rx="14" fill="#fff" />
        </g>
        <circle cx="163" cy="26" r="6.5" fill="none" stroke={G.d500} strokeWidth="1.6" />
        <path d="M163 22.4 V26 L165.6 27.6" fill="none" stroke={G.d500} strokeWidth="1.6" strokeLinecap="round" />
        <text x="175" y="30.2" fontSize="11.5" fontWeight="600" fill={INK} fontFamily="var(--font-sans)">
          30 min
        </text>
      </Float>
    </>
  )
}

/** 02: the robot shown on a video, people reacting to it, and responses adding up by group. */
function Screen({ still, u }: Art) {
  const D = 4.8
  const people: [number, string, ReactNode][] = [
    [46, G.d500, <path key="h" d="M0 3.4 L-4 -0.4 A2.3 2.3 0 0 1 0 -3 A2.3 2.3 0 0 1 4 -0.4 Z" fill="#f2937e" />],
    [84, G.d700, <path key="c" d="M-3.4 0.2 L-1 2.6 L3.6 -2.2" fill="none" stroke={G.d500} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />],
    [
      122,
      G.d400,
      <text key="q" y="3.6" textAnchor="middle" fontSize="10" fontWeight="700" fill={G.d700} fontFamily="var(--font-sans)">
        ?
      </text>,
    ],
  ]
  const bars = [0.55, 0.8, 0.4, 0.95, 0.65, 0.75, 0.5]
  return (
    <>
      <circle cx="110" cy="96" r="84" fill={u("glow")} />
      <Float still={still} dy={3}>
        <g filter={u("shadow")}>
          <rect x="14" y="24" width="160" height="104" rx="16" fill={u("screen")} />
        </g>
        <rect x="14.5" y="24.5" width="159" height="103" rx="15.5" fill="none" stroke="#fff" strokeOpacity="0.8" />
        {/* The robot on screen, waving. */}
        <ellipse cx="94" cy="106" rx="20" ry="4" fill={G.d500} opacity="0.25" />
        <rect x="80" y="74" width="28" height="30" rx="11" fill="#fff" />
        <rect x="78" y="44" width="32" height="27" rx="13" fill="#fff" />
        <rect x="82.5" y="50" width="23" height="13" rx="6.5" fill={INK} />
        <circle cx="89" cy="56.5" r="2" fill={EYE} />
        <circle cx="99" cy="56.5" r="2" fill={EYE} />
        <circle cx="94" cy="87" r="2.8" fill={G.d400} />
        <g transform="translate(108 78)">
          <g>
            {!still && <animateTransform attributeName="transform" type="rotate" values="-20;-60;-20" dur="1.6s" repeatCount="indefinite" />}
            <rect x="-3.5" y="-2" width="7" height="18" rx="3.5" fill="#fff" />
          </g>
        </g>
        {/* Play badge and the scrubber. */}
        <circle cx="34" cy="42" r="9.5" fill="#fff" fillOpacity="0.92" />
        <path d="M31 37.5 V46.5 L38.6 42 Z" fill={G.d600} />
        <line x1="30" y1="116" x2="158" y2="116" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
        <line x1="30" y1="116" x2="100" y2="116" stroke="#fff" strokeWidth="3" strokeLinecap="round">
          {!still && <animate attributeName="x2" values="30;158" dur={`${D}s`} repeatCount="indefinite" />}
        </line>
        <circle cx="100" cy="116" r="4.4" fill="#fff">
          {!still && <animate attributeName="cx" values="30;158" dur={`${D}s`} repeatCount="indefinite" />}
        </circle>
      </Float>
      {/* The people watching, each reacting in turn. */}
      {people.map(([y, shirt, icon], k) => (
        <g key={y}>
          <g filter={u("shadow")}>
            <circle cx="198" cy={y} r="17" fill="#fff" />
          </g>
          <circle cx="198" cy={y} r="13.5" fill={G.d50} />
          <circle cx="198" cy={y - 3.5} r="4.8" fill={SKIN} />
          <path d={`M189.5 ${y + 10} a8.5 7.5 0 0 1 17 0`} fill={shirt} />
          <Pop still={still} at={[214, y - 13]} dur={D} from={0.1 + k * 0.22} to={0.9}>
            <g filter={u("shadow")}>
              <circle r="8.5" fill="#fff" />
            </g>
            {icon}
          </Pop>
        </g>
      ))}
      {/* Responses by group, building up. */}
      <Float still={still} dy={3} begin={2}>
        <g filter={u("shadow")}>
          <rect x="30" y="144" width="150" height="46" rx="13" fill="#fff" />
        </g>
        <rect x="42" y="155" width="34" height="5" rx="2.5" fill={G.d200} />
        <rect x="42" y="166" width="22" height="5" rx="2.5" fill={G.d100} />
        {bars.map((f, k) => (
          <g key={k} transform={`translate(${96 + k * 11} 181)`}>
            <g transform={`scale(1 ${f})`}>
              {!still && (
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  values={`1 ${f * 0.35};1 ${f};1 ${f};1 ${f * 0.35}`}
                  keyTimes="0;0.35;0.85;1"
                  calcMode="spline"
                  keySplines={`${SPLINE};${SPLINE};${SPLINE}`}
                  dur={`${D}s`}
                  begin={`${-k * 0.12}s`}
                  repeatCount="indefinite"
                />
              )}
              <rect x="-3.5" y="-26" width="7" height="26" rx="2.5" fill={k === 3 ? G.d500 : G.d300} />
            </g>
          </g>
        ))}
      </Float>
    </>
  )
}

/** 03: a simulated room on a floating tile, with a robot doing its rounds among people. */
function Room({ still, u }: Art) {
  const P = iso(120, 74)
  const loop = `M${P(30, 30)} L${P(72, 30)} L${P(72, 72)} L${P(30, 72)} Z`
  const grid = [20, 40, 60, 80]
  return (
    <>
      <ellipse cx="120" cy="178" rx="84" ry="14" fill={INK} opacity="0.08" />
      <circle cx="120" cy="104" r="84" fill={u("glow")} />
      {/* Dashed glass walls: the room is a simulation. */}
      <polygon points={[P(0, 0), P(0, 100), P(0, 100, 58), P(0, 0, 58)].join(" ")} fill="#fff" fillOpacity="0.55" stroke={G.d400} strokeDasharray="4 3" />
      <polygon points={[P(0, 0), P(100, 0), P(100, 0, 58), P(0, 0, 58)].join(" ")} fill="#fff" fillOpacity="0.4" stroke={G.d400} strokeDasharray="4 3" />
      {/* The floor tile. */}
      <polygon points={[P(0, 100), P(100, 100), P(100, 100, -9), P(0, 100, -9)].join(" ")} fill={G.d200} />
      <polygon points={[P(100, 0), P(100, 100), P(100, 100, -9), P(100, 0, -9)].join(" ")} fill={G.d300} />
      <polygon points={[P(0, 0), P(100, 0), P(100, 100), P(0, 100)].join(" ")} fill={u("floor")} />
      <g stroke={G.d200} strokeWidth="0.7">
        {grid.map((g) => (
          <path key={`a${g}`} d={`M${P(g, 0)} L${P(g, 100)}`} />
        ))}
        {grid.map((g) => (
          <path key={`b${g}`} d={`M${P(0, g)} L${P(100, g)}`} />
        ))}
      </g>
      <path d={loop} fill="none" stroke={G.d400} strokeWidth="1.3" strokeDasharray="3 4" strokeLinejoin="round" />
      {/* A bed in the back corner and a side table at the front. */}
      <Box P={P} x={70} y={4} w={26} h={9} d={20} top="#fff" left={G.d100} right={G.d200} />
      <Box P={P} x={88} y={6} w={8} h={13} d={16} top={G.d50} left={G.d100} right={G.d200} />
      <Box P={P} x={6} y={78} w={14} h={12} d={14} top="#fff" left={G.d100} right={G.d200} />
      <Person x={120} y={127} shirt={G.d500} />
      <Person x={150} y={146} shirt={G.d700} />
      {still ? (
        <g transform="translate(146 110)">
          <TinyBot />
        </g>
      ) : (
        <g>
          <animateMotion path={loop} dur="7s" repeatCount="indefinite" />
          <TinyBot />
        </g>
      )}
      <Float still={still} dy={3}>
        <g filter={u("shadow")}>
          <rect x="12" y="14" width="88" height="28" rx="14" fill="#fff" />
        </g>
        <circle cx="27" cy="28" r="4" fill={G.d500}>
          {!still && <animate attributeName="opacity" values="1;0.25;1" dur="1.6s" repeatCount="indefinite" />}
        </circle>
        <text x="37" y="32" fontSize="11.5" fontWeight="600" fill={INK} fontFamily="var(--font-sans)">
          Simulated
        </text>
      </Float>
    </>
  )
}

/** 04: real places on a solid tile, each sending live readings up to a dashboard. */
function Field({ still, u }: Art) {
  const P = iso(124, 84)
  const pt = (x: number, y: number, z: number) => P(x, y, z).split(",").map(Number) as [number, number]
  const pins: [number, number][] = [pt(22, 20, 34), pt(70, 19, 60), pt(72, 76, 30)]
  return (
    <>
      <ellipse cx="124" cy="190" rx="84" ry="10" fill={INK} opacity="0.08" />
      <circle cx="124" cy="112" r="84" fill={u("glow")} />
      {/* The ground tile, with a road across it. */}
      <polygon points={[P(0, 100), P(100, 100), P(100, 100, -9), P(0, 100, -9)].join(" ")} fill={G.d300} />
      <polygon points={[P(100, 0), P(100, 100), P(100, 100, -9), P(100, 0, -9)].join(" ")} fill={G.d400} />
      <polygon points={[P(0, 0), P(100, 0), P(100, 100), P(0, 100)].join(" ")} fill={u("ground")} />
      <polygon points={[P(0, 46), P(100, 46), P(100, 56), P(0, 56)].join(" ")} fill="#fff" fillOpacity="0.85" />
      <path d={`M${P(4, 51)} L${P(96, 51)}`} stroke={G.d200} strokeWidth="1" strokeDasharray="4 4" />
      {/* A home, an office block and a care home. */}
      <Box P={P} x={10} y={10} w={24} h={18} d={22} top="#fff" left={G.d100} right={G.d200} />
      <polygon points={[P(10, 10, 18), P(34, 10, 18), P(34, 21, 30), P(10, 21, 30)].join(" ")} fill={G.d200} />
      <polygon points={[P(10, 32, 18), P(34, 32, 18), P(34, 21, 30), P(10, 21, 30)].join(" ")} fill={G.d300} />
      <polygon points={[P(34, 10, 18), P(34, 32, 18), P(34, 21, 30)].join(" ")} fill="#fff" />
      <Box P={P} x={60} y={8} w={20} h={52} d={20} top="#fff" left={G.d100} right={G.d200} />
      {[14, 26, 38].map((z) => (
        <polygon key={z} points={[P(64, 28, z), P(76, 28, z), P(76, 28, z + 6), P(64, 28, z + 6)].join(" ")} fill={G.d300} />
      ))}
      {[
        [16, 70],
        [30, 84],
      ].map(([x, y]) => (
        <g key={x}>
          <polygon points={[P(x, y), P(x + 1.5, y), P(x + 1.5, y, 8), P(x, y, 8)].join(" ")} fill={G.d700} />
          <circle cx={pt(x, y, 14)[0]} cy={pt(x, y, 14)[1]} r="7" fill={G.d300} />
          <circle cx={pt(x, y, 14)[0] - 2} cy={pt(x, y, 14)[1] - 2} r="3" fill={G.d200} />
        </g>
      ))}
      <Box P={P} x={54} y={64} w={36} h={22} d={24} top="#fff" left={G.d100} right={G.d200} />
      {[58, 68, 78].map((x) => (
        <polygon key={x} points={[P(x, 88, 8), P(x + 6, 88, 8), P(x + 6, 88, 15), P(x, 88, 15)].join(" ")} fill={G.d300} />
      ))}
      {/* Pins on each place, pulsing, with readings rising to the dashboard. */}
      {pins.map(([x, y], k) => (
        <g key={x}>
          <path d={`M${x} ${y - 20} C${x - 10} ${y - 50} ${80 - k * 10} 80 ${60 + k * 10} 64`} fill="none" stroke={G.d400} strokeWidth="1" strokeDasharray="2 4" opacity="0.8">
            {!still && <animate attributeName="stroke-dashoffset" values="0;-24" dur="1.2s" repeatCount="indefinite" />}
          </path>
          <ellipse cx={x} cy={y} rx="4" ry="2" fill="none" stroke={G.d500} strokeWidth="1.2">
            {!still && (
              <>
                <animate attributeName="rx" values="3;14" dur="2.4s" begin={`${-k * 0.8}s`} repeatCount="indefinite" />
                <animate attributeName="ry" values="1.5;7" dur="2.4s" begin={`${-k * 0.8}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="2.4s" begin={`${-k * 0.8}s`} repeatCount="indefinite" />
              </>
            )}
          </ellipse>
          <Float still={still} dy={3} dur={2.4} begin={k * 0.8}>
            <g transform={`translate(${x} ${y})`}>
              <path d="M0 0 C-5 -7 -7.5 -11 -7.5 -15 A7.5 7.5 0 0 1 7.5 -15 C7.5 -11 5 -7 0 0 Z" fill={u("teal")} />
              <circle cy="-15" r="2.8" fill="#fff" />
            </g>
          </Float>
        </g>
      ))}
      <Float still={still} dy={3} begin={1}>
        <g filter={u("shadow")}>
          <rect x="10" y="10" width="100" height="62" rx="14" fill="#fff" />
        </g>
        <circle cx="24" cy="25" r="3.4" fill={G.d500}>
          {!still && <animate attributeName="opacity" values="1;0.25;1" dur="1.6s" repeatCount="indefinite" />}
        </circle>
        <text x="32" y="28.6" fontSize="10.5" fontWeight="600" fill={INK} fontFamily="var(--font-sans)">
          Live
        </text>
        <path d="M20 60 L34 54 L46 56 L58 46 L70 49 L82 38 L98 34 V62 H20 Z" fill={G.d100} />
        <path
          d="M20 60 L34 54 L46 56 L58 46 L70 49 L82 38 L98 34"
          fill="none"
          stroke={G.d500}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="110"
          strokeDashoffset="0"
        >
          {!still && <animate attributeName="stroke-dashoffset" values="110;0;0" keyTimes="0;0.6;1" dur="3.6s" repeatCount="indefinite" />}
        </path>
        <circle cx="98" cy="34" r="3" fill={G.d500} />
      </Float>
    </>
  )
}

const ARTS = [Talk, Screen, Room, Field]

function Drawing({ index }: { index: number }) {
  const still = !!useReducedMotion()
  const id = `sg${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const u = (n: string) => `url(#${id}-${n})`
  const n = (s: string) => `${id}-${s}`
  const Scene = ARTS[index % ARTS.length]
  const ref = useRef<SVGSVGElement>(null)
  useSvgPlay(ref)
  return (
    <svg ref={ref} viewBox="0 0 240 200" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <filter id={n("shadow")} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor={INK} floodOpacity="0.13" />
        </filter>
        <linearGradient id={n("teal")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={G.d400} />
          <stop offset="1" stopColor={G.d600} />
        </linearGradient>
        <linearGradient id={n("screen")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={G.d100} />
          <stop offset="1" stopColor={G.d300} />
        </linearGradient>
        <linearGradient id={n("floor")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor={G.d50} />
        </linearGradient>
        <linearGradient id={n("ground")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={G.d100} />
          <stop offset="1" stopColor={G.d200} />
        </linearGradient>
        <radialGradient id={n("glow")}>
          <stop offset="0" stopColor={G.d300} stopOpacity="0.32" />
          <stop offset="1" stopColor={G.d300} stopOpacity="0" />
        </radialGradient>
      </defs>
      <Scene still={still} u={u} />
    </svg>
  )
}

/**
  The four studies as tall tiles climbing like a staircase: the first sits
  lowest and each one after rises a step, the way an engagement goes deeper.
  The heading fills the space above the lower steps. Each tile has a small
  scene that eases in as it scrolls into view and keeps moving quietly.
*/
export function StudyGrid({ studies, title, eyebrow, id }: { studies: Study[]; title: string; eyebrow: string; id: string }) {
  const reduce = useReducedMotion()
  const steps = ["lg:mt-[216px]", "lg:mt-[144px]", "lg:mt-[72px]", "lg:mt-0"]
  return (
    <div className="relative">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] bottom-[-20%] h-[80%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(88,166,166,0.4),rgba(88,166,166,0.12)_55%,rgba(88,166,166,0))] blur-2xl"
        animate={reduce ? undefined : { x: [0, -40, 0], y: [0, -24, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <Reveal className="relative mb-8 lg:absolute lg:top-0 lg:left-0 lg:mb-0 lg:w-1/2 lg:pr-10">
        <p className="eyebrow m-0 mb-4 flex items-center gap-2.5 text-teal-text">
          <span className="block size-2 bg-teal" />
          {eyebrow}
        </p>
        <h2 id={id} className="m-0 max-w-[560px] text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[34px]">
          {title}
        </h2>
      </Reveal>
      <ol className="relative m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
        {studies.map((s, i) => (
          <Reveal as="li" key={s.slug} delay={0.08 + i * 0.1} className={cn("flex", steps[i])}>
            <Link
              to={`/studies/${s.slug}`}
              className="group flex w-full flex-col rounded-[6px] bg-white p-3 shadow-[0_1px_0_rgba(19,32,31,0.06)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-30px_rgba(15,29,28,0.45)] lg:min-h-[540px]"
            >
              <motion.span
                className="relative block overflow-hidden rounded-[4px] bg-[linear-gradient(180deg,#f3f8f7,#e6f0ee)]"
                initial={reduce ? false : { opacity: 0, y: 14, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 1, ease: EASE, delay: 0.15 + i * 0.1 }}
              >
                <span className="absolute top-3 left-3 z-10 flex w-[calc(100%-24px)] items-center justify-between">
                  <span className={cn("eyebrow", i === 0 ? "text-coral-text" : "text-teal-text")}>{String(s.step).padStart(2, "0")}</span>
                  {s.price ? <span className="eyebrow rounded-full bg-coral px-2.5 py-[5px] text-ink">{s.price}</span> : null}
                </span>
                <span className="block px-2 pt-9 pb-2">
                  <Drawing index={i} />
                </span>
              </motion.span>
              <span className="flex flex-1 flex-col px-2 pt-5 pb-1">
                <h3 className="m-0 text-[19px] leading-[1.2] font-semibold tracking-[-0.01em]">{s.name}</h3>
                <span className="mt-2.5 block text-[12.5px] leading-[1.45] font-medium text-teal-text">{s.when}</span>
                <span className="mt-1.5 block text-[13.5px] leading-[1.5] text-ink-2">{s.summary}</span>
                <span className="mt-auto block pt-4 text-[13px] text-teal-text">
                  Learn more <Arrow className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ol>
    </div>
  )
}
