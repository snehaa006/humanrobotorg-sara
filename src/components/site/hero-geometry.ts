/*
  Where the parts of the home hero's figures sit, in the picture's own units
  (3200 × 1786): shared by the drawings (hero-figures) and the animation
  (hero-handshake).
*/

export type Box = readonly [number, number, number, number]
export type Pt = readonly [number, number]

/** Where each part sits in the picture. */
export const PART = {
  manBody: [600, 220, 1240, 1786],
  manArm: [1060, 1270, 1470, 1440],
  manHand: [1430, 1250, 1720, 1430],
  robotBody: [1960, 220, 2720, 1786],
  robotArm: [1720, 1250, 2100, 1400],
  robotHand: [1530, 1230, 1780, 1410],
  clasp: [1430, 1250, 1790, 1460],
} as const satisfies Record<string, Box>

/** Elbows (each forearm turns about its own) and the wrists at the clasp. */
export const ELBOW = { man: [1128, 1343], robot: [2030, 1318] } as const satisfies Record<string, Pt>
export const WRIST = { man: [1450, 1362], robot: [1752, 1330] } as const satisfies Record<string, Pt>
