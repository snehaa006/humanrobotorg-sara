import createGlobe from "cobe"
import {
  AmbientLight,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  ConeGeometry,
  CubicBezierCurve3,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineLoop,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"
import { globeLook, phiFor } from "@/lib/globe-corridor"

/*
  The East–West corridor globe: the site's dark dotted globe (drawn by cobe)
  with three flights laid over it, from East Asia to the US and Europe. Each
  plane flies its dashed arc, which shades from teal at the origin to coral at
  the destination, and leaves a trail of fading beads; the airports pulse with
  rings. The flights are a three.js scene on a second canvas, turned exactly as
  cobe turns its globe and screened onto it. Sizes are in globe units, the
  globe's radius being 100.
*/

const PALETTE = {
  teal: "#58A6A6",
  offWhite: "#F2F2F2",
  peach: "#F2AD94",
  coral: "#F2937E",
  keyLight: "#FFF3EC",
  tealDeep: "#3B8C84",
  inkAmbient: "#1E3A37",
}

type LatLng = [number, number]

const ROUTES: { from: LatLng; to: LatLng; fromLabel: string; toLabel: string }[] = [
  { from: [35.55, 139.78], to: [37.62, -122.38], fromLabel: "HND", toLabel: "SFO" },
  { from: [40.08, 116.58], to: [42.36, -71.01], fromLabel: "PEK", toLabel: "BOS" },
  { from: [37.46, 126.44], to: [51.47, -0.46], fromLabel: "ICN", toLabel: "LHR" },
]

const R = 100
const DEG = Math.PI / 180
const LOOP_MS = 14_000 // one flight
const FADE = 300 / LOOP_MS // planes fade in and out over this much of a flight
const ARC_SCALE = 0.45 // arc height per angle flown
const HOVER = 2.5 // planes fly this far above their arc
const TRAIL = 16 // beads behind each plane
const TRAIL_MS = 110 // time between beads
const DASH = { length: 0.35, gap: 0.15, ms: 2500 }
const RING = { maxDeg: 4, degPerSec: 2, everyMs: 900 }
const VIEW = { lng: -168, theta: 0.55, scale: 0.92, spin: 0.037 } // spin in radians a second

/** A point on the unit globe, as cobe places it. */
function unit(lat: number, lng: number) {
  const a = lat * DEG
  const b = lng * DEG
  return new Vector3(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b))
}

function latLngOf(v: Vector3): LatLng {
  const n = v.clone().normalize()
  return [Math.asin(n.y) / DEG, Math.atan2(-n.z, n.x) / DEG]
}

/** Spherical interpolation between two unit vectors. */
function slerp(a: Vector3, b: Vector3, t: number) {
  const angle = Math.acos(Math.min(1, Math.max(-1, a.dot(b))))
  if (angle < 1e-9) return a.clone()
  const s = Math.sin(angle)
  return a
    .clone()
    .multiplyScalar(Math.sin((1 - t) * angle) / s)
    .addScaledVector(b, Math.sin(t * angle) / s)
}

/** Compass bearing from a to b, in radians. */
function bearing(a: Vector3, b: Vector3) {
  const [la1, ln1] = latLngOf(a).map((d) => d * DEG)
  const [la2, ln2] = latLngOf(b).map((d) => d * DEG)
  const dl = ln2 - ln1
  return Math.atan2(Math.sin(dl) * Math.cos(la2), Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl))
}

/** The surface frame at a point: east, north and up. */
function frameAt(up: Vector3) {
  const n = up.clone().normalize()
  const east = new Vector3(0, 1, 0).cross(n).normalize()
  const north = n.clone().cross(east).normalize()
  return new Matrix4().makeBasis(east, north, n)
}

/** The arc between two airports, raised in proportion to the distance flown. */
function arcCurve(a: Vector3, b: Vector3) {
  const angle = Math.acos(Math.min(1, Math.max(-1, a.dot(b))))
  const lift = 1 + 1.5 * (angle / 2) * ARC_SCALE
  return new CubicBezierCurve3(
    a.clone().multiplyScalar(R),
    slerp(a, b, 0.25).multiplyScalar(R * lift),
    slerp(a, b, 0.75).multiplyScalar(R * lift),
    b.clone().multiplyScalar(R),
  )
}

/** Maps a share of the arc's length to the curve's own parameter, so planes fly at an even speed. */
function evenSpeed(curve: CubicBezierCurve3, steps = 64) {
  const lengths = [0]
  let prev = curve.getPoint(0)
  for (let i = 1; i <= steps; i++) {
    const p = curve.getPoint(i / steps)
    lengths.push(lengths[i - 1] + p.distanceTo(prev))
    prev = p
  }
  const total = lengths[steps]
  return (share: number) => {
    const target = Math.min(1, Math.max(0, share)) * total
    let lo = 0
    let hi = steps
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (lengths[mid] <= target) lo = mid
      else hi = mid
    }
    return (lo + (target - lengths[lo]) / (lengths[hi] - lengths[lo] || 1)) / steps
  }
}

/** The arcs' look: dashes that run from origin to destination, teal to peach to coral. */
function arcMaterial() {
  return new ShaderMaterial({
    uniforms: {
      c0: { value: new Color(PALETTE.teal) },
      c1: { value: new Color(PALETTE.peach) },
      c2: { value: new Color(PALETTE.coral) },
      offset: { value: 0 },
      dash: { value: DASH.length },
      gap: { value: DASH.gap },
    },
    vertexShader: /* glsl */ `
      varying float vAlong;
      void main() {
        vAlong = uv.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 c0;
      uniform vec3 c1;
      uniform vec3 c2;
      uniform float offset;
      uniform float dash;
      uniform float gap;
      varying float vAlong;
      void main() {
        if (mod(vAlong - offset, dash + gap) > dash) discard;
        vec3 c = vAlong < 0.5 ? mix(c0, c1, vAlong * 2.0) : mix(c1, c2, vAlong * 2.0 - 1.0);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

/** A small swept-wing plane, nose along +z, fin along +y. */
function plane() {
  const body = new MeshStandardMaterial({
    color: PALETTE.coral,
    emissive: PALETTE.coral,
    emissiveIntensity: 1.6,
    roughness: 0.65,
    metalness: 0,
    transparent: true,
    side: DoubleSide,
  })
  const outline = new MeshBasicMaterial({ color: PALETTE.offWhite, side: BackSide, transparent: true, opacity: 0.9 })
  const tip = new MeshBasicMaterial({ color: PALETTE.offWhite, transparent: true })
  const group = new Group()

  const fuselage = new ConeGeometry(0.42, 3.2, 8)
  fuselage.rotateX(Math.PI / 2)
  group.add(new Mesh(fuselage, body))
  const rim = new Mesh(fuselage, outline)
  rim.scale.setScalar(1.08)
  group.add(rim)

  const wings = new BufferGeometry()
  wings.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0.7, -2.3, 0, -1.4, 2.3, 0, -1.4]), 3))
  wings.computeVertexNormals()
  group.add(new Mesh(wings, body))

  const fin = new BufferGeometry()
  fin.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, -0.9, 0, 0.95, -1.75, 0, 0, -1.75]), 3))
  fin.computeVertexNormals()
  group.add(new Mesh(fin, body))

  const nose = new Mesh(new SphereGeometry(0.22, 8, 8), tip)
  nose.position.set(0, 0, 1.6)
  group.add(nose)

  group.scale.setScalar(2)
  group.renderOrder = 10
  return { group, materials: [body, outline, tip] }
}

/** The beads a plane leaves behind it, shrinking and fading into the night. */
function trail() {
  const mesh = new InstancedMesh(
    new SphereGeometry(1, 6, 6),
    new MeshBasicMaterial({ color: PALETTE.peach, transparent: true, opacity: 0.85 }),
    TRAIL,
  )
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  const hidden = new Matrix4().makeScale(0, 0, 0)
  const from = new Color(PALETTE.peach)
  const to = new Color("#000")
  for (let i = 0; i < TRAIL; i++) {
    mesh.setMatrixAt(i, hidden)
    mesh.setColorAt(i, from.clone().lerp(to, i / TRAIL))
  }
  return mesh
}

/** An airport code lying on the globe, under its dot. */
function label(text: string, color: string) {
  const px = 64
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 96
  const ctx = canvas.getContext("2d")!
  ctx.font = `400 ${px}px Helvetica, Arial, sans-serif`
  ctx.fillStyle = "#fff"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(text, canvas.width / 2, canvas.height / 2)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4

  const size = 3.9 * DEG * R // capitals about 2.8° tall
  const unitPx = size / px
  const dotRadius = 0.45 * DEG * R
  const group = new Group()
  group.add(new Mesh(new CircleGeometry(dotRadius, 16), new MeshBasicMaterial({ color })))
  const plate = new Mesh(
    new PlaneGeometry(canvas.width * unitPx, canvas.height * unitPx),
    new MeshBasicMaterial({ color, map, transparent: true, depthWrite: false }),
  )
  plate.position.y = -(dotRadius * 1.5 + size * 0.5)
  group.add(plate)
  return group
}

/** Rings that spread from an airport and fade. */
function rings(color: string) {
  const points: Vector3[] = []
  for (let i = 0; i < 64; i++) points.push(new Vector3(Math.cos((i / 64) * Math.PI * 2), Math.sin((i / 64) * Math.PI * 2), 0))
  const circle = new BufferGeometry().setFromPoints(points)
  const count = Math.ceil(((RING.maxDeg / RING.degPerSec) * 1000) / RING.everyMs)
  return Array.from({ length: count }, () => new LineLoop(circle, new LineBasicMaterial({ color, transparent: true })))
}

export type FlightGlobe = { dispose: () => void }

/**
 * Builds the globe and its flights in `host` and runs them while on screen.
 * Drag sideways to turn it. With reduced motion the planes hold mid-flight
 * and nothing moves unless dragged. Returns null where WebGL is missing.
 */
export function createFlightGlobe(host: HTMLElement, { reduce }: { reduce: boolean }): FlightGlobe | null {
  const coarse = window.matchMedia("(pointer: coarse)").matches
  const modest = (navigator.hardwareConcurrency ?? 8) <= 4 || coarse
  const dpr = Math.min(window.devicePixelRatio || 1, modest ? 1.5 : 2)

  // The globe itself, as before.
  const base = document.createElement("canvas")
  base.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .7s"
  host.appendChild(base)
  let size = host.clientWidth || 1
  let phi = phiFor(VIEW.lng)
  let globe: ReturnType<typeof createGlobe>
  try {
    globe = createGlobe(base, {
      ...globeLook,
      devicePixelRatio: dpr,
      width: size,
      height: size,
      phi,
      theta: VIEW.theta,
      mapSamples: 22000,
      mapBrightness: 3.2,
      scale: VIEW.scale,
      markers: [],
      arcs: [],
    })
  } catch {
    base.remove()
    return null
  }
  const baseWrap = base.parentElement!
  baseWrap.style.position = "absolute"
  baseWrap.style.inset = "0"

  // The flights, on a canvas screened over the globe.
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
  } catch {
    return { dispose: () => (globe.destroy(), baseWrap.remove()) }
  }
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000)
  const canvas = renderer.domElement
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:screen;cursor:grab;touch-action:pan-y;opacity:0;transition:opacity .7s"
  host.appendChild(canvas)

  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
  camera.position.set(0, 0, 10)
  camera.lookAt(0, 0, 0)

  // Light from over the viewer's left shoulder, a teal rim from behind.
  const key = new DirectionalLight(PALETTE.keyLight, 1.2 * Math.PI)
  key.position.set(-0.9, 0.8, 1)
  const rim = new DirectionalLight(PALETTE.tealDeep, 0.9 * Math.PI)
  rim.position.set(0, -0.35, -1)
  scene.add(new AmbientLight(PALETTE.inkAmbient, 0.45 * Math.PI), key, rim)

  // cobe's globe has radius 0.8 × scale in clip space; this group matches it.
  const world = new Group()
  world.scale.setScalar((0.8 * VIEW.scale) / R)
  scene.add(world)
  const hide = new Mesh(new SphereGeometry(R, 64, 64), new MeshBasicMaterial({ colorWrite: false }))
  hide.renderOrder = -1 // hides what passes behind the globe
  world.add(hide)

  const dashes = arcMaterial()
  const flights = ROUTES.map((route) => {
    const a = unit(...route.from)
    const b = unit(...route.to)
    const curve = arcCurve(a, b)
    world.add(new Mesh(new TubeGeometry(curve, 96, 0.3, 6, false), dashes))
    const craft = plane()
    const beads = trail()
    world.add(craft.group, beads)
    return { a, b, curve, even: evenSpeed(curve), craft, beads, history: [] as Vector3[], lastBead: 0, lastShare: 1 }
  })

  const airports = ROUTES.flatMap((r) => [
    { at: r.from, text: r.fromLabel, ring: PALETTE.teal, label: PALETTE.offWhite },
    { at: r.to, text: r.toLabel, ring: PALETTE.coral, label: PALETTE.coral },
  ]).map((p) => {
    const up = unit(...p.at)
    const frame = frameAt(up)
    const tag = label(p.text, p.label)
    tag.position.copy(up).multiplyScalar(R * 1.012)
    tag.quaternion.setFromRotationMatrix(frame)
    world.add(tag)
    const loops = rings(p.ring)
    loops.forEach((l) => {
      l.quaternion.setFromRotationMatrix(frame)
      world.add(l)
    })
    return { up, loops }
  })

  let composer: EffectComposer | null = null
  let bloom: UnrealBloomPass | null = null
  if (!modest) {
    composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    bloom = new UnrealBloomPass(new Vector2(256, 256), 0.75, 0.4, 0.6)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())
  }

  // Scratch values for the frame loop.
  const p = new Vector3()
  const q = new Vector3()
  const m = new Matrix4()
  const s = new Vector3()

  const fadeAt = (share: number) => (share < FADE ? share / FADE : share > 1 - FADE ? (1 - share) / FADE : 1)
  const headingAt = (f: (typeof flights)[number], share: number) => {
    const t = Math.min(share, 0.99)
    return bearing(slerp(f.a, f.b, t), slerp(f.a, f.b, t + 0.01))
  }

  function place(f: (typeof flights)[number], share: number, now: number) {
    if (share < f.lastShare) f.history.length = 0 // a new flight
    f.lastShare = share
    const opacity = reduce ? 1 : fadeAt(share)
    f.curve.getPoint(f.even(share), p)
    p.setLength(p.length() + HOVER)
    f.curve.getPoint(f.even(Math.min(1, share + 0.01)), q)
    q.setLength(q.length() + HOVER)
    let turn = headingAt(f, share + 0.01) - headingAt(f, share)
    while (turn > Math.PI) turn -= Math.PI * 2
    while (turn < -Math.PI) turn += Math.PI * 2
    const g = f.craft.group
    g.position.copy(p)
    g.up.copy(p).normalize()
    if (q.distanceToSquared(p) > 1e-8) g.quaternion.setFromRotationMatrix(m.lookAt(q, p, g.up))
    g.rotateZ(Math.max(-0.35, Math.min(0.35, 6 * turn)))
    g.visible = opacity > 0.01
    f.craft.materials.forEach((mat: Material) => (mat.opacity = opacity))

    if (!reduce && now - f.lastBead > TRAIL_MS && opacity > 0.5) {
      f.history.unshift(p.clone())
      if (f.history.length > TRAIL) f.history.length = TRAIL
      f.lastBead = now
    }
    for (let i = 0; i < TRAIL; i++) {
      const at = f.history[i]
      if (at) {
        const k = (1 - i / TRAIL) * 0.9 * opacity
        m.compose(at, g.quaternion, s.set(k, k, k))
      } else m.makeScale(0, 0, 0)
      f.beads.setMatrixAt(i, m)
    }
    f.beads.instanceMatrix.needsUpdate = true
  }

  function pulse(elapsed: number) {
    const lift = R * 1.0015
    const life = (RING.maxDeg / RING.degPerSec) * 1000
    for (const port of airports) {
      port.loops.forEach((loop, i) => {
        const age = reduce ? life / 2 : (elapsed % RING.everyMs) + i * RING.everyMs
        const deg = (age / 1000) * RING.degPerSec
        const t = deg / RING.maxDeg
        loop.visible = t > 0 && t < 1 && (!reduce || i === 0)
        if (!loop.visible) return
        ;(loop.material as LineBasicMaterial).opacity = 1 - t
        loop.position.copy(port.up).multiplyScalar(lift * Math.cos(deg * DEG))
        loop.scale.setScalar(lift * Math.sin(deg * DEG))
      })
    }
  }

  // Dragging turns both canvases together.
  let drag: { x: number; phi: number } | null = null
  const draw = () => {
    globe.update({ phi })
    world.rotation.set(VIEW.theta, phi, 0)
    if (composer) composer.render()
    else renderer.render(scene, camera)
  }

  const resize = () => {
    size = host.clientWidth
    if (!size) return
    globe.update({ width: size, height: size })
    renderer.setSize(size, size, false)
    if (composer && bloom) {
      composer.setPixelRatio(dpr)
      composer.setSize(size, size)
      bloom.setSize(size / 2, size / 2)
    }
    draw()
  }

  // Time runs only while the globe is on screen and the tab is open.
  let elapsed = 0
  let last = 0
  let raf = 0
  let onScreen = false
  const frame = (now: number) => {
    const dt = last ? Math.min(100, now - last) : 16
    last = now
    elapsed += dt
    if (!drag) phi += (VIEW.spin * dt) / 1000
    const share = elapsed / LOOP_MS
    flights.forEach((f, i) => place(f, (share + i / flights.length) % 1, elapsed))
    dashes.uniforms.offset.value = elapsed / DASH.ms
    pulse(elapsed)
    draw()
    raf = requestAnimationFrame(frame)
  }
  const run = () => {
    cancelAnimationFrame(raf)
    last = 0
    if (!reduce && onScreen && document.visibilityState === "visible") raf = requestAnimationFrame(frame)
  }

  const down = (e: PointerEvent) => {
    drag = { x: e.clientX, phi }
    canvas.style.cursor = "grabbing"
  }
  const move = (e: PointerEvent) => {
    if (!drag) return
    phi = drag.phi + (e.clientX - drag.x) / 220
    if (reduce || !onScreen) draw()
  }
  const up = () => {
    drag = null
    canvas.style.cursor = "grab"
  }
  canvas.addEventListener("pointerdown", down)
  window.addEventListener("pointermove", move)
  window.addEventListener("pointerup", up)
  window.addEventListener("pointercancel", up)

  // The resting picture: planes mid-flight, for the first paint and for reduced motion.
  flights.forEach((f, i) => place(f, reduce ? 0.5 : i / flights.length, 0))
  pulse(0)

  const ro = new ResizeObserver(resize)
  ro.observe(host)
  const io = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting
      run()
    },
    { threshold: 0.05 },
  )
  io.observe(host)
  document.addEventListener("visibilitychange", run)
  resize()
  requestAnimationFrame(() => (base.style.opacity = canvas.style.opacity = "1"))

  return {
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", run)
      canvas.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      scene.traverse((o) => {
        const mesh = o as Mesh
        mesh.geometry?.dispose()
        const mats = ([] as Material[]).concat((mesh.material as Material | Material[] | undefined) ?? [])
        for (const mat of mats) {
          ;(mat as MeshBasicMaterial).map?.dispose()
          mat.dispose()
        }
      })
      composer?.dispose()
      renderer.dispose()
      canvas.remove()
      globe.destroy()
      baseWrap.remove()
    },
  }
}
