/** The corridor shared by the globes: cities, arcs and look. */

type LatLon = [number, number]
type RGB = [number, number, number]

const BOSTON: LatLon = [42.36, -71.06]
const TOKYO: LatLon = [35.68, 139.69]
const SEOUL: LatLon = [37.57, 126.98]
const SF: LatLon = [37.77, -122.42]
const NYC: LatLon = [40.71, -74.0]
const LONDON: LatLon = [51.51, -0.13]

const coral: RGB = [0.95, 0.62, 0.52]
const peach: RGB = [0.98, 0.76, 0.66]
const teal: RGB = [0.35, 0.65, 0.65]

/** Boston and Tokyo, where the team works, and the cities it studies. `k` scales them. */
export const corridorMarkers = (k = 1) => [
  { location: BOSTON, size: 0.07 * k, color: coral },
  { location: TOKYO, size: 0.07 * k, color: coral },
  { location: SEOUL, size: 0.04 * k, color: teal },
  { location: SF, size: 0.04 * k, color: teal },
  { location: NYC, size: 0.035 * k, color: teal },
  { location: LONDON, size: 0.04 * k, color: teal },
]

/** The corridor arcs, drawn up to `progress`. */
export const corridorArcs = (progress: number) => [
  { from: BOSTON, to: TOKYO, color: peach, progress },
  { from: TOKYO, to: SEOUL, color: peach, progress },
  { from: BOSTON, to: LONDON, color: peach, progress },
  { from: TOKYO, to: SF, color: peach, progress },
  { from: SEOUL, to: NYC, color: coral, progress },
]

/** The dark teal look shared by every globe on the site. */
export const globeLook = {
  dark: 1,
  diffuse: 2.4,
  mapBaseBrightness: 0.02,
  baseColor: [0.2, 0.3, 0.28] as RGB,
  markerColor: coral,
  glowColor: [0.06, 0.16, 0.15] as RGB,
  markerElevation: 0.01,
  opacity: 0.92,
}

/** Longitude → cobe’s phi, so we can start the globe facing a given city. */
export const phiFor = (lon: number) => Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2)

export function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}
