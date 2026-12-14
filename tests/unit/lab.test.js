import { it, expect } from 'vitest'
import { comparison, calibration, levels, questions } from '../../src/scripts/lab/confidence.js'
import { advance, trial, steer, stops, stepSeconds, seconds } from '../../src/scripts/lab/control.js'

it('queues velocity commands in order for the selected interval', () => {
  const delayed = trial(200)
  steer(delayed, 600, 300)
  const n = Math.round(0.2 / stepSeconds)
  for (let i = 0; i < n; i++) advance(delayed)
  expect(delayed.x).toBe(120)
  steer(delayed, 60, 300)
  advance(delayed)
  expect(delayed.x).toBeGreaterThan(120)
  expect(delayed.queue).toHaveLength(n)
})
it('all four demo trajectories stop on all three goals and then remain still', () => {
  for (const ms of [0, 100, 200, 400]) {
    const s = trial(ms, true)
    steer(s, ...stops[0])
    while (seconds(s) < 18 && !s.done) advance(s)
    expect(s.stop).toBe(3)
    expect(s.done).toBe(true)
    const elapsed = seconds(s)
    advance(s)
    expect(seconds(s)).toBe(elapsed)
  }
})
it('changes the closer fictional group at 80 percent without changing any answers', () => {
  expect(comparison(75)).toEqual({ a: 5, b: 15, winner: 'A' })
  expect(comparison(80)).toEqual({ a: 10, b: 10, winner: 'tie' })
  expect(comparison(90)).toEqual({ a: 20, b: 0, winner: 'B' })
})
it('computes weighted absolute error by verbal response, including ratings with equal assigned probabilities', () => {
  const answers = [
    { rating: 3, correct: true },
    { rating: 3, correct: false },
    { rating: 2, correct: true },
  ]
  expect(calibration(answers, 75).error).toBe(25)
  expect(calibration(answers, 90).error).toBeCloseTo(35)
  expect(calibration(answers, 90).correct).toBe(2)
  expect(calibration([], 75)).toBeNull()
  expect(levels).toHaveLength(5)
  expect(questions).toHaveLength(6)
  expect(questions.every((q) => q.text.length === 2 && q.why.length === 2)).toBe(true)
})
