import { expect, it } from 'vitest'
import { growGraph } from '../../src/scripts/space.js'

it('expands the selected neuron into a connected volume with depth', () => {
  const start = {x:0,y:0,z:0}
  const graph = growGraph(1001,start,1,false,true)
  expect(graph.nodes.length).toBeGreaterThan(1000)
  expect(graph.edges.length).toBeGreaterThan(graph.nodes.length)
  const seen = new Set([graph.root])
  for (const node of seen) for (const next of node.neighbors) seen.add(next)
  expect(seen.size).toBe(graph.nodes.length)
  expect(graph.nodes.some(v=>v.z > 25)).toBe(true)
  expect(graph.nodes.some(v=>v.z < -25)).toBe(true)
  const origin = graph.nodes[17]
  const child = growGraph(123,origin,.63,false,false)
  expect([child.root.x,child.root.y,child.root.z]).toEqual([origin.x,origin.y,origin.z])
  expect(child.nodes.length).toBeGreaterThan(200)
})
