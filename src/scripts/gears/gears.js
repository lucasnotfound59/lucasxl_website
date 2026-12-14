// The same pitch and pressure angle drive the drawing and the animation.
// All lengths are in arbitrary scene units.
export const TAU = 2 * Math.PI
export const moduleSize = 1 / 6
export const sunTeeth = 18
export const planetTeeth = 18
export const ringTeeth = sunTeeth + 2 * planetTeeth
export const planetCount = 3
export const pitch = (teeth) => (teeth * moduleSize) / 2
export const orbit = pitch(sunTeeth) + pitch(planetTeeth)
export const ratio = 1 + ringTeeth / sunTeeth
export const ringPhase = Math.PI / ringTeeth
const pressure = (20 * Math.PI) / 180
const involute = (a) => Math.tan(a) - a

// The ring outline describes the space inside the teeth. Its slots need
// slightly more room and the external teeth need slightly less.
export function profile(teeth, internal = false) {
  const radius = pitch(teeth)
  const base = radius * Math.cos(pressure)
  const root = radius - moduleSize * (internal ? 0.95 : 1.23)
  const tip = radius + moduleSize * (internal ? 1.23 : 0.96)
  const start = Math.max(root, base)
  const half = Math.PI / (2 * teeth) + (internal ? 0.012 : -0.012) / radius
  const flank = (r) => half + involute(pressure) - involute(Math.acos(Math.min(1, base / r)))
  const step = TAU / teeth
  const points = []
  const add = (r, a) => points.push([r * Math.cos(a), r * Math.sin(a)])
  const levels = Array.from({ length: 7 }, (_, i) => start + ((tip - start) * i) / 6)
  for (let i = 0; i < teeth; i++) {
    const a = step * i
    add(root, a - step / 2)
    if (root < base) add(root, a - flank(base) - 0.003)
    for (const r of levels) add(r, a - flank(r))
    add(tip, a)
    for (let k = levels.length - 1; k >= 0; k--) add(levels[k], a + flank(levels[k]))
    if (root < base) add(root, a + flank(base) + 0.003)
  }
  return points
}

export function angles(input) {
  const carrier = input / ratio
  // A half-tooth offset puts each planet tooth opposite a space on the sun.
  const planet = carrier - ((input - carrier) * sunTeeth) / planetTeeth + Math.PI / planetTeeth
  return { sun: input, carrier, planet }
}

export const station = (i) => Math.PI / 2 + (TAU * i) / planetCount
