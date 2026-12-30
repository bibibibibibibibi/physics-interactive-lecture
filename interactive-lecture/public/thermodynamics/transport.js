// Chapter 3 uses the six-direction estimate for D and the hard-sphere bulk
// collision rate. Inputs use the slider units. 1 μm / μs = 1 m / s.
const fields = [
  ['density', '数密度 n', '×10²⁵ m⁻³', 0.1, 5, 0.1, 2.5],
  ['temperature', '温度 T', 'K', 200, 800, 10, 300],
  ['diameter', '碰撞直径 d', 'nm', 0.2, 0.5, 0.01, 0.35],
  ['gap', '板间隙 L', 'μm', 0.1, 50, 0.1, 20],
  ['time', '观察时间 t', 'μs', 0.2, 5, 0.1, 2],
]
const initial = Object.fromEntries(fields.map(([key, , , , , , value]) => [key, value]))

export function transportState({ density, temperature, diameter, gap, time }) {
  if (![density, temperature, diameter, gap].every(x => Number.isFinite(x) && x > 0)
    || !Number.isFinite(time) || time < 0) throw new RangeError('输运参数超出物理范围')
  const crossSection = Math.PI * (diameter * 1e-9) ** 2
  const lambda = 1e6 / (Math.SQRT2 * density * 1e25 * crossSection)
  const speed = Math.sqrt(8 * 8.314462618 * temperature / (Math.PI * 0.028))
  const kn = lambda / gap
  // A teaching cutoff, not a sharp phase boundary. No wall scattering model
  // is specified, so we don't extrapolate the free-gas line into this regime.
  const diffusion = kn < 0.1 ? speed * lambda / 3 : null
  const slope = diffusion === null ? null : 2 * diffusion
  const msd = slope === null ? null : slope * time
  return { density, temperature, diameter, gap, time, lambda, speed, kn, diffusion, slope, msd }
}

const fmt = x => x === null ? '—' : String(Number(x.toPrecision(4)))
const same = (a, b) => fields.every(([k]) => a[k] === b[k])

function plot(state, reference) {
  const frame = (label, content) => `<svg role="img" aria-label="${label}" viewBox="0 0 350 207"
    style="display:block;width:100%;max-width:530px;margin:8px auto;background:#f6f9fd;border-radius:10px;font:13px system-ui;fill:#28496c">
    ${content}</svg>`
  if (state.msd === null) {
    return frame('分子在两板之间飞行并撞壁，需考虑壁面散射。路径示意不按比例。', `
      <text x="175" y="25" text-anchor="middle">壁面会改变下一段飞行的方向</text>
      <path d="M22 48H290 M22 158H290" stroke="#526b7c" stroke-width="9"/>
      <path d="M35 106L91 53L182 153L257 53" stroke="#1565ad" fill="none" stroke-width="2.5"/>
      <g fill="#cb631f"><circle cx="91" cy="53" r="5"/><circle cx="182" cy="153" r="5"/><circle cx="257" cy="53" r="5"/></g>
      <path d="M299 48H313 M306 48V158 M299 158H313" stroke="#335679"/><text x="317" y="108">L</text>
      <text x="175" y="190" text-anchor="middle">散射路径示意 · 长度未按比例绘制</text>`)
  }
  const top = Math.max(state.slope, reference?.slope ?? 0) * 5
  const x = t => 52 + 54 * t
  const y = m => 166 - 128 * m / top
  const guide = m => `<path d="M52 ${y(m)}H322" stroke="#d4e1ec"/><text x="46" y="${y(m) + 4}" text-anchor="end">${fmt(m)}</text>`
  const line = (s, color, dash) => `<path d="M52 166L322 ${y(5 * s.slope)}" stroke="${color}" stroke-width="2.8" stroke-dasharray="${dash}"/>
    <circle cx="${x(s.time)}" cy="${y(s.msd)}" r="4.4" fill="${color}" stroke="white"/>`
  return frame(`无漂移扩散，均方位移随时间线性增长。斜率为 ${fmt(state.slope)} 平方微米每微秒。`, `
    <text x="10" y="20">⟨Δx²⟩ / μm²</text><text x="191" y="20" fill="#075db2">实线 · 当前</text>
    ${reference ? '<text x="271" y="20" fill="#aa5113">虚线 · 甲</text>' : ''}
    ${guide(top)}${guide(top / 2)}
    <path d="M52 30V166H330" fill="none" stroke="#788fa9"/>
    ${[0,1,2,3,4,5].map(t => `<text x="${x(t)}" y="183" text-anchor="middle">${t}</text>`).join('')}
    <text x="187" y="201" text-anchor="middle">时间 t / μs</text>
    ${line(state, '#075db2', 'none')}${reference ? line(reference, '#b45717', '6 5') : ''}`)
}

function comparison(records) {
  if (!records.length) return '<p class="info">先记录一组读数，再改变一个条件。这里保留最近两组。</p>'
  const [a, b] = records
  const rows = [...fields.map(([key, label, unit]) => [key, label + ' / ' + unit]),
    ['lambda', '自由程 λ / μm'], ['kn', 'Kn'], ['diffusion', 'D / (μm²/μs)'],
    ['slope', '斜率 / (μm²/μs)'], ['msd', '均方位移 / μm²']]
  const table = `<div class="records"><table aria-label="最近两组读数"><thead><tr><th scope="col">物理量</th>
    <th scope="col">甲</th>${b ? '<th scope="col">乙</th>' : ''}</tr></thead><tbody>
    ${rows.map(([k, name]) => `<tr><th scope="row">${name}</th>
      ${records.map(s => `<td>${fmt(s[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  if (!b) return table + '<p>甲已记录。试选「两倍数密度」，再记录乙。</p>'
  const changed = fields.filter(([k]) => a[k] !== b[k]).map(([,name]) => name).join('、')
  let reason = `改变了${changed}。乙的平均自由程是甲的 ${fmt(b.lambda / a.lambda)} 倍。`
  if (a.msd === null || b.msd === null) reason += '表中横线表示需改用考虑壁面散射的模型。'
  else {
    reason += `斜率变为 ${fmt(b.slope / a.slope)} 倍，均方位移变为 ${fmt(b.msd / a.msd)} 倍。`
    if (a.density !== b.density && a.diameter === b.diameter && a.temperature === b.temperature) {
      reason += '同温、同粒径时，平均速率不变。单位路程遇到的碰撞对象越多，平均自由程越短，扩散越慢。'
    }
    if (a.time !== b.time) reason += '观察时长不同，比较扩散快慢要看斜率。'
  }
  return table + '<p class="conclusion">' + reason + '</p>'
}

export function mount(root) {
  root.innerHTML = `<section class="panel">
    <h2>数密度加倍，标记分子能走多远？</h2>
    <p>两块平板之间充入稀薄气体，沿平行于板面的 x 方向跟踪分子。先预测在同温、同粒径和相同观察时间下，平均自由程和均方位移怎样变。</p>
    <label>我的预测（选填）<input data-prediction type="text" style="display:block;width:100%;box-sizing:border-box;font:inherit;padding:8px;border:1px solid #b9cbdf;border-radius:7px"></label>
    <div class="actions"><button type="button" data-preset="base">基准组</button>
      <button type="button" data-preset="double">两倍数密度</button>
      <button type="button" data-preset="thin">稀薄窄隙</button>
      <button type="button" data-reset>重置</button></div>
    <div class="controls">${fields.map(([key, label, unit, min, max, step, value]) => `
      <label>${label} <output>${value} ${unit}</output>
      <input type="range" aria-label="${label}" name="${key}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join('')}
    </div>
    <p class="lead" aria-live="polite" data-values></p>
    <div data-plot></div>
    <p data-note class="info"></p>
    <div class="actions"><button class="primary" data-save type="button">记录读数</button>
      <span role="status" data-status></span></div>
  </section>
  <section class="panel"><h2>对照两次记录</h2><div data-records></div>
    <label>根据两组数据解释预测（选填）
      <textarea rows="2" style="display:block;width:100%;box-sizing:border-box;font:inherit;padding:8px;border:1px solid #b9cbdf;border-radius:7px"></textarea>
    </label>
  </section>
  <section class="panel"><h2>怎样从自由程估算扩散？</h2>
    <p>取摩尔质量 28 g/mol 的相同硬球。碰撞截面是 πd²，分子都在运动，体相平均自由程 λ = 1/(√2 nπd²)。平均速率 v̄ = √(8RT/πM)。</p>
    <p>在连续介质近似下，按六向模型估计自扩散系数 D ≈ v̄λ/3。无漂移且经历多次碰撞后，⟨Δx⟩ = 0，⟨Δx²⟩ = 2Dt。直线延长至原点，极短时间的自由飞行不适用。</p>
    <p>用 Kn = λ/L 比较两种长度。这里用 0.01 提醒检查壁面影响，达到 0.1 时停止用体相扩散律预测。分区数值是教学近似。</p>
  </section>`
  const el = selector => root.querySelector(selector)
  const inputs = fields.map(([key]) => el('[name="' + key + '"]'))
  const records = []
  let state
  function render(values) {
    const settings = {}
    inputs.forEach((input, i) => {
      const [key, , unit] = fields[i]
      if (values) input.value = values[key]
      settings[key] = input.valueAsNumber
      input.parentNode.querySelector('output').value = input.value + ' ' + unit
      input.setAttribute('aria-valuetext', input.value + ' ' + unit)
    })
    state = transportState(settings)
    const { lambda, speed, kn, diffusion, slope, msd } = state
    const a = records[0]
    const ref = a?.slope != null && a.slope !== slope ? a : null
    el('[data-plot]').innerHTML = plot(state, ref)
    el('[data-values]').textContent = `体相自由程 ${fmt(lambda)} μm　Kn = ${fmt(kn)}　平均速率 ${fmt(speed)} m/s` +
      (msd === null ? '' : `　均方位移 ${fmt(msd)} μm²`)
    el('[data-note]').textContent = msd === null
      ? '已停止绘制体相扩散直线。此时需要改用考虑器壁散射的分子输运模型。上方自由程只计算分子间碰撞。'
      : `D ≈ ${fmt(diffusion)} μm²/μs，图线斜率 2D ≈ ${fmt(slope)} μm²/μs。` +
        (kn >= .01 ? '间隙较窄，壁面修正可能已不可忽略。' : '自由程远小于板间隙。')
    el('[data-note]').className = kn >= .01 ? 'conclusion' : 'info'
    el('[data-status]').textContent = ''
  }
  for (const input of inputs) input.oninput = () => render()
  const presets = { base: initial, double: { ...initial, density: 5 }, thin: { ...initial, density: .1, gap: .1 } }
  for (const button of root.querySelectorAll('[data-preset]')) button.onclick = () => render(presets[button.dataset.preset])
  el('[data-save]').onclick = () => {
    if (records.length && same(records.at(-1), state)) {
      el('[data-status]').textContent = '已记录这组条件。改变一个参数后再记录。'
      return
    }
    records.push(state)
    if (records.length > 2) records.shift()
    el('[data-records]').innerHTML = comparison(records)
    render()
    el('[data-status]').textContent = records.length === 1 ? '已记录甲组' : '已更新下方对照表'
  }
  function reset() {
    records.length = 0
    el('[data-records]').innerHTML = comparison(records)
    el('[data-prediction]').value = el('textarea').value = ''
    render(initial)
  }
  el('[data-reset]').onclick = reset
  reset()
}
