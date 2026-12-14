import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  TAU,
  angles,
  orbit,
  planetCount,
  planetTeeth,
  profile,
  ringPhase,
  ringTeeth,
  station,
  sunTeeth,
} from './gears.js'

const pi = Math.PI
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)]
const vecs = (points) => points.map(([x, y]) => new T.Vector2(x, y))
const circle = (r, n = 96, x = 0, y = 0, offset = 0) =>
  Array.from({ length: n }, (_, j) => {
    const [dx, dy] = polar(r, offset + (TAU * j) / n)
    return [x + dx, y + dy]
  })
function arcSlot(radius, halfWidth, angle, length) {
  const pts = []
  for (const i of [1, -1]) {
    const a = angle + (i * length) / 2
    const [x, y] = polar(radius, a)
    for (let j = 0; j <= 9; j++) {
      const [u, v] = polar(halfWidth, a + (i === 1 ? 0 : pi) + (pi * j) / 9)
      pts.push([x + u, y + v])
    }
    for (let j = 1; j < 9; j++) pts.push(polar(radius - i * halfWidth, a - (i * length * j) / 9))
  }
  return pts
}

const palette = {
  alloy: [0xb1b8c1, 0.69, 0.31],
  nickel: [0xb9c2ca, 0.79, 0.33],
  machined: [0xa2acb4, 0.73, 0.33],
  bevel: [0xeaf3f8, 0.62, 0.28],
  steel: [0x78838e, 0.72, 0.31],
  titanium: [0x53606c, 0.76, 0.32],
  graphite: [0x292e35, 0.57, 0.33],
  black: [0x14171b, 0.34, 0.42],
  depth: [0x080b0e, 0.09, 0.64],
  orange: [0xff550b, 0.32, 0.29],
  copper: [0xde4006, 0.45, 0.35],
  index: [0xff6811, 0.12, 0.33],
}

export function buildTransmission() {
  // Local z is the common shaft axis. All exploded offsets are measured along it.
  const mount = new T.Group()
  mount.rotation.x = -pi / 2
  const surfaces = {},
    pieces = [],
    outlines = [],
    meshes = [],
    shapes = new Map()
  for (const [key, [color, metalness, roughness]] of Object.entries(palette)) {
    surfaces[key] = new T.MeshStandardMaterial({ color, metalness, roughness })
  }
  const paper = new T.MeshBasicMaterial({
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
  const tint = paper.clone()
  const draftLines = new T.LineBasicMaterial()
  const orangeLines = new T.LineBasicMaterial()
  const fine = new T.LineBasicMaterial({
    color: 0x101722,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  })
  const dim = new T.LineBasicMaterial({
    color: 0x0a1017,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  })
  const accent = new T.LineBasicMaterial({
    color: 0x982500,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  })
  const group = (name, offset) => {
    const object = new T.Group()
    object.name = name
    mount.add(object)
    pieces.push({ object, offset, sets: new Map() })
    return object
  }
  function geometry(key, create) {
    if (!shapes.has(key)) shapes.set(key, create())
    return shapes.get(key)
  }
  function part(shape, finish, x, y, z, turn = 0, showEdge = true) {
    const batches = pieces.at(-1).sets
    if (!batches.has(finish)) batches.set(finish, { fill: [], edge: [] })
    const bucket = batches.get(finish)
    const pose = new T.Matrix4().makeRotationZ(turn).setPosition(x, y, z)
    bucket.fill.push(shape.fill.clone().applyMatrix4(pose))
    if (showEdge && shape.edge) bucket.edge.push(shape.edge.clone().applyMatrix4(pose))
  }

  // Generate the drawing from the nominal part profile, keeping the small edge
  // breaks in the shaded render out of the linework.
  function prism(key, border, cuts, depth, r = 0.02) {
    return geometry(key, () => {
      const shape = new T.Shape(vecs(border))
      for (const hole of cuts) shape.holes.push(new T.Path(vecs(hole)))
      const raw = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
      raw.translate(0, 0, -depth / 2)
      const edge = new T.EdgesGeometry(raw, 32)
      let fill = raw
      if (r) {
        fill = new T.ExtrudeGeometry(shape, {
          depth: depth - 2 * r,
          bevelSegments: 1,
          bevelSize: r,
          bevelThickness: r,
          bevelOffset: -r,
        })
        fill.translate(0, 0, r - depth / 2)
        raw.dispose()
      }
      fill.deleteAttribute('uv')
      return { fill, edge }
    })
  }
  function round(outer, inner, depth, r, steps) {
    const key = 'round' + [outer, inner, depth, r, steps]
    return geometry(key, () => {
      // A lathe produces smooth reflections and distinct chamfer highlights.
      const section = [
        [inner + r, -depth / 2],
        [outer - r, -depth / 2],
        [outer, -depth / 2 + r],
        [outer, depth / 2 - r],
        [outer - r, depth / 2],
        [inner + r, depth / 2],
      ]
      if (inner > 0) section.push([inner, depth / 2 - r], [inner, -depth / 2 + r], section[0])
      const fill = new T.LatheGeometry(vecs(section), steps).toNonIndexed()
      fill.rotateX(pi / 2)
      fill.deleteAttribute('uv')
      const wire = []
      for (const radius of [outer, inner]) {
        if (!radius) continue
        for (const s of [-1, 1])
          for (let i = 0; i < steps; i++) {
            wire.push(
              ...polar(radius, (i * TAU) / steps),
              (s * depth) / 2,
              ...polar(radius, ((i + 1) * TAU) / steps),
              (s * depth) / 2,
            )
          }
      }
      const edge = new T.BufferGeometry()
      edge.setAttribute('position', new T.Float32BufferAttribute(wire, 3))
      return { fill, edge }
    })
  }
  function band(finish, outer, inner, z, h, r = 0.012, x = 0, y = 0, detailed = true) {
    const resolution = outer > 3 ? 144 : outer > 0.72 ? 64 : outer > 0.19 ? 36 : 20
    const bevel = Math.min(r, h * 0.4, (outer - inner) * 0.4)
    part(round(outer, inner, h, bevel, resolution), finish, x, y, z, 0, detailed)
  }
  function tick(finish, r, a, w, h, z, depth = 0.015, showEdge = true) {
    const shape = geometry('block' + [w, h, depth], () => {
      const base = new T.BoxGeometry(w, h, depth)
      base.deleteAttribute('uv')
      return { fill: base.toNonIndexed(), edge: new T.EdgesGeometry(base) }
    })
    part(shape, finish, ...polar(r, a), z, a, showEdge)
  }
  function socket(x, y, z, r, a = 0) {
    const recess = r * 0.505,
      key = 'socket' + r
    band('black', r * 1.22, 0.01, z - 0.025, 0.08, 0.012, x, y)
    const head = prism(key, circle(r, 24), [circle(recess, 6, 0, 0, pi / 6)], 0.093, 0.012)
    part(head, 'steel', x, y, z + 0.033, a)
    part(
      prism('inset' + r, circle(recess, 6, 0, 0, pi / 6), [], 0.012, 0),
      'depth',
      x,
      y,
      z + 0.008,
      a,
      false,
    )
  }
  function seal(z, rad = 5.39) {
    band('titanium', rad, rad - 0.12, z, 0.042, 0.007)
  }
  group('Outer case', -6.6)
  band('graphite', 5.15, 3.76, -1.784, 0.45, 0.083)
  band('black', 4.23, 1.18, -1.915, 0.16, 0.04)
  band('steel', 4.83, 4, -2.011, 0.08, 0.027)
  band('black', 5.26, 4.72, -1.597, 0.153, 0.034)
  band('alloy', 5.4, 4.85, -1.398, 0.259, 0.05)
  band('graphite', 5.35, 5.08, -0.6, 1.405, 0.075)
  for (let i = 0; i < 48; i++) {
    const a = (TAU * i) / 48
    tick('titanium', 5.343, a, 0.075, 0.17, -0.799, 0.727)
  }
  seal(-1.206)
  band('black', 5.41, 5.08, -0.288, 0.236, 0.026)
  band('orange', 5.432, 5.18, -0.135, 0.162, 0.022)
  band('black', 5.4, 5.13, -0.005, 0.123, 0.013)
  band('titanium', 5.399, 5.08, 0.16, 0.242, 0.027)
  seal(0.275, 5.423)
  band('graphite', 5.39, 5.08, 0.467, 0.355, 0.026)
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12
    const [x, y] = polar(4.42, a)
    socket(x, y, -2.071, 0.113, a)
  }

  // The rear spider carries the planet pins and the output hub.
  const carrier = group('Output carrier', -3.1)
  const windows = Array.from({ length: 3 }, (_, i) => arcSlot(2.735, 0.674, station(i) + pi / 3, 1.145))
  const pins = Array.from({ length: 3 }, (_, i) => circle(0.31, 30, ...polar(orbit, station(i))))
  part(
    prism('spider', circle(4.15, 120), [circle(0.628, 56), ...windows, ...pins], 0.32, 0.03),
    'titanium',
    0,
    0,
    -1.133,
  )
  band('graphite', 3.995, 3.671, -0.952, 0.09)
  band('steel', 3.943, 3.79, -0.906, 0.037, 0.009)
  band('steel', 1.59, 0.674, -1.328, 0.182, 0.026)
  band('orange', 1.324, 0.709, -1.479, 0.152, 0.026)
  band('graphite', 1.128, 0.679, -1.758, 0.638, 0.03)
  band('nickel', 0.936, 0.612, -2.109, 0.175, 0.026)
  band('depth', 0.849, 0.599, -2.203, 0.027, 0.01)
  band('machined', 0.78, 0.64, -2.237, 0.066, 0.01)
  for (let i = 0; i < planetCount; i++) {
    const a = station(i),
      [x, y] = polar(orbit, a)
    band('black', 0.945, 0.303, -0.898, 0.168, 0.014, x, y)
    band('steel', 0.707, 0.305, -0.811, 0.113, 0.021, x, y)
    band('nickel', 0.288, 0, -0.067, 2.44, 0.024, x, y)
    band('alloy', 0.389, 0.293, -1.32, 0.091, 0.012, x, y)
    band('graphite', 0.266, 0, -1.384, 0.142, 0.023, x, y)
  }

  // Stationary internal gear and the socket heads in the front retainer.
  const ring = group('Fixed internal gear', -1.24)
  part(
    prism('annulus', circle(5.07, 144), [profile(ringTeeth, true)], 1.44, 0.023),
    'steel',
    0,
    0,
    0.07,
    ringPhase,
  )
  band('black', 5.013, 4.789, 0.801, 0.051, 0.012)
  band('nickel', 5.33, 4.764, 0.895, 0.186, 0.028)
  band('steel', 4.834, 4.788, 0.988, 0.012, 0.004)
  band('graphite', 5.472, 5.207, 0.777, 0.364, 0.049)
  band('graphite', 5.404, 5.286, 0.986, 0.11, 0.017)
  band('nickel', 5.469, 5.449, 0.877, 0.059, 0.006)
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12
    const [x, y] = polar(5.042, a)
    band('depth', 0.192, 0.015, 0.996, 0.012, 0.004, x, y)
    for (let k = 1; k < 6; k++) {
      const angle = a + (k * TAU) / 72
      tick(
        k === 3 ? 'graphite' : 'titanium',
        5.19,
        angle,
        k === 3 ? 0.177 : 0.078,
        0.029,
        0.994,
        0.018,
        false,
      )
    }
  }
  // Short orange witness marks on the fixed rim.
  for (let i = 0; i < 3; i++) {
    const a = station(i) + TAU / 24
    part(prism('rule', arcSlot(5.327, 0.036, 0, 0.263), [], 0.015, 0.005), 'index', 0, 0, 1.046, a)
  }
  group('Retainer fasteners', 0.23)
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12
    socket(...polar(5.042, a), 1.028, 0.135, a)
  }

  const planets = []
  const cutouts = Array.from({ length: 6 }, (_, j) => circle(0.202, 24, ...polar(0.941, (j * TAU) / 6)))
  const blank = prism('planet', profile(planetTeeth), [circle(0.611, 56), ...cutouts], 1.265, 0.028)
  for (let i = 0; i < planetCount; i++) {
    const planet = group('Planet ' + (i + 1), 3.98)
    planets.push(planet)
    part(blank, 'machined', 0, 0, 0.079)
    for (const s of [-1, 1]) {
      const lift = 0.079 + s * 0.634
      band('alloy', 1.212, 1.185, lift, 0.014, 0.003)
      band('nickel', 0.68, 0.567, lift, 0.048, 0.01)
      band('black', 0.569, 0.364, lift, 0.063, 0.016)
      band('titanium', 0.523, 0.411, lift + s * 0.031, 0.021, 0.006)
      band('alloy', 0.357, 0.293, lift, 0.083, 0.012)
      for (const k of [-1, 1]) {
        const a = (k * pi) / 6
        band('steel', 0.045, 0.014, lift, 0.012, 0.002, ...polar(1.06, a))
      }
    }
    band('graphite', 0.608, 0.298, 0.07, 1.18)
    // The colored index on each gear makes its spin visible during playback.
    tick('orange', 0.966, pi / 2, 0.333, 0.097, 0.719, 0.019)
  }
  const retainers = group('Planet bearings', 4.96)
  for (let i = 0; i < planetCount; i++) {
    const a = station(i),
      [x, y] = polar(orbit, a)
    band('alloy', 0.357, 0.292, 0.941, 0.465, 0.022, x, y)
    band('black', 0.408, 0.232, 1.167, 0.089, 0.009, x, y)
    band('orange', 0.394, 0.245, 1.204, 0.05, 0.011, x, y)
    socket(x, y, 1.248, 0.238, a + 0.317)
  }
  const sun = group('Input sun gear', 6.96)
  part(prism('sun', profile(sunTeeth), [circle(0.512, 48)], 1.49, 0.034), 'orange', 0, 0, 0.12)
  band('copper', 1.176, 0.616, 0.864, 0.041, 0.014)
  band('orange', 1.136, 0.667, 0.927, 0.112, 0.024)
  band('black', 0.911, 0.468, 1.004, 0.131, 0.024)
  band('nickel', 0.844, 0.614, 1.075, 0.105, 0.012)
  band('graphite', 0.669, 0.445, 1.113, 0.172, 0.02)
  for (let k = 0; k < 6; k++) {
    const a = (TAU * k) / 6
    band('copper', 0.066, 0, 0.988, 0.02, 0.008, ...polar(1.017, a))
    band('black', 0.044, 0, 0.995, 0.012, 0.003, ...polar(1.017, a))
  }
  // Keyed shaft and the monogram cut into its end cap.
  const shaft = group('Input shaft', 8.76)
  band('steel', 0.46, 0, -0.493, 3.46, 0.022)
  band('alloy', 0.489, 0, -2.312, 0.335, 0.03)
  part(prism('hex-drive', circle(0.29, 6), [], 0.066, 0.012), 'depth', 0, 0, -2.486)
  band('alloy', 0.592, 0, 1.211, 0.315, 0.029)
  band('black', 0.539, 0, 1.365, 0.084, 0.015)
  const logo = [
    [10, 1],
    [21, 1],
    [13, 26],
    [30, 26],
    [43, 17],
    [33, 1],
    [46, 1],
    [52, 11],
    [64, 1],
    [74, 1],
    [56, 18],
    [67, 35],
    [54, 35],
    [47, 24],
    [35, 35],
    [0, 35],
  ]
  const mark = (coords) => coords.map(([x, y]) => [(x - 37) * 0.012, (18 - y) * 0.012])
  part(prism('logo', mark(logo), [], 0.022, 0), 'bevel', 0, 0, 1.41)
  part(
    prism(
      'logo-accent',
      mark([
        [24, 1],
        [31, 1],
        [27, 13],
        [20, 13],
      ]),
      [],
      0.022,
      0,
    ),
    'index',
    0,
    0,
    1.41,
  )

  // Within each moving assembly, batch every surface of a given finish.
  for (const piece of pieces) {
    const { object, sets } = piece
    let minZ = Infinity,
      maxZ = -Infinity,
      maxR2 = 0
    for (const [key, { fill, edge }] of sets) {
      const hot = ['orange', 'copper', 'index'].includes(key)
      const solid = new T.Mesh(mergeGeometries(fill), surfaces[key])
      const xyz = solid.geometry.attributes.position.array
      for (let i = 0; i < xyz.length; i += 3) {
        minZ = Math.min(minZ, xyz[i + 2])
        maxZ = Math.max(maxZ, xyz[i + 2])
        maxR2 = Math.max(maxR2, xyz[i] ** 2 + xyz[i + 1] ** 2)
      }
      solid.castShadow = solid.receiveShadow = true
      object.add(solid)
      meshes.push({ solid, key, hot })
      if (edge.length) {
        const pen = hot ? accent : ['black', 'graphite', 'titanium'].includes(key) ? dim : fine
        const lines = new T.LineSegments(mergeGeometries(edge), pen)
        object.add(lines)
        outlines.push({ lines, pen, hot })
      }
    }
    piece.minZ = minZ
    piece.maxZ = maxZ
    piece.radius = Math.sqrt(maxR2) + (planets.includes(object) ? orbit : 0)
    sets.clear()
  }
  shapes.clear()
  return {
    mount,
    // A cylinder per layer gives stable framing as the teeth rotate and parts separate.
    bounds(projection) {
      let low = Infinity,
        high = -Infinity
      const lateral = Math.sqrt(1 - projection * projection)
      for (const { object, minZ, maxZ, radius } of pieces) {
        low = Math.min(low, (minZ + object.position.z) * projection - radius * lateral)
        high = Math.max(high, (maxZ + object.position.z) * projection + radius * lateral)
      }
      return { center: (low + high) / 2, size: high - low }
    },
    pose(input, spread) {
      const a = angles(input)
      for (const { object, offset } of pieces) object.position.z = spread * offset
      for (let i = 0; i < planetCount; i++) {
        const direction = a.carrier + station(i)
        const [x, y] = polar(orbit, direction)
        planets[i].position.x = x
        planets[i].position.y = y
        planets[i].rotation.z = a.planet
      }
      carrier.rotation.z = retainers.rotation.z = a.carrier
      sun.rotation.z = shaft.rotation.z = a.sun
    },
    drawLines(enabled, dark) {
      paper.color.set(dark ? 0x1a2229 : 0xf5f6f4)
      tint.color.set(dark ? 0x452b21 : 0xffe3d5)
      draftLines.color.set(dark ? 0xb9cedc : 0x2b3741)
      orangeLines.color.set(dark ? 0xff9461 : 0xf24c10)
      for (const { solid, key, hot } of meshes)
        solid.material = enabled ? (hot ? tint : paper) : surfaces[key]
      for (const { lines, pen, hot } of outlines)
        lines.material = enabled ? (hot ? orangeLines : draftLines) : pen
    },
    anchors() {
      return [new T.Vector3(-4.66, 1.75, 0.99), new T.Vector3(0.13, -1.055, 0.986)].map((point, i) =>
        (i === 0 ? ring : mount).localToWorld(point),
      )
    },
  }
}
