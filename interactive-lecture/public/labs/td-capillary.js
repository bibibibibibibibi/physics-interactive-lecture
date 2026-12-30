import { graph, station, workshop } from './td-workbench.js'
import { numericPanel } from './td-gas-bench.js'
import { row, fallback } from './td-instruments.js'
import { film, sphere, column } from './td-surface.js'

const gravity = 9.8, density = 1000, referenceRadius = 1, millimetre = .036
const fixed = (v, n = 2) => (Math.abs(v) < .5 * 10 ** -n ? 0 : v).toFixed(n).replace('-', '−')

// Input lengths in mm, tension in mN/m. The position, pressure gauges and
// plotted curves all use this static solution, including during the angle scan.
export function capillaryState({ radius, angle, tension, drop }) {
  const cosine = angle === 90 ? 0 : Math.cos(angle * Math.PI / 180)
  const pressure = 2 * tension * cosine / radius
  const height = 1000 * pressure / (density * gravity)
  const reference = height * radius / referenceRadius
  const vertical = 2 * Math.PI * radius * tension * cosine
  const single = 2 * tension / drop
  return { radius, angle, tension, drop, cosine, pressure, height, reference, vertical, single, film: 2 * single }
}

function heightDiagram() {
  const diagram = graph({
    title: '毛细升降', xLabel: '接触角 / °', yLabel: '高度差 / mm',
    xTicks: [0, 30, 60, 90, 120, 150, 180], yTicks: [-32, -16, 0, 16, 32],
    legend: ['左管可调', '右管 1 mm'],
    note: '以槽内液面为零，高于液槽取正。两管半径相同时两线重合。球形界面的压差另看下方仪表。',
  })
  let previous
  return {
    figure: diagram.figure,
    show(state) {
      const key = state.radius + '/' + state.tension
      if (key !== previous) {
        previous = key
        diagram.plot(angle => capillaryState({ ...state, angle }).height,
          angle => capillaryState({ ...state, angle }).reference)
      }
      diagram.point(state.angle, state.angle + '° · ' + fixed(state.height) + ' mm')
    },
  }
}

function measurements({height,reference,pressure,vertical,single,film}) {
  return [
    row('液面高度差',fixed(height)+' mm',true),
    row('右管高度差',fixed(reference)+' mm'),
    row('左管气压减液压',fixed(pressure,1)+' Pa'),
    row('左管竖直张力',fixed(vertical,1)+' μN'),
    row('液滴内外压差',fixed(single,1)+' Pa'),
    row('薄膜泡内外压差',fixed(film,1)+' Pa'),
  ]
}

export function showFallback(message,key) {
  const spec=arrange(key)
  if (spec!==capillary) return fallback(message,spec)
  const diagram=heightDiagram()
  return numericPanel(message,{
    ...spec, numericTask:'比较两管高度与半径的乘积。再改变接触角，观察何时反向。',
    presets:[0,60,90,120].map(angle=>[angle+'°',{angle}]),
    action:['细管对照',()=>({angle:60,radius:.5,tension:73,drop:1})],
  },v=>measurements(capillaryState(v)),diagram.figure,v=>diagram.show(capillaryState(v)))
}

function capillaryBench(T, scene, renderer) {
  const { bench, mat, glass, mesh, box, group, cylinder, ring, plate, dispose } =
    workshop(T, scene, renderer, '毛细升降 · 曲面压强仪')
  const liquid = new T.MeshPhysicalMaterial({ color: 0x068eab, roughness: .14, metalness: .09, clearcoat: 1 })
  const tank = new T.MeshPhysicalMaterial({ color: 0x40b7d7, transparent: true, opacity: .26,
    roughness: .17, depthWrite: false, side: T.DoubleSide })
  const waterline = new T.MeshBasicMaterial({ color: 0x148499 })
  const red = new T.MeshBasicMaterial({ color: 0xc05029 })
  const amber = new T.MeshBasicMaterial({ color: 0xe4981f })
  const floor = -1.4
  box(bench, 0, -1.51, 0, 2.63, .14, 1.51, mat.paint)
  box(bench, 0, -1.475, 0, 2.52, .125, 1.44, mat.polished)
  box(bench, 0, floor / 2, 0, 2.43, -floor, 1.28, tank)
  for (const z of [-.66, .66]) {
    box(bench, 0, -.66, z, 2.52, 1.54, .035, glass)
    box(bench, 0, .104, z, 2.55, .022, .051, mat.polished)
    box(bench, 0, 0, z, 2.48, .012, .039, waterline)
  }
  for (const x of [-1.245, 1.245]) {
    box(bench, x, -.66, 0, .038, 1.54, 1.34, glass)
    box(bench, x, .104, 0, .05, .022, 1.35, mat.polished)
    cylinder(bench, x, .009, -.52, .046, 3.17, mat.steel)
    cylinder(bench, x, 1.59, -.52, .071, .08, mat.brass, 6)
  }
  box(bench, 0, 1.475, -.52, 2.6, .14, .16, mat.paint)
  box(bench, 0, -.03, -.3, .64, 2.96, .095, mat.steel)
  const ruler = plate(bench, 0, 0, -.244, .60, 2.62, 384)
  ruler.draw((c, w, h) => {
    c.fillStyle = '#f7f3df'
    c.fillRect(0, 0, w, h)
    c.font = '650 66px system-ui'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#1b3c41'
    c.fillText('mm', w / 2, 58)
    for (let mm = -32; mm <= 32; mm++) {
      const y = h / 2 - mm * millimetre * h / 2.62
      const major = mm % 5 === 0
      const length = major ? 103 : 52
      c.fillStyle = mm ? '#233e46' : '#ac4823'
      c.fillRect(0, y, length, major ? 10 : 5)
      c.fillRect(w - length, y, length, major ? 10 : 5)
      if (major) c.fillText(String(mm), w / 2, y)
    }
  })

  function measuringTube(x, adjustable) {
    const body = group(bench, x, 0, .09)
    body.name = adjustable ? '可调半径毛细管' : '对照管'
    const tube = mesh(body, new T.CylinderGeometry(1, 1, 2.996, 64, 1, true), glass, 0, .155, 0)
    const collars = []
    for (const y of [-1.343, 1.653]) {
      const rim = ring(body, 0, y, 0, 1, .033, mat.polished)
      rim.rotation.x = Math.PI / 2
      collars.push(rim)
    }
    box(body, 0, 1.475, -.35, .155, .104, .56, mat.steel)
    const grip = group(body, 0, 1.475)
    const gripMat = adjustable ? mat.brass : mat.steel
    const clamp = cylinder(grip, 0, 0, 0, 1, .136, gripMat)
    const label = plate(body, 0, 1.795, .04, .87, .19)
    box(body, 0, 1.735, -.06, .91, .36, .04, mat.paint)
    // Keep the liquid column and both edges of the spherical cap watertight.
    // All radii use the same transverse magnification. The height scale is separate.
    const water = mesh(body, new T.CylinderGeometry(1, 1, 1, 64, 1, true), liquid, 0, 0, 0)
    const waterSurface = liquid.clone()
    waterSurface.side = T.DoubleSide
    const cap = mesh(body, new T.BufferGeometry(), waterSurface, 0, 0, 0)
    const rim = ring(body, 0, 0, 0, 1, .04, waterline)
    rim.rotation.x = Math.PI / 2
    const marker = box(body, -Math.sign(x) * .31, 0, 0, .34, .022, .043, adjustable ? red : amber)
    const arrow = new T.ArrowHelper(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 0), .3, 0xc05126)
    body.add(arrow)
    function move(radius, height, cosine) {
      const width = radius * .207
      const level = height * millimetre
      const contact = level + width * cosine / (1 + Math.sqrt(1 - cosine * cosine))
      tube.scale.set(width + .015, 1, width + .015)
      clamp.scale.set(width + .046, 1, width + .046)
      for (const edge of collars) edge.scale.set(width + .016, width + .016, .36)
      label.print(fixed(radius) + ' mm')
      label.plane.position.z = Math.max(.07, width)
      water.scale.set(width, contact + 1.341, width)
      water.position.y = (contact - 1.341) / 2
      rim.scale.set(width, width, .20)
      rim.position.y = contact
      marker.position.y = level
      const curve = []
      for (let i = 0; i <= 20; i++) {
        const u = i / 20
        const sag = cosine * u * u / (1 + Math.sqrt(1 - cosine * cosine * u * u))
        curve.push(new T.Vector2(u * width, level + width * sag))
      }
      cap.geometry.dispose()
      cap.geometry = new T.LatheGeometry(curve, 64)
      arrow.visible = Math.abs(cosine) > .015
      arrow.position.set(Math.sign(x) * width, contact, .015)
      arrow.setDirection(new T.Vector3(Math.sign(x) * Math.sqrt(1 - cosine * cosine), cosine, 0))
      arrow.setLength(.28, .077, .05)
    }
    return { tube, grip, move }
  }
  const first = measuringTube(-.80, true)
  const second = measuringTube(.80, false)

  // Independent, equal-radius interface specimens on the two outside stands.
  const spheres = []
  const film = new T.MeshPhysicalMaterial({
    color: 0xade7ff, roughness: .05, metalness: .31, clearcoat: 1, iridescence: 1,
    iridescenceIOR: 1.38, transparent: true, opacity: .46, depthWrite: false, side: T.DoubleSide,
  })
  for (const sign of [-1, 1]) {
    const stand = group(bench, sign * 1.79, 0, .12)
    cylinder(stand, 0, -1.50, 0, .364, .16, mat.paint)
    cylinder(stand, 0, -1.40, 0, .29, .054, mat.steel)
    cylinder(stand, 0, -.54, 0, .064, 1.74, mat.polished)
    cylinder(stand, 0, .33, 0, .10, .12, mat.brass, 6)
    const specimen = mesh(stand, new T.SphereGeometry(1, 52, 36), sign < 0 ? liquid : film, 0, .6, 0)
    const gauge = group(stand, 0, -.45, .087)
    box(gauge, 0, 0, 0, .78, .60, .36, mat.ivory)
    box(gauge, 0, 0, .18, .729, .511, .04, mat.dark)
    plate(gauge, 0, .115, .202, .70, .206).print(sign < 0 ? '液滴' : '薄膜泡', '#14333b', '#bce8ef')
    const value = plate(gauge, 0, -.108, .202, .70, .214)
    spheres.push({ specimen, value })
  }
  function draw(state) {
    const { radius, height, reference, cosine, drop, single, film } = state
    first.move(radius, height, cosine)
    second.move(referenceRadius, reference, cosine)
    spheres.forEach(({ specimen, value }, i) => {
      const size = drop * .19
      specimen.position.y = .38 + size
      specimen.scale.setScalar(size)
      value.print(fixed(i ? film : single, 1) + ' Pa')
    })
  }
  return { draw, dispose, left: first.grip, tubes: [first.tube, second.tube], spheres: spheres.map(o => o.specimen) }
}

const capillary = {
  id: 'td-capillary',
  presentation: { environment: false },
  camera: { position: [1.4, 1.36, 7.72], target: [0, .11, 0], zoom: 1.17, framingAspect: 1.05 },
  task: '左管半径设为 0.50 mm，右管固定为 1.00 mm。记录 60° 与 120° 的高度差，再试 90°。横拖左管黄铜环改变管径，比较同一接触角下两管读数。观察两侧相同半径的液滴与薄膜泡超压。',
  model: '以槽面为零，向上为正。细管近似下 h = 2σ cos θ/(Δρ g r)，Δρ = 1000 kg/m³，g = 9.8 m/s²。红箭头为液面边缘切向拉力方向。忽略弯月面体积与接触角滞后，管径、弯月面与球体横向放大。两侧球面理想化，内外压差分别为 2σ/R 与 4σ/R。播放逐步扫描静态平衡值，不表示实际流动速度。',
  controls: [
    { key: 'angle', label: '接触角', unit: '°', value: 60, min: 0, max: 180, step: 1 },
    { key: 'radius', label: '左管内半径', unit: 'mm', value: .5, min: .5, max: 1.5, step: .05, digits: 2 },
    { key: 'tension', label: '表面张力系数', unit: 'mN/m', value: 73, min: 25, max: 75, step: 1 },
    { key: 'drop', label: '球面半径', unit: 'mm', value: 1, min: .5, max: 2, step: .05, digits: 2 },
  ],
  mount({ THREE, scene, renderer }) {
    const device = capillaryBench(THREE, scene, renderer)
    const diagram = heightDiagram()
    const presets = [0, 60, 90, 120]
    let api, panel, state, playing = false, angle = 60, scanning = false
    function select(value) {
      api.setPlaying(false)
      api.applyValues({ angle: value })
    }
    return {
      connect(context) {
        api = context
        api.controls.maxPolarAngle = Math.PI * .54
        panel = station(api, {
          diagram, equation: 'h = 2σ cos θ / (Δρ g r)', hint: '拖动玻璃管调角度，横拖铜环调半径',
          labels: [['左管 / mm', '#ffc19b'], ['右管 / mm', '#a9d9ee'], ['左管压差 / Pa', '#d5f1e6']],
          presets: presets.map(v => [v + '°', () => select(v)]),
          slider: { max: 180, step: 1, title: '接触角，度', move: select },
          action: ['扫描', () => { select(0); api.setPlaying(true) }],
        })
        const pause = () => { api.setPlaying(false) }
        api.instrument({ name: '接触角', object: device.tubes, key: 'angle', hint: '向下拖动增大角度',
          axis: [0, -1, 0], pixels: 170, onStart: pause,
          anchor: () => device.tubes[0].getWorldPosition(new THREE.Vector3()) })
        api.instrument({ name: '左管半径', object: device.left, key: 'radius', hint: '向右拖动扩大管径',
          axis: [1, 0, 0], pixels: 120, onStart: pause })
        api.instrument({ name: '球面半径', object: device.spheres, key: 'drop', hint: '向上拖动增大两球半径',
          axis: [0, 1, 0], pixels: 130, onStart: pause,
          anchor: () => device.spheres[1].getWorldPosition(new THREE.Vector3()) })
        api.applyValues({})
        api.setPlaying(false)
      },
      reset() { api.setPlaying(false) },
      setPlaying(value) {
        playing = value
        if (playing && angle >= 180) angle = 0
      },
      update(values) {
        if (!scanning) {
          api.setPlaying(false)
          angle = values.angle
        }
        state = capillaryState(values)
        diagram.show(state)
        device.draw(state)
      },
      frame(dt) {
        if (!dt) return
        angle = Math.min(180, angle + dt * 18)
        const next = Math.round(angle)
        if (next !== state.angle) {
          scanning = true
          api.applyValues({ angle: next })
          scanning = false
        }
        if (playing && angle >= 180) api.setPlaying(false)
      },
      read() {
        if (!state) return []
        const { angle, height, radius, pressure, reference } = state
        panel.show([fixed(height), fixed(reference), fixed(pressure, 1)],
          '左管 r = ' + fixed(radius) + ' mm', angle, '接触角 ' + angle + '°', presets.indexOf(angle))
        return measurements(state)
      },
      dispose: device.dispose,
    }
  },
}

export const arrange=key=>key==='film'?film:key==='sphere'?sphere:key==='column'?column:capillary
export default capillary
