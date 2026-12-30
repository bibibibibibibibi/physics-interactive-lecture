import { applicationLabels, curves, fixedVisual, joule, pv } from '../../thermodynamics/td-c04-s06/graphs.js'
import { between, pathState, processState } from '../../thermodynamics/td-c04-s06/physics.js'

const kind = document.documentElement.dataset.kind ?? new URLSearchParams(location.search).get('kind')
const main = document.querySelector('main')
const byId = id => document.getElementById(id)
const number = (x, digits = 2) => String(Number(x.toFixed(digits))).replace('-', '−')

const captions = {
  ...Object.fromEntries(Object.entries(applicationLabels).map(([key, pair]) => [key, pair[1]])),
  work: '阴影面积是气体对外做的功 W′ = −W',
  state: '一摩尔单原子理想气体，ΔU/ΔT = 3R/2',
  mayer: '定压时，多吸收的热量用于对外做功',
  const: '两条路径的温升都是 20 K',
  iso: '等温膨胀，体积加倍，压强减半',
  ad: '同一起点，绝热线比等温线更陡',
  poly: '橙线为多方过程，n = 1.3',
  up: '直线的延长线经过原点',
  exp: '图中取 K = 1 L⁻¹，初态压强 150 kPa',
  temp: '过 h 点的等温线与膨胀路径相切',
  heat: '从 h 到 e，气体吸热还是放热？',
  touch: '过 e 点的绝热线与膨胀路径相切',
}

function valve() {
  main.className = 'simple'
  main.innerHTML = `<div id="chart"></div><div class="controls">
    <button class="primary" id="valve"></button><output id="bath"></output>
  </div>`
  function setValve(open) {
    byId('chart').innerHTML = joule(open)
    byId('valve').textContent = open ? '返回初态' : '打开阀门'
    byId('bath').textContent = open ? '末态压强减半' : '两容器等大'
    byId('valve').onclick = () => setValve(!open)
  }
  setValve(false)
}

function modes(id, title, labels) {
  return `<div id="${id}" class="modes" role="group" aria-label="${title}">
    ${labels.map(text => `<button>${text}</button>`).join('')}
  </div>`
}

function bindModes(id, select) {
  const buttons = [...byId(id).children]
  buttons.forEach((button, i) => { button.onclick = () => select(i) })
  return index => buttons.forEach((button, i) => button.setAttribute('aria-pressed', index === i))
}

// W is work done on the gas throughout this course, so ΔU = Q + W.
function measurements(extra = '') {
  return `<div class="measurements" aria-live="polite">
    ${extra}
    <div>内能变化 ΔU<b id="u"></b></div>
    <div>外界做功 W<b id="w"></b></div>
    <div>热量 Q<b id="q"></b></div>
  </div>`
}

function showEnergy(state) {
  for (const key of ['u', 'w', 'q']) {
    const value = number(state[key])
    byId(key).textContent = (value !== '0' && state[key] > 0 ? '+' : '') + value + ' J'
  }
}

function compare() {
  main.className = 'compare'
  main.innerHTML = `
    ${modes('paths', '气体过程', ['等容', '等压', '等温', '可逆绝热', '多方'])}
    <div class="view">
      <div id="chart"></div>
      <div class="detail">
        <b id="pressure"></b><b id="volumeText"></b>
        <div class="legend">
          <span style="--line:#245ed1">等温线</span>
          <span style="--line:#07847d">绝热线</span>
          <span style="--line:#ce6726">所选路径</span>
        </div>
        <label class="slider" id="polytrope">指数 n <output id="n" for="exponent"></output>
          <input id="exponent" aria-label="多方指数" type="range" min="0" max="2" step=".05" value="1.3">
        </label>
      </div>
    </div>
    <label class="slider">过程进度
      <input type="range" id="fraction" aria-label="过程进度" min="0" max="100" value="100">
      <output for="fraction" id="progress"></output>
    </label>
    ${measurements()}`
  let selected = 4
  const markPath = bindModes('paths', i => { selected = i; update() })
  function update() {
    const n = [Infinity, 0, 1, 5 / 3, byId('exponent').valueAsNumber][selected]
    const percent = byId('fraction').valueAsNumber
    const state = processState(n, percent / 100)
    markPath(selected)
    byId('polytrope').hidden = selected !== 4
    byId('n').value = byId('exponent').value
    byId('progress').value = percent + '%'
    byId('chart').innerHTML = curves('compare', n, percent / 100)
    // The line shows the whole path, but work only accumulates up to the marker.
    const area = byId('chart').querySelector('path[opacity]')
    if (area) area.style.clipPath = `inset(0 ${100 - percent}% 0 0) fill-box`
    byId('pressure').textContent = 'p = ' + number(state.p) + ' kPa'
    byId('volumeText').textContent = 'V = ' + number(state.v) + ' L'
    showEnergy(state)
  }
  main.oninput = update
  update()
}

async function lab() {
  main.className = 'piston-lab'
  main.innerHTML = `
    <div class="pair">
      <div class="apparatus">
        <div id="scene"></div>
        <button id="reset" aria-label="重置视角" title="重置视角" disabled>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M3 11a9 9 0 1 1 1.5 6M3 4v7h7"/>
          </svg>
        </button>
        <span class="law">ΔU = Q + W</span>
        <span id="hint" role="status">正在载入仪器…</span>
      </div>
      <div class="dock">
        ${modes('gas', '理想气体模型', ['单原子', '刚性双原子'])}
        <div id="chart"></div>
        <div class="readout"><b id="pressure"></b><b id="temperature"></b></div>
      </div>
    </div>
    <div class="instrument">
      <div class="slider stops">
        ${modes('points', '路径位置', ['a 起点', 'h 最高温', 'e 分界点', 'b 终点'])}
        <input id="volume" type="range" min="1" max="3" step=".001" aria-label="气体体积，升">
        <output for="volume" id="volumeText"></output>
      </div>
      ${measurements('<div><div id="from"></div><button id="record"></button></div>')}
    </div>`
  let scene, volume = 2.25, dof = 3, start = null
  const reference = document.createElement('div')
  const points = () => [1, 2, pathState(1, dof).turn, 3]
  const markPoint = bindModes('points', i => { volume = points()[i]; update() })
  const markGas = bindModes('gas', i => {
    if (dof === (i ? 5 : 3)) return
    dof = i ? 5 : 3
    start = null
    update()
  })
  byId('volume').oninput = event => { volume = event.target.valueAsNumber; update() }
  byId('record').onclick = () => {
    start = start === null ? volume : null
    if (start !== null) reference.innerHTML = pv(start, dof)
    update()
  }

  function update() {
    const state = pathState(volume, dof)
    markGas(dof === 3 ? 0 : 1)
    markPoint(points().indexOf(volume))
    scene?.update(volume, dof, state)
    byId('chart').innerHTML = pv(volume, dof)
    if (start !== null) {
      // Subtract the two cumulative areas, including when the slider goes back.
      const area = byId('chart').querySelector('path[opacity]')
      const first = reference.querySelector('path[opacity]')
      area.setAttribute('d', area.getAttribute('d') + first.getAttribute('d'))
      area.setAttribute('fill-rule', 'evenodd')
      const marker = reference.querySelector('circle:last-child').cloneNode()
      marker.setAttribute('fill', 'white')
      marker.setAttribute('stroke', '#37766a')
      area.parentNode.insertBefore(marker, area.parentNode.lastChild)
    }
    byId('pressure').textContent = 'p = ' + number(state.p) + ' kPa'
    byId('temperature').textContent = 'T = ' + number(state.T) + ' K'
    byId('volume').value = volume
    byId('volumeText').value = number(volume, 3) + ' L'
    byId('from').textContent = '从 ' + number(start ?? 1, 3) + ' L 起'
    byId('record').textContent = start === null ? '记录起点' : '重置起点'
    showEnergy(between(start ?? 1, volume, dof))
  }
  update()
  const host = byId('scene')
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { antialias: true })
  if (context) {
    try {
      const { mountPiston } = await import('./compact-piston.js')
      scene = mountPiston(host, canvas, context, value => { volume = value; update() })
      byId('hint').textContent = '拖动活塞调节体积'
    } catch (error) {
      console.warn('三维仪器加载失败，切换至示意图', error)
      host.replaceChildren()
    }
  }
  if (!scene) {
    const { createPiston } = await import('../../thermodynamics/td-c04-s06/scene.js')
    scene = createPiston(host)
    byId('hint').textContent = '装置示意 · 拖动旋转'
  }
  byId('reset').disabled = false
  byId('reset').onclick = () => scene.reset()
  update()
}

if (kind === 'lab') await lab()
else if (kind === 'compare') compare()
else if (kind === 'joule') valve()
else if (Object.hasOwn(captions, kind)) {
  main.className = 'simple'
  main.innerHTML = fixedVisual(kind) + `<div class="caption">${captions[kind]}</div>`
}
