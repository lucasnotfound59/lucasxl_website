import { createSpace } from './space.js'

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
  const diagram = panel.querySelector('.net-diagram')
  const rails = Array.from(panel.querySelectorAll('[data-rail]'))
  const points = nodes.map((node) => ({
    node,
    id: node.dataset.neuron,
    x: +node.dataset.x,
    y: +node.dataset.y,
  }))
  const byId = new Map(points.map((p) => [p.id, p]))
  const graph = lines.map((line) => {
    const [l, j, k] = line.dataset.edge.split('-').map(Number)
    return {
      line,
      paths: line.querySelectorAll('path'),
      from: byId.get(l + '-' + j),
      to: byId.get(l + 1 + '-' + k),
    }
  })
  let custom = null,
    drag = null,
    open = false
  const space = createSpace(() => {
    open = false
    sync()
  })
  function expand(p) {
    const rect = p.node.querySelector('.orbit').getBoundingClientRect()
    open = true
    sync()
    space.enter(p.id, rect.left + rect.width / 2, rect.top + rect.height / 2)
  }
  function layout() {
    for (const { node, x, y } of points) node.setAttribute('transform', 'translate(' + x + ' ' + y + ')')
    for (const { from, to, paths } of graph) {
      const d = 'M' + from.x + ' ' + from.y + 'L' + to.x + ' ' + to.y
      paths.forEach((path) => path.setAttribute('d', d))
    }
  }
  function describe() {
    const zh = document.documentElement.lang === 'zh-CN'
    for (const { node, id } of points) {
      const [l, j] = id.split('-').map(Number)
      const labels = zh
        ? ['输入', '隐藏层一', '隐藏层二', '输出']
        : ['Input', 'Hidden layer one', 'Hidden layer two', 'Output']
      let name = labels[l] + ' ' + (j + 1)
      if (!l)
        name += ' · ' + (custom || inputs[index])[j].toFixed(2) + (zh ? '，方向键调节' : ', arrows to adjust')
      if (l === 3) name += ' · ' + scores[j].textContent
      node.setAttribute('aria-label', name + (zh ? '，点击展开三维网络' : ', expand in 3D'))
    }
    panel.querySelector('.signal-reset').setAttribute('aria-label', zh ? '重置输入' : 'Reset inputs')
    panel.querySelector('.signal-reset').title = zh ? '重置输入' : 'Reset inputs'
  }
  function inputChange(j, num) {
    if (!custom) custom = [...inputs[index]]
    custom[j] = Math.round(Math.min(1, Math.max(0, num)) * 100) / 100
    sample()
  }
  function coords(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(diagram.getScreenCTM().inverse())
  }
  function hover(p) {
    diagram.classList.toggle('tracing', !!p)
    for (const { from, to, line } of graph) line.classList.toggle('selected', p === from || p === to)
  }
  for (const p of points) {
    p.node.addEventListener('pointerenter', () => {
      if (!drag) hover(p)
    })
    p.node.addEventListener('pointerleave', () => {
      if (!drag) hover(null)
    })
    p.node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        if (!event.repeat) expand(p)
      } else if (p.id.startsWith('0-')) {
        const j = Number(p.id.slice(2))
        const value = (custom || inputs[index])[j]
        const change = {
          ArrowDown: value - 0.05,
          ArrowLeft: value - 0.05,
          ArrowRight: value + 0.05,
          ArrowUp: value + 0.05,
          Home: 0,
          End: 1,
        }
        if (event.key in change) {
          event.preventDefault()
          inputChange(j, change[event.key])
        }
      }
    })
    // Keyboard and assistive-technology activation have no pointer sequence.
    p.node.addEventListener('click', (event) => {
      if (!event.detail && !open) expand(p)
    })
  }
  diagram.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return
    const target = event.target.closest('[data-neuron],[data-rail]')
    if (!target) return
    const rail = target.dataset.rail
    const p = byId.get(rail != null ? '0-' + rail : target.dataset.neuron)
    drag = {
      p,
      rail,
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
      at: coords(event),
      orig: p.x,
      moved: false,
    }
    diagram.setPointerCapture(event.pointerId)
    if (rail != null) inputChange(+rail, (drag.at.x - 36) / 104)
  })
  diagram.addEventListener('pointermove', (event) => {
    if (!drag || drag.id !== event.pointerId) return
    const { p, rail, at, orig } = drag
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5 && !drag.moved) return
    drag.moved = true
    const pos = coords(event)
    if (p.id.startsWith('0-')) {
      inputChange(+p.id.slice(2), ((rail != null ? pos.x : orig + pos.x - at.x) - 36) / 104)
    } else if (!p.id.startsWith('3-')) {
      p.x = Math.max(160, Math.min(535, pos.x))
      p.y = Math.max(55, Math.min(449, pos.y))
      layout()
    }
  })
  function release(event) {
    if (!drag || event.pointerId !== drag.id) return
    const { p, moved, rail } = drag
    drag = null
    hover(null)
    if (!moved && rail == null && event.type === 'pointerup') expand(p)
    if (moved && !p.id.startsWith('0-')) {
      p.x = +p.node.dataset.x
      p.y = +p.node.dataset.y
      layout()
    }
  }
  diagram.addEventListener('pointerup', release)
  diagram.addEventListener('pointercancel', release)
  diagram.addEventListener('lostpointercapture', release)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hover(null)
  })
  window.addEventListener('portfolio:languagechange', describe)
  panel.querySelector('.signal-reset').addEventListener('click', () => {
    custom = null
    index = 0
    elapsed = 530
    sample()
    draw()
  })
  function sample() {
    const data = custom || inputs[index]
    const { values, edges } = infer(data)
    panel.dataset.input = custom ? 'manual' : String(index)
    rails.forEach((rail, i) => {
      rail.querySelector('text').textContent = data[i].toFixed(2)
      rail.querySelector('.track-value').setAttribute('stroke-dasharray', data[i] + ' 1')
      byId.get('0-' + i).x = 36 + 104 * data[i]
    })
    layout()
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
    describe()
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
      if (!custom && !drag) {
        index = (index + 1) % inputs.length
        sample()
      }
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
    if (!open && active && running && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }
  play.addEventListener('click', () => {
    running = !running
    sync()
  })
  next.addEventListener('click', () => {
    custom = null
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
