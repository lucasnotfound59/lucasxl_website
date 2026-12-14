import {it,expect} from 'vitest'
import {inputs,infer,widths} from '../../src/scripts/network.js'

it('computes every activation, connection and normalized score from the selected input',()=>{
  const winners=new Set()
  for(const input of inputs){
    const {values,edges}=infer(input)
    expect(values.map(vector=>vector.length)).toEqual(widths)
    const scores=values.at(-1)
    expect(scores.reduce((a,b)=>a+b,0)).toBeCloseTo(1,10)
    expect(scores.every(n=>n>0&&n<1)).toBe(true)
    expect(edges.map(layer=>layer.flat().length)).toEqual([24,36,18])
    expect(values).toEqual(infer(input).values)
    winners.add(scores.indexOf(Math.max(...scores)))
  }
  expect(winners.size).toBe(3)
})
