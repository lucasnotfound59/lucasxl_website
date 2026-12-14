// Small, hand-set feed-forward example. Each illuminated path is a weighted contribution.
const layers = [
  [
    [1.4, -0.8, 0.5, 0.1],
    [-0.7, 1.3, 0.1, 0.6],
    [0.5, 0.2, 1.5, -0.9],
    [0.2, 0.3, -0.65, 1.6],
    [0.85, 0.9, -0.55, -0.7],
    [-0.8, -0.5, 1.1, 1.15],
  ],
  [
    [1.3, -0.6, 0.5, -0.2, 0.8, -0.4],
    [-0.4, 1.2, -0.5, 0.5, 0.7, 0.2],
    [0.6, -0.2, 1.3, -0.8, -0.5, 0.55],
    [-0.3, 0.7, -0.6, 1.35, -0.2, 0.3],
    [0.75, 0.3, -0.1, 0.4, 1.2, -0.6],
    [-0.4, -0.25, 0.6, 0.7, -0.35, 1.25],
  ],
  [
    [1.3, -0.6, 0.4, -0.8, 0.8, -0.4],
    [-0.45, 1, 0.15, 1, -0.4, -0.6],
    [-0.65, -0.3, 0.75, -0.3, 0.1, 1.35],
  ],
]
export const inputs = [
  [0.95, 0.22, 0.72, 0.18],
  [0.16, 0.94, 0.25, 0.78],
  [0.08, 0.15, 0.85, 0.97],
  [0.9, 0.71, 0.14, 0.2],
  [0.3, 0.42, 0.12, 0.95],
  [0.46, 0.14, 0.99, 0.62],
]
export const widths = [inputs[0].length, ...layers.map((layer) => layer.length)]
export function infer(input) {
  const values = [input],
    edges = []
  for (const [i, layer] of layers.entries()) {
    const connections = layer.map((weights) => weights.map((weight, j) => values[i][j] * weight))
    const scores = connections.map((row) => row.reduce((a, b) => a + b, 0))
    const exps = scores.map((x) => Math.exp(x - Math.max(...scores)))
    const total = exps.reduce((a, b) => a + b, 0)
    values.push(
      i === layers.length - 1
        ? exps.map((v) => v / total)
        : scores.map((x) => Math.max(0, Math.tanh(x - 0.38))),
    )
    edges.push(connections)
  }
  return { values, edges }
}

export function initNetwork(panel) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const play = panel.querySelector('.signal-run')
  const nodes = Array.from(panel.querySelectorAll('[data-neuron]'))
  const lines = Array.from(panel.querySelectorAll('[data-edge]'))
  const scores = Array.from(panel.querySelectorAll('[data-score]'))
  const next = panel.querySelector('.signal-step')
  let index = 0,
    active = true,
    visible = true,
    running = !reduced.matches
  let frame = 0,
    previous = 0,
    elapsed = 530
  const duration = 3800
  function sample() {
    const { values, edges } = infer(inputs[index])
    panel.dataset.input = String(index)
    const output = values.at(-1)
    for (const el of nodes) {
      const [l, j] = el.dataset.neuron.split('-').map(Number)
      const v = values[l][j]
      const winner = l === values.length - 1 && v === Math.max(...output)
      el.classList.toggle('lit', l === values.length - 1 ? winner : v > 0.52)
      el.querySelector('.level').setAttribute('stroke-dasharray', (100 * v).toFixed(2) + ' 100')
    }
    for (const line of lines) {
      const [l, j, k] = line.dataset.edge.split('-').map(Number)
      const v = edges[l][k][j]
      line.classList.toggle('conducts', v > 0.38)
      line.style.setProperty('--power', String(Math.min(0.94, 0.14 + Math.abs(v) * 0.66)))
    }
    scores.forEach((el, i) => {
      el.textContent = (output[i] * 100).toFixed(1) + '%'
      el.classList.toggle('winner', output[i] === Math.max(...output))
    })
  }
  function draw() {
    for (let l = 0; l < 3; l++) {
      const phase = Math.min(1, Math.max(0, ((elapsed / duration) * 3.65 - l) / 1.26))
      panel.style.setProperty('--pulse-' + l, (14 - 125 * phase).toFixed(2))
    }
  }
  function tick(now) {
    if (previous) elapsed += Math.min(100, now - previous)
    previous = now
    if (elapsed >= duration) {
      elapsed %= duration
      index = (index + 1) % inputs.length
      sample()
    }
    draw()
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    previous = 0
    panel.dataset.running = String(running)
    play.querySelector('use').setAttribute('href', running ? '#pause' : '#run')
    play.querySelector('[data-lang=en]').textContent = running ? 'Pause' : 'Run'
    play.querySelector('[data-lang=zh]').textContent = running ? '暂停' : '运行'
    if (active && running && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }
  play.addEventListener('click', () => {
    running = !running
    sync()
  })
  next.addEventListener('click', () => {
    index = (index + 1) % inputs.length
    elapsed = 530
    sample()
    draw()
  })
  reduced.addEventListener('change', (event) => {
    if (event.matches) {
      running = false
      sync()
    }
  })
  document.addEventListener('visibilitychange', sync)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(panel)
  sample()
  draw()
  sync()
  return (selected) => {
    active = selected
    sync()
  }
}
