// A point controller with a FIFO of velocity commands. This is a browser exercise,
// independent of the trained policies in the research project.
export const stops = [
  [538, 288],
  [252, 104],
  [591, 93],
]
export const stepSeconds = 1 / 120
const bound = (x, a, b) => Math.max(a, Math.min(b, x))

export function trial(ms, demo = false) {
  const lag = Math.round(ms / 1000 / stepSeconds)
  return {
    ms,
    demo,
    x: 120,
    y: 300,
    aimX: 120,
    aimY: 300,
    stop: 0,
    held: 0,
    ticks: 0,
    done: false,
    started: false,
    queue: Array.from({ length: lag }, () => [0, 0]),
  }
}
export function steer(s, x, y) {
  s.aimX = bound(x, 55, 665)
  s.aimY = bound(y, 55, 377)
  s.started = true
}
export function advance(s) {
  if (s.done || !s.started) return
  const [gx, gy] = stops[s.stop]
  if (s.demo) steer(s, gx, gy)
  const dx = s.aimX - s.x,
    dy = s.aimY - s.y
  const gain = Math.min(2.85, 420 / Math.max(1, Math.hypot(dx, dy)))
  s.queue.push([gain * dx, gain * dy])
  const [vx, vy] = s.queue.shift()
  s.x = bound(s.x + vx * stepSeconds, 55, 665)
  s.y = bound(s.y + vy * stepSeconds, 55, 377)
  s.ticks++
  s.held = Math.hypot(gx - s.x, gy - s.y) < 19 ? s.held + 1 : 0
  if (s.held >= 36) {
    s.stop++
    s.held = 0
    s.done = s.stop === stops.length
  }
}
export function seconds(s) {
  return s.ticks * stepSeconds
}
