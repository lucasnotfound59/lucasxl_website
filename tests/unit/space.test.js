import { expect, it } from 'vitest'
import { growGraph } from '../../src/scripts/space.js'

it('expands the selected neuron into a connected volume with depth', () => {
  const start = { x: 0, y: 0, z: 0 }
  const graph = growGraph(1001, start, 1, false, true)
  expect(graph.nodes.length).toBeGreaterThan(1000)
  expect(graph.edges.length).toBeGreaterThan(graph.nodes.length)
  const seen = new Set([graph.root])
  for (const node of seen) for (const next of node.neighbors) seen.add(next)
  expect(seen.size).toBe(graph.nodes.length)
  expect(graph.nodes.some((v) => v.z > 25)).toBe(true)
  expect(graph.nodes.some((v) => v.z < -25)).toBe(true)
  const origin = graph.nodes[17]
  const child = growGraph(123, origin, 0.63, false, false)
  expect([child.root.x, child.root.y, child.root.z]).toEqual([origin.x, origin.y, origin.z])
  expect(child.nodes.length).toBeGreaterThan(200)
})

it('limits mobile detail and reuses a small set of stroke batches', () => {
  const origin = { x: 0, y: 0, z: 0 }
  for (let id = 0; id < 19; id++) {
    const g = growGraph(1001 + id * 47, origin, 1, false, true, true)
    expect(g.nodes.length).toBeLessThan(650)
    expect(g.edges.length).toBeLessThan(1500)
    expect(g.strokes.length).toBeLessThanOrEqual(21)
    const visited = new Set([g.root])
    for (const node of visited) for (const other of node.neighbors) visited.add(other)
    expect(visited.size).toBe(g.nodes.length)
  }
})
