// Use the lab's apparatus and gestures, with a camera fitted to the slide.
import * as THREE from 'three'
import { OrbitControls } from '../sp5/vendor/addons/controls/OrbitControls.js'
import { createPistonScene } from '../../labs/thermodynamic-piston-scene.js'
import { connectInstruments } from '../../labs/lab-instruments.js'
import { connectPistonDrag } from '../../labs/piston-drag.js'

export function mountPiston(host, canvas, context, setVolume) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65))
  const scene = new THREE.Scene()
  const piston = createPistonScene({ THREE, scene, renderer, maxVolume: 3 })
  const camera = new THREE.PerspectiveCamera(42, 1, .04, 150)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.minDistance = 4
  controls.maxDistance = 16
  controls.maxPolarAngle = .55 * Math.PI
  const draw = () => renderer.render(scene, camera)
  function reset() {
    camera.position.set(3.55, 2.12, 8.4)
    controls.target.set(.02, .03, .04)
    controls.update()
  }
  reset()
  controls.addEventListener('change', draw)
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', '活塞式量热装置。上下拖动活塞，拖动空处旋转，滚轮或双指缩放。')
  host.append(canvas)
  let current
  const { instrument } = connectInstruments({ THREE, canvas, camera, controls, viewport: host })
  connectPistonDrag({
    THREE, piston, canvas, camera, instrument, min: 1, max: 3, step: .001,
    getVolume: () => current?.volume,
    move: setVolume,
    value: () => Number(current.volume.toFixed(3)) + ' L',
  })

  const size = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.zoom = 1.27 * Math.min(1, camera.aspect / .92)
    camera.updateProjectionMatrix()
    draw()
  })
  size.observe(host)

  // Keep the molecular motion idle when the slide is offscreen.
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let last = 0, frame = 0, visible = false
  function tick(time) {
    if (current && time - last >= 1000 / 24) {
      piston.idle(current, (time - last) / 1000)
      last = time
      draw()
    }
    frame = requestAnimationFrame(tick)
  }
  function animate() {
    cancelAnimationFrame(frame)
    if (visible && !motion.matches) frame = requestAnimationFrame(tick)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    animate()
  })
  observer.observe(host)
  motion.addEventListener('change', animate)
  window.addEventListener('pagehide', event => {
    if (event.persisted) return
    cancelAnimationFrame(frame)
    motion.removeEventListener('change', animate)
    observer.disconnect()
    size.disconnect()
    controls.dispose()
    piston.dispose()
    renderer.dispose()
  })
  return {
    reset,
    update(volume, _dof, state) {
      // The two gases share the same p(V) and T(V). Only the energy balance
      // changes. Do not use the other course's outward-work arrows.
      current = { volume, pressure: state.p, temperature: state.T }
      piston.update(current)
      draw()
    },
  }
}
