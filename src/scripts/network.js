import { createSpace } from './space.js'
import { characterFrame, defaults, glyph, hex, greeting } from './greeting.js'

export function initNetwork(panel) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const play = panel.querySelector('.signal-run')
  const nodes = Array.from(panel.querySelectorAll('[data-neuron]'))
  const lines = Array.from(panel.querySelectorAll('[data-edge]'))
  const bytes = Array.from(panel.querySelectorAll('[data-byte]'))
  const next = panel.querySelector('.signal-step')
  let step = reduced.matches ? greeting.length : 0,
    active = true,
    visible = true,
    running = !reduced.matches
  let frame = 0,
    previous = 0,
    elapsed = 240
  const duration = 680
  const outputText = panel.querySelector('.generated')
  const tokens = panel.querySelectorAll('.output-id')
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
    diagram.removeAttribute('inert')
    for (const { node } of points) node.setAttribute('aria-expanded', 'false')
    sync()
  })
  function expand(p) {
    const rect = p.node.querySelector('.orbit').getBoundingClientRect()
    if (open && p.node.getAttribute('aria-expanded') === 'true') {
      space.close()
      return
    }
    open = true
    for (const { node } of points) node.setAttribute('aria-expanded', String(node === p.node))
    sync()
    space.enter(p.id, rect.left + rect.width / 2, rect.top + rect.height / 2)
    diagram.setAttribute('inert', '')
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
        name += ' · ' + (custom || defaults)[j].toFixed(2) + (zh ? '，方向键调节' : ', arrows to adjust')
      if (l === 3) name += ' · ' + tokens[j].textContent + ' ' + bytes[j].textContent
      node.setAttribute('aria-label', name + (zh ? '，点击展开三维网络' : ', expand in 3D'))
    }
    panel.querySelector('.signal-reset').setAttribute('aria-label', zh ? '重置输入' : 'Reset inputs')
    panel.querySelector('.signal-reset').title = zh ? '重置输入' : 'Reset inputs'
  }
  function inputChange(j, num) {
    if (!custom) custom = [...defaults]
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
        const value = (custom || defaults)[j]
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
      if (!event.detail) expand(p)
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
    step = 0
    elapsed = 240
    sample()
    draw()
  })
  function sample() {
    const data = custom || defaults
    const { values, edges, text, characters } = characterFrame(step, data)
    outputText.textContent = text
    panel.dataset.input = custom ? 'manual' : String(step)
    panel.dataset.step = String(step)
    tokens.forEach((el, i) => (el.textContent = glyph(characters[i])))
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
      const strongest = Math.max(...edges[l][k])
      line.classList.toggle('conducts', v > 0.07 && v >= 0.78 * strongest)
      line.style.setProperty('--power', String(Math.min(0.96, 0.13 + Math.abs(v) * 1.4)))
    }
    bytes.forEach((el, i) => {
      el.textContent = hex(characters[i])
      el.classList.toggle('winner', output[i] === Math.max(...output))
    })
    describe()
  }
  function advance() {
    step = (step + 1) % (greeting.length + 1)
    elapsed = 0
    sample()
  }
  function draw() {
    if (open) return
    for (let l = 0; l < 3; l++) {
      const phase = Math.min(1, Math.max(0, ((elapsed / duration) * 3.65 - l) / 1.26))
      panel.style.setProperty('--pulse-' + l, (14 - 125 * phase).toFixed(2))
    }
  }
  function tick(now) {
    if (previous && now - previous < (open ? 100 : 32)) {
      frame = requestAnimationFrame(tick)
      return
    }
    if (previous) elapsed += Math.min(150, now - previous)
    previous = now
    if (elapsed >= (step === greeting.length ? 2500 : duration)) {
      if (!drag) advance()
      else elapsed = 0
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
    advance()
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
    if (!active && open) space.close()
    sync()
  }
}
