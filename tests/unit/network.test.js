import { it, expect } from 'vitest'
import { greeting, characterFrame, widths, hex, glyph } from '../../src/scripts/greeting.js'
it('animates the greeting from left to right and exposes its character codes', () => {
  expect(greeting).toBe('Hello, World!')
  for (let i = 0; i <= greeting.length; i++) {
    const { text, values, edges, characters } = characterFrame(i)
    expect(text).toBe(greeting.slice(0, i))
    expect(characters[1]).toBe(greeting[i])
    expect(values.map((v) => v.length)).toEqual(widths)
    expect(edges.map((layer) => layer.flat().length)).toEqual([24, 36, 18])
    expect(values.flat().every((n) => n >= 0 && n <= 1)).toBe(true)
  }
  expect(characterFrame(greeting.length + 1).text).toBe('')
  expect(hex(' ')).toBe('0x20')
  expect(glyph(' ')).toBe('␣')
})
it('dial changes modify the diagram without corrupting the text animation', () => {
  const a = characterFrame(7, [1, 0, 0, 0]),
    b = characterFrame(7, [0, 1, 0, 0])
  expect(a.edges).not.toEqual(b.edges)
  expect(a.text).toBe(b.text)
})
