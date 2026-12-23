import {
  AdditiveBlending,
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
  MeshLambertMaterial,
  MeshPhongMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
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
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"
import { LAND_BITS, LAND_POINTS } from "@/lib/flight-land"

/*
  The East–West corridor globe: dotted land on a dark sphere, and three flights
  from East Asia to the US and Europe. Each plane flies its dashed arc, which
  shades from teal at the origin to coral at the destination, and leaves a
  trail of fading beads; the airports pulse with rings. Sizes are in globe
  units, the globe's radius being 100.
*/

const PALETTE = {
  teal: "#58A6A6",
  tealDeep: "#3B8C84",
  offWhite: "#F2F2F2",
  peach: "#F2AD94",
  coral: "#F2937E",
  ink: "#0A1211",
  inkRaised: "#12211F",
  inkAmbient: "#1E3A37",
  keyLight: "#FFF3EC",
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
const CAMERA = { lat: 42, lng: -160, altitude: 2.2 }

/** A point on (or above) the globe. lng 0 faces +z and lng 90 faces +x. */
function polar(lat: number, lng: number, altitude = 0, out = new Vector3()) {
  const phi = (90 - lat) * DEG
  const theta = (90 - lng) * DEG
  const r = R * (1 + altitude)
  return out.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

function latLngOf(v: Vector3): LatLng {
  const n = v.clone().normalize()
  return [Math.asin(n.y) / DEG, 90 - Math.atan2(n.z, n.x) / DEG]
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

/** The land dots: one small disc, just above the surface, per point on land. */
function landDots() {
  const bytes = Uint8Array.from(atob(LAND_BITS), (c) => c.charCodeAt(0))
  const golden = Math.PI * (3 - Math.sqrt(5))
  const SIDES = 6
  const radius = 0.38
  const lift = R * 1.004
  const centres: Vector3[] = []
  for (let i = 0; i < LAND_POINTS; i++) {
    if (!(bytes[i >> 3] & (1 << (i & 7)))) continue
    const y = 1 - (2 * (i + 0.5)) / LAND_POINTS
    const r = Math.sqrt(1 - y * y)
    centres.push(new Vector3(Math.cos(i * golden) * r, y, Math.sin(i * golden) * r))
  }
  const per = SIDES + 1
  const position = new Float32Array(centres.length * per * 3)
  const normal = new Float32Array(centres.length * per * 3)
  const index = new Uint32Array(centres.length * SIDES * 3)
  const e1 = new Vector3()
  const e2 = new Vector3()
  const v = new Vector3()
  centres.forEach((n, d) => {
    e1.set(0, 1, 0).cross(n)
    if (e1.lengthSq() < 1e-8) e1.set(1, 0, 0)
    e1.normalize()
    e2.copy(n).cross(e1)
    for (let k = 0; k < per; k++) {
      v.copy(n).multiplyScalar(lift)
      if (k > 0) {
        const a = ((k - 1) / SIDES) * Math.PI * 2
        v.addScaledVector(e1, Math.cos(a) * radius).addScaledVector(e2, Math.sin(a) * radius)
      }
      v.toArray(position, (d * per + k) * 3)
      n.toArray(normal, (d * per + k) * 3)
    }
    for (let k = 0; k < SIDES; k++) {
      index.set([d * per, d * per + 1 + k, d * per + 1 + ((k + 1) % SIDES)], (d * SIDES + k) * 3)
    }
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new BufferAttribute(position, 3))
  geometry.setAttribute("normal", new BufferAttribute(normal, 3))
  geometry.setIndex(new BufferAttribute(index, 1))
  return geometry
}

/** The glow around the globe: brightest at the rim, fading outwards. */
function atmosphere() {
  const material = new ShaderMaterial({
    uniforms: { color: { value: new Color(PALETTE.tealDeep) }, coefficient: { value: 0.1 }, power: { value: 3.5 }, strength: { value: 0.27 } },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float coefficient;
      uniform float power;
      uniform float strength;
      varying vec3 vWorld;
      varying vec3 vNormal;
      void main() {
        vec3 toVertex = normalize((viewMatrix * vec4(vWorld - cameraPosition, 0.0)).xyz);
        float intensity = strength * pow(max(0.0, coefficient + dot(toVertex, vNormal)), power);
        gl_FragColor = vec4(color, intensity);
        #include <colorspace_fragment>
      }`,
    side: BackSide,
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  return new Mesh(new SphereGeometry(R * 1.22, 75, 75), material)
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
    transparent: true,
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
  const to = new Color(PALETTE.inkRaised)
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
  const unit = size / px
  const dotRadius = 0.45 * DEG * R
  const material = new MeshBasicMaterial({ color, map, transparent: true, depthWrite: false })
  const group = new Group()
  const dot = new Mesh(new CircleGeometry(dotRadius, 16), new MeshBasicMaterial({ color }))
  group.add(dot)
  const plate = new Mesh(new PlaneGeometry(canvas.width * unit, canvas.height * unit), material)
  plate.position.y = -(dotRadius * 1.5 + size * 0.5)
  group.add(plate)
  return group
}

/** Rings that spread from an airport and fade. */
function rings(color: string) {
  const points: Vector3[] = []
  for (let i = 0; i < 64; i++) points.push(new Vector3(Math.cos((i / 64) * Math.PI * 2), Math.sin((i / 64) * Math.PI * 2), 0))
  const circle = new BufferGeometry().setFromPoints(points)
  const count = Math.ceil((RING.maxDeg / RING.degPerSec) * 1000 / RING.everyMs)
  return Array.from({ length: count }, () => new LineLoop(circle, new LineBasicMaterial({ color, transparent: true })))
}

export type FlightGlobe = { dispose: () => void }

/**
 * Builds the globe in `host` and runs it while it is on screen. With reduced
 * motion the planes hold mid-flight and nothing moves unless dragged.
 * Returns null where WebGL is not available.
 */
export function createFlightGlobe(host: HTMLElement, { reduce, onReady }: { reduce: boolean; onReady: () => void }): FlightGlobe | null {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
  } catch {
    return null
  }
  const coarse = window.matchMedia("(pointer: coarse)").matches
  const modest = (navigator.hardwareConcurrency ?? 8) <= 4 || coarse
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, modest ? 1.5 : 2))
  renderer.setClearColor(PALETTE.ink)
  const canvas = renderer.domElement
  canvas.style.display = "block"
  canvas.style.width = "100%"
  canvas.style.height = "100%"
  canvas.style.cursor = "grab"
  host.appendChild(canvas)

  const scene = new Scene()
  const camera = new PerspectiveCamera(50, 1, 1, 2000)
  polar(CAMERA.lat, CAMERA.lng, CAMERA.altitude, camera.position)
  camera.lookAt(0, 0, 0)

  // Light from over the viewer's left shoulder, a teal rim from behind.
  const ambient = new AmbientLight(PALETTE.inkAmbient, 0.45 * Math.PI)
  const key = new DirectionalLight(PALETTE.keyLight, 1.2 * Math.PI)
  const rim = new DirectionalLight(PALETTE.tealDeep, 0.9 * Math.PI)
  scene.add(ambient, key, rim)

  const globe = new Mesh(
    new SphereGeometry(R, 75, 75),
    new MeshPhongMaterial({ color: PALETTE.inkRaised, emissive: PALETTE.inkRaised, emissiveIntensity: 0.15, shininess: 12 }),
  )
  const land = new Mesh(landDots(), new MeshLambertMaterial({ color: PALETTE.teal, transparent: true, opacity: 0.75, side: DoubleSide }))
  scene.add(globe, land, atmosphere())

  const dashes = arcMaterial()
  const flights = ROUTES.map((route) => {
    const a = polar(...route.from).normalize()
    const b = polar(...route.to).normalize()
    const curve = arcCurve(a, b)
    scene.add(new Mesh(new TubeGeometry(curve, 96, 0.3, 6, false), dashes))
    const craft = plane()
    const beads = trail()
    scene.add(craft.group, beads)
    return { a, b, curve, even: evenSpeed(curve), craft, beads, history: [] as Vector3[], lastBead: 0, lastShare: 1 }
  })

  const airports = ROUTES.flatMap((r) => [
    { at: r.from, text: r.fromLabel, ring: PALETTE.teal, label: PALETTE.offWhite },
    { at: r.to, text: r.toLabel, ring: PALETTE.coral, label: PALETTE.coral },
  ]).map((p) => {
    const up = polar(...p.at).normalize()
    const frame = frameAt(up)
    const tag = label(p.text, p.label)
    tag.position.copy(up).multiplyScalar(R * 1.012)
    tag.quaternion.setFromRotationMatrix(frame)
    scene.add(tag)
    const loops = rings(p.ring)
    loops.forEach((l) => {
      l.quaternion.setFromRotationMatrix(frame)
      scene.add(l)
    })
    return { up, loops }
  })

  const controls = new OrbitControls(camera, canvas)
  controls.enableZoom = false
  controls.enablePan = false
  controls.enableDamping = !reduce
  controls.rotateSpeed = 0.44
  controls.autoRotate = !reduce
  controls.autoRotateSpeed = 0.35
  canvas.style.touchAction = "pan-y" // let the page scroll past it on phones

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
  const view = new Vector3()
  const right = new Vector3()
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
    if (q.distanceToSquared(p) > 1e-8) g.lookAt(q)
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

  function light() {
    view.copy(camera.position).normalize()
    right.copy(view).negate().cross(camera.up).normalize()
    key.position.copy(view).addScaledVector(right, -0.9).addScaledVector(camera.up, 0.8).normalize().multiplyScalar(600)
    rim.position.copy(view).negate().addScaledVector(camera.up, -0.35).normalize().multiplyScalar(600)
  }

  const draw = () => {
    light()
    if (composer) composer.render()
    else renderer.render(scene, camera)
  }

  let width = 0
  let height = 0
  const resize = () => {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    if (composer && bloom) {
      composer.setPixelRatio(renderer.getPixelRatio())
      composer.setSize(width, height)
      bloom.setSize(width / 2, height / 2)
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
    controls.update(dt / 1000)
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

  // The resting picture: planes mid-flight, for the first paint and for reduced motion.
  flights.forEach((f, i) => place(f, reduce ? 0.5 : i / flights.length, 0))
  pulse(0)

  const onChange = () => reduce && draw()
  controls.addEventListener("change", onChange)
  const grab = () => (canvas.style.cursor = "grabbing")
  const drop = () => (canvas.style.cursor = "grab")
  canvas.addEventListener("pointerdown", grab)
  window.addEventListener("pointerup", drop)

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
  onReady()

  return {
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", run)
      controls.removeEventListener("change", onChange)
      canvas.removeEventListener("pointerdown", grab)
      window.removeEventListener("pointerup", drop)
      controls.dispose()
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
    },
  }
}
