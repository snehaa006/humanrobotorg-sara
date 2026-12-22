import { motion, useMotionValue, useReducedMotion, useSpring, type Variants } from "motion/react"
import { useId, useState, type PointerEvent, type ReactNode } from "react"
import { EASE, Stagger, StaggerItem } from "@/components/site/motion"
import { cn } from "@/lib/utils"

/*
  The three layers as an isometric scene, in the site's greens only. Each layer
  is a stepped platform with a solid box floating over it and the people it
  stands for inside; on hover the box rises and the figure stays. Two tiny
  robots work on each platform. A pipe that light runs along joins Layer 1 to
  Layer 3, and each box flashes as the light passes. The text for each layer
  sits below, in columns divided by hairlines.

  Floor coordinates: x and y run along the two grid axes, z goes up. One floor
  unit is one pixel along an axis.
*/

const C = Math.cos(Math.PI / 6)
const S = 0.5
const W = 1200
const H = 472
const CX = W / 2
const CY = 322

type Pt = readonly [number, number]
const iso = (x: number, y: number, z = 0): Pt => [CX + (x - y) * C, CY + (x + y) * S - z]
const fmt = ([a, b]: Pt) => `${a.toFixed(1)} ${b.toFixed(1)}`
const poly = (...ps: Pt[]) => ps.map(fmt).join(" ")
const pathOf = (ps: Pt[]) => `M${ps.map(fmt).join(" L")}`
const face = ([x, y]: Pt, run: 1 | -1) => `matrix(${C} ${run * S} 0 1 ${x.toFixed(1)} ${y.toFixed(1)})`

/** Blocks 384px apart on screen, so at full width they sit over the text columns. */
const STEP = 384 / (2 * C)
const GRID = STEP / 4
const NODES: [number, number][] = [
  [-STEP, STEP],
  [0, 0],
  [STEP, -STEP],
]

const PLATE = 92 // half the base tile under each platform
const PLATE_H = 8
const BAND = 80 // half the dark band, with its tiles, posts and robots
const BAND_H = 14
const TIER = 56 // half the white tier
const TIER_H = 14
const CAP = 44 // half the pale tier above it
const CAP_H = 8
const SLAB = 32 // half the dark slab the box floats over
const SLAB_H = 6
const BLOCK = 36 // half the box's side
const FLOAT = 22 // the gap between the slab and the box
const BAND_Z = PLATE_H + BAND_H
const TIER_Z = BAND_Z + TIER_H
const CAP_Z = TIER_Z + CAP_H
const SLAB_Z = CAP_Z + SLAB_H
const BLOCK_Z = SLAB_Z + FLOAT

/* The tube: in from the left, a rise and a dip between the blocks with wide
   rounded bends, and out to the right. */
const BEND = 64
/** How far a box rises on hover: enough to clear the figure inside it. */
const LIFT = 114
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

/** Short dead-end traces that make the floor read as a board. */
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

/** The site's greens, from ink to the palest tint: the scene uses nothing else. */
const G = {
  d900: "#13201f",
  d800: "#1d3a38",
  d700: "#24504c",
  d600: "#2f6d68",
  d500: "#3b8c84",
  d400: "#58a6a6",
  d300: "#8cc2bd",
  d200: "#bcdad6",
  d100: "#dcebe8",
  d50: "#f3f8f7",
}

const LOOKS = [
  { tag: "L_01 // BUYERS", lane: "BUYERS" },
  { tag: "L_02 // STAFF", lane: "STAFF" },
  { tag: "L_03 // USERS", lane: "USERS" },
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

/** On phones each layer shows its own box, cut from the same scene, with room above for it to rise. */
const windowFor = (i: number) => {
  const [x] = iso(...NODES[i])
  return `${(x - 235).toFixed(1)} 8 470 444`
}

type Layer = { key: string; name: string; long: string }

export function LayerFlow({ layers, ids }: { layers: readonly Layer[]; ids: readonly string[] }) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<number | null>(null)
  // Phones have no hover, so there each box rises by itself once it has been seen.
  const [opened, setOpened] = useState<readonly number[]>([])
  const open = (i: number) => window.setTimeout(() => setOpened((o) => (o.includes(i) ? o : [...o, i])), reduce ? 0 : 1600)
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
              active={opened.includes(i) ? i : null}
              onActive={() => {}}
              onSeen={() => open(i)}
              reduce={!!reduce}
            />
            <p
              className="eyebrow m-0 inline-flex items-center gap-2 rounded-full px-2.5 py-[5px]"
              style={{ background: "rgb(59 140 132 / 0.14)", color: G.d700 }}
            >
              <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full transition-transform duration-300", active === i && "scale-150")}
                style={{ background: G.d500 }}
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
  onSeen,
  reduce,
}: {
  uid: string
  viewBox: string
  className?: string
  active: number | null
  onActive: (i: number | null) => void
  onSeen?: () => void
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
      onViewportEnter={onSeen}
    >
      <defs>
        <radialGradient id={`${uid}-fade`}>
          <stop offset="0.3" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${uid}-floor`}>
          <ellipse cx={vx + vw / 2} cy={vy + vh * 0.6} rx={vw * 0.52} ry={vh * 0.44} fill={`url(#${uid}-fade)`} />
        </mask>
        {/* The pipe fades out toward the view's sides and foot instead of stopping. */}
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
        <radialGradient id={`${uid}-shadow`}>
          <stop offset="0" stopColor={G.d900} stopOpacity="0.18" />
          <stop offset="1" stopColor={G.d900} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-core`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.6" stopColor={G.d100} stopOpacity="0.55" />
          <stop offset="1" stopColor={G.d100} stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`${uid}-lift`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="1.2" floodColor={G.d900} floodOpacity="0.25" />
        </filter>
      </defs>

      <motion.g variants={reveal({ opacity: 0 }, 0, 1.2)} mask={`url(#${uid}-floor)`}>
        <path d={GRID_LINES} stroke={G.d900} strokeOpacity="0.075" strokeWidth="1" fill="none" />
      </motion.g>

      {STUBS.map(({ from, to }, i) => {
        const pts = [iso(...NODES[from]), iso(...to)]
        const [ex, ey] = pts[1]
        return (
          <motion.g key={i} variants={reveal({ opacity: 0 }, 1.2 + i * 0.1)}>
            <path d={pathOf(pts)} stroke={G.d500} strokeWidth="1.5" fill="none" />
            <circle cx={ex} cy={ey} r="4.5" fill="#fff" stroke={G.d600} strokeWidth="1.6" />
          </motion.g>
        )
      })}

      {/* The pipe: a solid green body with a pale core, and lights riding along it. */}
      <g mask={`url(#${uid}-sides)`}>
        <motion.path
          d={ROUTE_D}
          variants={reveal({ opacity: 0, pathLength: 0 }, 0.3, 1.8)}
          stroke={G.d500}
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <motion.path
          d={ROUTE_D}
          variants={reveal({ opacity: 0, pathLength: 0 }, 0.3, 1.8)}
          stroke={G.d200}
          strokeWidth="1.4"
          fill="none"
        />

        {!reduce && (
          <motion.g variants={reveal({ opacity: 0 }, 1.9, 0.6)}>
            {Array.from({ length: LIGHTS }, (_, k) => (
              <g key={k}>
                <circle r="5.5" fill="#fff" stroke={G.d600} strokeWidth="1.6" />
                <circle r="2" fill={G.d500} />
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
            fill={G.d600}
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

/** What the two robots on each platform are doing: on the left strip, then the right. */
const CREW: [Task, Task][] = [
  ["tablet", "carry"],
  ["type", "wrench"],
  ["heart", "water"],
]

/** The robot flying beside each box and working on it: sealing it, welding it, scanning it. */
const FLYER: Task[] = ["stamp", "weld", "laser"]

/** One layer's stepped platform, the solid box floating over it, and its robots. */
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
  const { tag } = LOOKS[index]
  const q = BLOCK
  const z0 = BLOCK_Z
  const z1 = BLOCK_Z + 2 * q
  const shell = q + 10 // the wire frame around the box
  const at = (dx: number, dy: number, z: number) => iso(x + dx, y + dy, z)
  const deck = (h: number, z: number) => poly(at(-h, -h, z), at(h, -h, z), at(h, h, z), at(-h, h, z))
  const right = (h: number, lo: number, hi: number) => poly(at(h, -h, hi), at(h, h, hi), at(h, h, lo), at(h, -h, lo))
  const left = (h: number, lo: number, hi: number) => poly(at(-h, h, hi), at(h, h, hi), at(h, h, lo), at(-h, h, lo))
  // The edges in view, and the three hidden ones meeting at the back-bottom corner.
  const edges = (h: number, lo: number, hi: number) =>
    `${pathOf([at(-h, -h, hi), at(h, -h, hi), at(h, h, hi), at(-h, h, hi), at(-h, -h, hi)])} ` +
    `${pathOf([at(-h, h, hi), at(-h, h, lo), at(h, h, lo), at(h, -h, lo), at(h, -h, hi)])} ` +
    pathOf([at(h, h, hi), at(h, h, lo)])
  const outline = (h: number, lo: number, hi: number) =>
    `${pathOf([at(-h, -h, hi), at(h, -h, hi), at(h, h, hi), at(-h, h, hi), at(-h, -h, hi)])} ` +
    pathOf([at(-h, h, hi), at(-h, h, lo), at(h, h, lo), at(h, -h, lo), at(h, -h, hi)])
  const hidden = (h: number, lo: number, hi: number) =>
    `${pathOf([at(-h, -h, lo), at(h, -h, lo)])} ${pathOf([at(-h, -h, lo), at(-h, h, lo)])} ${pathOf([at(-h, -h, lo), at(-h, -h, hi)])}`
  const [cx, cy] = at(0, 0, z0 + q)

  // A block of the platform: its top and its two faces in view.
  const step = (h: number, lo: number, hi: number, top: string, l: string, r: string) => (
    <>
      <polygon points={right(h, lo, hi)} fill={r} />
      <polygon points={left(h, lo, hi)} fill={l} />
      <polygon points={deck(h, hi)} fill={top} />
    </>
  )
  const square = (tx: number, ty: number, h: number, z: number) =>
    poly(at(tx - h, ty - h, z), at(tx + h, ty - h, z), at(tx + h, ty + h, z), at(tx - h, ty + h, z))
  const post = (px: number, py: number, k: number) => {
    const r = 5
    const hi = BAND_Z + 30
    const pa = (dx: number, dy: number, z: number) => iso(x + px + dx, y + py + dy, z)
    return (
      <g key={k}>
        <polygon points={poly(pa(r, -r, hi), pa(r, r, hi), pa(r, r, BAND_Z), pa(r, -r, BAND_Z))} fill={G.d900} />
        <polygon points={poly(pa(-r, r, hi), pa(r, r, hi), pa(r, r, BAND_Z), pa(-r, r, BAND_Z))} fill={G.d700} />
        <polygon points={poly(pa(-r, -r, hi), pa(r, -r, hi), pa(r, r, hi), pa(-r, r, hi))} fill={G.d500} />
      </g>
    )
  }

  // The light reaches this box at this point in each cycle.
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

  // The box and its frame rise together on hover; the figure between them stays.
  const rise = {
    transform: lifted ? `translateY(${-LIFT}px)` : "translateY(0)",
    transition: reduce ? "none" : "transform .7s cubic-bezier(.22,1,.36,1)",
  }

  const [leftTask, rightTask] = CREW[index]
  const [lx, ly] = at(-8, (TIER + BAND) / 2, BAND_Z)
  const [rx, ry] = at((TIER + BAND) / 2, -8, BAND_Z)
  const [bx, by] = at((TIER + BAND) / 2, -40, BAND_Z)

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
        <ellipse cx={at(0, 0, 0)[0]} cy={at(0, 0, 0)[1] + 16} rx={PLATE * 2} ry={PLATE * 1.05} fill={`url(#${uid}-shadow)`} />

        {/* The base tile, then the dark band with its name on the front. */}
        {step(PLATE, 0, PLATE_H, "#fff", G.d100, G.d200)}
        {step(BAND, PLATE_H, BAND_Z, G.d800, G.d700, G.d900)}
        <text transform={face(at(-BAND + 14, BAND, PLATE_H + 3.5), 1)} fill={G.d200} fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.2">
          {tag}
        </text>
        <g transform={face(at(BAND, BAND, BAND_Z), -1)}>
          {[0, 1, 2].map((k) => (
            <rect key={k} x={BAND * 0.95 + k * 13} y={(BAND_H - 4) / 2} width="8" height="4" rx="1" fill={k === 0 ? G.d300 : G.d500} />
          ))}
        </g>

        {/* Tiles and stripes on the band, and a post at each side corner. */}
        <polygon points={square(BAND - 12, BAND - 12, 5, BAND_Z)} fill={G.d300} />
        <polygon points={square(-BAND + 26, (TIER + BAND) / 2, 4.5, BAND_Z)} fill={G.d600} />
        <polygon points={square((TIER + BAND) / 2, -BAND + 26, 4.5, BAND_Z)} fill={G.d100} />
        {[
          [28, (TIER + BAND) / 2, 1],
          [(TIER + BAND) / 2, 28, -1],
        ].map(([sx, sy, dir], k) => (
          <path
            key={k}
            d={[0, 1, 2]
              .map((n) =>
                dir === 1
                  ? pathOf([at(sx + n * 5, sy - 4, BAND_Z), at(sx + n * 5 + 3, sy + 4, BAND_Z)])
                  : pathOf([at(sx - 4, sy + n * 5, BAND_Z), at(sx + 4, sy + n * 5 + 3, BAND_Z)]),
              )
              .join(" ")}
            stroke={G.d400}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        ))}
        {post(-BAND + 7, BAND - 7, 0)}
        {post(BAND - 7, -BAND + 7, 1)}

        {/* The white tier and the pale one above it. */}
        {step(TIER, BAND_Z, TIER_Z, "#fff", G.d100, G.d200)}
        {step(CAP, TIER_Z, CAP_Z, G.d50, G.d200, G.d300)}

        {/* Thin data lines with lit tips, rising beside the box. */}
        {[
          [-TIER + 8, TIER - 8, 70],
          [TIER - 8, -TIER + 8, 84],
        ].map(([dx, dy, hgt], k) => {
          const [ax, ay] = at(dx, dy, TIER_Z)
          return (
            <g key={k}>
              <path d={`M${ax.toFixed(1)} ${ay.toFixed(1)} V${(ay - hgt).toFixed(1)}`} stroke={G.d400} strokeWidth="1" />
              <circle cx={ax} cy={ay - hgt} r="2.6" fill={G.d500} />
            </g>
          )
        })}

        {/* The dark slab, and the box's shadow on it, fainter once the box has risen. */}
        {step(SLAB, CAP_Z, SLAB_Z, G.d600, G.d700, G.d800)}
        <polygon
          points={deck(q * 0.8, SLAB_Z)}
          fill={G.d900}
          filter={`url(#${uid}-soft)`}
          style={{ opacity: lifted ? 0.12 : 0.4, transition: "opacity .7s" }}
        />

        {/* The tier catching the light as it passes. */}
        {!reduce && (
          <polygon points={deck(TIER, TIER_Z)} fill={G.d300} fillOpacity="0.25" stroke={G.d400} strokeWidth="2" opacity="0">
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

          {/* Behind the figure: the far faces of the glass and the frame's hidden edges. */}
          <g style={rise}>
            <path d={hidden(shell, z0 - 10, z1 + 10)} stroke={G.d400} strokeOpacity="0.6" strokeWidth="0.9" strokeDasharray="3 3" fill="none" />
            <polygon points={deck(q, z0)} fill={G.d700} fillOpacity="0.3" />
            <polygon points={poly(at(-q, -q, z1), at(-q, q, z1), at(-q, q, z0), at(-q, -q, z0))} fill={G.d700} fillOpacity="0.45" />
            <polygon points={poly(at(-q, -q, z1), at(q, -q, z1), at(q, -q, z0), at(-q, -q, z0))} fill={G.d600} fillOpacity="0.4" />
            <path d={hidden(q, z0, z1)} stroke={G.d300} strokeOpacity="0.7" strokeWidth="1" fill="none" />
          </g>

          {/* The figure, lit from within; it stays put when the box rises. */}
          <ellipse cx={cx} cy={cy + 2} rx={q * 1.05} ry={q * 0.95} fill={`url(#${uid}-core)`} />
          <g transform={`translate(${(cx - q).toFixed(1)} ${(cy - q - 2).toFixed(1)}) scale(${(2 * q) / 64})`} filter={`url(#${uid}-lift)`}>
            <Figure index={index} accent={G.d500} deep={G.d800} />
          </g>

          {/* In front: light green glass the figure shows through, with a raised block on the lid. */}
          <g style={rise}>
            <polygon points={left(q, z0, z1)} fill={G.d400} fillOpacity="0.22" />
            <polygon points={right(q, z0, z1)} fill={G.d500} fillOpacity="0.3" />
            <polygon points={deck(q, z1)} fill={G.d400} fillOpacity="0.3" />
            <g opacity="0.5">{step(q * 0.52, z1, z1 + 5, G.d300, G.d500, G.d600)}</g>
            <polygon points={deck(q * 0.52, z1 + 5)} fill="none" stroke={G.d100} strokeWidth="0.8" />
            {!reduce && (
              <polygon
                points={poly(at(-q, -q, z1), at(q, -q, z1), at(q, -q, z0), at(q, q, z0), at(-q, q, z0), at(-q, q, z1))}
                fill={G.d200}
                fillOpacity="0.35"
                opacity="0"
              >
                {flash}
              </polygon>
            )}
            <path d={outline(q, z0, z1)} stroke={G.d700} strokeWidth="1.4" strokeLinejoin="round" fill="none" />
            <path d={pathOf([at(q, q, z1), at(q, q, z0)])} stroke="#fff" strokeOpacity="0.6" strokeWidth="1" />
            <path d={pathOf([at(-q, q, z1), at(q, q, z1), at(q, -q, z1)])} stroke="#fff" strokeOpacity="0.85" strokeWidth="1" transform="translate(0 1.5)" fill="none" />

            <Work index={index} at={at} q={q} z1={z1} reduce={reduce} delay={index * 0.5} />

            <path d={edges(shell, z0 - 10, z1 + 10)} stroke={G.d400} strokeOpacity="0.8" strokeWidth="0.9" strokeLinejoin="round" fill="none" />
            {[at(-shell, shell, z0 + 18), at(shell, -shell, z1 - 8), at(shell, shell, z0 - 10), at(-shell, -shell, z1 + 10)].map(([dx, dy], k) => (
              <circle key={k} cx={dx} cy={dy} r="2.6" fill={k % 2 ? G.d400 : G.d600} />
            ))}
          </g>
        </g>
      </motion.g>

      {/* The crew, working on the band in front of the box. */}
      <motion.g variants={reveal({ opacity: 0, y: 10 }, 1.1 + index * 0.18)}>
        <Robot x={lx} y={ly} facing={1} task={leftTask} reduce={reduce} delay={index * 0.7} />
        <Robot
          x={rx}
          y={ry}
          facing={-1}
          task={rightTask}
          reduce={reduce}
          delay={index * 0.7 + 0.4}
          travel={rightTask === "carry" ? [bx - rx, by - ry] : undefined}
        />
      </motion.g>
    </g>
  )
}

/*
  The flying robot's job on the box, drawn on the box so it rises with it:
  pressing a seal onto the right face, welding a seam on it with sparks, or
  sweeping a scan line down the left face.
*/
function Work({
  index,
  at,
  q,
  z1,
  reduce,
  delay,
}: {
  index: number
  at: (dx: number, dy: number, z: number) => Pt
  q: number
  z1: number
  reduce: boolean
  delay: number
}) {
  const task = FLYER[index]
  const begin = `${-delay}s`

  if (task === "stamp") {
    // The seal lands at (52, 36) on the right face as the stamp presses.
    const [px, py] = at(q, q - 52, z1 - 36)
    return (
      <g>
        <g transform={face(at(q, q, z1), -1)} opacity={reduce ? 1 : 0}>
          {!reduce && (
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.46;0.52;0.85;1" dur="2.4s" begin={begin} repeatCount="indefinite" />
          )}
          <circle cx="52" cy="36" r="9.5" fill={G.d50} fillOpacity="0.92" stroke={G.d500} strokeWidth="1.4" />
          <circle cx="52" cy="36" r="6.8" fill="none" stroke={G.d300} strokeWidth="0.8" strokeDasharray="2 1.6" />
          <path d="M47.6 36.2 l3 3 l6 -6.6" stroke={G.d600} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Robot x={px + 12.4} y={py + 12.6} facing={-1} task="stamp" reduce={reduce} delay={delay} flying />
      </g>
    )
  }

  if (task === "weld") {
    const [px, py] = at(q, q - 50, z1 - 44)
    return (
      <g>
        {/* The seam it has welded so far, and the hot spot. */}
        <g transform={face(at(q, q, z1), -1)}>
          <path d="M20 44 H50" stroke={G.d200} strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 2" />
        </g>
        <g transform={`translate(${px.toFixed(1)} ${py.toFixed(1)})`}>
          <circle r="6" fill={G.d100} opacity="0.8">
            {!reduce && <animate attributeName="opacity" values="0.35;1;0.55;0.95;0.35" dur="0.5s" repeatCount="indefinite" />}
          </circle>
          <circle r="2.2" fill="#fff" />
          {!reduce &&
            [10, 35, 60, 85, 110, 135, 160].map((deg, k) => {
              const rad = (deg * Math.PI) / 180
              const len = 11 + (k % 3) * 3
              return (
                <circle key={deg} r={k % 2 ? 0.8 : 1.1} fill={k % 2 ? G.d200 : "#fff"}>
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values={`0 0;${(Math.cos(rad) * len).toFixed(1)} ${(Math.sin(rad) * len * 0.7 + 4).toFixed(1)}`}
                    dur="0.7s"
                    begin={`${-k * 0.1}s`}
                    repeatCount="indefinite"
                  />
                  <animate attributeName="opacity" values="1;0" dur="0.7s" begin={`${-k * 0.1}s`} repeatCount="indefinite" />
                </circle>
              )
            })}
        </g>
        <Robot x={px + 13.6} y={py + 11.8} facing={-1} task="weld" reduce={reduce} delay={delay} flying />
      </g>
    )
  }

  // laser: a scan line sweeps down the left face and back, lit by a fan from the robot.
  const [sx, sy] = at(-q + 8, q, z1 - 34)
  const sweep = (y: number) => `8,34 0,${y} 72,${y}`
  return (
    <g>
      <g transform={face(at(-q, q, z1), 1)}>
        <polygon points={sweep(36)} fill={G.d100} opacity="0.35">
          {!reduce && (
            <animate
              attributeName="points"
              values={`${sweep(8)};${sweep(64)};${sweep(8)}`}
              dur="3s"
              begin={begin}
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines=".45 0 .55 1;.45 0 .55 1"
            />
          )}
        </polygon>
        <g transform="translate(0 36)">
          {!reduce && (
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0 8;0 64;0 8"
              dur="3s"
              begin={begin}
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines=".45 0 .55 1;.45 0 .55 1"
            />
          )}
          <path d="M0 0 H72" stroke={G.d100} strokeWidth="3.4" strokeOpacity="0.6" />
          <path d="M0 0 H72" stroke="#fff" strokeWidth="1.1" />
        </g>
      </g>
      <Robot x={sx - 12.2} y={sy + 12.7} facing={1} task="laser" reduce={reduce} delay={delay} flying />
    </g>
  )
}

type Task = "tablet" | "carry" | "type" | "wrench" | "heart" | "water" | "stamp" | "weld" | "laser"
const ROBOT = 1.3 // the robots' scale: about 30 units tall

/*
  A robot, drawn 23 units tall and scaled by ROBOT, standing at (x, y) and facing right, or left when
  facing is -1: a round white head with a dark visor and two lit eyes, a small
  body hovering over a glow (or a jet flame, when flying), and an arm that does
  its task.
*/
function Robot({
  x,
  y,
  facing,
  task,
  reduce,
  delay,
  travel,
  flying,
}: {
  x: number
  y: number
  facing: 1 | -1
  task: Task
  reduce: boolean
  delay: number
  travel?: readonly [number, number]
  flying?: boolean
}) {
  const sh: Pt = [2.6, -10.6] // the shoulder the front arm turns on
  const ease = { calcMode: "spline", keyTimes: "0;0.5;1", keySplines: ".45 0 .55 1;.45 0 .55 1" } as const
  const swing = (angle: number, dur: number) =>
    !reduce && (
      <animateTransform
        attributeName="transform"
        type="rotate"
        values={`0 ${sh[0]} ${sh[1]};${angle} ${sh[0]} ${sh[1]};0 ${sh[0]} ${sh[1]}`}
        dur={`${dur}s`}
        begin={`${-delay}s`}
        repeatCount="indefinite"
        {...ease}
      />
    )
  const limb = (from: Pt, to: Pt) => (
    <>
      <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} stroke={G.d700} strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
    </>
  )
  const crate = (
    <g>
      <polygon points="4,-12 7.5,-13.8 11,-12 7.5,-10.2" fill={G.d300} />
      <polygon points="4,-12 7.5,-10.2 7.5,-6.6 4,-8.4" fill={G.d500} />
      <polygon points="7.5,-10.2 11,-12 11,-8.4 7.5,-6.6" fill={G.d600} />
    </g>
  )

  // The front arm and what it holds, by task.
  const arms: Record<Task, ReactNode> = {
    tablet: (
      <g>
        {swing(-22, 3.2)}
        {limb(sh, [6.4, -8])}
        <rect x="5" y="-14.5" width="6.4" height="8" rx="1" fill={G.d800} />
        <path d="M6.6 -10.6 l1.3 1.3 l2.4 -2.6" stroke={G.d200} strokeWidth="1.1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
    carry: (
      <g>
        {limb(sh, [7, -9])}
        {crate}
      </g>
    ),
    type: (
      <g>
        {swing(10, 0.45)}
        {limb(sh, [9, -5])}
      </g>
    ),
    wrench: (
      <g>
        {swing(-38, 0.9)}
        {limb(sh, [6.6, -8])}
        <path d="M6.6 -8 L10.6 -12" stroke={G.d500} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="11.4" cy="-12.8" r="1.5" fill="none" stroke={G.d500} strokeWidth="1.2" />
      </g>
    ),
    heart: (
      <g>
        {swing(-14, 2.4)}
        {limb(sh, [5.2, -15.6])}
        <g transform="translate(6.8 -20)">
          <g>
            {!reduce && (
              <animateTransform attributeName="transform" type="scale" values="1;1.25;1" dur="1.2s" begin={`${-delay}s`} repeatCount="indefinite" {...ease} />
            )}
            <path d="M0 2.6 L-3 -0.2 A1.7 1.7 0 0 1 0 -2.3 A1.7 1.7 0 0 1 3 -0.2 Z" fill={G.d500} />
          </g>
          {/* Small hearts drifting up toward the box. */}
          {!reduce &&
            [0, 1, 2].map((k) => (
              <path key={k} d="M0 1.6 L-1.9 -0.1 A1.05 1.05 0 0 1 0 -1.4 A1.05 1.05 0 0 1 1.9 -0.1 Z" fill={G.d400} opacity="0">
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values={`0 0;${4 + k * 2} -16`}
                  dur="2.4s"
                  begin={`${-k * 0.8 - delay}s`}
                  repeatCount="indefinite"
                />
                <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${-k * 0.8 - delay}s`} repeatCount="indefinite" />
              </path>
            ))}
        </g>
      </g>
    ),
    water: (
      <g>
        {swing(14, 3)}
        {limb(sh, [6.2, -9])}
        <rect x="5.4" y="-11.8" width="4.8" height="3.8" rx="0.9" fill={G.d500} />
        <path d="M6.2 -11.8 C6.6 -14 9 -14 9.4 -11.8" stroke={G.d600} strokeWidth="0.8" fill="none" />
        <path d="M10.2 -10.8 L13.4 -12.6" stroke={G.d500} strokeWidth="1.1" strokeLinecap="round" />
      </g>
    ),
    stamp: (
      <g>
        {!reduce && (
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;2.8 0.4;0 0"
            dur="2.4s"
            begin={`${-delay}s`}
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes="0;0.5;1"
            keySplines=".7 0 .3 1;.7 0 .3 1"
          />
        )}
        {limb(sh, [6.6, -9.4])}
        <rect x="6.2" y="-10.6" width="2.4" height="2.4" rx="0.5" fill={G.d700} />
        <rect x="8.4" y="-12.6" width="1.8" height="6.4" rx="0.5" fill={G.d500} />
      </g>
    ),
    weld: (
      <g>
        {swing(6, 0.3)}
        {limb(sh, [6.6, -9.4])}
        <rect x="5.8" y="-10.8" width="4.2" height="2.6" rx="0.6" fill={G.d700} />
        <path d="M10 -9.6 L11.2 -9" stroke={G.d400} strokeWidth="1.2" strokeLinecap="round" />
      </g>
    ),
    laser: (
      <g>
        {limb(sh, [6.6, -9.4])}
        <rect x="6" y="-11.2" width="3.6" height="2.8" rx="0.6" fill={G.d700} />
        <circle cx="9.6" cy="-9.8" r="0.9" fill={G.d200} />
      </g>
    ),
  }

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {travel && !reduce && (
        <animateTransform
          attributeName="transform"
          type="translate"
          additive="sum"
          values={`0 0;${travel[0].toFixed(1)} ${travel[1].toFixed(1)};0 0`}
          dur="7s"
          begin={`${-delay}s`}
          repeatCount="indefinite"
          {...ease}
        />
      )}
      <g transform={`scale(${facing * ROBOT} ${ROBOT})`}>
        {flying ? null : <ellipse cx="0" cy="0" rx="6" ry="2" fill={G.d300} opacity="0.5" />}

        {task === "water" && (
          <g>
            {/* Drops falling from the spout onto a sprout that sways as it grows. */}
            {!reduce &&
              [0, 1, 2].map((k) => (
                <circle key={k} cx="13.6" cy="-12" r="0.6" fill={G.d300} opacity="0">
                  <animateTransform attributeName="transform" type="translate" values="0 0;1 9" dur="0.9s" begin={`${-k * 0.3}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;1;0" dur="0.9s" begin={`${-k * 0.3}s`} repeatCount="indefinite" />
                </circle>
              ))}
            <g transform="translate(15 0)">
              <g>
                {!reduce && (
                  <animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="3s" begin={`${-delay}s`} repeatCount="indefinite" />
                )}
                <path d="M0 0 C0 -2.5 0.6 -4.5 0 -7.4" stroke={G.d600} strokeWidth="1" fill="none" />
                <path d="M0 -3.6 C-3 -4.6 -4 -6.6 -3.4 -7.6 C-1.6 -7.2 -0.4 -5.6 0 -3.6 Z" fill={G.d400} />
                <path d="M0 -5.2 C2.8 -6.2 3.8 -8.4 3 -9.4 C1.4 -8.8 0.2 -7.2 0 -5.2 Z" fill={G.d500} />
                <circle cx="0" cy="-7.6" r="1" fill={G.d300} />
              </g>
            </g>
            <ellipse cx="15" cy="0.4" rx="2.6" ry="0.9" fill={G.d600} />
          </g>
        )}

        {task === "type" && (
          <g>
            <polygon points="6,-2 13,-5.5 19,-2.5 12,1" fill={G.d500} />
            <polygon points="13,-5.5 19,-2.5 19,-11.5 13,-14.5" fill={G.d600} />
            {/* The screen it is working on, floating above the laptop. */}
            <g>
              {!reduce && <animate attributeName="opacity" values="0.75;1;0.75" dur="2s" begin={`${-delay}s`} repeatCount="indefinite" />}
              <polygon points="9,-22 21,-16 21,-26 9,-32" fill={G.d50} stroke={G.d400} strokeWidth="0.8" />
              {[
                [11.5, -23.5],
                [14, -22.3],
                [16.5, -21],
                [19, -19.8],
              ].map(([bx, by], k) => (
                <path key={k} d={`M${bx} ${by} v-${2 + k}`} stroke={G.d500} strokeWidth="1.4" strokeLinecap="round">
                  {!reduce && (
                    <animate
                      attributeName="d"
                      values={`M${bx} ${by} v-1.2;M${bx} ${by} v-5.6;M${bx} ${by} v-1.2`}
                      dur="1.8s"
                      begin={`${-k * 0.35 - delay}s`}
                      repeatCount="indefinite"
                    />
                  )}
                </path>
              ))}
            </g>
          </g>
        )}

        <g>
          {!reduce && (
            <animateTransform
              attributeName="transform"
              type="translate"
              values={flying ? "0 0;0 -2.6;0 0" : "0 0;0 -1.5;0 0"}
              dur={flying ? "2.6s" : "2.2s"}
              begin={`${-delay}s`}
              repeatCount="indefinite"
              {...ease}
            />
          )}
          {flying && (
            <g>
              <polygon points="-1.8,-4 1.8,-4 0,2.4" fill={G.d300}>
                {!reduce && <animate attributeName="opacity" values="0.6;1;0.6" dur="0.25s" repeatCount="indefinite" />}
              </polygon>
              <polygon points="-0.9,-4 0.9,-4 0,0" fill="#fff" />
            </g>
          )}
          {/* The far arm, then the body and head. */}
          {limb([-2.4, -10.6], task === "carry" || task === "type" ? [5, -7.4] : [-4.6, -6.8])}
          <ellipse cx="0" cy="-8.6" rx="4.5" ry="4.7" fill="#fff" stroke={G.d700} strokeWidth="0.8" />
          <ellipse cx="0" cy="-3.6" rx="2.4" ry="0.9" fill={G.d300} />
          <circle cx="1.6" cy="-8.6" r="1" fill={G.d400} />
          <ellipse cx="0.4" cy="-17.6" rx="6.4" ry="5.6" fill="#fff" stroke={G.d700} strokeWidth="0.8" />
          <circle cx="-5.4" cy="-17.4" r="1.6" fill="#fff" stroke={G.d400} strokeWidth="1.2" />
          <rect x="-2.4" y="-20.6" width="8.6" height="5.8" rx="2.6" fill={G.d800} />
          <g fill="#c8efe8">
            {[0.4, 3.6].map((ex) => (
              <ellipse key={ex} cx={ex} cy="-17.7" rx="0.95" ry="1.1">
                {!reduce && (
                  <animate attributeName="ry" values="1.1;1.1;0.15;1.1" keyTimes="0;0.9;0.95;1" dur="3.8s" begin={`${-delay * 1.7}s`} repeatCount="indefinite" />
                )}
              </ellipse>
            ))}
          </g>
          {arms[task]}
        </g>
      </g>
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
