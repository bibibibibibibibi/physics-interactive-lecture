import { contactShadow, laboratoryTable, slab, workshopLighting } from './andrews-bench.js'
import { equipmentMaterial, surfaceGrain } from './lab-equipment-materials.js'
import { numericFallback } from './td-gas-bench.js'
import { station } from './td-workbench.js'

const controls = [
  { key: 'gap', label: '板间距 L', value: 2, min: 1, max: 4, step: 0.1, digits: 1, unit: 'mm' },
  { key: 'speed', label: '上板速度 U', value: 0.2, min: -0.4, max: 0.4, step: 0.02, digits: 2, unit: 'm/s' },
  { key: 'viscosity', label: '动力黏度 η', value: 1, min: 0.5, max: 4, step: 0.1, digits: 1, unit: 'mPa·s' },
  { key: 'layer', label: '示踪层 z/L', value: 50, min: 0, max: 100, step: 5, digits: 0, unit: '%' },
]
const initial = Object.fromEntries(controls.map(c => [c.key, c.value]))
const presets = [
  ['间距 2 mm', initial],
  ['间距 4 mm', { ...initial, gap: 4 }],
  ['黏度加倍', { ...initial, viscosity: 2 }],
  ['上板反向', { ...initial, speed: -0.2 }],
]
const task = '先选「间距 2 mm」并记录读数，再选「间距 4 mm」记录一次。中间层速度相同，为什么壁面剪应力不同？'
const model = '稳态层流，牛顿流体黏度均匀，两壁无滑移，沿板无压强梯度，忽略边缘效应。下板静止，向右为 x 正向，向上为 z 正向。\n流速 u = Uz/L，壁面剪应力大小 |τ| = η|U|/L。沿 z 输运的 x 动量通量 J = −ηU/L。上板反向时，向下传递负的 x 动量，J 变正。\n浸液面积 A = 0.020 m²。维持上板匀速的外力 F = AηU/L，耗散功率 P = FU。每次调节直接显示新稳态。上板条纹和示踪点循环显示，水平速度按同一比例缩放，板间距放大。'

// Input in mm, m/s, mPa·s and percent. The z component of the x momentum
// flux has the opposite sign to the shear stress exerted by the upper plate.
export function sample({ gap, speed, viscosity, layer }) {
  if (!(gap > 0 && viscosity > 0 && layer >= 0 && layer <= 100 &&
    [gap, speed, viscosity, layer].every(Number.isFinite))) throw new RangeError('无效的平板流参数')
  const gradient = speed / (gap * 1e-3)
  const traction = viscosity * 1e-3 * gradient
  return { gap, speed, viscosity, layer, height: gap * layer / 100, velocity: speed * layer / 100,
    force: .02 * traction, power: .02 * traction * speed,
    gradient, stress: Math.abs(traction), flux: -traction || 0 }
}

function readings(s) {
  return [
    { label: '剪应力大小', value: s.stress.toFixed(4) + ' Pa', primary: true },
    { label: '速度梯度', value: s.gradient.toFixed(1) + ' s⁻¹' },
    { label: '示踪高度 z', value: s.height.toFixed(3) + ' mm' },
    { label: '示踪层流速', value: s.velocity.toFixed(3) + ' m/s' },
    { label: '动量通量 J', value: s.flux.toFixed(4) + ' Pa' },
    { label: '驱动外力 F', value: (1000 * s.force).toFixed(3) + ' mN' },
    { label: '耗散功率 P', value: (1000 * s.power).toFixed(3) + ' mW' },
    { label: '流体对上板的力', value: s.speed > 0 ? '向左' : s.speed < 0 ? '向右' : '切向力为零' },
  ]
}

// Fixed scales let students compare du/dz even when the plates move.
function profile() {
  const figure = document.createElement('figure')
  figure.className = 'thermo-diagram'
  figure.style.cssText = 'margin:8px auto;max-width:400px;background:#f4f8fc;border-radius:8px'
  figure.innerHTML = `<svg role="img" viewBox="0 0 260 180" width="100%" style="display:block;font:12px system-ui;fill:#2e506d">
    <text x="9" y="15">z / mm</text><text x="246" y="15" text-anchor="end">流速剖面</text>
    <path stroke="#d3dfec" d="M30 28H238 M30 58H238 M30 88H238 M30 118H238 M30 28V148 M82 28V148 M186 28V148 M238 28V148"/>
    <path stroke="#899eb2" d="M30 148H238 M134 28V148"/>
    <g text-anchor="middle"><text x="17" y="32">4</text><text x="17" y="92">2</text><text x="17" y="152">0</text>
    <text x="30" y="163">−0.4</text><text x="82" y="163">−0.2</text><text x="134" y="163">0</text>
    <text x="186" y="163">0.2</text><text x="238" y="163">0.4</text><text x="134" y="177">u / (m/s)</text></g>
    <path data-plate stroke="#586878" stroke-width="2"/>
    <path data-line stroke="#097a94" stroke-width="3"/>
    <path data-guide stroke="#b75b04" stroke-dasharray="4 2" fill="none"/>
    <circle r="4.5" fill="#f59b19" stroke="#804200"/>
  </svg><figcaption style="display:block;padding:5px 8px 9px;font-size:13px;color:#315566"></figcaption>`
  const q = key => figure.querySelector(key)
  const draw = s => {
    const top = 148 - 30 * s.gap
    const x = 134 + 260 * s.velocity, y = 148 - 30 * s.height
    q('[data-plate]').setAttribute('d', `M30 ${top}H238`)
    q('[data-line]').setAttribute('d', `M134 148L${134 + 260 * s.speed} ${top}`)
    q('[data-guide]').setAttribute('d', `M30 ${y}H${x}V148`)
    q('circle').setAttribute('cx', x)
    q('circle').setAttribute('cy', y)
    q('svg').setAttribute('aria-label', `从下板的零流速线性变化到上板的每秒 ${s.speed} 米。示踪高度 ${s.height.toFixed(3)} 毫米，流速每秒 ${s.velocity.toFixed(3)} 米。`)
    q('figcaption').textContent = s.speed === 0 ? '两板静止，流速和黏性动量通量都为零。' :
      `橙点是示踪层。沿 z 每升高 1 mm，流速${s.speed > 0 ? '增加' : '减小'} ${Math.abs(s.gradient * .001).toFixed(3)} m/s。`
  }
  return { figure, draw }
}

export function showFallback(message) {
  return numericFallback(message, experiment, v => readings(sample(v)), v => ({
    curves: [z => z <= v.gap ? v.speed * z / v.gap : null, z => z <= 2 ? .1 * z : null],
    x: v.gap * v.layer / 100, cursor: sample(v).velocity.toFixed(3) + ' m/s',
  }))
}

const floor = -1.12
const mm = 0.70
const cyan = 0x6de8ff, amber = 0xffc441, coral = 0xff7158

function apparatus(T, scene, renderer) {
  const env = workshopLighting(T, scene, renderer)
  const grain = surfaceGrain(T, true), powder = surfaceGrain(T, false)
  const finish = (name, map = powder) => equipmentMaterial(T, name, map)
  const steel = finish('brushedSteel', grain), chrome = finish('polishedSteel', grain)
  const rubber = finish('rubber'), ivory = finish('housing'), dark = finish('darkMetal', grain)
  const enamel = finish('enamel'), brass = finish('brass', grain)
  const lit = color => new T.MeshBasicMaterial({ color, toneMapped: false })
  const blue = lit(cyan), gold = lit(amber), red = lit(coral)
  const group = (parent, name) => {
    const g = new T.Group()
    g.name = name
    parent.add(g)
    return g
  }
  function mesh(parent, shape, mat, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(shape, mat)
    o.position.set(x, y, z)
    parent.add(o)
    return o
  }
  const box = (p, m, x, y, z, w, h, d) => mesh(p, new T.BoxGeometry(w, h, d), m, x, y, z)
  const cylinder = (p, m, x, y, z, r, h, sides = 32) => mesh(p, new T.CylinderGeometry(r, r, h, sides), m, x, y, z)
  function screen(parent, x, y, z, w, h) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(320 * w)
    canvas.height = Math.round(320 * h)
    const ctx = canvas.getContext('2d')
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    mesh(parent, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, toneMapped: false }), x, y, z)
    ctx.scale(320, 320)
    ctx.textBaseline = 'middle'
    return fn => { fn(ctx, w, h); map.needsUpdate = true }
  }

  const rig = group(scene, 'Parallel plate viscometer')
  const worktop = -1.97
  laboratoryTable(T, scene, worktop, finish('worktop'), finish('frame'), rubber, finish('worktop'), 'Shear flow laboratory table')
  const shadow = contactShadow(T, worktop)
  shadow.scale.x = 1.23
  scene.add(shadow)
  slab(T, rig, 5.28, 2.34, -1.85, -1.79, .13, .018, dark)
  slab(T, rig, 5.32, 2.38, -1.8, -1.30, .12, .04, ivory)
  slab(T, rig, 5.26, 2.3, -1.32, -1.26, .11, .016, steel)
  slab(T, rig, 4.08, 1.9, -1.26, floor, .05, .018, dark)
  for (const x of [-2.25, 2.25]) {
    for (const z of [-.94, .94]) cylinder(rig, rubber, x, -1.91, z, .14, .12)
    cylinder(rig, chrome, x, .30, -.64, .082, 3.26)
    cylinder(rig, dark, x, -1.14, -.64, .158, .24)
    cylinder(rig, brass, x, 1.93, -.64, .13, .1)
    cylinder(rig, dark, x, 1.99, -.64, .075, .055, 6)
    for (const z of [-.98, .98]) {
      cylinder(rig, chrome, x, -1.25, z, .06, .02)
      cylinder(rig, dark, x, -1.237, z, .028, .009, 6)
    }
  }
  const plate = group(rig, 'Moving upper plate')
  slab(T, plate, 4.08, 1.9, 0, .08, .042, .012, chrome)
  slab(T, plate, 4.09, 1.92, .075, .26, .055, .021, enamel)
  slab(T, plate, 4.0, 1.8, .25, .29, .04, .009, dark)
  for (const x of [-2.25, 2.25]) {
    box(plate, dark, .92 * x, .15, -.64, .42, .21, .25)
    cylinder(plate, steel, x, .15, -.64, .17, .29)
    cylinder(plate, brass, x, .27, -.64, .18, .035)
  }
  // Fine markings slide with the top wall. The visible window stays fixed.
  const bars = Array.from({ length: 10 }, () => {
    const bar = group(plate, 'Wall marker')
    box(bar, blue, 0, .16, .964, .072, .088, .006)
    box(bar, steel, 0, .295, 0, .076, .01, 1.55)
    return bar
  })

  // Fixed physical millimetre scale and the upper carriage's travelling index.
  const rulerTop = 1.96, rulerHeight = rulerTop + 1.25
  box(rig, steel, 2.31, rulerTop - rulerHeight / 2, .9, .41, rulerHeight + .03, .09)
  screen(rig, 2.31, rulerTop - rulerHeight / 2, .95, .39, rulerHeight)((ctx, w, h) => {
    ctx.fillStyle = '#f7f1dc'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#1a3343'
    ctx.font = 'bold .115px system-ui'
    ctx.fillText('mm', .075, .098)
    for (let i = 0; i <= 40; i++) {
      const y = rulerTop - floor - mm * i / 10
      ctx.fillRect(0, y - .006, i % 10 === 0 ? .17 : i % 5 === 0 ? .125 : .073, .014)
      if (i % 10 === 0) {
        ctx.font = 'bold .17px system-ui'
        ctx.fillText(String(i / 10), .207, y)
      }
    }
  })
  const index = mesh(plate, new T.ConeGeometry(.086, .26, 3), red, 2.095, 0, .987)
  index.rotation.z = -Math.PI / 2
  index.rotation.y = Math.PI / 2
  box(rig, dark, 0, -1.545, 1.194, 3.12, .384, .05)
  const display = screen(rig, 0, -1.545, 1.221, 3.035, .338)
  const wheel = group(rig, 'Wall speed control')
  wheel.position.set(-2.02, -1.545, 1.21)
  for (const [r, d, z, m] of [[.214, .08, 0, brass], [.177, .14, .088, rubber], [.146, .023, .163, steel]]) {
    cylinder(wheel, m, 0, 0, z, r, d).rotation.x = Math.PI / 2
  }
  box(wheel, red, 0, .105, .182, .03, .104, .014)
  screen(rig, 2.005, -1.55, 1.194, .68, .26)((ctx, w, h) => {
    ctx.fillStyle = '#233f44'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#fffaf0'
    ctx.font = '600 .13px system-ui'
    ctx.fillText('双板剪切', .075, .13)
  })
  rig.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true })

  const gap = group(rig, 'Steady Couette flow')
  gap.position.y = floor
  box(gap, new T.MeshStandardMaterial({ color: 0x0a3853, roughness: .47 }), 0, .5, -.925, 4, 1, .034)
  box(gap, new T.MeshPhongMaterial({ color: 0x198ab3, transparent: true, opacity: .22, depthWrite: false,
    shininess: 80, specular: 0x75ebff }), 0, .5, 0, 4, 1, 1.83)
  const probe = group(rig, 'Tracer layer')
  box(probe, new T.MeshBasicMaterial({ color: amber, transparent: true, opacity: .18, depthWrite: false,
    side: T.DoubleSide }), 0, 0, 0, 3.98, .009, 1.82)
  box(probe, gold, 0, 0, .932, 3.98, .012, .012)
  mesh(probe, new T.SphereGeometry(.075, 20, 16), gold, 1.86, 0, .973)

  // A set of horizontal arrows marks local flow. The signed flux is shown
  // separately, since it is not a vertical velocity of the fluid.
  function arrow(color, x, z) {
    const part = group(rig, 'Flux or speed vector')
    const stem = cylinder(part, color, 0, 0, 0, .015, 1, 10)
    const head = mesh(part, new T.ConeGeometry(.054, .14, 14), color)
    return (y, length, vertical = false) => {
      part.visible = Math.abs(length) > .001
      part.position.set(x, y, z)
      part.rotation.z = vertical ? (length < 0 ? Math.PI : 0) : -Math.sign(length) * Math.PI / 2
      const size = Math.min(1, Math.abs(length) / .29)
      stem.scale.y = Math.abs(length) - .14 * size
      stem.position.y = stem.scale.y / 2
      head.scale.setScalar(size)
      head.position.y = Math.abs(length) - .07 * size
    }
  }
  const speeds = Array.from({ length: 5 }, () => arrow(blue, .04, .97))
  const probeSpeed = arrow(gold, .04, .985)
  const flux = arrow(red, -1.77, 1.01)
  box(gap, blue, .04, .5, .96, .014, 1, .015)
  const slope = box(rig, blue, 0, 0, .96, .017, 1, .017)
  const layerCount = 9, beads = 22
  const points = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7), lit(0xffffff), layerCount * beads)
  points.frustumCulled = false
  points.instanceMatrix.setUsage(T.DynamicDrawUsage)
  rig.add(points)
  const temp = new T.Object3D()
  for (let i = 0; i < points.count; i++) {
    points.setColorAt(i, new T.Color(i < beads ? amber : i % 3 ? 0x54bddd : 0xaeedff))
  }
  const wrap = n => n - Math.floor(n)
  let distance = 0, state
  function move(dt) {
    if (dt && !state.speed) return false
    distance += dt * state.speed * 4
    bars.forEach((bar, i) => { bar.position.x = 3.82 * (wrap(i / bars.length + distance / 3.82) - .5) })
    for (let i = 0; i < points.count; i++) {
      const k = Math.floor(i / beads)
      const fraction = k ? k / layerCount : state.layer / 100
      const x = 3.92 * (wrap(i * .618034 + fraction * distance / 3.92) - .5)
      temp.position.set(x, floor + mm * state.gap * fraction, 1.57 * (wrap(i * .4513) - .5))
      temp.scale.setScalar(k ? .017 + (i % 4) * .002 : .034)
      temp.updateMatrix()
      points.setMatrixAt(i, temp.matrix)
    }
    points.instanceMatrix.needsUpdate = true
  }
  function update(s) {
    const h = s.gap * mm, span = s.speed * 3.9
    if (s.gap !== state?.gap && renderer) renderer.shadowMap.needsUpdate = true
    state = s
    gap.scale.y = h
    plate.position.y = floor + h
    probe.position.y = floor + mm * s.height
    wheel.rotation.z = -s.speed * 5.4
    slope.position.set(.04 + span / 2, floor + h / 2, .96)
    slope.rotation.z = -Math.atan2(span, h)
    slope.scale.y = Math.hypot(span, h)
    speeds.forEach((draw, i) => {
      const f = (i + 1) / speeds.length
      draw(floor + f * h, Math.abs(f - s.layer / 100) < .05 ? 0 : span * f)
    })
    probeSpeed(probe.position.y, s.velocity * 3.9)
    flux(floor + (s.flux < 0 ? .88 : .12) * h, Math.sign(s.flux) * .76 * h, true)
    display((ctx, w, h) => {
      ctx.fillStyle = '#092931'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#92efd7'
      ctx.font = '600 .16px monospace'
      ctx.fillText('U ' + s.speed.toFixed(2) + ' m/s', .09, .17)
      ctx.fillStyle = '#f8da8d'
      ctx.fillText('|τ| ' + s.stress.toFixed(4) + ' Pa', 1.48, .17)
    })
    move(0)
  }
  return { plate, probe, wheel, update, move,
    reset() { distance = 0 },
    dispose() {
      const resources = new Set([grain, powder, points])
      scene.traverse(o => {
        if (!o.isMesh) return
        resources.add(o.geometry)
        resources.add(o.material)
        if (o.material.map) resources.add(o.material.map)
        if (o.material.alphaMap) resources.add(o.material.alphaMap)
      })
      resources.forEach(o => o.dispose())
      env?.dispose()
    },
  }
}

const experiment = {
  chart: {
    title: '流速剖面', xLabel: '高度 z / mm', yLabel: 'u / (m/s)',
    xTicks: [0, 1, 2, 3, 4], yTicks: [-.4, -.2, 0, .2, .4],
    legend: ['当前流速', '初始 2 mm'], note: '斜率给出速度梯度。橙色标记对应示踪层。',
  },
  id: 'td-shear', title:'双板剪切与输运', presets, calculate:sample, read:(_,state)=>readings(state),
  camera: { position: [3.16, 1.86, 8.7], target: [0, .06, 0], zoom: 1.2, framingAspect: 1.15 },
  presentation: { environment: false },
  controls, task, model,
  legend: [{ color: cyan, label: '流速剖面' }, { color: amber, label: '示踪层' },
    { color: coral, label: '动量通量 J 方向' }, { color: '#b4c7d7', label: '间距、示踪点和速度按演示比例显示' }],
  mount({ THREE, scene, renderer }) {
    const rig = apparatus(THREE, scene, renderer)
    let chart, panel, rows
    return {
      connect(context) {
        const { controls, instrument, applyValues, showView } = context
        controls.maxPolarAngle = Math.PI * .55
        chart = profile()
        panel = station(context, {
          diagram: chart, equation: '|τ| = η |U| / L', hint: '升降上板调间距，拖动金色示踪层取样',
          labels: [['示踪流速 / (m/s)', '#ffda95'], ['梯度 / s⁻¹', '#a9d9ee'], ['剪应力大小 / Pa', '#d5f1e6']],
          presets: presets.map(([label, values]) => [label, () => applyValues({ ...values })]),
          slider: { max: 100, step: 5, title: '示踪层相对高度', move: layer => applyValues({ layer }) },
          action: ['正视', () => showView('正看流速剖面')],
        })
        instrument({ key: 'gap', name: '上板', hint: '上下拖动调间距', axis: [0, 1, 0], object: rig.plate,
          anchor: () => rig.plate.localToWorld(new THREE.Vector3(.7, .14, .97)) })
        instrument({ key: 'layer', name: '示踪层', hint: '上下拖动取样', axis: [0, 1, 0], object: rig.probe,
          anchor: () => rig.probe.localToWorld(new THREE.Vector3(1.86, 0, .97)) })
        instrument({ key: 'speed', name: '调速旋钮', hint: '左右拖动，上板可反向', axis: [1, 0, 0], object: rig.wheel })
      },
      reset: rig.reset,
      update(values) {
        const state = sample(values)
        rig.update(state)
        chart?.draw(state)
        const active = presets.findIndex(([, p]) => p.gap === state.gap && p.speed === state.speed && p.viscosity === state.viscosity)
        panel?.show([state.velocity.toFixed(3), state.gradient.toFixed(1), state.stress.toFixed(4)],
          'L ' + state.gap.toFixed(1) + ' mm · η ' + state.viscosity.toFixed(1) + ' mPa·s',
          state.layer, '示踪层 ' + state.layer + '%', active)
        rows = readings(state)
      },
      frame: rig.move,
      read: () => rows,
      dispose: rig.dispose,
    }
  },
}

export default experiment
