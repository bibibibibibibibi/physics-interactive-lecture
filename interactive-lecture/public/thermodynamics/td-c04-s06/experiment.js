import { numericPanel } from '../../labs/td-gas-bench.js'
import { createPistonScene } from '../../labs/thermodynamic-piston-scene.js'
import { connectPistonDrag } from '../../labs/piston-drag.js'
import { connectPlotDock, processDiagram } from '../../labs/thermodynamic-first-law-panel.js'
import { between, pathState } from './physics.js'

const joules = n => (Math.abs(n) < .005 ? '0.00' : (n < 0 ? '−' : '+') + Math.abs(n).toFixed(2)) + ' J'
const stops = f => [1, 2, pathState(1, f).turn, 3]
const markers = ['a', 'h', 'e', 'b']
const options = [{ value: '3', label: '单原子' }, { value: '5', label: '刚性双原子' }]

// The apparatus uses outward work for the direction of its arrow. Values
// reported to the student follow the course convention W = −∫p dV.
export function sample(volume, f, reference = 1) {
  const { p, T, dq } = pathState(volume, f)
  const { q, w, u } = between(reference, volume, f)
  return { volume, pressure: p, temperature: T, dq, heat: q, work: w, deltaU: u }
}

function loadStyle() {
  if (!document.documentElement.hasAttribute('data-native-offline')) {
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = new URL('../../labs/thermodynamic-first-law.css', import.meta.url).href
    document.head.append(css)
  }
}

function energyTable(f) {
  const table = document.createElement('table')
  table.className = 'thermo-comparison'
  table.innerHTML = '<caption>分段能量收支（J）</caption><thead><tr><th>区间</th><th>Q</th><th>W</th><th>ΔU</th></tr></thead>'
  const body = table.createTBody()
  const points = stops(f)
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [0, 3]]) {
    const { q, w, u } = between(points[i], points[j], f)
    const row = body.insertRow()
    const label = document.createElement('th')
    label.scope = 'row'
    label.textContent = markers[i] + ' → ' + markers[j]
    row.append(label)
    for (const n of [q, w, u]) row.insertCell().textContent = joules(n).replace(' J', '')
  }
  return table
}

const pathMarkers = f => stops(f).map((v, i) => ({ ...sample(v, f), label: markers[i] }))
const axes = { minVolume: .75, maxVolume: 3.25, ticks: [1, 1.5, 2, 2.5, 3] }

function describe(state, reference) {
  if (state.volume < reference.volume) {
    const heat = Math.abs(state.heat) < .005 ? '净热量约为零' : state.heat < 0 ? '气体净放热' : '气体净吸热'
    return '从所选起点压缩至此，外界做正功，' + heat + '。'
  }
  if (Math.abs(state.dq) < .0001) return 'e 点处 δQ = 0，继续膨胀将放热。'
  if (Math.abs(state.volume - 2) < .0001) return 'h 点温度最高，继续膨胀时仍能吸热。'
  if (state.volume < 2) return '从 a 到 h，气体吸热，温度升高。'
  return state.dq > 0 ? '从 h 到 e，气体吸热，温度降低。' : '从 e 到 b，气体放热，温度降低。'
}

function readings(state,reference) {
  return [
    { label: '吸收热量 Q', value: joules(state.heat) },
    { label: '外界做功 W', value: joules(state.work) },
    { label: '内能变化 ΔU', value: joules(state.deltaU) },
    { label: '起点体积', value: reference.toFixed(3) + ' L' },
    { label: '气体体积', value: state.volume.toFixed(3) + ' L' },
    { label: '压强', value: state.pressure.toFixed(2) + ' kPa' },
    { label: '温度', value: state.temperature.toFixed(2) + ' K' },
  ]
}

export function showFallback(message) {
  const diagram = processDiagram({ ...axes, describe })
  const table = document.createElement('div')
  const plot = document.createElement('div')
  plot.append(diagram.figure,table)
  const volume = (key,label,value) => ({key,label,min:1,max:3,step:.001,unit:'L',value})
  const controls = [...experiment.controls, volume('start','起点',2), volume('end','终点',2.5)]
  const interval = (i,j) => ({gas}) => {
    const v=stops(Number(gas))
    return { start:+v[i].toFixed(3), end:+v[j].toFixed(3) }
  }
  const presets = [['a → h',interval(0,1)],['h → e',interval(1,2)],['e → b',interval(2,3)],['全程',interval(0,3)]]
  // The five-degree-of-freedom turning point 7/3 L lies between slider ticks.
  const point = (v,f) => f===5 && v===2.333 ? stops(f)[2] : v
  const measure = ({gas,start,end}) => sample(point(end,+gas),+gas,point(start,+gas))
  let active
  return numericPanel(message,{
    ...experiment,controls,presets,
    numericTask:'选 h → e，记录温度、热量和外界功，再反推活塞。切换气体后重选 h → e，比较吸热截止点。双原子气体的 2.333 L 刻度按 7/3 L 计算。',
    action:['交换起点与终点',({start,end})=>({start:end,end:start})],
  },v=>readings(measure(v),point(v.start,+v.gas)),plot,v=>{
    const f=+v.gas
    if(active!==f){
      const marks=pathMarkers(f)
      diagram.configure(marks,[],marks)
      table.replaceChildren(energyTable(f))
      active=f
    }
    diagram.show(measure(v),0,sample(point(v.start,f),f))
  })
}

function panel({ viewport, data, settings, select, setOrigin, setGas }) {
  loadStyle()
  const intervals = document.createElement('details')
  intervals.className = 'thermo-intervals'
  intervals.innerHTML = '<summary>查看分段能量表</summary><div></div>'
  settings.parentElement.querySelector('#task-section').after(intervals)
  const stage = viewport.parentElement
  stage.classList.add('thermo-stage', 'thermo-work-on-gas')
  const overlay = document.createElement('div')
  overlay.className = 'thermo-state'
  overlay.innerHTML = '<strong class="thermo-equation">ΔU = Q + W</strong><span></span>'
  const hint = document.createElement('span')
  hint.className = 'thermo-direct-hint'
  hint.textContent = '拖动活塞设定体积'
  viewport.append(overlay, hint)
  const diagram = processDiagram({
    ...axes,
    describe,
  })
  const chart = document.createElement('div')
  chart.className = 'thermo-chart'
  const gas = document.createElement('div')
  gas.className = 'thermo-route-tools'
  gas.setAttribute('role', 'group')
  gas.setAttribute('aria-label', '气体模型')
  const gasButtons = options.map(({ value, label }) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'lab-control'
    button.textContent = label
    button.onclick = () => setGas(value)
    gas.append(button)
    return button
  })
  chart.append(gas, diagram.figure)
  data.querySelector('#readings').before(chart)
  connectPlotDock(stage, viewport, data, chart)

  const instrument = document.createElement('section')
  instrument.className = 'thermo-instrument'
  instrument.setAttribute('aria-label', '吸收热量加外界做功等于内能变化')
  instrument.innerHTML = `
    <div class="thermo-presets" role="group" aria-label="路径上的状态">
      <button type="button">a 起点</button><button type="button">h 最高温</button>
      <button type="button">e 分界点</button><button type="button">b 终点</button>
    </div>
    <dl class="thermo-balance">
      <div class="thermo-balance-heat"><dt><b>Q</b>吸收热量</dt><dd></dd></div>
      <div class="thermo-balance-work"><dt><b>W</b>外界做功</dt><dd></dd></div>
      <div class="thermo-balance-change"><dt><b>ΔU</b>内能变化</dt><dd></dd></div>
    </dl>
    <div class="thermo-timeline">
      <label for="thermo-progress"></label>
      <input id="thermo-progress" type="range" min="1" max="3" step=".001" aria-label="气体体积，升">
      <button id="reference" type="button" class="lab-control">设为起点</button>
    </div>`
  stage.querySelector('.lab-stage-controls').before(instrument)
  const presets = Array.from(instrument.querySelectorAll('.thermo-presets button'))
  const numbers = instrument.querySelectorAll('dd')
  const origin = instrument.querySelector('#reference')
  const label = instrument.querySelector('label')
  const scrubber = instrument.querySelector('input')
  const playback = stage.querySelector('#toggle-motion')
  const coordinates = overlay.querySelector('span')
  let points
  presets.forEach((button, i) => { button.onclick = () => select(points[i].volume) })
  scrubber.oninput = () => select(scrubber.valueAsNumber)
  origin.onclick = setOrigin
  return {
    configure(f) {
      gasButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(Number(options[i].value) === f)))
      points = pathMarkers(f)
      intervals.querySelector('div').replaceChildren(energyTable(f))
      diagram.configure(points, [], points)
    },
    show(state, reference, playing) {
      const v = state.volume
      coordinates.textContent = state.temperature.toFixed(2) + ' K · ' + v.toFixed(2) + ' L'
      presets.forEach((button, i) => button.setAttribute('aria-pressed', String(Math.abs(v - points[i].volume) < .00001)))
      numbers[0].textContent = joules(state.heat)
      numbers[1].textContent = joules(state.work)
      numbers[2].textContent = joules(state.deltaU)
      label.textContent = '从 ' + reference.volume.toFixed(2) + ' L 起'
      origin.textContent = reference.volume === 1 ? '设为起点' : '重置起点'
      origin.disabled = reference.volume === 1 && v === 1
      scrubber.value = v
      scrubber.setAttribute('aria-valuetext', v.toFixed(3) + ' 升')
      playback.textContent = playing ? '暂停' : v === 1 ? '开始' : v === 3 ? '重演' : '继续'
      diagram.show(state, (v - 1) / 2, reference)
    },
  }
}

const experiment = {
  id: 'td-c04-s06',
  camera: { position: [3.55, 2.12, 8.4], target: [.02, .03, .04], zoom: 1.17, framingAspect: .92 },
  presentation: { environment: false },
  task: '选 h 点，点「设为起点」，再选 e 点。对照温度和吸收的热量。也可保持起点为 a，分别记录 h 和 e 的读数，回导学比较。',
  model: '1 mol 理想气体沿 p / kPa = 200 − 50(V / L) 准静态膨胀。仅考虑体积功，吸热和外界对气体做功为正。ΔU = Q + W，W = −∫p dV。图中阴影对应所选区间，1 kPa·L = 1 J。粒子表示分子中心，运动速度为示意。',
  controls: [{ key: 'gas', label: '气体模型', value: '3', options }],
  mount({ THREE, scene, renderer }) {
    const piston = createPistonScene({ THREE, scene, renderer, maxVolume: 3 })
    let volume = 1, baseline = 1, f, state, playing = false, idle = 0
    let ui, requestPlayback
    const speed = .2 // litres per second at 1×
    function display(dt = 0) {
      state = sample(volume, f, baseline)
      const rate = playing && volume < 3 ? speed : 0
      piston.update({ ...state, heatRate: state.dq * rate, workRate: state.pressure * rate }, dt)
      ui.show(state, sample(baseline, f), playing)
    }
    return {
      connect(ctx) {
        const { camera, canvas, controls, instrument, setPlaying, applyValues } = ctx
        controls.maxPolarAngle = Math.PI * .55
        requestPlayback = setPlaying
        function select(v) {
          setPlaying(false)
          volume = v
          applyValues({})
        }
        ui = panel({ ...ctx, select,
          setOrigin() {
            setPlaying(false)
            baseline = baseline === 1 ? volume : 1
            applyValues({})
          },
          setGas(gas) {
            setPlaying(false)
            applyValues({ gas })
          },
        })
        connectPistonDrag({ THREE, piston, camera, canvas, instrument, min: 1, max: 3, step: .001,
          getVolume: () => volume, hold: () => setPlaying(false), move: select,
          value: () => volume.toFixed(3) + ' L · ' + state.temperature.toFixed(2) + ' K',
        })
        applyValues({})
        setPlaying(false)
      },
      reset() {
        requestPlayback(false)
        volume = baseline = 1
      },
      update({ gas }) {
        if (f === Number(gas)) return
        // Keep the marked state e selected when its location changes.
        if (f && Math.abs(volume - pathState(1, f).turn) < .00001) volume = pathState(1, Number(gas)).turn
        f = Number(gas)
        ui.configure(f)
      },
      setPlaying(value) {
        playing = value
        if (playing && volume === 3) volume = 1
        display()
      },
      frame(dt) {
        volume = Math.min(3, volume + speed * dt)
        if (volume === 3 && playing) requestPlayback(false)
        display(dt)
      },
      idleFrame(dt) {
        idle += dt
        if (idle < 1 / 30) return false
        piston.idle(state, idle)
        idle = 0
        return true
      },
      read() {
        return readings(state,baseline)
      },
      dispose() { piston.dispose() },
    }
  },
}

export default experiment
