import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildTransmission } from './model.js'
import { TAU, ratio } from './gears.js'

export function setupViewer() {
  const panel = document.querySelector('#gearset')
  const viewport = panel.querySelector('.stage')
  const canvas = panel.querySelector('canvas')
  const theme = () => document.documentElement.dataset.theme === 'dark'
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const tabs = panel.querySelectorAll('[data-mode]')
  const reset = panel.querySelector('.reset')
  const motion = panel.querySelector('.motion')
  const speed = TAU / 5
  let running = false,
    visible = true,
    phase = 0
  const labels = panel.querySelector('.annotations')
  const axes = panel.querySelector('.axes')
  const fallback = panel.querySelector('.fallback')
  panel.querySelector('.view-actions').hidden = false
  let mode = 'solid'
  let pick
  function setMode(value) {
    mode = value
    panel.dataset.mode = mode
    tabs.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)))
    pick()
  }
  tabs.forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)))
  const basicMode = () => {
    panel.dataset.renderer = 'static'
    canvas.hidden = true
    reset.hidden = true
    viewport.removeAttribute('tabindex')
    setRunning(false)
    motion.hidden = true
    viewport.setAttribute(
      'aria-label',
      document.documentElement.lang === 'zh-CN' ? '行星齿轮组' : 'Planetary gears',
    )
    fallback.hidden = false
    pick = () => {
      fallback.querySelectorAll('img').forEach((render) => {
        render.hidden = render.dataset.view !== mode
        if (!render.hidden && render.dataset.src && !render.hasAttribute('src'))
          render.src = render.dataset.src
      })
    }
    pick()
  }
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true })
  if (!gl) {
    basicMode()
    return
  }
  viewport.tabIndex = 0
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-8, 8, 7, -7, 0.1, 150)
  const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true })
  renderer.setClearColor(0, 0)
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 0.97
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  let previousSpread = -1,
    previousPhase = -1
  const env = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  const map = pmrem.fromScene(env, 0.035)
  scene.environment = map.texture
  scene.environmentIntensity = 0.73
  env.dispose()
  pmrem.dispose()
  const main = new T.DirectionalLight(0xfffcfa, 2.12)
  main.position.set(-7, 16, 5)
  main.castShadow = true
  Object.assign(main.shadow.camera, { near: 0.5, far: 48, top: 10, bottom: -10, left: -10, right: 10 })
  main.shadow.bias = -0.00015
  main.shadow.normalBias = 0.028
  main.shadow.mapSize.set(1024, 1024)
  const rim = new T.DirectionalLight(0xe6efff, 1.95)
  rim.position.set(4, 6, -6)
  scene.add(main, rim, new T.HemisphereLight(0xf6faff, 0xe2d7cb, 0.68))
  const ground = new T.Mesh(
    new T.PlaneGeometry(40, 40),
    new T.ShadowMaterial({ color: 0x242827, transparent: true, opacity: 0.117 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const kit = buildTransmission()
  scene.add(kit.mount)
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = shadowCanvas.height = 128
  const shadowCtx = shadowCanvas.getContext('2d')
  const fade = shadowCtx.createRadialGradient(64, 64, 0, 64, 64, 64)
  fade.addColorStop(0, 'rgba(20,25,30,0.44)')
  fade.addColorStop(0.6, 'rgba(20,25,30,0.18)')
  fade.addColorStop(1, 'rgba(20,25,30,0)')
  shadowCtx.fillStyle = fade
  shadowCtx.fillRect(0, 0, 128, 128)
  const texture = new T.CanvasTexture(shadowCanvas)
  const haze = new T.Mesh(
    new T.PlaneGeometry(13.8, 13.8),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  )
  haze.rotation.copy(ground.rotation)
  scene.add(haze)
  const home = { yaw: -0.11, tilt: 0.78 }
  const state = { ...home, explosion: 0 }
  const target = { ...state }
  const limit = (x, min, max) => Math.min(max, Math.max(min, x))
  let width = 0,
    height = 0,
    frame = 0,
    last = 0,
    grabbing = null,
    lost = false
  let isDraft = false
  let viewKey = ''
  function draw() {
    if (lost || !width || !height) return
    const { yaw, tilt, explosion } = state
    const key = [width, height, yaw, tilt, explosion].join('/')
    const cameraUnchanged = key === viewKey
    viewKey = key
    kit.pose(phase, explosion)
    const elevation = Math.max(-1.54, tilt - 0.37 * explosion)
    const azimuth = yaw - 0.91 * explosion
    const roll = 0.4 + 0.76 * explosion
    ground.visible = !isDraft && elevation > 0.02
    haze.visible = ground.visible
    ground.material.opacity = 0.055 * (1 - explosion)
    haze.material.opacity = 1 - 0.73 * explosion
    ground.position.y = -2.58 - explosion * 6.6
    haze.position.y = ground.position.y + 0.002
    camera.position.set(
      36 * Math.sin(azimuth) * Math.cos(elevation),
      36 * Math.sin(elevation),
      36 * Math.cos(azimuth) * Math.cos(elevation),
    )
    camera.lookAt(0, 0, 0)
    camera.rotateZ(roll)
    const horizontal = kit.bounds(Math.sin(roll) * Math.cos(elevation))
    const vertical = kit.bounds(Math.cos(roll) * Math.cos(elevation))
    const worldH = Math.max(11.55, vertical.size + 1.88, ((horizontal.size + 2.91) * height) / width)
    camera.top = vertical.center + worldH / 2
    camera.bottom = vertical.center - worldH / 2
    camera.right = horizontal.center + (worldH * width) / height / 2
    camera.left = horizontal.center - (worldH * width) / height / 2
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if ((previousSpread !== explosion || previousPhase !== phase) && !isDraft) {
      renderer.shadowMap.needsUpdate = true
      previousSpread = explosion
      previousPhase = phase
    }
    renderer.render(scene, camera)
    // Mechanical motion never moves the two stationary annotation targets.
    if (cameraUnchanged) return
    const at = (point) => {
      const { x, y } = point.project(camera)
      return [(1 + x) * 0.5 * width, (1 - y) * 0.5 * height]
    }
    const isHome = Math.abs(yaw - home.yaw) < 0.035 && Math.abs(tilt - home.tilt) < 0.03 && explosion < 0.015
    panel.dataset.home = String(isHome)
    const text = labels.querySelectorAll('g')
    const anchors = kit.anchors()
    const texts = [
      [0.035, 0.198],
      [0.968, 0.914],
    ]
    text.forEach((tag, i) => {
      const [tx, ty] = at(anchors[i])
      const [ex, ey] = [texts[i][0] * width, texts[i][1] * height]
      const end = i === 0 ? Math.min(ex + 0.09 * width, tx - 10) : Math.max(ex - 0.215 * width, tx + 12)
      const path = tag.querySelector('path')
      path.setAttribute('d', 'M' + tx + ' ' + ty + ' L' + end + ' ' + ey + ' H' + ex)
      tag.querySelector('text').setAttribute('transform', 'translate(' + ex + ' ' + (ey - 8) + ')')
      tag.querySelector('circle').setAttribute('cx', tx)
      tag.querySelector('circle').setAttribute('cy', ty)
    })
    const rot = camera.quaternion.clone().invert()
    axes.querySelectorAll('g').forEach((group, i) => {
      const dir = new T.Vector3(0, 0, 0).setComponent(i, 1).applyQuaternion(rot)
      const dx = dir.x * 21,
        dy = -dir.y * 21
      group.querySelector('path').setAttribute('d', 'M32 32l' + dx + ' ' + dy)
      group
        .querySelector('text')
        .setAttribute('transform', 'translate(' + (32 + dx * 1.35) + ' ' + (35 + dy * 1.35) + ')')
    })
  }
  function resize() {
    if (lost) return
    width = viewport.clientWidth
    height = viewport.clientHeight
    // Integer render targets keep the on-screen and shadow passes aligned at fractional DPR.
    const pixelScale = Math.max(1.6, Math.min(devicePixelRatio || 1, 2.25))
    renderer.setSize(Math.round(width * pixelScale), Math.round(height * pixelScale), false)
    draw()
  }
  function tick(now) {
    frame = 0
    if (lost) return
    const dt = last ? Math.min(80, now - last) : 16
    last = now
    if (running && visible && !document.hidden) phase = (phase + (dt * speed) / 1000) % (ratio * TAU)
    let animating = false
    for (const key of Object.keys(state)) {
      const gap = target[key] - state[key]
      if (Math.abs(gap) < 0.001 || reduceMotion.matches || (grabbing && key !== 'explosion')) {
        state[key] = target[key]
      } else {
        state[key] += gap * (1 - Math.exp(-dt / (key === 'explosion' ? 130 : 88)))
        animating = true
      }
    }
    draw()
    if (animating || (running && visible && !document.hidden)) wake()
    else {
      panel.dataset.settled = 'true'
      last = 0
    }
  }
  function wake() {
    if (!frame && !lost) {
      if (panel.dataset.settled !== 'false') panel.dataset.settled = 'false'
      frame = requestAnimationFrame(tick)
    }
  }
  pick = () => {
    isDraft = mode === 'line'
    renderer.shadowMap.enabled = !isDraft
    previousSpread = -1
    kit.drawLines(isDraft, theme())
    target.explosion = mode === 'explode' ? 1 : 0
    wake()
  }
  function setRunning(value) {
    running = value
    motion.dataset.running = String(value)
    motion.querySelector('use').setAttribute('href', value ? '#pause' : '#run')
    motion.querySelector('span').textContent = value ? 'Pause' : 'Run'
    motion.querySelector('span[data-lang=zh]').textContent = value ? '暂停' : '运行'
    if (value) wake()
  }
  motion.addEventListener('click', () => setRunning(!running))
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible && running) wake()
  })
  observer.observe(viewport)
  document.addEventListener('visibilitychange', () => {
    last = 0
    if (!document.hidden && running) wake()
  })
  function defaultOrbit() {
    target.yaw = home.yaw
    target.tilt = home.tilt
    wake()
  }
  function resetAll() {
    setRunning(false)
    phase = 0
    setMode('solid')
    defaultOrbit()
  }
  reset.addEventListener('click', resetAll)
  viewport.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || lost) return
    viewport.setPointerCapture(event.pointerId)
    grabbing = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: state.yaw, tilt: state.tilt }
    viewport.classList.add('moving')
  })
  viewport.addEventListener('pointermove', (event) => {
    if (!grabbing || event.pointerId !== grabbing.id) return
    target.yaw = grabbing.yaw - ((event.clientX - grabbing.x) * 5.6) / width
    target.tilt = limit(grabbing.tilt + ((event.clientY - grabbing.y) * 2.92) / height, -1.22, 1.55)
    wake()
  })
  const finish = (event) => {
    if (!grabbing || event.pointerId !== grabbing.id) return
    grabbing = null
    viewport.classList.remove('moving')
    const loops = Math.round((target.yaw - home.yaw) / (2 * Math.PI)) * 2 * Math.PI
    state.yaw -= loops
    target.yaw -= loops
    wake()
  }
  viewport.addEventListener('lostpointercapture', finish)
  viewport.addEventListener('pointercancel', finish)
  viewport.addEventListener('keydown', (event) => {
    if (lost) return
    if (event.key === 'ArrowLeft') target.yaw += 0.25
    else if (event.key === 'ArrowRight') target.yaw -= 0.25
    else if (event.key === 'ArrowUp') target.tilt = limit(target.tilt + 0.18, -1.22, 1.55)
    else if (event.key === 'ArrowDown') target.tilt = limit(target.tilt - 0.18, -1.22, 1.55)
    else if (event.key === 'Home') resetAll()
    else if (event.key === ' ') {
      if (!event.repeat) setRunning(!running)
    } else return
    event.preventDefault()
    wake()
  })
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    lost = true
    basicMode()
  })
  window.addEventListener('portfolio:themechange', () => pick())
  new ResizeObserver(resize).observe(viewport)
  resize()
  panel.dataset.renderer = 'webgl'
  motion.hidden = false
  setRunning(false)
  setMode('solid')
}
