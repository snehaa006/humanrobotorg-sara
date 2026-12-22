/*
  The figures of the Our Work library scene, drawn in the room picture's own
  1400-unit frame: a wooden library step with brass fittings, a reader in a
  coral sweater on its top step turning the pages of a book, and a white
  robot at its foot holding the rail steady and looking up at her. Each takes
  a `still` flag that leaves out its small looping motions.
*/

type Pt = readonly [number, number]

const EYE = "#8ff5e6"
const RING = "#4cb8ac"
const SEAM = "#c3d4d1"
const EASE = ".45 0 .55 1"

const spl = (n: number) => Array(n).fill(EASE).join(";")
const pts = (ps: Pt[]) => ps.map((p) => p.join(",")).join(" ")

/** A part from a to b, w1 wide at a and w2 at b, with round ends. Its fill's y runs across it. */
function Limb({ a, b, w1, w2 = w1, fill }: { a: Pt; b: Pt; w1: number; w2?: number; fill: string }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  const r1 = w1 / 2
  const r2 = w2 / 2
  return (
    <path
      transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}
      d={`M0 ${-r1} L${len} ${-r2} A${r2} ${r2} 0 0 1 ${len} ${r2} L0 ${r1} A${r1} ${r1} 0 0 1 0 ${-r1} Z`}
      fill={fill}
    />
  )
}

type Loop = { values: (number | string)[]; times: number[]; dur: number; begin?: number }

/** A looping turn about a pivot; nothing when still. */
function Turn({ still, pivot, values, times, dur, begin = 0 }: Loop & { still: boolean; pivot: Pt }) {
  if (still) return null
  return (
    <animateTransform
      attributeName="transform"
      type="rotate"
      values={values.map((v) => `${v} ${pivot[0]} ${pivot[1]}`).join(";")}
      keyTimes={times.join(";")}
      dur={`${dur}s`}
      begin={`${-begin}s`}
      repeatCount="indefinite"
      calcMode="spline"
      keySplines={spl(values.length - 1)}
    />
  )
}

/** A looping attribute; nothing when still. */
function Anim({ still, attr, values, times, dur, begin = 0 }: Loop & { still: boolean; attr: string }) {
  if (still) return null
  return (
    <animate
      attributeName={attr}
      values={values.join(";")}
      keyTimes={times.join(";")}
      dur={`${dur}s`}
      begin={`${-begin}s`}
      repeatCount="indefinite"
      calcMode="spline"
      keySplines={spl(values.length - 1)}
    />
  )
}

export function FigureDefs() {
  const lin = (id: string, stops: string[], x2 = 1, y2 = 0) => (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      {stops.map((c, i) => (
        <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
      ))}
    </linearGradient>
  )
  return (
    <defs>
      {lin("lf-wood", ["#efc597", "#d59d68", "#b07344"])}
      {lin("lf-wood-far", ["#c48a5a", "#9a643c"])}
      {lin("lf-tread", ["#f8e0c0", "#e6b987"], 0, 1)}
      {lin("lf-edge", ["#d49a66", "#ac703f"], 0, 1)}
      {lin("lf-brass", ["#f8e3a6", "#d9b15c", "#a87c31"], 0, 1)}
      {lin("lf-knit", ["#fbb29d", "#f2937e", "#d8705a"], 0, 1)}
      {lin("lf-knit-body", ["#fab09b", "#f1917a", "#d26a55"])}
      {lin("lf-pants", ["#2f5854", "#1e3b38", "#132826"])}
      {lin("lf-pants-far", ["#1a3331", "#10201f"])}
      {lin("lf-skin", ["#f4caae", "#dda186"], 1, 1)}
      {lin("lf-hair", ["#553a30", "#22160f"], 1, 1)}
      {lin("lf-shell", ["#ffffff", "#eef4f3", "#b7cac6"], 0, 1)}
      {lin("lf-shell-far", ["#e4ecea", "#a9bdb9"], 0, 1)}
      {lin("lf-shell-body", ["#ffffff", "#f0f5f4", "#c0d1ce"], 1, 0.3)}
      {lin("lf-dark", ["#465d5c", "#111d1d"], 1, 1)}
      {lin("lf-visor", ["#33605c", "#0c1918", "#030909"], 0.6, 1)}
      {lin("lf-page", ["#fffdf9", "#f1e6dc"])}
      <radialGradient id="lf-bloom">
        <stop offset="0" stopColor={EYE} stopOpacity=".55" />
        <stop offset="1" stopColor={EYE} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="lf-shadow">
        <stop offset="0" stopColor="#13201f" stopOpacity=".24" />
        <stop offset=".6" stopColor="#13201f" stopOpacity=".08" />
        <stop offset="1" stopColor="#13201f" stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}

/** Soft contact shadows on the floor. */
export function FloorShadows() {
  return (
    <g>
      <ellipse cx="740" cy="1296" rx="250" ry="26" fill="url(#lf-shadow)" />
      <ellipse cx="1010" cy="1300" rx="120" ry="18" fill="url(#lf-shadow)" />
    </g>
  )
}

/* ---------- The ladder ---------- */

const D: Pt = [52, -30] // from the near side of the ladder to the far side
const sh = (p: Pt, k = 1): Pt => [p[0] + D[0] * k, p[1] + D[1] * k]
const PLATFORM = 700
const STRINGER: [Pt, Pt] = [
  [796, 712],
  [905, 1300],
]
const LEG: [Pt, Pt] = [
  [650, 712],
  [548, 1300],
]
const along = ([a, b]: [Pt, Pt], y: number): Pt => [a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]), y]
const TREADS = [815, 930, 1045, 1160]

/** A wooden member from a to b, lit on its left edge. */
function Beam({ a, b, w, far }: { a: Pt; b: Pt; w: number; far?: boolean }) {
  return (
    <g>
      <polygon points={pts([[a[0] - w / 2, a[1]], [a[0] + w / 2, a[1]], [b[0] + w / 2, b[1]], [b[0] - w / 2, b[1]]])} fill={far ? "url(#lf-wood-far)" : "url(#lf-wood)"} />
      {!far && <path d={`M${a[0] - w / 2 + 4} ${a[1] + 6} L${b[0] - w / 2 + 4} ${b[1] - 6}`} stroke="#fbe5c8" strokeWidth="2.5" strokeLinecap="round" opacity=".75" />}
    </g>
  )
}

function Side({ far = false }: { far?: boolean }) {
  const k = far ? 1 : 0
  const [st, sf] = STRINGER.map((p) => sh(p, k))
  const [lt, lf] = LEG.map((p) => sh(p, k))
  const s1 = sh(along(STRINGER, 1010), k)
  const l1 = sh(along(LEG, 1010), k)
  return (
    <g>
      <Beam a={lt} b={[lf[0], lf[1] - 12]} w={26} far={far} />
      <rect x={lf[0] - 15} y={lf[1] - 16} width="30" height="16" rx="5" fill="#1d2b2a" />
      <path d={`M${l1[0] + 8} ${l1[1]} L${s1[0] - 10} ${s1[1]}`} stroke={far ? "#8f6a2c" : "url(#lf-brass)"} strokeWidth={far ? 5 : 7} strokeLinecap="round" />
      <Beam a={st} b={[sf[0], sf[1] - 18]} w={30} far={far} />
      <rect x={sf[0] - 15} y={sf[1] - 22} width="30" height="10" rx="3" fill="url(#lf-brass)" />
      <circle cx={sf[0]} cy={sf[1] - 10} r="11" fill="#1d2b2a" />
      <circle cx={sf[0]} cy={sf[1] - 10} r="4" fill="url(#lf-brass)" />
    </g>
  )
}

function Tread({ y }: { y: number }) {
  const [x] = along(STRINGER, y)
  const a: Pt = [x - 36, y]
  const b: Pt = [x + 36, y]
  return (
    <g>
      <polygon points={pts([a, b, sh(b), sh(a)])} fill="url(#lf-tread)" />
      <rect x={a[0]} y={y} width="72" height="14" rx="2" fill="url(#lf-edge)" />
      <path d={`M${a[0] + 3} ${y + 1.5} H${b[0] - 3}`} stroke="#fdebd2" strokeWidth="2" />
    </g>
  )
}

/** A handrail rising from the top of the steps and curving back over the platform. */
function Rail({ far = false }: { far?: boolean }) {
  const k = far ? 1 : 0
  const [x0, y0] = sh([806, PLATFORM], k)
  const d = `M${x0} ${y0} L${x0 + 4} ${y0 - 150} C${x0 + 6} ${y0 - 186} ${x0 - 10} ${y0 - 196} ${x0 - 36} ${y0 - 196} L${x0 - 92} ${y0 - 196}`
  return (
    <g>
      <path d={d} stroke={far ? "#9a643c" : "#b87a49"} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {!far && <path d={d} stroke="#f2c999" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" transform="translate(-3 -3)" opacity=".8" />}
      <circle cx={x0 - 96} cy={y0 - 196} r={far ? 10 : 12} fill="url(#lf-brass)" />
      <circle cx={x0 + 2} cy={y0 - 4} r={far ? 9 : 11} fill="url(#lf-brass)" />
    </g>
  )
}

/** The library step, everything but the near handrail; its top step is at y = 700. */
export function Ladder() {
  const a: Pt = [638, PLATFORM]
  const b: Pt = [818, PLATFORM]
  return (
    <g>
      <Side far />
      <Rail far />
      {TREADS.map((y) => (
        <Tread key={y} y={y} />
      ))}
      <polygon points={pts([a, b, sh(b), sh(a)])} fill="url(#lf-tread)" />
      <path d={`M${pts([sh(a), sh(b)])}`} stroke="#d9a877" strokeWidth="2" />
      <rect x={a[0]} y={PLATFORM} width={b[0] - a[0]} height="26" rx="3" fill="url(#lf-edge)" />
      <path d={`M${a[0] + 4} ${PLATFORM + 2} H${b[0] - 4}`} stroke="#fdebd2" strokeWidth="2.5" />
      <Side />
    </g>
  )
}

/** The near handrail, drawn in front of the reader. */
export function LadderRail() {
  return <Rail />
}

/* ---------- The reader ---------- */

/**
  The reader, standing on the top step and facing the shelves on the left,
  head bowed over an open book held at her chest: coral knit sweater, deep
  teal wide trousers, white trainers, round glasses, hair in a low bun.
  Drawn about her feet at (0, 0).
*/
function ReaderBody({ still }: { still: boolean }) {
  return (
    <g>
      {/* Far leg and trainer. */}
      <path d="M2 -262 L44 -258 C46 -180 48 -104 50 -36 L10 -34 C8 -104 6 -180 2 -262 Z" fill="url(#lf-pants-far)" />
      <path d="M14 -36 H46 V-24 H14 Z" fill="#d7a083" />
      <path d="M8 -26 H44 C52 -26 56 -18 56 -10 V-2 H-12 C-14 -14 -6 -26 8 -26 Z" fill="#ecebe6" />
      <rect x="-12" y="-6" width="68" height="6" rx="2" fill="#e88069" />

      {/* Far arm, behind her, its hand at the book's far edge. */}
      <Limb a={[-28, -418]} b={[-58, -340]} w1={36} w2={30} fill="url(#lf-knit)" />
      <Limb a={[-58, -340]} b={[-170, -340]} w1={30} w2={26} fill="url(#lf-knit)" />

      {/* Neck. */}
      <path d="M-26 -470 L-2 -468 L2 -440 L-24 -440 Z" fill="#d79c7f" />

      {/* Near leg and trainer, a step forward. */}
      <path d="M-44 -262 L12 -258 C8 -180 0 -104 -8 -38 L-54 -36 C-52 -104 -50 -180 -44 -262 Z" fill="url(#lf-pants)" />
      <path d="M-10 -40 C-26 -36 -40 -36 -54 -40" stroke="#2f5854" strokeWidth="3" fill="none" />
      <path d="M-22 -240 C-24 -180 -28 -110 -32 -52" stroke="#3c6a65" strokeWidth="2.4" fill="none" opacity=".7" />
      <path d="M-48 -38 H-14 V-26 H-48 Z" fill="#e2ab8e" />
      <path d="M-56 -28 H-8 C0 -28 4 -20 4 -12 V-2 H-86 C-88 -16 -74 -28 -56 -28 Z" fill="#fbfbf8" />
      <rect x="-86" y="-6" width="90" height="6" rx="2" fill="#e88069" />
      <path d="M-52 -18 H-10" stroke="#e1e0da" strokeWidth="2" />
      <path d="M-30 -26 L-26 -12 M-38 -26 L-34 -12" stroke="#d5d4cd" strokeWidth="1.6" />

      {/* The sweater, roomy, with a ribbed hem. */}
      <path
        d="M-24 -448 C-42 -442 -54 -424 -58 -398 C-62 -360 -58 -320 -58 -292 C-58 -280 -60 -270 -62 -258 L48 -254 C52 -290 54 -340 50 -380 C48 -416 36 -442 16 -450 C4 -454 -12 -452 -24 -448 Z"
        fill="url(#lf-knit-body)"
      />
      <path d="M-61 -276 C-24 -268 14 -266 50 -270 L48 -254 L-62 -258 Z" fill="#d66f59" />
      {Array.from({ length: 14 }, (_, i) => -56 + i * 7.6).map((x) => (
        <path key={x} d={`M${x} -270 V-258`} stroke="#bf5c47" strokeWidth="1.4" opacity=".55" />
      ))}
      <path d="M-24 -446 C-14 -436 0 -436 12 -446" stroke="#d66f59" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M-44 -400 C-36 -360 -36 -320 -42 -286" stroke="#fcc4b5" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".45" />
      <path d="M30 -400 C36 -360 36 -320 32 -286" stroke="#c9604b" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".35" />

      {/* Head, bowed to the book; it nods a little as the lines go by. */}
      <g>
        <Turn still={still} pivot={[-12, -458]} values={[0, -3, 1, 0]} times={[0, 0.4, 0.75, 1]} dur={6} />
        <g transform="translate(-20 -506) rotate(-26) scale(1.14)">
          <path
            d="M4 -44 C-22 -44 -38 -28 -38 -8 C-38 -2 -40 2 -45 9 L-39 12 C-39 16 -38 20 -36 22 C-37 26 -35 32 -29 36 C-21 42 -7 42 3 36 L18 28 C34 22 40 4 38 -12 C36 -34 24 -44 4 -44 Z"
            fill="url(#lf-skin)"
          />
          <path
            d="M-36 -12 C-38 -38 -18 -52 6 -50 C30 -48 44 -30 42 -4 C41 10 34 24 22 30 L16 12 C18 -2 10 -14 -6 -18 C-18 -21 -28 -19 -36 -12 Z"
            fill="url(#lf-hair)"
          />
          <circle cx="36" cy="-30" r="17" fill="url(#lf-hair)" />
          <path d="M26 -42 C34 -48 46 -46 51 -36" stroke="#7a5446" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M-22 -44 C-6 -50 14 -50 28 -42" stroke="#7a5446" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".7" />
          <ellipse cx="9" cy="2" rx="6.5" ry="9.5" fill="#d99a7d" />
          <path d="M-31 -1 C-28 2 -23 2 -20 0" stroke="#3a2620" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M-33 -11 C-29 -14 -23 -14 -19 -12" stroke="#4b322a" strokeWidth="2" strokeLinecap="round" fill="none" />
          <ellipse cx="-26" cy="-1" rx="10" ry="9" fill="#fff" fillOpacity=".18" stroke="#1f3533" strokeWidth="2.2" />
          <path d="M-16 -2 L4 -2" stroke="#1f3533" strokeWidth="2" />
          <path d="M-37 27 C-34 29 -31 29 -29 28" stroke="#c0705c" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <ellipse cx="-14" cy="14" rx="8" ry="5" fill="#f19c87" opacity=".35" />
        </g>
      </g>

      {/* The open book, tipped up towards her. */}
      <g transform="translate(-122 -370) rotate(-24) scale(1.2)">
        <path d="M0 22 C-20 14 -42 12 -62 16 L-64 -8 C-42 -12 -20 -8 0 2 C20 -8 42 -12 64 -8 L62 16 C42 12 20 14 0 22 Z" fill="#2f6b65" />
        <path d="M0 16 C-18 8 -38 6 -58 10 L-60 -6 C-40 -10 -18 -6 0 4 Z" fill="url(#lf-page)" />
        <path d="M0 16 C18 8 38 6 58 10 L60 -6 C40 -10 18 -6 0 4 Z" fill="url(#lf-page)" />
        <path d="M0 4 V16" stroke="#e5d6ca" strokeWidth="1.6" />
        <g stroke="#d9c9bd" strokeWidth="1.5">
          {[-2, 2, 6].map((d) => (
            <path key={`l${d}`} d={`M-10 ${d + 2} C-22 ${d - 3} -36 ${d - 4} -50 ${d - 2}`} fill="none" />
          ))}
          {[-2, 2, 6].map((d) => (
            <path key={`r${d}`} d={`M10 ${d + 2} C22 ${d - 3} 36 ${d - 4} 50 ${d - 2}`} fill="none" />
          ))}
        </g>
        {/* A page lifting from the right and settling on the left. */}
        {!still && (
          <path d="M0 16 C18 8 38 6 58 10 L60 -6 C40 -10 18 -6 0 4 Z" fill="#fffdf9" stroke="#eadfd6" strokeWidth="1">
            <animateTransform
              attributeName="transform"
              type="matrix"
              values="1 0 0 1 0 0;1 0 0 1 0 0;0.2 -0.35 0 1 0 0;-0.6 -0.2 0 1 0 0;-1 0 0 1 0 0;-1 0 0 1 0 0"
              keyTimes="0;.5;.6;.68;.76;1"
              dur="7s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines={spl(5)}
            />
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.49;.5;.76;.78;1" dur="7s" repeatCount="indefinite" />
          </path>
        )}
      </g>

      {/* Near arm in front, its hand under the book. */}
      <Limb a={[18, -420]} b={[-4, -334]} w1={40} w2={34} fill="url(#lf-knit)" />
      <Limb a={[-4, -334]} b={[-62, -366]} w1={34} w2={28} fill="url(#lf-knit)" />
      <path d="M-56 -380 L-74 -372 L-66 -352 L-48 -360 Z" fill="#d66f59" />
      <path d="M-70 -372 C-80 -378 -92 -376 -96 -368 C-98 -360 -90 -354 -78 -356 L-66 -358 Z" fill="url(#lf-skin)" />
      <path d="M-172 -352 C-182 -356 -192 -350 -192 -340 C-190 -330 -180 -328 -170 -332 Z" fill="url(#lf-skin)" />
      <path d="M-186 -352 C-182 -360 -174 -362 -168 -358" stroke="url(#lf-skin)" strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  )
}

export function Reader({ still }: { still: boolean }) {
  return (
    <g transform="translate(724 700)">
      <ReaderBody still={still} />
    </g>
  )
}

/* ---------- The robot ---------- */

function Joint({ at, r }: { at: Pt; r: number }) {
  return (
    <g>
      <circle cx={at[0]} cy={at[1]} r={r} fill="url(#lf-dark)" />
      <circle cx={at[0]} cy={at[1]} r={r * 0.5} fill="none" stroke={EYE} strokeOpacity=".55" strokeWidth="1.6" />
    </g>
  )
}

/** A hand closed round the ladder's near stringer at height y: palm to its right, fingers across its front. */
function Grip({ y, still, begin }: { y: number; still: boolean; begin: number }) {
  const [x] = along(STRINGER, y)
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="6" y="-19" width="34" height="38" rx="12" fill="url(#lf-dark)" />
      <rect x="-18" y="-16" width="36" height="32" rx="9" fill="#24393b" />
      {[-8, 0, 8].map((d) => (
        <path key={d} d={`M-16 ${d} H14`} stroke="#0f1a1a" strokeWidth="1.6" />
      ))}
      {[-12, -4, 4, 12].map((d) => (
        <path key={d} d={`M-13 ${d - 1.6} H-6`} stroke="#5d7a7b" strokeWidth="1.6" strokeLinecap="round" />
      ))}
      <path d="M22 -16 C14 -24 2 -26 -8 -22" stroke="#24393b" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M28 -10 V10" stroke={EYE} strokeWidth="2" strokeLinecap="round">
        <Anim still={still} attr="stroke-opacity" values={[0.3, 0.9, 0.3]} times={[0, 0.5, 1]} dur={2.6} begin={begin} />
      </path>
    </g>
  )
}

/**
  A tall white robot to the right of the ladder, both hands on its rail and
  head tipped up to the reader: a smooth helmet with a dark glass face and two
  lit eyes, graphite joints, a light at its chest.
*/
export function Robot({ still }: { still: boolean }) {
  return (
    <g>
      {/* Far arm, behind the body. */}
      <circle cx="962" cy="906" r="22" fill="url(#lf-shell-far)" />
      <Limb a={[960, 912]} b={[906, 990]} w1={34} w2={28} fill="url(#lf-shell-far)" />
      <Limb a={[906, 990]} b={[872, 940]} w1={30} w2={24} fill="url(#lf-shell-far)" />
      <Joint at={[906, 990]} r={15} />
      <Grip y={936} still={still} begin={1.3} />

      {/* Far leg. */}
      <path d="M960 1060 C958 1100 954 1140 950 1176 L986 1180 C994 1142 1004 1102 1008 1064 Z" fill="url(#lf-shell-far)" />
      <path d="M954 1192 C950 1222 954 1250 958 1268 L986 1268 C990 1248 992 1222 988 1194 Z" fill="url(#lf-shell-far)" />
      <Joint at={[969, 1182]} r={17} />
      <path d="M958 1264 H988 C996 1264 1000 1274 1000 1286 V1294 H926 C926 1280 940 1266 958 1264 Z" fill="url(#lf-shell-far)" />
      <rect x="926" y="1290" width="74" height="7" rx="3" fill="#1b2828" />

      {/* Waist and hips. */}
      <path d="M978 994 H1044 L1040 1038 H982 Z" fill="url(#lf-dark)" />
      {[1005, 1016, 1027].map((y) => (
        <path key={y} d={`M984 ${y} H1040`} stroke="#5d7573" strokeWidth="2" />
      ))}
      <path d="M966 1030 H1054 C1060 1054 1050 1076 1028 1084 L1008 1086 C982 1082 962 1058 966 1030 Z" fill="url(#lf-shell-body)" />
      <path d="M972 1040 C996 1046 1028 1046 1050 1040" stroke={RING} strokeWidth="2.2" fill="none" strokeLinecap="round" />

      {/* Near leg. */}
      <path d="M1004 1066 C1006 1104 1012 1144 1018 1178 L1062 1178 C1064 1140 1060 1100 1056 1062 Z" fill="url(#lf-shell-body)" />
      <path d="M1014 1080 C1016 1110 1020 1140 1024 1166" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M1018 1194 C1014 1224 1020 1252 1028 1270 L1066 1270 C1070 1250 1068 1222 1062 1196 Z" fill="url(#lf-shell-body)" />
      <path d="M1026 1206 C1024 1228 1028 1250 1034 1262" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M1046 1072 C1050 1110 1052 1146 1050 1170" stroke={SEAM} strokeWidth="1.6" fill="none" />
      <path d="M1052 1204 C1056 1228 1056 1250 1052 1266" stroke={SEAM} strokeWidth="1.6" fill="none" />
      <Joint at={[1040, 1184]} r={20} />
      <path d="M1016 1170 C1010 1180 1012 1194 1022 1200 C1026 1188 1026 1178 1016 1170 Z" fill="#fff" />
      <path d="M1032 1266 H1068 C1080 1266 1086 1278 1086 1290 V1298 H996 C996 1282 1010 1268 1032 1266 Z" fill="url(#lf-shell-body)" />
      <rect x="996" y="1294" width="90" height="7" rx="3" fill="#1b2828" />
      <path d="M1006 1286 H1078" stroke={RING} strokeWidth="2" strokeLinecap="round" />

      {/* Chest. */}
      <path
        d="M954 904 C966 880 1040 872 1072 890 C1082 926 1076 966 1058 998 C1030 1010 996 1010 974 1000 C958 972 948 936 954 904 Z"
        fill="url(#lf-shell-body)"
      />
      <path d="M1030 888 C1024 928 1024 968 1032 1004" stroke={SEAM} strokeWidth="1.6" fill="none" />
      <path d="M964 952 C988 962 1010 962 1026 952" stroke={SEAM} strokeWidth="1.6" fill="none" />
      <path d="M970 900 C990 888 1020 886 1042 890" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M1052 912 C1058 940 1056 968 1048 990" stroke={RING} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M1074 904 C1080 932 1076 962 1062 990" stroke={RING} strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="994" cy="926" r="22" fill="url(#lf-bloom)" />
      <circle cx="994" cy="926" r="10" fill="url(#lf-dark)" />
      <circle cx="994" cy="926" r="5" fill={EYE}>
        <Anim still={still} attr="opacity" values={[0.5, 1, 0.5]} times={[0, 0.5, 1]} dur={2.8} />
      </circle>

      {/* Neck. */}
      <path d="M984 858 H1012 L1015 890 H981 Z" fill="url(#lf-dark)" />
      {[866, 877].map((y) => (
        <path key={y} d={`M986 ${y} H1011`} stroke="#5d7573" strokeWidth="2" />
      ))}

      {/* Head: tipped up to the reader; it glances down at its hands while the ladder rocks. */}
      <g>
        <Turn still={still} pivot={[998, 864]} values={[0, 0, -22, -22, 3, 0, 0]} times={[0, 0.22, 0.29, 0.38, 0.47, 0.56, 1]} dur={12} />
        <g transform="translate(998 868) rotate(22)">
          <path d="M-2 -124 C32 -124 54 -100 54 -66 C54 -32 36 -8 2 -6 C-30 -4 -56 -28 -56 -64 C-56 -100 -36 -124 -2 -124 Z" fill="url(#lf-shell-body)" />
          <path d="M-52 -82 C-46 -108 -20 -116 2 -110 C-8 -90 -10 -54 -2 -24 C-22 -18 -46 -30 -54 -52 C-56 -62 -55 -72 -52 -82 Z" fill="url(#lf-visor)" />
          <path d="M-52 -82 C-46 -108 -20 -116 2 -110 C-8 -90 -10 -54 -2 -24" stroke="#e2ecea" strokeWidth="1.6" fill="none" />
          <path d="M-42 -92 C-34 -102 -20 -106 -10 -104" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="-30" cy="-66" rx="30" ry="16" fill="url(#lf-bloom)" />
          <g fill={EYE}>
            <ellipse cx="-44" cy="-64" rx="4" ry="6">
              <Anim still={still} attr="ry" values={[6, 6, 0.8, 6]} times={[0, 0.92, 0.96, 1]} dur={5} />
            </ellipse>
            <ellipse cx="-22" cy="-66" rx="6.5" ry="6.5">
              <Anim still={still} attr="ry" values={[6.5, 6.5, 0.8, 6.5]} times={[0, 0.92, 0.96, 1]} dur={5} />
            </ellipse>
          </g>
          <circle cx="24" cy="-64" r="17" fill="url(#lf-shell)" />
          <circle cx="24" cy="-64" r="11" fill="url(#lf-dark)" />
          <circle cx="24" cy="-64" r="6" fill="none" stroke={EYE} strokeWidth="1.8" />
          <path d="M-28 -114 C-12 -122 10 -122 28 -114" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M-8 -14 C12 -10 30 -16 42 -30" stroke={SEAM} strokeWidth="1.6" fill="none" />
          <path d="M40 -110 C54 -96 58 -72 52 -46" stroke={RING} strokeOpacity=".55" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </g>
      </g>

      {/* Near arm, in front. */}
      <Limb a={[1054, 914]} b={[982, 996]} w1={40} w2={32} fill="url(#lf-shell)" />
      <Limb a={[982, 996]} b={[880, 1012]} w1={34} w2={26} fill="url(#lf-shell)" />
      <path d="M960 1000 L900 1008" stroke={RING} strokeWidth="2.4" strokeLinecap="round" />
      <Joint at={[982, 996]} r={17} />
      <circle cx="1056" cy="904" r="28" fill="url(#lf-shell-body)" />
      <path d="M1036 892 C1044 882 1060 880 1070 886" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <Grip y={1010} still={still} begin={0} />
    </g>
  )
}
