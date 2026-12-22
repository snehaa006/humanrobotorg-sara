import { motion, useReducedMotion } from "motion/react"
import { useId, type ReactNode } from "react"
import { Link } from "react-router"
import { Arrow, EASE, Reveal } from "@/components/site/motion"
import type { Study } from "@/data/studies"
import { cn } from "@/lib/utils"

const INK = "#3b8c84"

/** A dot that runs along a path forever; nothing when motion is reduced. */
function Runner({ d, dur, begin = 0, r = 2.6, still }: { d: string; dur: number; begin?: number; r?: number; still: boolean }) {
  if (still) return null
  return (
    <circle r={r} fill={INK}>
      <animateMotion path={d} dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" />
    </circle>
  )
}

/** A ring that swells and fades from a point, on a loop. */
function Ping({ x, y, begin = 0, still }: { x: number; y: number; begin?: number; still: boolean }) {
  if (still) return null
  return (
    <circle cx={x} cy={y} r="3" fill="none" stroke={INK} strokeWidth="1">
      <animate attributeName="r" values="3;12" dur="2.4s" begin={`${-begin}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.9;0" dur="2.4s" begin={`${-begin}s`} repeatCount="indefinite" />
    </circle>
  )
}

/*
  One line drawing per study, read left to right as the work gets closer to
  the real world: a conversation, a screen shown to people, a dashed (simulated)
  room, then solid buildings out in the field.
*/

function Talk({ still, arrow }: { still: boolean; arrow: string }) {
  const out = "M88 44 C108 18 132 18 152 44"
  const back = "M152 68 C132 94 108 94 88 68"
  return (
    <>
      <circle cx="64" cy="56" r="22" />
      <circle cx="64" cy="56" r="3" fill={INK} />
      <circle cx="176" cy="56" r="22" />
      <circle cx="176" cy="56" r="11" strokeDasharray="3 3" />
      <path d={out} markerEnd={arrow} />
      <path d={back} strokeDasharray="4 4" markerEnd={arrow} />
      {[24, 30, 36].map((x, k) => (
        <path key={x} d={`M${x} ${48 - k * 4} V${64 + k * 4}`} opacity={0.35 + k * 0.2} />
      ))}
      {[204, 210, 216].map((x, k) => (
        <path key={x} d={`M${x} ${40 + k * 4} V${72 - k * 4}`} opacity={0.75 - k * 0.2} />
      ))}
      <Runner d={out} dur={2.4} still={still} />
      <Runner d={back} dur={2.4} begin={1.2} still={still} />
    </>
  )
}

function Screen({ still }: { still: boolean }) {
  const fans = [24, 56, 88].map((y) => `M100 56 C134 56 136 ${y} 164 ${y}`)
  const bars = [26, 38, 16]
  return (
    <>
      <rect x="26" y="28" width="74" height="56" rx="6" />
      <path d="M55 44 V68 L75 56 Z" />
      <path d="M38 94 H88" opacity="0.5" />
      {fans.map((d) => (
        <path key={d} d={d} opacity="0.7" />
      ))}
      {[24, 56, 88].map((y, k) => (
        <g key={y}>
          <circle cx="174" cy={y} r="8" />
          <circle cx="174" cy={y - 2} r="2.4" fill={INK} />
          <line x1="190" y1={y} x2={190 + bars[k]} y2={y} strokeWidth="3">
            {!still && (
              <animate
                attributeName="x2"
                values={`${190 + bars[k] * 0.4};${190 + bars[k]};${190 + bars[k] * 0.4}`}
                dur={`${2.2 + k * 0.5}s`}
                repeatCount="indefinite"
              />
            )}
          </line>
        </g>
      ))}
      {fans.map((d, k) => (
        <Runner key={d} d={d} dur={1.8} begin={k * 0.6} r={2.2} still={still} />
      ))}
    </>
  )
}

function Room({ still }: { still: boolean }) {
  const route = "M84 74 A36 12 0 1 0 156 74 A36 12 0 1 0 84 74"
  return (
    <>
      {[
        [44, 10, 1, 1],
        [196, 10, -1, 1],
        [44, 102, 1, -1],
        [196, 102, -1, -1],
      ].map(([x, y, sx, sy]) => (
        <path key={`${x}${y}`} d={`M${x} ${y + 9 * sy} V${y} H${x + 9 * sx}`} opacity="0.55" />
      ))}
      <path d="M62 94 V52 L120 20 L178 52 V94" strokeDasharray="5 4" />
      <path d="M22 94 H218" />
      <path d={route} strokeDasharray="2 4" opacity="0.6" />
      <circle cx="108" cy="70" r="4.5" />
      <path d="M102 82 a6 6 0 0 1 12 0" />
      <circle cx="134" cy="68" r="4.5" />
      <path d="M128 80 a6 6 0 0 1 12 0" />
      {still ? (
        <circle cx="156" cy="74" r="5" fill={INK} />
      ) : (
        <circle r="5" fill={INK}>
          <animateMotion path={route} dur="4s" repeatCount="indefinite" />
        </circle>
      )}
    </>
  )
}

function Field({ still, arrow }: { still: boolean; arrow: string }) {
  const ground = "M18 92 H214"
  const pins: [number, number][] = [
    [52, 40],
    [111, 26],
    [168, 32],
  ]
  return (
    <>
      <path d={ground} markerEnd={arrow} />
      {[24, 30, 86, 142, 198].map((x) => (
        <path key={x} d={`M${x} 98 V104`} opacity="0.5" />
      ))}
      <path d="M36 92 V66 L52 53 L68 66 V92" />
      <path d="M46 92 V78 H58 V92" />
      <rect x="96" y="40" width="30" height="52" />
      {[50, 62, 74].map((y) => (
        <path key={y} d={`M103 ${y} H119`} opacity="0.6" />
      ))}
      <path d="M150 92 V62 L168 47 L186 62 V92" />
      <rect x="160" y="68" width="16" height="12" />
      {pins.map(([x, y], k) => (
        <g key={x}>
          <path d={`M${x} ${y + 8} V${y + 3}`} opacity="0.5" />
          <circle cx={x} cy={y} r="3" fill={INK} />
          <Ping x={x} y={y} begin={k * 0.8} still={still} />
        </g>
      ))}
      <Runner d={ground} dur={3.2} still={still} />
    </>
  )
}

function Drawing({ index }: { index: number }) {
  const still = !!useReducedMotion()
  const id = `sg${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const arrow = `url(#${id})`
  const art: ReactNode[] = [
    <Talk key="talk" still={still} arrow={arrow} />,
    <Screen key="screen" still={still} />,
    <Room key="room" still={still} />,
    <Field key="field" still={still} arrow={arrow} />,
  ]
  return (
    <svg viewBox="0 0 240 112" className="h-auto w-full max-w-[300px]" aria-hidden="true">
      <defs>
        <marker id={id} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M1 1 L6 4 L1 7" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      <g fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        {art[index % art.length]}
      </g>
    </svg>
  )
}

/**
  The four studies as white tiles laid out like a chequerboard on a soft
  green glow: the heading takes the first square, the studies follow in
  order, and the last square is left open. Each tile has a line drawing that
  wipes in as it scrolls into view and keeps moving quietly afterwards.
*/
export function StudyGrid({ studies, title, eyebrow, id }: { studies: Study[]; title: string; eyebrow: string; id: string }) {
  const reduce = useReducedMotion()
  return (
    <div className="relative">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] right-[-14%] h-[90%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(88,166,166,0.42),rgba(88,166,166,0.14)_55%,rgba(88,166,166,0))] blur-2xl"
        animate={reduce ? undefined : { x: [0, -40, 0], y: [0, 24, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative grid gap-[6px] md:grid-cols-2 lg:grid-cols-3">
        <Reveal className="pb-8 md:col-span-2 md:pb-10 lg:col-span-1 lg:pr-10 lg:pb-0">
          <p className="eyebrow m-0 mb-4 flex items-center gap-2.5 text-teal-text">
            <span className="block size-2 bg-teal" />
            {eyebrow}
          </p>
          <h2 id={id} className="m-0 max-w-[520px] text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[38px]">
            {title}
          </h2>
        </Reveal>
        <ol className="contents">
          {studies.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={0.08 + i * 0.1} className="flex">
              <Link
                to={`/studies/${s.slug}`}
                className="group flex w-full flex-col rounded-[4px] bg-white p-6 shadow-[0_1px_0_rgba(19,32,31,0.06)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-30px_rgba(15,29,28,0.45)] md:min-h-[420px] md:p-7"
              >
                <span className="flex h-7 items-center justify-between gap-3">
                  <span className={cn("eyebrow", i === 0 ? "text-coral-text" : "text-teal-text")}>
                    {String(s.step).padStart(2, "0")}
                  </span>
                  {s.price ? <span className="eyebrow rounded-full bg-coral px-2.5 py-[5px] text-ink">{s.price}</span> : null}
                </span>
                {/* The trigger sits on an unclipped wrapper: a fully clipped box never counts as in view. */}
                <motion.span className="mt-5 block" initial={reduce ? false : "hide"} whileInView="show" viewport={{ once: true, amount: 0.5 }}>
                  <motion.span
                    className="block"
                    variants={{
                      hide: { clipPath: "inset(0 100% 0 0)", opacity: 0.2 },
                      show: { clipPath: "inset(0 0% 0 0)", opacity: 1, transition: { duration: 1.2, ease: EASE, delay: 0.2 + i * 0.1 } },
                    }}
                  >
                    <Drawing index={i} />
                  </motion.span>
                </motion.span>
                <h3 className="m-0 mt-8 text-[22px] leading-[1.15] font-semibold tracking-[-0.01em] md:mt-12">{s.name}</h3>
                <span className="mt-5 block text-[13px] leading-[1.45] font-medium text-teal-text">{s.when}</span>
                <span className="mt-2.5 block text-[14px] leading-[1.55] text-ink-2">{s.summary}</span>
                <span className="mt-auto block pt-5 text-[13px] text-teal-text">
                  Learn more <Arrow className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ol>
      </div>
    </div>
  )
}
