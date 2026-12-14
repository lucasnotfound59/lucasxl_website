// A procedural, explorable graph, separate from the greeting animation.
// Vertices live in world coordinates. Perspective, picking and edge depth all
// use the same camera, including on devices without a WebGL context.
const tau = Math.PI * 2
const night = ['#ff762b', '#ffaf46', '#48ddff', '#357ffc', '#9a7aff', '#ed79e4', '#7ff4dc']
const day = ['#ff6618', '#fb920e', '#009fdc', '#246cff', '#7548ee', '#d237bd', '#02b49a']
const clamp = (x, min, max) => Math.min(max, Math.max(min, x))
const smooth = (t) => t * t * (3 - 2 * t)
function randomSource(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function growGraph(seed, origin, scale, portrait, first, compact = false) {
  const rand = randomSource(seed)
  const nodes = [],
    edges = [],
    centers = []
  const bell = () => rand() + rand() + rand() - 1.5
  const vertex = (x, y, z, color, size, hub = false) => {
    const v = {
      x: origin.x + x * scale,
      y: origin.y + y * scale,
      z: origin.z + z * scale,
      color,
      size,
      hub,
      delay: Math.min(0.56, Math.hypot(x, y, z) / 435),
      neighbors: [],
      sx: 0,
      sy: 0,
      k: 0,
    }
    nodes.push(v)
    return v
  }
  const wire = (a, b, bridge = false) => {
    if (a === b || a.neighbors.includes(b)) return
    edges.push({ a, b, bridge, flow: rand(), speed: 0.15 + rand() * 0.34 })
    a.neighbors.push(b)
    b.neighbors.push(a)
  }
  const root = vertex(0, 0, 0, 0, 3.9, true)
  const count = first ? (compact ? 9 : 12) : 6
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + seed * 0.009
    const radius = Math.sqrt((i + 0.3) / count)
    let x = 177 * radius * Math.cos(a)
    let y = 84 * radius * Math.sin(a) - x * 0.16
    if (portrait) [x, y] = [y * 0.8, x * 0.88]
    const z = bell() * 100
    const color = ((i + seed) % 6) + 1
    const center = vertex(x, y, z, color, 2.1 + rand() * 1.5, true)
    centers.push(center)
    wire(center, root, true)
    const countHere = first ? (compact ? 39 : 69) + Math.floor(rand() * 14) : compact ? 19 : 28
    const members = [center]
    for (let j = 0; j < countHere; j++) {
      const dx = bell() * 66,
        dy = bell() * 47,
        dz = bell() * 68
      const v = vertex(
        x + dx,
        y + dy - dx * 0.22,
        z + dz,
        rand() < 0.89 ? color : 2,
        0.34 + Math.pow(rand(), 3) * 1.92,
      )
      members.push(v)
    }
    // Prefer short local axons, with a few links between neighboring clusters.
    for (const [i, v] of members.entries()) {
      const neighbors = []
      let nearestParent = null,
        parentDistance = Infinity
      for (const [j, u] of members.entries()) {
        if (u === v) continue
        const d = (u.x - v.x) ** 2 + (u.y - v.y) ** 2 + (u.z - v.z) ** 2
        if (j < i && d < parentDistance) {
          nearestParent = u
          parentDistance = d
        }
        if (neighbors.length >= 3 && d >= neighbors[2].d) continue
        const k = neighbors.findIndex((item) => item.d > d)
        if (k < 0) neighbors.push({ u, d })
        else neighbors.splice(k, 0, { u, d })
        if (neighbors.length > 3) neighbors.length = 3
      }
      if (nearestParent) wire(v, nearestParent)
      for (const { u } of neighbors) wire(v, u)
    }
    for (const other of centers.slice(0, -1)) {
      if (Math.hypot(other.x - center.x, other.y - center.y, other.z - center.z) < 125 * scale) {
        wire(center, other, true)
        for (let k = 0; k < 4; k++) {
          const v = other.neighbors[Math.floor(rand() * other.neighbors.length)]
          wire(members[Math.floor(rand() * members.length)], v, true)
        }
      }
    }
    const filaments = first ? 2 : 1
    for (let j = 0; j < filaments; j++) {
      let prev = root
      for (let k = 1; k <= 8; k++) {
        const t = k / 9,
          b = Math.sin(Math.PI * t)
        const v = vertex(
          x * t + b * (j - 1.5) * 4 + bell() * 3,
          y * t + b * (j - 2) * 4 + bell() * 3,
          z * t + 15 * b + bell() * 6,
          t < 0.45 ? 0 : color,
          0.5 + rand() * 0.62,
        )
        wire(prev, v)
        if (k > 1 && rand() < 0.45) wire(v, nodes.at(-3))
        prev = v
      }
      wire(prev, center)
    }
  }
  const strokes = Array.from({ length: night.length * 3 }, () => [])
  return { nodes, edges, root, origin: { x: origin.x, y: origin.y, z: origin.z }, scale, age: 0, strokes }
}

function sprite(color, light = false) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 96
  const ctx = tile.getContext('2d')
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (const [p, tint] of [
    [0, light ? color : '#ffffff'],
    [0.067, light ? color : '#fffefd'],
    [0.105, color],
    [0.16, color + 'b0'],
    [0.28, color + '55'],
    [0.58, color + '17'],
    [1, color + '00'],
  ])
    gradient.addColorStop(p, tint)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 96, 96)
  return tile
}

export function createSpace(onClose) {
  const region = document.querySelector('#neural-space')
  const stage = region.querySelector('.space-stage')
  const canvas = stage.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const readout = region.querySelector('.space-count')
  const back = region.querySelector('.space-previous')
  const pause = region.querySelector('.space-motion')
  const reset = region.querySelector('.space-reset')
  const close = region.querySelector('.space-close')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let light = false,
    palette = night,
    sprites = []
  function updatePalette() {
    light = document.documentElement.dataset.theme !== 'dark'
    palette = light ? day : night
    sprites = palette.map((color) => sprite(color, light))
  }
  window.addEventListener('portfolio:themechange', () => {
    if (region.hidden) return
    updatePalette()
    wake()
  })
  const pointers = new Map()
  let onScreen = true,
    startX = 0.5,
    startY = 0.5
  let width = 0,
    height = 0,
    focal = 1,
    frame = 0,
    last = 0,
    seed = 1,
    clock = 0,
    groups = [],
    hover = null,
    playing = false
  let yaw = 0,
    pitch = 0,
    distance = 295,
    zoom = 295,
    center = [0, 0, 0],
    aim = [0, 0, 0],
    drag = null,
    lastPinch = 0
  let selected = null,
    focusTime = 0,
    keyboardIndex = 0
  const zh = () => document.documentElement.lang === 'zh-CN'
  function resize() {
    width = stage.clientWidth
    height = stage.clientHeight
    const dpr = Math.min(1.5, devicePixelRatio || 1)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    focal = Math.min(Math.max(width, height) * 0.75, Math.min(width, height) * (height > width ? 1.51 : 1.28))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    wake()
  }
  function describe() {
    const nodes = groups.reduce((sum, g) => sum + g.nodes.length, 0)
    const edges = groups.reduce((sum, g) => sum + g.edges.length, 0)
    readout.textContent = zh()
      ? nodes + ' 个节点  /  ' + edges + ' 条连接'
      : nodes.toLocaleString('en-US') + ' nodes  /  ' + edges.toLocaleString('en-US') + ' links'
    region.dataset.depth = String(groups.length)
    back.disabled = groups.length <= 1
    back.setAttribute('aria-label', zh() ? '上一步' : 'Back one level')
    pause.setAttribute(
      'aria-label',
      zh() ? (playing ? '暂停旋转' : '开始旋转') : playing ? 'Hold rotation' : 'Orbit',
    )

    close.setAttribute('aria-label', zh() ? '关闭三维网络' : 'Close 3D network')
    reset.setAttribute('aria-label', zh() ? '重置视角' : 'Reset view')
    stage.setAttribute(
      'aria-label',
      zh()
        ? '方向键旋转，加减键缩放，按回车展开节点'
        : 'Arrow keys rotate, plus and minus zoom, Enter expands a node',
    )
    pause.querySelector('use').setAttribute('href', playing ? '#pause' : '#run')
    pause.querySelector('[data-lang=en]').textContent = playing ? 'Hold' : 'Orbit'
    pause.querySelector('[data-lang=zh]').textContent = playing ? '停转' : '旋转'
  }
  function targetGroup() {
    const g = groups.at(-1)
    aim = [g.root.x, g.root.y, g.root.z]
    selected = g.root
    hover = null
    focusTime = clock
    zoom = 295 * g.scale
    describe()
    wake()
  }
  function resetAll() {
    groups = [growGraph(seed, { x: 0, y: 0, z: 0 }, 1, height > width, true, width < 500)]
    yaw = pitch = clock = keyboardIndex = 0
    distance = 295
    center = [0, 0, 0]
    if (reduced.matches) groups[0].age = 2
    targetGroup()
  }
  function branch(v) {
    // Enter may activate the selected hub before its first paint.
    if (!v) return
    const scale = Math.max(0.17, groups.at(-1).scale * 0.63)
    const g = growGraph(
      seed + groups.length * 421 + Math.round(v.sx + v.sy),
      v,
      scale,
      height > width,
      false,
      width < 500,
    )
    if (reduced.matches) g.age = 2
    if (groups.length >= 5) groups.splice(1, 1)
    groups.push(g)
    targetGroup()
  }
  function previous() {
    if (groups.length <= 1) return
    groups.pop()
    targetGroup()
  }
  function wake() {
    if (!frame && !region.hidden && onScreen && !document.hidden) frame = requestAnimationFrame(render)
  }
  function glow(color, x, y, r, alpha) {
    ctx.globalAlpha = alpha
    ctx.drawImage(sprites[color], x - r, y - r, r * 2, r * 2)
  }
  function segment(a, b) {
    ctx.moveTo(a.sx, a.sy)
    ctx.lineTo(b.sx, b.sy)
  }
  function render(now) {
    frame = 0
    if (region.hidden || document.hidden || !onScreen) return
    // Limit passive drawing. While orbiting, process every animation frame.
    if (playing && !pointers.size && last && now - last < (width < 500 ? 40 : 32)) {
      wake()
      return
    }
    const dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016
    last = now
    if (playing) {
      clock += dt
      if (!pointers.size && !hover) yaw += dt * 0.046
    }
    const ease = reduced.matches ? 1 : 1 - Math.exp(-dt * 5.6)
    distance += (zoom - distance) * ease
    for (let i = 0; i < 3; i++) center[i] += (aim[i] - center[i]) * ease
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, width, height)
    const growth = reduced.matches ? 1 : smooth(clamp(groups[0].age / 0.88, 0, 1))
    const screenX = width * (startX + (0.5 - startX) * growth)
    const screenY = height * (startY + (0.5 - startY) * growth)
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
    let busy =
      playing || Math.abs(distance - zoom) > 0.05 || center.some((v, i) => Math.abs(v - aim[i]) > 0.05)
    for (const g of groups) {
      g.age += dt
      const newest = g === groups.at(-1)
      if (g.age < 1.35) busy = true
      const { origin: o } = g
      const intensity = (newest ? 1 : 0.25) * (width < 500 ? 0.89 : 1)
      for (const v of g.nodes) {
        const t = smooth(clamp((g.age - v.delay) / 0.72, 0, 1))
        const dx = o.x + (v.x - o.x) * t - center[0],
          dy = o.y + (v.y - o.y) * t - center[1],
          dz = o.z + (v.z - o.z) * t - center[2]
        const x = dx * cy - dz * sy,
          z0 = dx * sy + dz * cy,
          y = dy * cp - z0 * sp,
          z = dy * sp + z0 * cp
        const depth = distance - z
        const k = focal / Math.max(depth, 2)
        v.sx = screenX + x * k
        v.sy = screenY + y * k
        v.k = depth > distance * 0.12 && t > 0.035 ? k : 0
        v.light = clamp((distance / depth - 0.11) * 0.91, 0.09, 1) * t
        v.inView = v.k > 0 && v.sx > -30 && v.sx < width + 30 && v.sy > -30 && v.sy < height + 30
        if (v.hub && v.inView)
          glow(v.color, v.sx, v.sy, Math.min(175, k * g.scale * 38), intensity * 0.07 * v.light)
      }
      // Group segments by hue and depth to avoid a separate stroke for every connection.
      ctx.lineWidth = 0.97
      for (const bucket of g.strokes) bucket.length = 0
      for (const e of g.edges) {
        const { a, b } = e
        if (!a.k || !b.k || (!a.inView && !b.inView)) continue
        const strength = Math.min(a.light, b.light)
        if (strength < 0.06) continue
        const band = e.bridge || strength < 0.42 ? 0 : strength < 0.73 ? 1 : 2
        g.strokes[3 * a.color + band].push(e)
        if (e.flow < 0.038 || (e.bridge && e.flow < 0.26)) {
          const fraction = (clock * e.speed + e.flow * 7) % 1
          const px = a.sx + (b.sx - a.sx) * fraction
          const py = a.sy + (b.sy - a.sy) * fraction
          glow(e.bridge ? 0 : a.color, px, py, 9 * strength + 5, intensity * 0.9 * strength)
        }
      }
      for (const [idx, bucket] of g.strokes.entries()) {
        if (!bucket.length) continue
        ctx.globalAlpha = [0.092, 0.175, 0.29][idx % 3] * intensity
        ctx.strokeStyle = palette[Math.floor(idx / 3)]
        ctx.beginPath()
        for (const edge of bucket) segment(edge.a, edge.b)
        ctx.stroke()
      }
      for (const v of g.nodes) {
        if (!v.inView) continue
        const radius = clamp(v.size * v.k * g.scale * 0.66, 0.72, 9)
        glow(
          v.color,
          v.sx,
          v.sy,
          radius * 7.6,
          intensity * v.light * (v.delay < 0.058 && !v.hub ? 0.42 : 0.9),
        )
      }
    }
    const hit = hover || selected
    if (hit?.inView) {
      ctx.beginPath()
      for (const v of hit.neighbors) if (v.inView) segment(hit, v)
      ctx.globalAlpha = hover ? 0.78 : 0.32
      ctx.strokeStyle = '#ff9144'
      ctx.lineWidth = 1.35
      ctx.stroke()
      glow(0, hit.sx, hit.sy, 68, 1)
      ctx.beginPath()
      ctx.arc(hit.sx, hit.sy, 14 + Math.sin((clock - focusTime) * 3) * 2, 0, tau)
      ctx.globalAlpha = 0.96
      ctx.lineWidth = 1.25
      ctx.strokeStyle = '#ffb374'
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    if (busy) wake()
    else last = 0
  }
  function pick(x, y, range) {
    const rect = canvas.getBoundingClientRect()
    x -= rect.left
    y -= rect.top
    let closest = null,
      best = range * range
    for (const g of groups.slice().reverse()) {
      for (const v of g.nodes) {
        if (!v.inView) continue
        const d = (v.sx - x) ** 2 + (v.sy - y) ** 2
        if (d < best) {
          closest = v
          best = d
        }
      }
      if (best < 36) break
    }
    return closest
  }
  function magnify(factor) {
    zoom = clamp(zoom * factor, groups.at(-1).scale * 71, 600)
    wake()
  }
  function pinch() {
    const [a, b] = Array.from(pointers.values())
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 1) drag = { x: e.clientX, y: e.clientY, moved: false }
    else {
      lastPinch = pinch()
      drag.moved = true
    }
    hover = null
    wake()
  })
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId)
    if (!p) {
      if (e.pointerType === 'mouse') {
        hover = pick(e.clientX, e.clientY, 21)
        canvas.style.cursor = hover ? 'pointer' : 'grab'
        wake()
      }
      return
    }
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY
    if (pointers.size === 2) {
      const length = pinch()
      magnify(lastPinch / length)
      lastPinch = length
    } else {
      if (Math.hypot(p.x - drag.x, p.y - drag.y) > 5) drag.moved = true
      if (drag.moved) {
        yaw += dx * 0.006
        pitch = clamp(pitch + dy * 0.006, -1.54, 1.54)
      }
    }
    wake()
  })
  function release(event) {
    if (!pointers.delete(event.pointerId)) return
    if (!pointers.size) {
      if (!drag?.moved && event.type === 'pointerup')
        branch(pick(event.clientX, event.clientY, event.pointerType === 'mouse' ? 25 : 36))
      drag = null
    }
    wake()
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(type, release)
  canvas.addEventListener('pointerleave', () => {
    hover = null
    wake()
  })
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      magnify(Math.exp(clamp(e.deltaY * 0.0015, -0.23, 0.23)))
    },
    { passive: false },
  )
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') yaw += 0.13
    else if (e.key === 'ArrowLeft') yaw -= 0.13
    else if (e.key === 'ArrowUp') pitch = clamp(pitch + 0.1, -1.54, 1.54)
    else if (e.key === 'ArrowDown') pitch = clamp(pitch - 0.1, -1.54, 1.54)
    else if (e.key === '+' || e.key === '=') magnify(0.83)
    else if (e.key === '-') magnify(1.2)
    else if (e.key === 'Enter') {
      const visible = groups.at(-1).nodes.filter((v) => v.hub && v.inView && v !== selected)
      branch(visible[keyboardIndex++ % visible.length] || selected)
    } else if (e.key === 'Backspace') previous()
    else if (e.key === 'Home') resetAll()
    else return
    e.preventDefault()
    wake()
  })
  back.addEventListener('click', previous)
  reset.addEventListener('click', resetAll)
  pause.addEventListener('click', () => {
    playing = !playing
    describe()
    wake()
  })
  function dismiss() {
    if (region.hidden) return
    const source = document.querySelector('[data-neuron="' + region.dataset.origin + '"]')
    const returnFocus = region.contains(document.activeElement)
    region.hidden = true
    cancelAnimationFrame(frame)
    last = frame = 0
    groups = []
    pointers.clear()
    hover = selected = drag = null
    onClose()
    if (returnFocus) source?.focus({ preventScroll: true })
  }
  close.addEventListener('click', dismiss)
  document.addEventListener('keydown', (e) => {
    if (!region.hidden && e.key === 'Escape' && !document.querySelector('dialog[open]')) dismiss()
  })
  new ResizeObserver(() => {
    if (!region.hidden) resize()
  }).observe(stage)
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    last = 0
    wake()
  }).observe(stage)
  window.addEventListener('portfolio:languagechange', () => {
    if (!region.hidden) describe()
  })
  document.addEventListener('visibilitychange', () => {
    last = 0
    wake()
  })
  reduced.addEventListener('change', (e) => {
    if (region.hidden || !e.matches) return
    playing = false
    groups.forEach((g) => (g.age = 2))
    describe()
    wake()
  })
  return {
    close: dismiss,
    enter(id, x, y) {
      const [layer, cell] = id.split('-').map(Number)
      seed = 1001 + layer * 47 + cell * 131
      region.dataset.origin = id
      playing = !reduced.matches
      if (!sprites.length || light !== (document.documentElement.dataset.theme !== 'dark')) updatePalette()
      region.hidden = false
      onScreen = true
      const rect = stage.getBoundingClientRect()
      startX = clamp((x - rect.left) / rect.width, 0, 1)
      startY = clamp((y - rect.top) / rect.height, 0, 1)
      resize()
      resetAll()
      if (reduced.matches) {
        cancelAnimationFrame(frame)
        render(performance.now())
      }
      stage.focus({ preventScroll: true })
    },
  }
}
