import { trial, advance, steer, stops, stepSeconds, seconds } from './control.js'

export function setupDelay() {
  const root = document.querySelector('#delay')
  const find = (s) => root.querySelector(s)
  const board = find('.arena')
  const svg = board.querySelector('svg')
  const mode = find('#pilot-mode')
  const time = find('#trial-time')
  const info = find('.trial-status')
  const buttons = Array.from(root.querySelectorAll('#delays button'))
  const best = new Map()
  const tr = (en, zh) => (document.documentElement.lang === 'zh-CN' ? zh : en)
  let state = trial(200),
    trace = [],
    pointer = null,
    frame = 0,
    previous = 0,
    carry = 0
  const translate = (el, x, y) => el.setAttribute('transform', 'translate(' + x + ' ' + y + ')')
  const stamp = (n) => n.toFixed(2) + ' s'

  function message() {
    root.dataset.mode = state.demo ? 'demo' : 'manual'
    root.dataset.status = state.done ? 'done' : state.started ? 'moving' : 'ready'
    mode.textContent = state.demo ? tr('Demo', '演示') : tr('Manual', '手动')
    board.setAttribute(
      'aria-label',
      tr('Control delay simulation. Arrow keys steer the T.', '控制延迟模拟。用方向键移动 T。'),
    )
    find('#delays').setAttribute('aria-label', tr('Command delay', '指令延迟'))
    const step = state.stop + 1
    const msgs = [
      tr('Aim for the lower right.', '先瞄准右下方。'),
      tr('Now move up and left.', '接着向左上方移动。'),
      tr('Finish at the upper right.', '最后瞄准右上方。'),
    ]
    if (state.done) {
      info.textContent = state.demo
        ? tr('Demo complete. Try the same route yourself.', '演示结束，试着自己走一遍。')
        : tr(
            'All three stops in ' + stamp(seconds(state)) + '. Change the delay to compare.',
            '三站共用时 ' + stamp(seconds(state)) + '。换个延迟再试一次。',
          )
    } else if (state.demo)
      info.textContent = tr('Demo in progress. Touch the board to take over.', '演示中。点按网格可以接管。')
    else info.textContent = tr('Stop ' + step + ' of 3. ', '第 ' + step + ' 站。') + msgs[state.stop]
  }

  function paint() {
    translate(find('#robot-piece'), state.x, state.y)
    translate(find('#command-crosshair'), state.aimX, state.aimY)
    const index = Math.min(state.stop, stops.length - 1)
    translate(find('#goal-piece'), ...stops[index])
    find('#goal-piece').setAttribute('visibility', state.done ? 'hidden' : 'visible')
    find('.goal-fill').setAttribute('stroke-dasharray', state.held / 36 + ' 1')
    find('#target-counter').textContent = '0' + (index + 1) + ' / 03'
    root.querySelectorAll('.waypoint').forEach((node, i) => {
      node.classList.toggle('reached', i < state.stop)
      node.setAttribute('visibility', i === state.stop ? 'hidden' : 'visible')
    })
    time.textContent = stamp(seconds(state))
    find('#motion-trace').setAttribute('points', trace.join(' '))
  }

  function reset(ms = state.ms, demo = false) {
    cancelAnimationFrame(frame)
    frame = previous = carry = 0
    state = trial(ms, demo)
    trace = ['120,300']
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.value) === ms)))
    if (demo) {
      steer(state, ...stops[0])
      wake()
    }
    message()
    paint()
  }
  let visible = true
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) {
      cancelAnimationFrame(frame)
      frame = previous = 0
    } else if (state.started) wake()
  }).observe(board)
  function wake() {
    if (visible && !frame && !state.done && !document.hidden) frame = requestAnimationFrame(loop)
  }
  function loop(now) {
    frame = 0
    if (document.hidden) return
    // Simulation steps stay at 120 Hz. Paint at most 30 times per second.
    if (previous && now - previous < 32) {
      wake()
      return
    }
    if (previous) carry += Math.max(0, (now - previous) / 1000)
    previous = now
    const before = state.stop
    while (carry >= stepSeconds && !state.done) {
      advance(state)
      carry -= stepSeconds
      if (state.ticks % 4 === 0) {
        const point = Math.round(state.x) + ',' + Math.round(state.y)
        if (point !== trace.at(-1)) trace.push(point)
        if (trace.length > 420) trace.shift()
      }
    }
    if (before !== state.stop) message()
    if (state.done && !state.demo) {
      const fast = Math.min(best.get(state.ms) ?? Infinity, seconds(state))
      best.set(state.ms, fast)
      find('[data-best="' + state.ms + '"]').textContent = stamp(fast)
    }
    paint()
    wake()
  }

  function command(x, y) {
    if (state.done || state.demo) reset()
    const started = state.started
    steer(state, x, y)
    if (!started) message()
    translate(find('#command-crosshair'), state.aimX, state.aimY)
    wake()
  }
  function point(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    command(p.x, p.y)
  }
  board.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    pointer = e.pointerId
    board.setPointerCapture(pointer)
    point(e)
  })
  board.addEventListener('pointermove', (e) => {
    if (e.pointerId === pointer) point(e)
  })
  board.addEventListener('lostpointercapture', () => {
    pointer = null
  })
  board.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 40 : 12
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (!moves[e.key]) return
    e.preventDefault()
    if (state.done || state.demo) reset()
    const [dx, dy] = moves[e.key]
    command(state.aimX + dx, state.aimY + dy)
  })
  buttons.forEach((button) => button.addEventListener('click', () => reset(Number(button.value))))
  find('.reset-drive').addEventListener('click', () => reset())
  find('.demo-drive').addEventListener('click', () => reset(state.ms, true))
  window.addEventListener('portfolio:languagechange', message)
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame)
    previous = frame = 0
    if (state.started) wake()
  })
  reset()
}
