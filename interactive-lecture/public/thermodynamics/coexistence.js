import { comparisons, gasAt, recall, week3Example } from './isotherm.js'
// Reduced van der Waals isotherms. All integrals and both chart axes are linear.
const tMin = .86, tMax = 1.1, vMin = .5, vMax = 4.5
export const pressure = (t, v) => 8 * t / (3 * v - 1) - 3 / (v * v)
// Keep the selected equilibrium pressure inside both projections.
export const pressureCeiling = p => p <= 1.6 ? 1.6 : p <= 3.2 ? 3.2 : 6.4
const mid = (a, b) => (a + b) / 2

function zero(fn, a, b) {
  if (fn(a) === 0) return a
  if (fn(b) === 0) return b
  const negative = fn(a) < 0
  for (let i = 0; i < 52; i++) {
    const c = mid(a, b)
    if ((fn(c) < 0) === negative) a = c
    else b = c
  }
  return mid(a, b)
}

function limits(t) {
  if (t >= 1) return null
  // At both extrema, 4 t v³ = (3v − 1)².
  const spinodal = v => 4 * t * v ** 3 - (3 * v - 1) ** 2
  const a = zero(spinodal, 1 / 3, 1)
  const b = zero(spinodal, 1, 4)
  // Keep all three intersections on the visible linear volume axis.
  const low = Math.max(pressure(t, a), pressure(t, vMax))
  const high = Math.min(pressure(t, b), pressure(t, vMin))
  return { a, b, low, high }
}

export function trial(t, p, bounds = limits(t)) {
  if (!bounds || p < bounds.low || p > bounds.high) return null
  const delta = v => pressure(t, v) - p
  const left = zero(delta, vMin, bounds.a)
  const middle = zero(delta, bounds.a, bounds.b)
  const right = zero(delta, bounds.b, vMax)
  const area = (x, y) => 8 * t / 3 * Math.log((3 * y - 1) / (3 * x - 1))
    + 3 / y - 3 / x - p * (y - x)
  const below = -area(left, middle)
  const above = area(middle, right)
  return { left, middle, right, below, above, difference: above - below }
}

export function coexistence(t) {
  const bounds = limits(t)
  if (!bounds) return null
  const p = zero(q => trial(t, q, bounds).difference, bounds.low, bounds.high)
  const { left, right } = trial(t, p, bounds)
  return { ...bounds, p, left, right }
}

export function equilibrium(t, v, s = coexistence(t)) {
  if (!s || v < s.left - 1e-10 || v > s.right + 1e-10) {
    return { p: pressure(t, v), liquid: null, gas: null,
      phase: s ? v < s.left ? '压缩液体' : '单相蒸气' : t === 1 && v === 1 ? '临界点' : '单相流体' }
  }
  const gas = Math.max(0, Math.min(1, (v - s.left) / (s.right - s.left)))
  return { p: s.p, gas, liquid: 1 - gas,
    phase: gas < 1e-9 ? '饱和液体' : gas > 1 - 1e-9 ? '饱和蒸气' : '气液共存' }
}

const fmt = (n, digits = 3) => n.toFixed(digits).replace('-', '−')
const path = (a, b, n, position) => Array.from({ length: n + 1 }, (_, i) =>
  (i ? 'L' : 'M') + position(a + (b - a) * i / n)).join('')
const teal = '#087869', blue = '#235c9d', orange = '#b84318'

function plot(type, title, xMin, xMax, ticks, ceiling) {
  const id = 'td-maxwell-' + type
  const x = value => 44 + 304 * (value - xMin) / (xMax - xMin)
  const y = value => 244 - 214 * value / ceiling
  const pair = (a, b) => x(a).toFixed(3) + ',' + y(b).toFixed(3)
  const circle = (a, b, color, r = 4) =>
    `<circle cx="${x(a)}" cy="${y(b)}" r="${r}" fill="${color}" stroke="white" stroke-width="1.5"/>`
  function svg(paths, current, label) {
    const { abscissa, p } = current
    return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}，${label}"
      viewBox="0 0 370 300" width="100%" style="display:block;background:#f5faf9;border-radius:10px">
      <defs><clipPath id="${id}"><rect x="44" y="28" width="304" height="218"/></clipPath></defs>
      <g font-size="13" fill="#3a565e">
        <text x="8" y="18">p / p<tspan baseline-shift="sub" font-size="10">c</tspan></text>
        ${[0,1,2,3,4].map(i=>Number((i*ceiling/4).toFixed(1))).map(q => `<path stroke="#d5e3e3" d="M44 ${y(q)}H348"/><text x="36" y="${y(q)+4}" text-anchor="end">${q}</text>`).join('')}
        ${ticks.map(q => `<path stroke="#d5e3e3" d="M${x(q)} 30V244"/><text x="${x(q)}" y="264" text-anchor="middle">${q}</text>`).join('')}
        <text x="348" y="284" text-anchor="end">${type === 'pv' ? 'v / v' : 'T / T'}<tspan baseline-shift="sub" font-size="10">c</tspan></text>
        <path fill="none" stroke="#719096" d="M44 30V244H348"/>
        <g clip-path="url(#${id})">${paths}</g>
        <path stroke="${orange}" stroke-dasharray="3 4" fill="none" d="M44 ${y(p)}H${x(abscissa)}V244"/>
        ${circle(abscissa, p, orange, 5.5)}
        ${ceiling > 1.6 ? '<text x="346" y="18" text-anchor="end" fill="#ac3917">纵轴已扩展</text>' : ''}
      </g></svg>`
  }
  return { x, y, circle, pair, svg }
}

export function mount(root) {
  root.innerHTML = `<section class="panel">
    <h2>先预测，再移动取样点</h2>
    <p>在临界温度的九成，从饱和液体逐渐汽化。平均摩尔体积变大时，右图的橙点会向哪里移动？</p>
    <p>把温度、摩尔体积和压强分别除以临界值，得到无量纲的 t、u、P。范德瓦耳斯模型给出 P = 8t/(3u − 1) − 3/u²。</p>
    <div class="controls">
      <label>温度比 t <output></output><input type="range" min="0.86" max="1.10" step=".005" value=".9" id="coex-t"></label>
      <label>摩尔体积比 u <output></output><input type="range" min=".5" max="4.5" step="any" value="1.5" id="coex-v"></label>
      <label>试探压强比 <output></output><input type="range" step="any" id="coex-trial"></label>
    </div>
    <div class="actions">
      <button type="button" data-point="0">饱和液体</button>
      <button type="button" data-point=".5">气液各半</button>
      <button type="button" data-point="1">饱和蒸气</button>
      <button type="button" data-equal>等面积线</button>
      <button type="button" data-critical>临界点</button>
    </div>
    <p data-value aria-live="polite"></p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:16px">
      <div><h3>压强与摩尔体积</h3><div data-pv></div></div>
      <div><h3>压强与温度</h3><div data-pt></div></div>
    </div>
    <p>两图的橙点代表同一平衡态，纵轴同步缩放。左图中蓝虚线是均匀模型，绿实线是平衡等温线。右图的共存线终止于临界点 C。</p>
    <p data-area></p>
    <details><summary>为什么试探压强可以调，平衡读数却不动？</summary>
      <p>蓝色水平线只用来试算共存压强。两块面积用均匀模型曲线与水平线的差积分，单位取临界压强乘临界摩尔体积。曲线在线上方记正，涂成橙色。曲线在线下方记负，涂成蓝色。面积差为零时两相摩尔吉布斯自由能相等。</p>
      <p>绿色平台由等面积条件独立算出。平台上的气相摩尔分数等于从左端走过的长度除以平台总宽，液相摩尔分数是余下的部分。气液分数随位置变，温度与压强保持不变。</p>
    </details>
    <div class="actions">
      <button type="button" class="primary" data-save>记录读数</button>
      <button type="button" data-reset>重置</button>
    </div>
  </section>
  <section class="panel"><h2>两次读数对照</h2><div data-records aria-live="polite"></div>
    <p>保持温度不变，对比两个平台位置。再把温度升到临界温度以上，解释为什么杠杆法则失去适用条件。</p>
  </section>`
  const retained=recall()
  const series=retained.length?retained:[week3Example]
  const section=document.createElement(retained.length?'section':'details')
  section.className='panel'
  section.innerHTML=`${retained.length?'<h2>1-6 保存的等温线</h2>':'<summary>第 3 周示例 · 均匀模型的压强能否直接采用？</summary>'}
    <p>取 v<sub>c</sub> = 3b，RT<sub>c</sub> = 8a/(27b)，p<sub>c</sub> = a/(27b²)。把第一章的摩尔体积和 RT = 25 L·bar/mol 换成图中的无量纲坐标。</p>
    <div ${retained.length?'data-prior':'data-example'}>${comparisons(series)}</div>
    <small>这里用原始参数计算。投到下图时，温度比取最近的 0.005 刻度，接近相界时请留意舍入的影响。</small>
    <p><a href="?mode=activity&id=td-c01-s06">回到第一章调节 a、b 与摩尔体积 →</a></p>`
  root.prepend(section)
  const find = selector => root.querySelector(selector)
  const temp = find('#coex-t'), volume = find('#coex-v'), probe = find('#coex-trial')
  const output = (el, value) => { el.parentElement.querySelector('output').textContent = value }
  const saturation = Array.from({length:71}, (_,i) => {
    const t=tMin+(1-tMin)*i/70
    return [t,i===70?1:coexistence(t).p]
  })
  const projections=new Map()
  function charts(ceiling) {
    if (!projections.has(ceiling)) {
      const pv=plot('pv','等温线',vMin,vMax,[.5,1,2,3,4,4.5],ceiling)
      const pt=plot('pt','相图',tMin,tMax,[.86,.92,1,1.05,1.1],ceiling)
      const boundary=saturation.map(([t,p],i)=>(i?'L':'M')+pt.pair(t,p)).join('')
      projections.set(ceiling,{pv,pt,boundary})
    }
    return projections.get(ceiling)
  }
  const buttons = [...root.querySelectorAll('[data-point]')]
  const equal = find('[data-equal]')
  const records = []
  let t, s, summary
  function refresh() {
    const v = volume.valueAsNumber
    const current = equilibrium(t, v, s)
    const {pv,pt,boundary}=charts(pressureCeiling(current.p))
    const label = `${current.phase}，平衡压强比 ${fmt(current.p, 5)}`
    const fraction = current.gas === null ? '' : `。液相 ${fmt(current.liquid*100, 1)}%，气相 ${fmt(current.gas*100, 1)}%（摩尔分数）`
    const curve = (a, b) => path(a, b, 200, u => pv.pair(u, pressure(t, u)))
    const line = d => `<path d="${d}" fill="none" stroke="${teal}" stroke-width="2.8"/>`
    let paths = ''
    let areaText
    if (s) {
      // Native range controls round long min/max strings by a few ulps.
      const p = Math.min(s.high, Math.max(s.low, probe.valueAsNumber))
      const a = trial(t, p, s)
      const shade = (l, r, fill) => `<path fill="${fill}" opacity=".35" d="${curve(l, r)}L${pv.pair(r, p)}L${pv.pair(l, p)}Z"/>`
      paths += shade(a.left, a.middle, '#74aac7') + shade(a.middle, a.right, '#e2935d')
      paths += `<path d="${curve(s.left, s.right)}" fill="none" stroke="${blue}" stroke-dasharray="4 3" stroke-width="1.7"/>`
      paths += line(curve(vMin, s.left) + 'L' + pv.pair(s.right, s.p) + curve(s.right, vMax))
      paths += `<path stroke="${blue}" stroke-width="1.5" d="M44 ${pv.y(p)}H348"/>`
      paths += pv.circle(s.left, s.p, teal) + pv.circle(s.right, s.p, teal)
      const sign = Math.abs(a.difference) < 1e-7 ? '面积相等' : a.difference > 0 ? '试探线偏低' : '试探线偏高'
      const diff = Math.abs(a.difference) < 1e-10 ? 0 : a.difference
      areaText = `${sign}。上方面积 ${fmt(a.above, 6)}，下方面积 ${fmt(a.below, 6)}，带符号面积差 ${fmt(diff, 6)}。共存压强比 ${fmt(s.p, 5)}，平台端点 ${fmt(s.left)} 和 ${fmt(s.right)}。`
      summary = `t = ${fmt(t)}，u = ${fmt(v)}，${label}${fraction}。试探压强比 ${fmt(p, 5)}，面积差 ${fmt(diff, 6)}。`
      output(probe, fmt(p, 5))
    } else {
      paths = line(curve(vMin, vMax))
      areaText = t === 1 ? '临界点处两个平台端点重合。共存宽度为零，无法再由体积区分气液比例。' :
        '温度超过临界温度，等温线上没有气液共存平台。等面积作图与两相比例已停用。'
      summary = `t = ${fmt(t)}，u = ${fmt(v)}，${label}。无两相比例。`
      output(probe, '不适用')
    }
    output(temp, fmt(t))
    output(volume, fmt(v))
    find('[data-value]').textContent = label + fraction + '。'
    find('[data-area]').textContent = areaText
    find('[data-pv]').innerHTML = pv.svg(paths, { abscissa: v, p: current.p }, label)
    const critical = pt.circle(1, 1, teal, 5) + `<text x="${pt.x(1)+6}" y="${pt.y(1)-6}" fill="${teal}">C</text>`
    find('[data-pt]').innerHTML = pt.svg(line(boundary) + critical, { abscissa: t, p: current.p }, label)
  }
  function changeTemperature() {
    t = temp.valueAsNumber
    s = coexistence(t)
    for (const element of [probe, equal, ...buttons]) {
      element.disabled = !s
      element.style.opacity = s ? '' : '.48'
      element.style.cursor = s ? '' : 'not-allowed'
    }
    if (s) {
      probe.min = s.low
      probe.max = s.high
      probe.value = s.p + (s.high - s.p) * .43
    }
    refresh()
  }
  function showRecords() {
    const box = find('[data-records]')
    box.replaceChildren()
    if (!records.length) box.textContent = '每次记录保留温度、体积、压强与相态，最多显示最近两次。'
    records.forEach((record, i) => {
      const row = document.createElement('p')
      row.textContent = (i ? '乙　' : '甲　') + record
      box.append(row)
    })
  }
  series.forEach(({a,b,v},i)=>{
    const sample=gasAt(a,b,v)
    const entry=section.querySelector('[data-prior],[data-example]').children[i]
    if(sample.t===null)return
    const result=document.createElement('p')
    entry.append(result)
    if(sample.t<tMin||sample.t>tMax||sample.u<vMin||sample.u>vMax){
      result.textContent='读数超出本图的温度或体积范围。回到第一章，选择「第六章 · 临界温度以下」再记录。'
      return
    }
    const state=equilibrium(sample.t,sample.u)
    const pc=a/(27*b*b)
    const fraction=state.gas===null?'':'，气相摩尔分数 '+fmt(100*state.gas,1)+'%'
    result.className='conclusion'
    result.textContent=`均匀模型 ${fmt(sample.p,2)} bar。平衡时为${state.phase}${fraction}。压强 ${fmt(state.p,5)} × ${fmt(pc,2)} bar ≈ ${fmt(state.p*pc,2)} bar。`
    const button=document.createElement('button')
    button.textContent='在下图标出'+(retained.length?(i?'乙':'甲'):'示例点')
    button.onclick=()=>{
      temp.value=sample.t
      volume.value=sample.u
      changeTemperature()
      find('[data-value]').scrollIntoView({block:'center'})
    }
    entry.append(button)
  })
  temp.oninput = changeTemperature
  volume.oninput = probe.oninput = refresh
  for (const button of buttons) button.onclick = () => {
    volume.value = s.left + Number(button.dataset.point) * (s.right - s.left)
    refresh()
  }
  equal.onclick = () => { probe.value = s.p; refresh() }
  find('[data-critical]').onclick = () => { temp.value = 1; volume.value = 1; changeTemperature() }
  find('[data-save]').onclick = () => {
    records.push(summary)
    if (records.length > 2) records.shift()
    showRecords()
  }
  find('[data-reset]').onclick = () => {
    temp.value = .9
    volume.value = 1.5
    records.length = 0
    showRecords()
    changeTemperature()
  }
  showRecords()
  changeTemperature()
}
