// Storyboard for the moving signals. The four dials vary the line brightness.
export const greeting = 'Hello, World!'
export const widths = [4, 6, 6, 3]
export const defaults = [0.82, 0.32, 0.65, 0.21]
export function characterFrame(step, dials = defaults) {
  const position = step % (greeting.length + 1)
  const text = greeting.slice(0, position)
  const characters = [-1, 0, 1].map((offset) => greeting[position + offset])
  const code = greeting.charCodeAt(position) || 0
  const values = [dials]
  const edges = []
  for (let layer = 1; layer < widths.length; layer++) {
    const cells = Array.from({ length: widths[layer] }, (_, k) => {
      if (layer === 3) return k === 1 ? 1 : 0.14
      const lit = (code >> ((k + layer) % 7)) & 1
      return Math.min(1, 0.08 + (lit ? 0.51 : 0.1) + dials[(k + layer) % 4] * 0.36)
    })
    edges.push(
      cells.map((amplitude, k) =>
        values[layer - 1].map((v, j) => {
          const selected = (j + 3 * k + layer + code) % 5 === 0 || (k + step) % widths[layer - 1] === j
          return v * amplitude * (selected ? 1 : 0.15)
        }),
      ),
    )
    values.push(cells)
  }
  return { text, values, edges, characters }
}
export const glyph = (c) => (c === ' ' ? '␣' : (c ?? '·'))
export const hex = (c) => (c ? '0x' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0') : '—')
