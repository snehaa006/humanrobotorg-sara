import { FileSignature, HeartHandshake, Workflow, type LucideIcon } from "lucide-react"
import { motion, useMotionValue, useReducedMotion, useSpring, type Variants } from "motion/react"
import { useId, useState, type PointerEvent } from "react"
import { Stagger, StaggerItem, EASE } from "@/components/site/motion"
import { cn } from "@/lib/utils"

/*
  The three layers as an isometric scene: a glass block for each, standing on
  a grid floor, joined by one trace that light runs along from Layer 1 to
  Layer 3. Each block lights up as the light passes through it. The text
  cards sit underneath, one per block.

  Floor coordinates: x and y run along the two grid axes, z goes up. One floor
  unit is one pixel along an axis.
*/

const C = Math.cos(Math.PI / 6)
const S = 0.5
const W = 1200
const H = 360
const CX = W / 2
const CY = 214

type Pt = readonly [number, number]
const iso = (x: number, y: number, z = 0): Pt => [CX + (x - y) * C, CY + (x + y) * S - z]
const fmt = ([a, b]: Pt) => `${a.toFixed(1)} ${b.toFixed(1)}`
const poly = (...ps: Pt[]) => ps.map(fmt).join(" ")
const pathOf = (ps: Pt[]) => `M${ps.map(fmt).join(" L")}`

/** Blocks 384px apart on screen, so at full width they sit over the card columns. */
const STEP = 384 / (2 * C)
const GRID = STEP / 4
const NODES: [number, number][] = [
  [-STEP, STEP],
  [0, 0],
  [STEP, -STEP],
]

const PAD = 58 // half the platform's footprint
const PAD_H = 22
const GAP = 26 // between the platform and its block
const BLOCK = 36 // half the block's side
const BLOCK_Z = PAD_H + GAP

/* The trace: in from the top left, a rise and a dip between the blocks with
   45° bends like a circuit board, and out to the bottom right. */
const BEND = 28
const ROUTE: [number, number][] = [
  [-STEP - 400, STEP],
  NODES[0],
  [-STEP, BEND],
  [-STEP + BEND, 0],
  NODES[1],
  [STEP - BEND, 0],
  [STEP, -BEND],
  NODES[2],
  [STEP + 400, -STEP],
]
const ROUTE_AT = [1, 4, 7]
const routePts = ROUTE.map(([x, y]) => iso(x, y))
const ROUTE_D = pathOf(routePts)

/** How far along the trace each block sits, from 0 to 1. */
const passAt = (() => {
  const run = [0]
  for (let i = 1; i < routePts.length; i++) {
    const [a, b] = routePts[i - 1]
    const [c, d] = routePts[i]
    run.push(run[i - 1] + Math.hypot(c - a, d - b))
  }
  return ROUTE_AT.map((i) => run[i] / run[run.length - 1])
})()

/** Short dead-end traces that make the floor read as a board. */
const STUBS: [number, number][][] = [
  [NODES[0], [-STEP, STEP + 3 * GRID]],
  [NODES[1], [0, 2.5 * GRID]],
  [NODES[1], [0, -3 * GRID]],
  [NODES[2], [STEP, -STEP - 3 * GRID]],
]

const GRID_LINES = (() => {
  const out: string[] = []
  const reach = 16 * GRID
  for (let k = -16; k <= 16; k++) {
    const v = k * GRID
    out.push(pathOf([iso(-reach, v), iso(reach, v)]), pathOf([iso(v, -reach), iso(v, reach)]))
  }
  return out.join(" ")
})()

const PERIOD = 6 // seconds for one light to cross the scene; two run at once

const LOOKS: { accent: string; label: string; Icon: LucideIcon }[] = [
  { accent: "#e8836e", label: "text-coral-text", Icon: FileSignature },
  { accent: "#4a9e95", label: "text-teal-text", Icon: Workflow },
  { accent: "#2f6f69", label: "text-teal-text", Icon: HeartHandshake },
]
const TEAL = "#3b8c84"
const LINE = "#24504c"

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
  return `${(x - 210).toFixed(1)} 28 420 272`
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
      {/* A faint teal light behind the blocks. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70%]"
        style={{ background: "radial-gradient(50% 60% at 50% 45%, rgb(59 140 132 / 0.09), transparent 70%)" }}
      />

      <motion.div aria-hidden="true" className="max-md:hidden" style={{ rotateX, rotateY, transformPerspective: 1400 }}>
        <Scene uid={`${uid}-all`} viewBox={`0 0 ${W} ${H}`} active={active} onActive={setActive} reduce={!!reduce} />
      </motion.div>

      <Stagger
        as="ol"
        gap={0.12}
        className="m-0 grid list-none gap-10 p-0 md:mt-2 md:grid-cols-3 md:gap-4 md:px-8"
      >
        {layers.map((layer, i) => (
          <StaggerItem
            as="li"
            key={layer.key}
            id={ids[i]}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            className="scroll-mt-24"
          >
            <Scene
              uid={`${uid}-${i}`}
              viewBox={windowFor(i)}
              className="mb-3 md:hidden"
              active={active}
              onActive={setActive}
              reduce={!!reduce}
            />
            <p className={cn("eyebrow m-0 flex items-center gap-2", LOOKS[i].label)}>
              <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full transition-transform duration-300", active === i && "scale-150")}
                style={{ background: LOOKS[i].accent, boxShadow: `0 0 8px ${LOOKS[i].accent}` }}
              />
              Layer {i + 1}
            </p>
            <h3 className="mt-2.5 mb-2 text-[20px] leading-tight font-semibold">{layer.name}</h3>
            <p className="m-0 max-w-[36ch] text-[15px] leading-[1.5] text-ink-2">{layer.long}</p>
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
        <linearGradient id={`${uid}-trace`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
          <stop offset="0" stopColor={LOOKS[0].accent} />
          <stop offset="0.5" stopColor={LOOKS[1].accent} />
          <stop offset="1" stopColor={LOOKS[2].accent} />
        </linearGradient>
        <radialGradient id={`${uid}-fade`}>
          <stop offset="0.3" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${uid}-floor`}>
          <ellipse cx={vx + vw / 2} cy={vy + vh * 0.55} rx={vw * 0.52} ry={vh * 0.46} fill={`url(#${uid}-fade)`} />
        </mask>
        {/* The trace fades out toward the view's sides and foot instead of stopping. */}
        <linearGradient id={`${uid}-ends`} gradientUnits="userSpaceOnUse" x1={vx} y1="0" x2={vx + vw} y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.1" stopColor="#fff" />
          <stop offset="0.9" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-foot`} gradientUnits="userSpaceOnUse" x1="0" y1={vy} x2="0" y2={vy + vh}>
          <stop offset="0.8" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${uid}-sides`} maskUnits="userSpaceOnUse" x={vx} y={vy} width={vw} height={vh}>
          <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${uid}-ends)`} />
          <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${uid}-foot)`} />
        </mask>
        <radialGradient id={`${uid}-spark`}>
          <stop offset="0.2" stopColor={TEAL} stopOpacity="0.5" />
          <stop offset="1" stopColor={TEAL} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-tail`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={TEAL} stopOpacity="0" />
          <stop offset="1" stopColor={TEAL} stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={TEAL} stopOpacity="0.22" />
          <stop offset="1" stopColor={TEAL} stopOpacity="0.03" />
        </linearGradient>
        <radialGradient id={`${uid}-core`}>
          <stop offset="0" stopColor={TEAL} stopOpacity="0.2" />
          <stop offset="1" stopColor={TEAL} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-shadow`}>
          <stop offset="0" stopColor="#13201f" stopOpacity="0.2" />
          <stop offset="1" stopColor="#13201f" stopOpacity="0" />
        </radialGradient>
      </defs>

      <motion.g variants={reveal({ opacity: 0 }, 0, 1.2)} mask={`url(#${uid}-floor)`}>
        <path d={GRID_LINES} stroke="#13201f" strokeOpacity="0.08" strokeWidth="1" fill="none" />
      </motion.g>

      {STUBS.map((stub, i) => {
        const pts = stub.map(([x, y]) => iso(x, y))
        const [ex, ey] = pts[pts.length - 1]
        return (
          <motion.g key={i} variants={reveal({ opacity: 0 }, 1.2 + i * 0.1)}>
            <path d={pathOf(pts)} stroke={TEAL} strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
            <circle cx={ex} cy={ey} r="4" fill="#f2f2f2" stroke={TEAL} strokeOpacity="0.7" strokeWidth="1.5" />
          </motion.g>
        )
      })}

      {/* The trace: a soft glow under a bright line. */}
      <g mask={`url(#${uid}-sides)`}>
      <motion.path
        d={ROUTE_D}
        variants={reveal({ opacity: 0, pathLength: 0 }, 0.3, 1.8)}
        stroke={`url(#${uid}-trace)`}
        strokeOpacity="0.14"
        strokeWidth="8"
        strokeLinejoin="round"
        fill="none"
      />
      <motion.path
        d={ROUTE_D}
        variants={reveal({ opacity: 0, pathLength: 0 }, 0.3, 1.8)}
        stroke={`url(#${uid}-trace)`}
        strokeOpacity="0.9"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Two lights, half a crossing apart. */}
      {!reduce && (
        <motion.g variants={reveal({ opacity: 0 }, 1.9, 0.6)}>
          {[0, PERIOD / 2].map((lag) => (
            <g key={lag}>
              <rect x="-34" y="-1.25" width="34" height="2.5" rx="1.25" fill={`url(#${uid}-tail)`} />
              <circle r="13" fill={`url(#${uid}-spark)`} />
              <circle r="3.6" fill="#fff" stroke={TEAL} strokeWidth="1.6" />
              <animateMotion dur={`${PERIOD}s`} begin={`${-lag}s`} repeatCount="indefinite" rotate="auto" path={ROUTE_D} />
            </g>
          ))}
        </motion.g>
      )}
      </g>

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

/** One layer's platform and the glass block floating over it. */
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
  const { accent, Icon } = LOOKS[index]
  const p = PAD
  const q = BLOCK
  const z0 = BLOCK_Z
  const z1 = BLOCK_Z + 2 * q
  const at = (dx: number, dy: number, z: number) => iso(x + dx, y + dy, z)
  const [cx, cy] = at(0, 0, z0 + q)

  // The light reaches this block at this point in each half period.
  const half = PERIOD / 2
  const flashBegin = `${(((passAt[index] * PERIOD - 0.3) % half) - half).toFixed(2)}s`
  const flash = (to: number) => (
    <animate
      attributeName="opacity"
      values={`0;${to};0;0`}
      keyTimes="0;0.1;0.5;1"
      dur={`${half}s`}
      begin={flashBegin}
      repeatCount="indefinite"
    />
  )

  const beam = 0.72 * q
  const [labelX, labelY] = at(-p + 14, p, 7)

  return (
    <g onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <motion.g variants={platform}>
        {/* Shadow and glow on the floor. */}
        <ellipse cx={iso(x, y)[0]} cy={iso(x, y)[1] + 10} rx={p * 2} ry={p * 1.05} fill={`url(#${uid}-shadow)`} />
        <polygon points={poly(at(p, -p, PAD_H), at(p, p, PAD_H), at(p, p, 0), at(p, -p, 0))} fill="#dfe7e5" />
        <polygon points={poly(at(-p, p, PAD_H), at(p, p, PAD_H), at(p, p, 0), at(-p, p, 0))} fill="#ccd8d6" />
        <polygon
          points={poly(at(-p, -p, PAD_H), at(p, -p, PAD_H), at(p, p, PAD_H), at(-p, p, PAD_H))}
          fill="#ffffff"
          stroke={accent}
          strokeOpacity={lifted ? 0.95 : 0.55}
          strokeWidth="1.25"
          style={{ transition: "stroke-opacity .4s" }}
        />
        <polygon
          points={poly(at(-p + 12, -p + 12, PAD_H), at(p - 12, -p + 12, PAD_H), at(p - 12, p - 12, PAD_H), at(-p + 12, p - 12, PAD_H))}
          fill="none"
          stroke={accent}
          strokeOpacity="0.3"
          strokeWidth="1"
        />
        {/* The platform's top edge catching the light as it passes. */}
        {!reduce && (
          <polygon
            points={poly(at(-p, -p, PAD_H), at(p, -p, PAD_H), at(p, p, PAD_H), at(-p, p, PAD_H))}
            fill={accent}
            fillOpacity="0.12"
            stroke={accent}
            strokeWidth="2"
            opacity="0"
          >
            {flash(1)}
          </polygon>
        )}
        <text
          transform={`matrix(${C} ${S} 0 1 ${labelX.toFixed(1)} ${labelY.toFixed(1)})`}
          className="max-md:hidden"
          fill={accent}
          fillOpacity="0.95"
          fontFamily="var(--font-mono)"
          fontSize="9"
          letterSpacing="2"
        >
          LAYER {index + 1}
        </text>
        {/* A column of light from the platform up into the block. */}
        <polygon
          points={poly(at(beam, -beam, z0), at(beam, beam, z0), at(beam, beam, PAD_H), at(beam, -beam, PAD_H))}
          fill={`url(#${uid}-beam)`}
        />
        <polygon
          points={poly(at(-beam, beam, z0), at(beam, beam, z0), at(beam, beam, PAD_H), at(-beam, beam, PAD_H))}
          fill={`url(#${uid}-beam)`}
          opacity="0.7"
        />
      </motion.g>

      <motion.g variants={block}>
        <g
          style={{
            transform: lifted ? "translateY(-12px)" : "translateY(0)",
            transition: "transform .5s cubic-bezier(.22,1,.36,1)",
          }}
        >
          <g>
            {!reduce && (
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0;0 -7;0 0"
                keyTimes="0;0.5;1"
                calcMode="spline"
                keySplines=".45 0 .55 1;.45 0 .55 1"
                dur="5s"
                begin={`${-index * 1.6}s`}
                repeatCount="indefinite"
              />
            )}
            <circle cx={cx} cy={cy} r={q * 1.5} fill={`url(#${uid}-core)`} />
            {/* The edges at the back, seen through the glass. */}
            <path
              d={`${pathOf([at(-q, -q, z0), at(q, -q, z0)])} ${pathOf([at(-q, -q, z0), at(-q, q, z0)])} ${pathOf([at(-q, -q, z0), at(-q, -q, z1)])}`}
              stroke={LINE}
              strokeOpacity="0.2"
              strokeWidth="1"
              fill="none"
            />
            <polygon
              points={poly(at(q, -q, z1), at(q, q, z1), at(q, q, z0), at(q, -q, z0))}
              fill={accent}
              fillOpacity="0.1"
            />
            <polygon
              points={poly(at(-q, q, z1), at(q, q, z1), at(q, q, z0), at(-q, q, z0))}
              fill={accent}
              fillOpacity="0.05"
            />
            <polygon
              points={poly(at(-q, -q, z1), at(q, -q, z1), at(q, q, z1), at(-q, q, z1))}
              fill={accent}
              fillOpacity="0.14"
            />
            {!reduce && (
              <polygon
                points={poly(at(-q, -q, z1), at(q, -q, z1), at(q, -q, z0), at(q, q, z0), at(-q, q, z0), at(-q, q, z1))}
                fill={accent}
                fillOpacity="0.2"
                opacity="0"
              >
                {flash(1)}
              </polygon>
            )}
            {/* The front edges. */}
            <path
              d={`${pathOf([at(-q, q, z1), at(-q, -q, z1), at(q, -q, z1), at(q, q, z1), at(-q, q, z1), at(-q, q, z0), at(q, q, z0), at(q, -q, z0), at(q, -q, z1)])} ${pathOf([at(q, q, z1), at(q, q, z0)])}`}
              stroke={LINE}
              strokeOpacity={lifted ? 0.85 : 0.5}
              strokeWidth="1.2"
              strokeLinejoin="round"
              fill="none"
              style={{ transition: "stroke-opacity .4s" }}
            />
            <Icon x={cx - 16} y={cy - 16} width={32} height={32} color={accent} strokeWidth={1.6} />
          </g>
        </g>
      </motion.g>
    </g>
  )
}
