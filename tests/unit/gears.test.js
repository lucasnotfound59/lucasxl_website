import assert from 'node:assert/strict'
import { it } from 'vitest'
import {
  TAU,
  profile,
  sunTeeth,
  planetTeeth,
  ringTeeth,
  planetCount,
  ringPhase,
  angles,
  ratio,
  orbit,
  station,
} from '../../src/scripts/gears/gears.js'

it('keeps the gear study at four input revolutions per carrier revolution', () => {
  assert.equal(ratio, 4)
  assert.equal((sunTeeth + ringTeeth) % planetCount, 0)
  assert.equal(angles(4 * TAU).carrier, TAU)
  assert.equal(angles(4 * TAU).planet - angles(0).planet, -2 * TAU)
})

// Ray intersection with a profile polygon. Work in each gear's own frame.
const polar = (pts) =>
  pts.map(([x, y]) => ({ x, y, a: (Math.atan2(y, x) + TAU) % TAU })).sort((a, b) => a.a - b.a)
function boundary(vertices, angle) {
  const a = ((angle % TAU) + TAU) % TAU
  let l = 0,
    h = vertices.length
  while (l < h) {
    const mid = (l + h) >> 1
    if (vertices[mid].a < a) l = mid + 1
    else h = mid
  }
  const prev = vertices[(l - 1 + vertices.length) % vertices.length],
    next = vertices[l % vertices.length]
  const area = prev.x * next.y - prev.y * next.x
  return area / ((next.y - prev.y) * Math.cos(a) - (next.x - prev.x) * Math.sin(a))
}
it('leaves clearance between the three planet profiles, the ring and the sun throughout a revolution', () => {
  const sun = polar(profile(sunTeeth)),
    ring = polar(profile(ringTeeth, true))
  const points = profile(planetTeeth).flatMap(([x, y], index, vertices) => {
    const [u, v] = vertices[(index + 1) % vertices.length]
    return [
      [x, y],
      [(x + u) / 2, (y + v) / 2],
    ]
  })
  const outside = Math.max(...points.map(([x, y]) => Math.hypot(x, y)))
  assert.ok(2 * orbit * Math.sin(Math.PI / planetCount) > 2 * outside)
  let minSun = Infinity,
    minRing = Infinity
  for (let step = 0; step <= 720; step++) {
    const anglesAt = angles((step * ratio * TAU) / 720)
    const c = Math.cos(anglesAt.planet),
      s = Math.sin(anglesAt.planet)
    for (let i = 0; i < planetCount; i++) {
      const a = station(i) + anglesAt.carrier
      const px = Math.cos(a) * orbit,
        py = Math.sin(a) * orbit
      for (const [x, y] of points) {
        const u = px + x * c - y * s,
          v = py + x * s + y * c,
          r = Math.hypot(u, v)
        if (r < 1.75) minSun = Math.min(minSun, r - boundary(sun, Math.atan2(v, u) - anglesAt.sun))
        if (r > 4.25) minRing = Math.min(minRing, boundary(ring, Math.atan2(v, u) - ringPhase) - r)
      }
    }
  }
  assert.ok(Number.isFinite(minSun) && minSun > 0 && minSun < 0.09, 'Sun contact clearance ' + minSun)
  assert.ok(Number.isFinite(minRing) && minRing > 0 && minRing < 0.09, 'Ring contact clearance ' + minRing)
})
