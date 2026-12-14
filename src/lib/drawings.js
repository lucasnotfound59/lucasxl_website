// Small, non-quantitative illustrations. Each uses the same orthographic drawing vocabulary.
const range = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('')
const rounded = (n) => Math.round(n * 10) / 10
const vectors = (coords) => coords.map((point) => point.map(rounded).join(',')).join(' ')
const poly = (coords, attrs = '') => '<polygon points="' + vectors(coords) + '" ' + attrs + '/>'
const line = (coords, attrs = '') => '<polyline points="' + vectors(coords) + '" fill="none" ' + attrs + '/>'
const dot = (x, y, r, attrs = '') => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + attrs + '/>'
const hot = 'stroke="var(--signal)"'
const wash = 'fill="var(--wash)"'
const plain = 'fill="var(--surface)"'
const hands = () => {
  const parts = []
  const bolt = (x, y, r) => dot(x, y, r, wash) + dot(x, y, r * 0.54, 'fill="var(--ink)" stroke="none"')
  function bar(x, y, length, angle, width, style) {
    const w = width / 2
    return (
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') rotate(' +
      angle +
      ')">' +
      '<rect x="' +
      (-w + 4) +
      '" y="' +
      (-length + 2) +
      '" width="' +
      width +
      '" height="' +
      (length + 2) +
      '" rx="' +
      w +
      '" fill="var(--line)"/>' +
      '<rect x="' +
      -w +
      '" y="' +
      (-length - 1) +
      '" width="' +
      width +
      '" height="' +
      length +
      '" rx="' +
      w * 0.65 +
      '" ' +
      style +
      '/>' +
      line(
        [
          [-w * 0.55, -6],
          [-w * 0.55, -length + 4],
          [w * 0.25, -length + 4],
        ],
        'stroke-width=".7"',
      ) +
      line(
        [
          [w * 0.6, -6],
          [w * 0.6, -length + 7],
        ],
        'stroke-width=".6"',
      ) +
      bolt(0, -4, w * 0.47) +
      '</g>'
    )
  }
  parts.push('<g transform="translate(228 145) rotate(24)">')
  const palm = [
    [-46, -25],
    [-28, -34],
    [7, -37],
    [41, -32],
    [46, 3],
    [37, 19],
    [23, 44],
    [-37, 44],
    [-48, 2],
  ]
  parts.push(
    line(
      [
        [-95, -155],
        [-95, 49],
        [85, 49],
      ],
      'stroke-dasharray="3 5" stroke-opacity=".56"',
    ),
  )
  for (let i = 0; i < 4; i++) {
    let x = -40 + i * 24,
      y = [-21, -29, -36, -30][i]
    const total = [69, 84, 96, 82][i]
    let finger = ''
    for (let j = 0; j < 3; j++) {
      const tilt = [-21, -9, 3, 16][i] - j * 3
      const len = total * [0.45, 0.32, 0.31][j]
      const a = (tilt * Math.PI) / 180
      finger =
        bar(x, y, len, tilt, 17 - j * 1.8, i === 3 && j === 1 ? 'fill="var(--signal)"' : plain) + finger
      x += Math.sin(a) * (len - 3)
      y -= Math.cos(a) * (len - 3)
    }
    parts.push(finger)
  }
  parts.push(
    poly(
      palm.map(([x, y]) => [x + 6, y + 2]),
      'fill="var(--line)"',
    ),
    poly(palm, plain),
  )
  parts.push(
    poly(
      [
        [-32, -3],
        [-21, -16],
        [23, -17],
        [33, -4],
        [16, 30],
        [-21, 30],
      ],
      wash,
    ),
  )
  for (let i = 0; i < 4; i++) {
    const x = i * 24 - 38,
      y = [-19, -26, -30, -24][i]
    parts.push(
      bolt(x, y, 6),
      line(
        [
          [x, y + 7],
          [x * 0.42, 12],
          [x * 0.32, 42],
          [x * 0.32, 62],
          [x * 0.59, 141],
        ],
        'stroke-width="1.5" ' + (i === 3 ? hot : ''),
      ),
    )
  }
  parts.push(bar(77, -11, 33, 17, 16, plain), bar(59, 10, 34, 41, 19, wash), bar(23, 26, 44, 61, 23, plain))
  parts.push(bolt(-29, 33, 4), bolt(17, 33, 4))
  parts.push(
    poly(
      [
        [-43, 38],
        [32, 38],
        [35, 47],
        [-46, 47],
      ],
      plain,
    ),
  )
  parts.push(
    line([
      [-42, 42],
      [31, 42],
    ]),
    line([
      [-42, 46],
      [-47, 55],
      [-41, 61],
      [-36, 61],
      [-34, 47],
    ]),
    line([
      [23, 47],
      [26, 59],
      [33, 59],
      [34, 45],
    ]),
  )
  parts.push('</g>')
  return (
    '<circle cx="218" cy="130" r="101" stroke-dasharray="3 6" stroke-opacity=".42" fill="none"/>' +
    line(
      [
        [56, 130],
        [384, 130],
      ],
      'stroke-opacity=".3" stroke-dasharray="6 5"',
    ) +
    parts.join('') +
    line(
      [
        [253, 128],
        [318, 63],
        [372, 63],
      ],
      hot,
    ) +
    dot(253, 128, 3, 'fill="var(--signal)" ' + hot)
  )
}
const push = () => {
  const outline = [
    [-46, -41],
    [47, -41],
    [47, -15],
    [14, -15],
    [14, 43],
    [-14, 43],
    [-14, -15],
    [-46, -15],
  ]
  const frame = (x, y, a, s, active) => {
    const ca = Math.cos(a),
      sa = Math.sin(a)
    const plane = (h) =>
      outline.map(([dx, dz]) => [x + ca * dx - sa * dz, y + (ca * dz + sa * dx) * 0.63 - h])
    const raised = plane(17),
      lower = plane(0)
    const wall = active ? 'fill="var(--signal)"' : 'fill="var(--grid)"'
    const faces = range(outline.length, (i) => {
      const next = (i + 1) % outline.length
      return raised[i][0] > raised[next][0]
        ? poly([raised[i], raised[next], lower[next], lower[i]], wall)
        : ''
    })
    return (
      '<g opacity="' +
      s +
      '">' +
      poly(lower, wash) +
      faces +
      poly(raised, active ? 'fill="var(--signal)"' : plain) +
      line([raised[0], raised[1], raised[2]], 'stroke="var(--surface)" stroke-width="1.3"') +
      '</g>'
    )
  }
  return (
    '<path d="M58 210 382 48M56 110l113 60M265 88l114 61" fill="none" opacity=".4" stroke-dasharray="4 4"/>' +
    '<path d="M54 195C148 274 229 131 307 168S388 139 365 94" fill="none" stroke-dasharray="4 5" stroke-width="1.7" ' +
    hot +
    '/>' +
    frame(126, 172, -0.68, 0.48) +
    frame(184, 147, -0.28, 0.72) +
    frame(239, 122, 0.05, 0.9) +
    frame(302, 92, 0.51, 1, true) +
    '<g stroke-width="1.4"><path d="m266 179 43-9 33-42" fill="none"/><ellipse cx="266" cy="173" rx="15" ry="9" ' +
    wash +
    '/><path d="M251 174v-20h30v20q-15 15-30 0" fill="var(--line)"/><ellipse cx="266" cy="154" rx="15" ry="9" ' +
    plain +
    '/>' +
    dot(266, 154, 3, 'fill="var(--signal)" ' + hot) +
    '</g>'
  )
}
const field = () => {
  function at(x, y) {
    const z =
      99 * Math.exp((-x * x) / 11 - (y * y) / 31) + 27 * Math.exp(-((x + 4.2) ** 2) / 3 - (y - 2) ** 2 / 7)
    return [220 + 16 * x + 8.3 * y, 157 + 4.1 * x - 5.6 * y - z]
  }
  const curves = []
  for (let y = 8; y >= -8; y--) {
    const samples = Array.from({ length: 33 }, (_, n) => at(-8 + 0.5 * n, y))
    const fill = samples.map(([x, h]) => [x, h + 1])
    curves.push(poly([...fill, at(8, y - 1), at(-8, y - 1)], wash))
    curves.push(line(samples, y === 0 ? hot + ' stroke-width="2.8"' : 'stroke-width="1.13"'))
    for (let x = -8; x <= 8; x++) curves.push(line([at(x, y), at(x, y - 1)], 'stroke-width=".82"'))
  }
  return (
    '<path d="M25 176 219 235 415 131M221 10v227" stroke-dasharray="4 4" fill="none" opacity=".52"/>' +
    curves.join('') +
    line([at(0, 0), [257, 24], [311, 24]], hot) +
    dot(220, 58, 4, 'fill="var(--signal)" ' + hot)
  )
}
export function art(id) {
  const draw = { 'dexterous-hand': hands, 'action-chunking-low-data': push, socrates: field }[id]
  if (!draw) return ''
  return (
    '<div class="project-art" aria-hidden="true"><svg viewBox="0 0 440 260" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.4">' +
    draw() +
    '</svg>' +
    ['tl', 'tr', 'bl', 'br'].map((pos) => '<i class="reg ' + pos + '"></i>').join('') +
    '</div>'
  )
}
