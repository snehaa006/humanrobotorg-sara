import { motion, useMotionValue, useReducedMotion, useSpring, type Variants } from "motion/react"
import { useId, useState, type PointerEvent } from "react"
import { EASE, Stagger, StaggerItem } from "@/components/site/motion"
import { cn } from "@/lib/utils"

/*
  The three layers as an isometric scene. Each layer is a glowing platform
  carrying a holographic glass block with the people it stands for inside,
  joined by a tube that light runs along from Layer 1 to Layer 3. Each block
  flashes as the light passes through it. The text for each layer sits below,
  in columns divided by hairlines.

  Floor coordinates: x and y run along the two grid axes, z goes up. One floor
  unit is one pixel along an axis.
*/

const C = Math.cos(Math.PI / 6)
const S = 0.5
const W = 1200
const H = 440
const CX = W / 2
const CY = 290

type Pt = readonly [number, number]
const iso = (x: number, y: number, z = 0): Pt => [CX + (x - y) * C, CY + (x + y) * S - z]
const fmt = ([a, b]: Pt) => `${a.toFixed(1)} ${b.toFixed(1)}`
const poly = (...ps: Pt[]) => ps.map(fmt).join(" ")
const pathOf = (ps: Pt[]) => `M${ps.map(fmt).join(" L")}`
const face = ([x, y]: Pt, run: 1 | -1) => `matrix(${C} ${run * S} 0 1 ${x.toFixed(1)} ${y.toFixed(1)})`

/** A circle lying flat at height z, as the ellipse it projects to. */
const flatCircle = (x: number, y: number, z: number, r: number) => {
  const [cx, cy] = iso(x, y, z)
  return { cx, cy, rx: r * Math.SQRT2 * C, ry: r * Math.SQRT2 * S }
}

/** Blocks 384px apart on screen, so at full width they sit over the text columns. */
const STEP = 384 / (2 * C)
const GRID = STEP / 4
const NODES: [number, number][] = [
  [-STEP, STEP],
  [0, 0],
  [STEP, -STEP],
]

const PLATE = 88 // half the thin plate under each platform
const PAD = 66 // half the platform
const PAD_H = 24
const PED = 46 // half the pedestal the block stands on
const PED_H = 5
const BLOCK = 38 // half the block's side
const BLOCK_Z = PAD_H + PED_H + 3

/* The tube: in from the left, a rise and a dip between the blocks with wide
   rounded bends, and out to the right. */
const BEND = 64
/** How far a box rises on hover: enough to clear the figure inside it. */
const LIFT = 122
const ROUTE: [number, number][] = [
  [-STEP - 480, STEP],
  NODES[0],
  [-STEP, 0],
  NODES[1],
  [STEP, 0],
  NODES[2],
  [STEP + 480, -STEP],
]
const ROUTE_AT = [1, 3, 5]

/** The tube's path, and how far along it each block sits, from 0 to 1. */
const { ROUTE_D, passAt } = (() => {
  let pen = iso(...ROUTE[0])
  let d = `M${fmt(pen)}`
  let run = 0
  const nodes: number[] = []
  const lineTo = (p: Pt) => {
    run += Math.hypot(p[0] - pen[0], p[1] - pen[1])
    d += ` L${fmt(p)}`
    pen = p
  }
  const curveTo = (c: Pt, p: Pt) => {
    let prev = pen
    for (let k = 1; k <= 16; k++) {
      const t = k / 16
      const q: Pt = [
        (1 - t) ** 2 * pen[0] + 2 * (1 - t) * t * c[0] + t * t * p[0],
        (1 - t) ** 2 * pen[1] + 2 * (1 - t) * t * c[1] + t * t * p[1],
      ]
      run += Math.hypot(q[0] - prev[0], q[1] - prev[1])
      prev = q
    }
    d += ` Q${fmt(c)} ${fmt(p)}`
    pen = p
  }
  const toward = (a: [number, number], b: [number, number]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l] as const
  }
  for (let i = 1; i < ROUTE.length - 1; i++) {
    const [ax, ay, la] = toward(ROUTE[i - 1], ROUTE[i])
    const [bx, by, lb] = toward(ROUTE[i], ROUTE[i + 1])
    const r = Math.min(BEND, la / 2, lb / 2)
    const [px, py] = ROUTE[i]
    lineTo(iso(px - ax * r, py - ay * r))
    const before = run
    curveTo(iso(px, py), iso(px + bx * r, py + by * r))
    if (ROUTE_AT.includes(i)) nodes.push((before + run) / 2)
  }
  lineTo(iso(...ROUTE[ROUTE.length - 1]))
  return { ROUTE_D: d, passAt: nodes.map((n) => n / run) }
})()

/** Short dead-end traces that make the floor read as a board, each in its block's colour. */
const STUBS: { from: number; to: [number, number] }[] = [
  { from: 0, to: [-STEP, STEP + 3.2 * GRID] },
  { from: 1, to: [0, 2.6 * GRID] },
  { from: 1, to: [0, -3.2 * GRID] },
  { from: 2, to: [STEP, -STEP - 3.2 * GRID] },
]

/** Small labels along the tube, naming the layer it is about to reach. */
const LANES: { layer: number; at: [number, number]; run: 1 | -1 }[] = [
  { layer: 0, at: [-STEP - 150, STEP], run: 1 },
  { layer: 1, at: [-120, 0], run: 1 },
  { layer: 2, at: [STEP, -76], run: -1 },
]

const GRID_LINES = (() => {
  const out: string[] = []
  const reach = 18 * GRID
  for (let k = -18; k <= 18; k++) {
    const v = k * GRID
    out.push(pathOf([iso(-reach, v), iso(reach, v)]), pathOf([iso(v, -reach), iso(v, reach)]))
  }
  return out.join(" ")
})()

const PERIOD = 6.6 // seconds for one light to cross the scene; three run at once
const LIGHTS = 3

/*
  Each layer is a watercolour wash of the hero ribbon's two tints, mint and
  peach: `wash` runs from the faint tint at the top to the strong one below.
*/
const LOOKS = [
  {
    accent: "#ee9a85",
    deep: "#b2513c",
    wash: ["#cfe6e2", "#f19f8a"],
    pill: "rgb(242 147 126 / 0.2)",
    ink: "#b2513c",
    tag: "L_01 // BUYERS",
    lane: "BUYERS",
  },
  {
    accent: "#7fb9b2",
    deep: "#2f6d68",
    wash: ["#f7c6b8", "#8fc4bd"],
    pill: "rgb(88 166 166 / 0.16)",
    ink: "#337871",
    tag: "L_02 // STAFF",
    lane: "STAFF",
  },
  {
    accent: "#5fa39b",
    deep: "#24504c",
    wash: ["#f9d8ce", "#5fa79e"],
    pill: "rgb(59 140 132 / 0.2)",
    ink: "#24504c",
    tag: "L_03 // USERS",
    lane: "USERS",
  },
]

// Each part rises, drops or draws in to its resting state: opacity 1, y 0, a full line.
const REST: Record<string, number> = { opacity: 1, y: 0, pathLength: 1 }
const reveal = (hidden: Record<string, number>, delay: number, duration = 0.9): Variants => ({
  hidden,
  show: {
    ...Object.fromEntries(Object.keys(hidden).map((k) => [k, REST[k]])),
    transition: { duration, delay, ease: EASE },
  },
})

/** On phones each layer shows its own block, cut from the same scene. */
const windowFor = (i: number) => {
  const [x] = iso(...NODES[i])
  return `${(x - 235).toFixed(1)} 12 470 388`
}

type Layer = { key: string; name: string; long: string }

export function LayerFlow({ layers, ids }: { layers: readonly Layer[]; ids: readonly string[] }) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<number | null>(null)
  const uid = useId().replace(/:/g, "")

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const feel = { stiffness: 120, damping: 20, mass: 0.7 }
  const rotateY = useSpring(px, feel)
  const rotateX = useSpring(py, feel)

  function track(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return
    const r = e.currentTarget.getBoundingClientRect()
    px.set(((e.clientX - r.left) / r.width - 0.5) * 7)
    py.set(((e.clientY - r.top) / r.height - 0.5) * -5)
  }
  function release() {
    px.set(0)
    py.set(0)
  }

  return (
    <div onPointerMove={track} onPointerLeave={release} className="relative isolate">
      <motion.div aria-hidden="true" className="max-md:hidden" style={{ rotateX, rotateY, transformPerspective: 1400 }}>
        <Scene uid={`${uid}-all`} viewBox={`0 0 ${W} ${H}`} active={active} onActive={setActive} reduce={!!reduce} />
      </motion.div>

      <Stagger
        as="ol"
        gap={0.12}
        className="m-0 grid list-none p-0 max-md:divide-y max-md:divide-rule-strong md:mt-6 md:grid-cols-3 md:divide-x md:divide-rule-strong"
      >
        {layers.map((layer, i) => (
          <StaggerItem
            as="li"
            key={layer.key}
            id={ids[i]}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            className="scroll-mt-24 py-8 max-md:first:pt-0 max-md:last:pb-0 md:px-10 md:py-1 md:first:pl-0 md:last:pr-0"
          >
            <Scene
              uid={`${uid}-${i}`}
              viewBox={windowFor(i)}
              className="mb-4 md:hidden"
              active={active}
              onActive={setActive}
              reduce={!!reduce}
            />
            <p
              className="eyebrow m-0 inline-flex items-center gap-2 rounded-full px-2.5 py-[5px]"
              style={{ background: LOOKS[i].pill, color: LOOKS[i].ink }}
            >
              <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full transition-transform duration-300", active === i && "scale-150")}
                style={{ background: LOOKS[i].accent }}
              />
              Layer {i + 1}
            </p>
            <h3 className="mt-3 mb-2 text-[20px] leading-tight font-semibold">{layer.name}</h3>
            <p className="m-0 max-w-[40ch] text-[15px] leading-[1.5] text-ink-2">{layer.long}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}

/** The isometric scene, or a window onto part of it. */
function Scene({
  uid,
  viewBox,
  className,
  active,
  onActive,
  reduce,
}: {
  uid: string
  viewBox: string
  className?: string
  active: number | null
  onActive: (i: number | null) => void
  reduce: boolean
}) {
  // Fades are fitted to what this view shows, so no edge ends abruptly.
  const [vx, vy, vw, vh] = viewBox.split(" ").map(Number)
  return (
    <motion.svg
      aria-hidden="true"
      viewBox={viewBox}
      className={cn("block h-auto w-full", className)}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
    >
      <defs>
        <linearGradient id={`${uid}-tube`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
          {/* Peach melts into mint through a pale, almost white middle, like the hero ribbon. */}
          <stop offset="0.18" stopColor="#f2a590" />
          <stop offset="0.33" stopColor="#f8d6cc" />
          <stop offset="0.42" stopColor="#d7ebe7" />
          <stop offset="0.6" stopColor="#9ccac4" />
          <stop offset="0.85" stopColor="#6fb0a8" />
        </linearGradient>
        <radialGradient id={`${uid}-fade`}>
          <stop offset="0.3" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${uid}-floor`}>
          <ellipse cx={vx + vw / 2} cy={vy + vh * 0.6} rx={vw * 0.52} ry={vh * 0.44} fill={`url(#${uid}-fade)`} />
        </mask>
        {/* The tube fades out toward the view's sides and foot instead of stopping. */}
        <linearGradient id={`${uid}-ends`} gradientUnits="userSpaceOnUse" x1={vx} y1="0" x2={vx + vw} y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.1" stopColor="#fff" />
          <stop offset="0.9" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-foot`} gradientUnits="userSpaceOnUse" x1="0" y1={vy} x2="0" y2={vy + vh}>
          <stop offset="0.82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${uid}-sides`} maskUnits="userSpaceOnUse" x={vx} y={vy} width={vw} height={vh}>
          <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${uid}-ends)`} />
          <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${uid}-foot)`} />
        </mask>
        <radialGradient id={`${uid}-spark`}>
          <stop offset="0.15" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.4" stopColor="#9fd3cd" stopOpacity="0.55" />
          <stop offset="1" stopColor="#9fd3cd" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-shadow`}>
          <stop offset="0" stopColor="#13201f" stopOpacity="0.16" />
          <stop offset="1" stopColor="#13201f" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-lift`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="1.2" floodColor="#0b1c1a" floodOpacity="0.28" />
        </filter>
        <filter id={`${uid}-bleed`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        {LOOKS.map(({ accent, wash: [faint, strong] }, i) => (
          <g key={i}>
            {/* Glass: one tint bleeding into the other through a pale sheen. */}
            <linearGradient id={`${uid}-glass-${i}`} x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor={faint} stopOpacity="0.95" />
              <stop offset="0.45" stopColor="#fff" stopOpacity="0.3" />
              <stop offset="1" stopColor={strong} stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id={`${uid}-side-${i}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={strong} stopOpacity="0.5" />
              <stop offset="1" stopColor={faint} stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id={`${uid}-deck-${i}`} x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor={faint} stopOpacity="0.35" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.1" />
              <stop offset="1" stopColor={strong} stopOpacity="0.3" />
            </linearGradient>
            <radialGradient id={`${uid}-halo-${i}`}>
              <stop offset="0" stopColor={accent} stopOpacity="0.28" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </g>
        ))}
      </defs>

      <motion.g variants={reveal({ opacity: 0 }, 0, 1.2)} mask={`url(#${uid}-floor)`}>
        <path d={GRID_LINES} stroke="#13201f" strokeOpacity="0.075" strokeWidth="1" fill="none" />
      </motion.g>

      {STUBS.map(({ from, to }, i) => {
        const pts = [iso(...NODES[from]), iso(...to)]
        const [ex, ey] = pts[1]
        const { accent } = LOOKS[from]
        return (
          <motion.g key={i} variants={reveal({ opacity: 0 }, 1.2 + i * 0.1)}>
            <path d={pathOf(pts)} stroke={accent} strokeOpacity="0.55" strokeWidth="1.5" fill="none" />
            <circle cx={ex} cy={ey} r="5" fill="#f2f2f2" stroke={accent} strokeWidth="1.6" />
            <circle cx={ex} cy={ey} r="11" fill={`url(#${uid}-halo-${from})`} />
          </motion.g>
        )
      })}

      {/* The tube: a wide soft glow, a coloured body and a bright core. */}
      <g mask={`url(#${uid}-sides)`}>
        {[
          { width: 20, opacity: 0.3 },
          { width: 8, opacity: 0.8 },
        ].map(({ width, opacity }) => (
          <motion.path
            key={width}
            d={ROUTE_D}
            variants={reveal({ opacity: 0, pathLength: 0 }, 0.3, 1.8)}
            stroke={`url(#${uid}-tube)`}
            strokeOpacity={opacity}
            strokeWidth={width}
            strokeLinecap="round"
            fill="none"
          />
        ))}
        <motion.path
          d={ROUTE_D}
          variants={reveal({ opacity: 0, pathLength: 0 }, 0.3, 1.8)}
          stroke="#fff"
          strokeOpacity="0.95"
          strokeWidth="1.8"
          fill="none"
        />

        {!reduce && (
          <motion.g variants={reveal({ opacity: 0 }, 1.9, 0.6)}>
            {Array.from({ length: LIGHTS }, (_, k) => (
              <g key={k}>
                <circle r="12" fill={`url(#${uid}-spark)`} />
                <circle r="2.6" fill="#fff" />
                <animateMotion
                  dur={`${PERIOD}s`}
                  begin={`${-(k * PERIOD) / LIGHTS}s`}
                  repeatCount="indefinite"
                  path={ROUTE_D}
                />
              </g>
            ))}
          </motion.g>
        )}
      </g>

      {LANES.map(({ layer, at, run }) => {
        const [lx, ly] = iso(...at)
        return (
          <motion.text
            key={layer}
            variants={reveal({ opacity: 0 }, 1.4 + layer * 0.15)}
            transform={face([lx, ly - 9], run)}
            textAnchor="middle"
            fill={LOOKS[layer].ink}
            fillOpacity="0.8"
            fontFamily="var(--font-mono)"
            fontSize="9"
            letterSpacing="2"
            className="max-md:hidden"
          >
            {LOOKS[layer].lane}
          </motion.text>
        )
      })}

      {NODES.map(([nx, ny], i) => (
        <Node
          key={i}
          index={i}
          x={nx}
          y={ny}
          uid={uid}
          lifted={active === i}
          reduce={reduce}
          onEnter={() => onActive(i)}
          onLeave={() => onActive(null)}
          platform={reveal({ opacity: 0, y: 28 }, 0.15 + i * 0.18)}
          block={reveal({ opacity: 0, y: -36 }, 0.55 + i * 0.18, 1)}
        />
      ))}
    </motion.svg>
  )
}

/** One layer's platform and the holographic block floating over it. */
function Node({
  index,
  x,
  y,
  uid,
  lifted,
  reduce,
  onEnter,
  onLeave,
  platform,
  block,
}: {
  index: number
  x: number
  y: number
  uid: string
  lifted: boolean
  reduce: boolean
  onEnter: () => void
  onLeave: () => void
  platform: Variants
  block: Variants
}) {
  const {
    accent,
    deep,
    tag,
    wash: [faint, strong],
  } = LOOKS[index]
  const p = PAD
  const q = BLOCK
  const z0 = BLOCK_Z
  const z1 = BLOCK_Z + 2 * q
  const at = (dx: number, dy: number, z: number) => iso(x + dx, y + dy, z)
  const deck = (h: number, z: number) => poly(at(-h, -h, z), at(h, -h, z), at(h, h, z), at(-h, h, z))
  const right = (h: number, lo: number, hi: number) => poly(at(h, -h, hi), at(h, h, hi), at(h, h, lo), at(h, -h, lo))
  const left = (h: number, lo: number, hi: number) => poly(at(-h, h, hi), at(h, h, hi), at(h, h, lo), at(-h, h, lo))
  const edges = (h: number, lo: number, hi: number) =>
    `${pathOf([at(-h, -h, hi), at(h, -h, hi), at(h, h, hi), at(-h, h, hi), at(-h, -h, hi)])} ` +
    `${pathOf([at(-h, h, hi), at(-h, h, lo), at(h, h, lo), at(h, -h, lo), at(h, -h, hi)])} ` +
    pathOf([at(h, h, hi), at(h, h, lo)])
  const [cx, cy] = at(0, 0, z0 + q)

  // The light reaches this block at this point in each cycle.
  const gap = PERIOD / LIGHTS
  const flashBegin = `${(((passAt[index] * PERIOD - 0.25) % gap) - gap).toFixed(2)}s`
  const flash = (
    <animate
      attributeName="opacity"
      values="0;1;0;0"
      keyTimes="0;0.12;0.55;1"
      dur={`${gap}s`}
      begin={flashBegin}
      repeatCount="indefinite"
    />
  )

  const orbit = flatCircle(x, y, z0 + q * 0.55, q * 1.6)

  return (
    <g onPointerEnter={onEnter} onPointerLeave={onLeave}>
      {/* Keeps the hover steady while the box rises out from under the pointer. */}
      <rect
        x={cx - PLATE * 1.75}
        y={cy - 2 * q - LIFT}
        width={PLATE * 3.5}
        height={at(0, 0, 0)[1] + PLATE - (cy - 2 * q - LIFT)}
        fill="transparent"
      />
      <motion.g variants={platform}>
        <ellipse cx={at(0, 0, 0)[0]} cy={at(0, 0, 0)[1] + 12} rx={PLATE * 2} ry={PLATE * 1.05} fill={`url(#${uid}-shadow)`} />
        {/* Watercolour pools on the floor: the two tints bleeding into each other. */}
        <g filter={`url(#${uid}-bleed)`}>
          <ellipse cx={at(0, 0, 0)[0] - PLATE * 0.55} cy={at(0, 0, 0)[1] - 6} rx={PLATE * 1.15} ry={PLATE * 0.55} fill={faint} fillOpacity="0.7" />
          <ellipse cx={at(0, 0, 0)[0] + PLATE * 0.5} cy={at(0, 0, 0)[1] + 14} rx={PLATE * 1.2} ry={PLATE * 0.6} fill={strong} fillOpacity="0.4" />
        </g>
        {/* A thin plate on the floor, larger than the platform. */}
        <polygon points={deck(PLATE, 0)} fill={accent} fillOpacity="0.06" stroke={accent} strokeOpacity="0.5" strokeWidth="1.2" />

        {/* The platform: white, washed with the layer's colour, with glowing edges. */}
        <polygon points={right(p, 0, PAD_H)} fill="#fff" />
        <polygon points={right(p, 0, PAD_H)} fill={faint} fillOpacity="0.45" />
        <polygon points={left(p, 0, PAD_H)} fill="#fff" />
        <polygon points={left(p, 0, PAD_H)} fill={`url(#${uid}-side-${index})`} />
        <polygon points={deck(p, PAD_H)} fill="#fff" />
        <polygon points={deck(p, PAD_H)} fill={`url(#${uid}-deck-${index})`} />
        <path d={edges(p, 0, PAD_H)} stroke={accent} strokeOpacity="0.22" strokeWidth="5" strokeLinejoin="round" fill="none" />
        <path
          d={edges(p, 0, PAD_H)}
          stroke={accent}
          strokeOpacity={lifted ? 1 : 0.85}
          strokeWidth="1.4"
          strokeLinejoin="round"
          fill="none"
          style={{ transition: "stroke-opacity .4s" }}
        />
        <polygon points={deck(p - 10, PAD_H)} fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="1" />
        <ellipse {...flatCircle(x, y, PAD_H, p * 0.8)} fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="1.2" />
        <ellipse
          {...flatCircle(x, y, PAD_H, p * 0.64)}
          fill={accent}
          fillOpacity="0.1"
          stroke={accent}
          strokeOpacity="0.4"
          strokeDasharray="3 4"
        />

        {/* Its name on the front, and a lit slot on the side. */}
        <text transform={face(at(-p + 12, p, 8), 1)} fill={deep} fontFamily="var(--font-mono)" fontSize="10" letterSpacing="1.2">
          {tag}
        </text>
        <g transform={face(at(p, p, PAD_H), -1)}>
          <rect x={p * 0.95} y={(PAD_H - 5) / 2} width={p * 0.8} height="5" rx="2.5" fill="#fff" stroke={accent} strokeOpacity="0.6" />
        </g>

        {/* The pedestal the block stands on. */}
        <polygon points={right(PED, PAD_H, PAD_H + PED_H)} fill={accent} fillOpacity="0.55" />
        <polygon points={left(PED, PAD_H, PAD_H + PED_H)} fill={accent} fillOpacity="0.75" />
        <polygon points={deck(PED, PAD_H + PED_H)} fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="1" />

        {/* The platform catching the light as it passes. */}
        {!reduce && (
          <polygon points={deck(p, PAD_H)} fill={accent} fillOpacity="0.14" stroke={accent} strokeWidth="2.2" opacity="0">
            {flash}
          </polygon>
        )}
      </motion.g>

      <motion.g variants={block}>
        <g>
          {!reduce && (
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0 0;0 -6;0 0"
              keyTimes="0;0.5;1"
              calcMode="spline"
              keySplines=".45 0 .55 1;.45 0 .55 1"
              dur="5s"
              begin={`${-index * 1.6}s`}
              repeatCount="indefinite"
            />
          )}
          <path
            d={`M${(orbit.cx - orbit.rx).toFixed(1)} ${orbit.cy.toFixed(1)} A${orbit.rx.toFixed(1)} ${orbit.ry.toFixed(1)} 0 0 1 ${(orbit.cx + orbit.rx).toFixed(1)} ${orbit.cy.toFixed(1)}`}
            stroke={accent}
            strokeOpacity="0.45"
            strokeWidth="1.3"
            fill="none"
          />
          <circle cx={cx} cy={cy} r={q * 1.7} fill={`url(#${uid}-halo-${index})`} />

          {/* The glass box. On hover it rises clear of the figure, which stays put. */}
          <g
            style={{
              transform: lifted ? `translateY(${-LIFT}px)` : "translateY(0)",
              transition: reduce ? "none" : "transform .7s cubic-bezier(.22,1,.36,1)",
            }}
          >
            <path
              d={`${pathOf([at(-q, -q, z0), at(q, -q, z0)])} ${pathOf([at(-q, -q, z0), at(-q, q, z0)])} ${pathOf([at(-q, -q, z0), at(-q, -q, z1)])}`}
              stroke={accent}
              strokeOpacity="0.45"
              strokeWidth="1"
              fill="none"
            />
            <polygon points={right(q, z0, z1)} fill={`url(#${uid}-glass-${index})`} />
            <polygon points={left(q, z0, z1)} fill={`url(#${uid}-glass-${index})`} fillOpacity="0.8" />
            <polygon points={deck(q, z1)} fill={`url(#${uid}-deck-${index})`} />
            <polygon points={deck(q, z1)} fill="#fff" fillOpacity="0.35" />
            <g transform={face(at(-q, q, z1), 1)}>
              <Panel index={index} side="left" accent={accent} deep={deep} />
            </g>
            <g transform={face(at(q, q, z1), -1)}>
              <Panel index={index} side="right" accent={accent} deep={deep} />
            </g>
            {!reduce && (
              <polygon
                points={poly(at(-q, -q, z1), at(q, -q, z1), at(q, -q, z0), at(q, q, z0), at(-q, q, z0), at(-q, q, z1))}
                fill={accent}
                fillOpacity="0.22"
                opacity="0"
              >
                {flash}
              </polygon>
            )}
            <path d={edges(q, z0, z1)} stroke={strong} strokeOpacity="0.3" strokeWidth="4" strokeLinejoin="round" fill="none" />
            <path
              d={edges(q, z0, z1)}
              stroke={accent}
              strokeOpacity={lifted ? 1 : 0.85}
              strokeWidth="1.3"
              strokeLinejoin="round"
              fill="none"
              style={{ transition: "stroke-opacity .4s" }}
            />
            {/* A bright rim on the lid, as on wet glass. */}
            <path
              d={pathOf([at(-q, q, z1), at(q, q, z1), at(q, -q, z1)])}
              stroke="#fff"
              strokeOpacity="0.9"
              strokeWidth="1"
              transform="translate(0 1.4)"
              fill="none"
            />
          </g>

          <g transform={`translate(${(cx - 38).toFixed(1)} ${(cy - 40).toFixed(1)}) scale(${76 / 64})`} filter={`url(#${uid}-lift)`}>
            <Figure index={index} accent={accent} deep={deep} />
          </g>

          <path
            d={`M${(orbit.cx + orbit.rx).toFixed(1)} ${orbit.cy.toFixed(1)} A${orbit.rx.toFixed(1)} ${orbit.ry.toFixed(1)} 0 0 1 ${(orbit.cx - orbit.rx).toFixed(1)} ${orbit.cy.toFixed(1)}`}
            stroke={accent}
            strokeOpacity="0.7"
            strokeWidth="1.4"
            fill="none"
          />
        </g>
      </motion.g>
    </g>
  )
}

/**
  The small screens on a block's two front faces, drawn flat in the face's own
  units: 0 to 76 across, 0 to 76 down. They keep to the outer half of each
  face, clear of the figure in the middle.
*/
function Panel({ index, side, accent, deep }: { index: number; side: "left" | "right"; accent: string; deep: string }) {
  const card = (x: number, y: number, w: number, h: number) => (
    <rect x={x} y={y} width={w} height={h} rx="2" fill="#fff" fillOpacity="0.55" stroke={deep} strokeOpacity="0.4" strokeWidth="0.8" />
  )
  const line = (x1: number, x2: number, y: number, o = 0.45) => (
    <path d={`M${x1} ${y} H${x2}`} stroke={deep} strokeOpacity={o} strokeWidth="1.2" strokeLinecap="round" />
  )
  const bars = (x: number, base: number, heights: number[]) =>
    heights.map((h, i) => <rect key={i} x={x + i * 6} y={base - h} width="3.6" height={h} rx="0.8" fill={accent} fillOpacity="0.85" />)

  if (index === 0 && side === "left")
    return (
      <g>
        {card(6, 32, 26, 30)}
        {bars(10, 58, [8, 14, 11, 20])}
      </g>
    )
  if (index === 0)
    return (
      <g>
        {card(44, 10, 26, 24)}
        <circle cx="51" cy="18" r="3.8" fill="none" stroke={accent} strokeWidth="1.4" />
        {line(58, 66, 16)}
        {line(58, 64, 20)}
        {line(48, 66, 28, 0.3)}
      </g>
    )
  if (index === 1 && side === "left")
    return (
      <g>
        {card(6, 30, 26, 28)}
        <circle cx="19" cy="44" r="8" fill="none" stroke={deep} strokeOpacity="0.3" strokeWidth="1.6" />
        <path d="M11 44 A8 8 0 0 1 24.7 38.3" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      </g>
    )
  if (index === 1)
    return (
      <g>
        {card(44, 10, 26, 28)}
        {bars(48, 34, [7, 15, 10, 19])}
      </g>
    )
  if (side === "left")
    return (
      <g>
        {card(6, 12, 26, 26)}
        <circle cx="12" cy="20" r="3" fill={accent} fillOpacity="0.8" />
        {line(18, 28, 18)}
        {line(18, 25, 22)}
        {line(10, 28, 30, 0.3)}
        {line(10, 24, 34, 0.3)}
      </g>
    )
  return (
    <g>
      {card(44, 30, 26, 22)}
      <path d="M47 42 h5 l2 -5 l3 9 l2 -4 h8" fill="none" stroke={accent} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  )
}

/** A gear outline: a ring of flat teeth. */
function gear(cx: number, cy: number, r: number, teeth: number) {
  const pts: Pt[] = []
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    const o = r * 1.3
    pts.push(
      [cx + r * Math.cos(a - step * 0.34), cy + r * Math.sin(a - step * 0.34)],
      [cx + o * Math.cos(a - step * 0.18), cy + o * Math.sin(a - step * 0.18)],
      [cx + o * Math.cos(a + step * 0.18), cy + o * Math.sin(a + step * 0.18)],
      [cx + r * Math.cos(a + step * 0.34), cy + r * Math.sin(a + step * 0.34)],
    )
  }
  return poly(...pts)
}

/*
  The people each layer stands for, drawn as line art on a 64-unit grid: a
  decision-maker in a suit with a shield and check, an operator in a headset
  with the gears of the workflow, and an adult with a child under a heart.
*/
function Figure({ index, accent, deep }: { index: number; accent: string; deep: string }) {
  const ink = { stroke: deep, strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const }
  const body = "M12 62 C12 48.5 20 41 32 41 C44 41 52 48.5 52 62 Z"

  if (index === 0) {
    return (
      <g {...ink}>
        <path d={body} fill="#fff" />
        <path d="M27.4 41.6 L32 49 L36.6 41.6 Z" fill="#fff" />
        <path d="M26 42 L32 54 M38 42 L32 54" fill="none" />
        <path d="M30.6 43.4 H33.4 L34.4 51 L32 54 L29.6 51 Z" fill={accent} />
        <ellipse cx="32" cy="25" rx="8" ry="9.5" fill="#fff" />
        <path d="M24 24 C24 16 28 14 32 14 C37 14 40.5 16.5 40 24 C38 20.5 34 19.5 30 20 C27.5 20.3 25.5 21.5 24 24 Z" fill={deep} />
        <path d="M47 35 L55 38 V45 C55 50.5 51.5 54 47 56 C42.5 54 39 50.5 39 45 V38 Z" fill="#fff" />
        <path d="M43.2 45.6 l2.8 2.8 l5 -5.6" fill="none" stroke={accent} strokeWidth="2.2" />
      </g>
    )
  }
  if (index === 1) {
    return (
      <g {...ink}>
        <polygon points={gear(50, 47, 6.5, 8)} fill="#fff" />
        <circle cx="50" cy="47" r="2.4" fill={accent} />
        <polygon points={gear(54, 30, 4.2, 7)} fill="#fff" />
        <circle cx="54" cy="30" r="1.5" fill={accent} />
        <path d={body} fill="#fff" />
        <path d="M27 41.6 L32 47 L37 41.6" fill="none" />
        <rect x="18" y="50" width="7" height="4" rx="1" fill={accent} stroke="none" />
        <ellipse cx="32" cy="25" rx="8" ry="9.5" fill="#fff" />
        <path d="M23.5 23 C23.5 13 40.5 13 40.5 23" fill="none" strokeWidth="2" />
        <rect x="22.5" y="20.5" width="19" height="8" rx="3" fill={deep} />
        <path d="M25.5 23.5 H38.5" stroke={accent} strokeWidth="1.4" />
      </g>
    )
  }
  return (
    <g {...ink}>
      <path d="M8 62 C8 49 15 42.5 24 42.5 C33 42.5 40 49 40 62 Z" fill="#fff" />
      <circle cx="24" cy="25" r="8.5" fill="#fff" />
      <path d="M33 62 C33 53 37.5 49 43 49 C48.5 49 53 53 53 62 Z" fill="#fff" />
      <circle cx="43" cy="38" r="6" fill="#fff" />
      <path d="M48 26 L41.6 20 A3.7 3.7 0 0 1 48 15.3 A3.7 3.7 0 0 1 54.4 20 Z" fill={accent} strokeWidth="1.3" />
    </g>
  )
}
