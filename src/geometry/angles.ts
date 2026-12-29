export type Point = Readonly<{ x: number; y: number }>
type Landmark = Point | null | undefined
type Direction = Point | null

// La scala comune protegge i prodotti da overflow e underflow.
function direction(from: Landmark, to: Landmark): Direction {
  if (!from || !to) return null
  const x = to.x - from.x
  const y = to.y - from.y
  const scale = Math.max(Math.abs(x), Math.abs(y))
  if (!Number.isFinite(scale) || scale === 0) return null
  return { x: x / scale, y: y / scale }
}

function between(a: Direction, b: Direction): number | null {
  if (!a || !b) return null
  const cross = a.x * b.y - a.y * b.x
  const dot = a.x * b.x + a.y * b.y
  return Math.atan2(Math.abs(cross), dot) * 180 / Math.PI
}

/** Angolo interno A–B–C in gradi, con vertice B. */
export function internalDeg(a: Landmark, b: Landmark, c: Landmark) {
  return between(direction(b, a), direction(b, c))
}

function hinge(a: Landmark, b: Landmark, c: Landmark) {
  const internal = internalDeg(a, b, c)
  return {
    internalDeg: internal,
    flexionDeg: internal === null ? null : 180 - internal,
  }
}

export type SidePose = Partial<Record<
  'shoulder' | 'elbow' | 'wrist' | 'hip' | 'knee' | 'ankle' | 'heel' | 'forefoot',
  Landmark
>>

/** Punti dello stesso lato in pixel dell'immagine orientata e in piano. */
export function sideAngles(pose: SidePose) {
  const { shoulder, elbow, wrist, hip, knee, ankle, heel, forefoot } = pose
  const trunk = direction(hip, shoulder)
  return {
    knee: hinge(hip, knee, ankle),
    elbow: hinge(shoulder, elbow, wrist),
    hipInternalDeg: internalDeg(shoulder, hip, knee),
    trunkFromHorizontalDeg: trunk
      ? Math.atan2(Math.abs(trunk.y), Math.abs(trunk.x)) * 180 / Math.PI
      : null,
    ankleDeg: between(direction(ankle, knee), direction(heel, forefoot)),
  }
}
