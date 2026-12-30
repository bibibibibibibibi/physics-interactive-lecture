import { graph, station, workshop } from './td-workbench.js'

import { numericPanel } from './td-gas-bench.js'
import { fallback, range, row } from './td-instruments.js'
import { R } from './td-second-law-bench.js'
import { contact, electric } from './td-contact.js'

const initialVolume = 12, duration = 7, liftTime = .25
const fit = v => Math.min(1, Math.max(0, v))
const signed = (v, digits = 2) => v === null ? '待平衡' :
  (Math.abs(v) < .5 * 10 ** -digits ? 0 : v).toFixed(digits).replace('-', '−')

// Pressure, temperature and equilibrium entropy have no assigned trajectory
// during free expansion. The animation clock is not a thermodynamic coordinate.
export function expansionState({ path, ratio, temperature }, fraction) {
  const progress = fit(fraction)
  const free = path === 'free'
  const unsettled = free && progress > 0 && progress < 1
  const factor = 1 + (ratio - 1) * progress
  const gas = unsettled ? null : R * Math.log(factor)
  const volume = unsettled ? null : initialVolume * factor
  const heat = free ? 0 : temperature * gas
  return {
    progress, free, unsettled, ratio, volume, heat, work: -heat,
    pressure: unsettled ? null : R * temperature / volume,
    temperature: unsettled ? null : temperature,
    gas, environment: free ? 0 : -gas, total: free ? gas : 0,
  }
}

const chart = {
    title: '各次实验的终态', xLabel: '终态与初态体积比', yLabel: '总熵变 / (J/K)',
    xTicks: [1, 1.5, 2, 2.5, 3], yTicks: [0, 2, 4, 6, 8, 10],
    legend: ['自由膨胀', '可逆等温'],
    note: '每一点代表一次完整实验。气体熵变相同，可逆路径上热源的熵减恰好抵消气体熵增。',
}
function entropyDiagram() {
  const diagram = graph(chart)
  diagram.plot(v => R * Math.log(v), () => 0)
  return diagram
}

function expansionBench(T, scene, renderer) {
  const { bench, mat, glass, mesh, box, group, cylinder, plate, dispose } =
    workshop(T, scene, renderer, '气体膨胀 · 双室对照仪')
  const y = .13, left = -1.79, span = 1.16, split = left + span, wall = left + 3 * span
  function drum(g, x, r, length, material) {
    const obj = cylinder(g, x, 0, 0, r, length, material, 72)
    obj.rotation.z = Math.PI / 2
    return obj
  }
  const chamber = group(bench, 0, y)
  chamber.name = '双室观察筒'
  const shell = mesh(chamber, new T.CylinderGeometry(.692, .692, wall - left, 96, 1, true),
    glass, (left + wall) / 2, 0, 0)
  shell.rotation.z = Math.PI / 2
  for (const [x, side] of [[left, -1], [wall, 1]]) {
    drum(chamber, x + side * .1, .782, .17, mat.paint)
    drum(chamber, x + side * .025, .755, .055, mat.polished)
    drum(chamber, x + side * .204, .685, .043, mat.steel)
    for (let i = 0; i < 12; i++) {
      const bolt = drum(chamber, x + side * .239, .045, .03, mat.dark)
      bolt.position.y = .58 * Math.cos(i * Math.PI / 6)
      bolt.position.z = .58 * Math.sin(i * Math.PI / 6)
    }
    box(bench, x, -1.04, 0, .18, 1.02, .69, mat.paint)
    box(bench, x, -1.52, 0, .44, .11, 1.44, mat.steel)
    for (const z of [-.58, .58]) cylinder(bench, x, -1.454, z, .073, .043, mat.brass, 6)
  }
  for (const z of [-.76, .76]) {
    const rail = drum(chamber, (left + wall) / 2, .026, wall - left, mat.polished)
    rail.position.set((left + wall) / 2, -.09, z < 0 ? z : .71)
  }
  const gate = group(chamber, split)
  gate.name = '可提隔板'
  drum(gate, 0, .68, .085, mat.brass)
  drum(gate, 0, .52, .094, mat.steel)
  cylinder(gate, 0, .80, 0, .046, .29, mat.polished)
  const handle = drum(gate, 0, .09, .61, mat.paint)
  handle.position.y = .95
  for (const x of [-.31,.31]) drum(gate, x, .095, .048, mat.brass).position.y = .95
  for (const z of [-.715, .715]) {
    cylinder(chamber, split, .35, z, .032, 2.14, mat.steel)
    cylinder(chamber, split, 1.42, z, .057, .062, mat.brass)
    cylinder(chamber, split, -.74, z, .058, .095, mat.paint)
  }
  const piston = group(chamber)
  piston.name = '容积活塞'
  drum(piston, .045, .672, .09, mat.steel)
  drum(piston, .074, .688, .042, mat.rubber)
  drum(piston, .125, .661, .065, mat.brass)
  const rod = drum(chamber, 0, .097, 1, mat.polished)
  const knob = group(chamber, wall + .28)
  drum(knob, 0, .175, .25, mat.brass)
  drum(knob, .115, .259, .08, mat.dark)
  const bath = group(bench, -.07, -.7, .02)
  box(bath, 0, -.06, 0, 3.03, .18, .94, mat.paint)
  box(bath, 0, .08, 0, 2.98, .092, .76, mat.brass)
  for (let i = -8; i <= 8; i++) box(bath, i * .16, -.055, .47, .08, .15, .027, mat.polished)
  const scale = plate(chamber, -.05, -.64, .64, 3.48, .20)
  scale.draw((c, w, h) => {
    c.fillStyle = '#faf5df'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#1d3b40'
    c.textAlign = 'center'
    c.font = '600 26px system-ui'
    for (let v = 0; v <= 36; v++) {
      const x = v / 36 * w
      c.fillRect(x, 0, 2, v % 4 ? h * .23 : h * .37)
      if (v && v % 4 === 0) c.fillText(String(v), Math.min(w - 18, x), h * .91)
    }
    c.fillText('L', 20, h * .89)
  })
  const meter = group(bench, 0, -1.246, .53)
  box(meter, 0, 0, 0, 2.94, .665, .7, mat.ivory)
  box(meter, 0, 0, .353, 2.80, .54, .034, mat.paint)
  for (const x of [-1.31, 1.31]) {
    const pin = cylinder(meter, x, 0, .371, .044, .021, mat.brass, 6)
    pin.rotation.x = Math.PI / 2
  }
  const gauge = plate(meter, 0, .055, .372, 2.39, .305)
  plate(meter, 0, -.168, .372, 2.39, .117).print('PRESSURE     •     TEMPERATURE', '#14333b', '#a0c9c4')
  const gas = new T.InstancedMesh(new T.SphereGeometry(.041, 12, 9),
    new T.MeshStandardMaterial({ color: 0x047cb6, roughness: .26, metalness: .22 }), 148)
  gas.frustumCulled = false
  chamber.add(gas)
  const place = new T.Matrix4()
  const fract = x => x - Math.floor(x)
  const particles = Array.from({ length: gas.count }, (_, i) => ({
    x: .05 + fract(.618034 * (i + 1)) * (span - .1),
    v: (i % 2 ? -1 : 1) * (.23 + fract(i * .135962) * 1.44),
    angle: 2.39996 * i,
    radius: Math.sqrt(fract(.754878 * (i + 1))) * .625,
    spin: fract(i * .392589) * 3 - 1.5,
  }))
  const reflect = (x, size) => size * (1 - Math.abs(2 * fract(x / (2 * size)) - 1))
  let idleTime = 0
  function move(state, temperature) {
    const { progress, ratio, free } = state
    const length = span * (free ? ratio : 1 + (ratio - 1) * progress)
    const before = idleTime + Math.min(progress, liftTime) * duration
    const elapsed = idleTime + duration * progress
    const speed = Math.sqrt(temperature / 300)
    particles.forEach((p, i) => {
      // Reflect the same centres in the original chamber until the gate clears.
      const distance = p.x + p.v * speed * before
      const offset = reflect(distance, span - .1)
      const direction = fract(distance / (2 * (span - .1))) < .5 ? 1 : -1
      const shift = free ? reflect(offset + p.v * speed * direction * (elapsed - before), progress < liftTime ? span - .1 : length - .1)
        : reflect(p.x + p.v * speed * elapsed, span - .1) * (length - .1) / (span - .1)
      const angle = p.angle + p.spin * speed * elapsed
      gas.setMatrixAt(i, place.makeTranslation(left + .05 + shift, p.radius * Math.cos(angle), p.radius * Math.sin(angle)))
    })
    gas.instanceMatrix.needsUpdate = true
  }
  function draw(state, temperature) {
    const { progress, ratio, free } = state
    gate.visible = free
    gate.position.y = 1.46 * fit(progress / liftTime)
    bath.visible = !free
    piston.position.x = left + span * (free ? ratio : 1 + (ratio - 1) * progress)
    rod.scale.y = wall + .28 - piston.position.x
    rod.position.x = piston.position.x + rod.scale.y / 2
    gauge.print(state.unsettled ? '等待重新平衡' : `${state.pressure.toFixed(2)} kPa   ·   ${temperature} K`)
    move(state, temperature)
  }
  return { gate, piston, knob, draw, dispose,
    idle(state, temperature, dt) {
      if (state.unsettled) return false
      idleTime += dt
      move(state, temperature)
      return true
    },
  }
}

const expansion = {
  chart, presets:[['自由膨胀',{path:'free',progress:100}],['可逆等温',{path:'reversible',progress:100}],['回到初态',{progress:0}],['看终态',{progress:100}]],
  id: 'td-expansion', title: '自由膨胀与可逆等温膨胀',
  camera: { position: [2.9, 1.88, 8.1], target: [.04, .26, 0], zoom: 1.14, framingAspect: 1.03 },
  presentation: { environment: false },
  task: '先选自由膨胀，提起隔板或按“开始”，等气体重新平衡后记录。切换可逆等温，保持相同的终态体积比，再记录一次。比较两个末态下气体与环境各自的熵变。',
  model: '1 mol 理想气体，初态体积 12 L。绝热箱向真空自由膨胀时 Q = W = 0，只有平衡端点给出均匀压强与温度。可逆等温时 Q = RT ln(V/V₁)，外界对气体做功 W = −Q。两条路径的气体熵变均为 R ln(V₂/V₁)。分子、隔板和演示速度为示意尺度。',
  controls: [
    { key: 'path', label: '膨胀方式', value: 'free', options: [
      { value: 'free', label: '自由膨胀' }, { value: 'reversible', label: '可逆等温' },
    ] },
    { key: 'ratio', label: '终态体积比', value: 2, min: 1.2, max: 3, step: .05, digits: 2 },
    { key: 'temperature', label: '初态温度', unit: 'K', value: 300, min: 250, max: 400, step: 5 },
  ],
  mount({ THREE, scene, renderer }) {
    const device = expansionBench(THREE, scene, renderer)
    const diagram = entropyDiagram()
    let panel, api, key, state, progress = 0, playing = false, idle = 0
    function seek(to) {
      api.setPlaying(false)
      progress = fit(to)
      api.applyValues({})
    }
    function choose(path) {
      api.setPlaying(false)
      progress = 0
      api.applyValues({ path })
    }
    function start() {
      if (progress >= 1) progress = 0
      api.setPlaying(true)
    }
    return {
      connect(context) {
        api = context
        context.controls.maxPolarAngle = Math.PI * .54
        panel = station(api, {
          diagram, equation: 'ΔS = ΔS气 + ΔS外', hint: '向上提起隔板，或按开始',
          labels: [['气体 / (J/K)', '#ffc19b'], ['环境 / (J/K)', '#a9d9ee'], ['总熵变 / (J/K)', '#d5f1e6']],
          presets: [['自由膨胀', () => choose('free')], ['可逆等温', () => choose('reversible')],
            ['回到初态', () => seek(0)], ['看终态', () => seek(1)]],
          slider: { max: 1, step: .001, title: '过程进度', move: seek }, action: ['开始', start],
        })
        api.instrument({
          name: '隔板', hint: '向上提起或轻点放开', object: device.gate, axis: [0, 1, 0],
          anchor: () => device.gate.localToWorld(new THREE.Vector3(0, .95, 0)),
          enabled: () => state?.free && progress <= liftTime,
          value: () => Math.round(100 * fit(progress / liftTime)) + '%',
          onStart() { api.setPlaying(false); return progress },
          onDrag({ start, delta }) { seek(Math.min(liftTime, start + liftTime * delta / 88)) },
          onClick: start,
          onEnd({ moved, cancelled }) { if (moved && !cancelled && progress > 0) start() },
        })
        api.instrument({
          name: '终态挡板', hint: '横拖调整体积比，回到初态', key: 'ratio',
          object: [device.piston, device.knob], enabled: () => state?.free,
          axis: [1, 0, 0], pixels: 145, onStart() { api.setPlaying(false) },
        })
        api.instrument({
          name: '活塞', hint: '向右膨胀，向左回看', object: [device.piston, device.knob],
          enabled: () => state && !state.free, axis: [1, 0, 0],
          value: () => state.volume.toFixed(2) + ' L',
          onStart() { api.setPlaying(false); return progress },
          onDrag({ start, delta }) { seek(start + delta / Math.max(70, api.canvas.clientWidth * .25)) },
        })
        api.applyValues({})
        api.setPlaying(false)
      },
      reset() { progress = 0; key = null; api.setPlaying(false) },
      setPlaying(value) {
        playing = value
        if (playing && progress >= 1) progress = 0
      },
      update(values) {
        const signature = [values.path, values.ratio, values.temperature].join('/')
        if (signature === key) return
        key = signature
        progress = 0
        api.setPlaying(false)
        diagram.point(values.ratio, 'V₂ = ' + (initialVolume * values.ratio).toFixed(1) + ' L')
      },
      frame(dt, elapsed, values) {
        progress = fit(progress + dt / duration)
        state = expansionState(values, progress)
        device.draw(state, values.temperature)
        if (progress >= 1 && playing) api.setPlaying(false)
      },
      idleFrame(dt) {
        idle += dt
        if (idle < 1 / 30) return false
        const changed = device.idle(state, api.getValues().temperature, idle)
        idle = 0
        return changed
      },
      read() {
        if (!state) return []
        const { free, volume, pressure, gas, environment, total, unsettled } = state
        const status = stage(state)
        panel.message.textContent = free ? progress === 0 ? '向上提起隔板，或按开始' :
          unsettled ? '非平衡过程只标初末态' : '可切换可逆等温，对照相同终态' : '拖动活塞或进度条'
        panel.show([signed(gas), signed(environment), signed(total)],
          unsettled ? 'Q = W = 0' : `${volume.toFixed(1)} L · ${pressure.toFixed(2)} kPa`,
          progress, status + ' ' + Math.round(progress * 100) + '%', free ? 0 : 1)
        return readings(state)
      },
      dispose: device.dispose,
    }
  },
}

function stage({unsettled,progress}) {
  return unsettled ? '非平衡' : progress === 1 ? '终态' : progress === 0 ? '初态' : '可逆等温'
}
function readings(s) {
  const measure = (n,unit,digits=2) => n === null ? '待平衡' : signed(n,digits) + ' ' + unit
  return [
    row('总熵变',measure(s.total,'J/K',3),true),
    row('气体熵变',measure(s.gas,'J/K',3)),
    row('环境熵变',measure(s.environment,'J/K',3)),
    row('吸热 Q',measure(s.heat,'J')),
    row('外界做功 W',measure(s.work,'J')),
    row('平衡体积',measure(s.volume,'L')),
    row('压强',measure(s.pressure,'kPa')),
    row('温度',measure(s.temperature,'K',0)),
    row('过程阶段',stage(s)),
  ]
}
export default expansion
export const arrange = key => key==='contact' ? contact : key==='electric' ? electric : expansion
export function showFallback(element,key) {
  const experiment=arrange(key)
  if (experiment!==expansion) return fallback(element,experiment)
  const diagram=entropyDiagram()
  return numericPanel(element,{
    ...expansion, numericTask:'先选自由膨胀，分别看初态、中途与终态。保持同样的温度和体积比，选择可逆等温，比较两次终态的气体熵变与总熵变。',
    controls:[range('progress','过程进度',0,100,1,0,'%',0),...expansion.controls],
    action:['中途',()=>({progress:50})],
  },v=>readings(expansionState(v,v.progress/100)),diagram.figure,
  v=>diagram.point(v.ratio,'V₂ = '+(v.ratio*initialVolume).toFixed(1)+' L'))
}
