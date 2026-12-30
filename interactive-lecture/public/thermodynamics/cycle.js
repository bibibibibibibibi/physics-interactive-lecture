// One reversible ideal-gas cycle. Q and W are signed transfers INTO the gas.
// Hot/cold reservoir labels and the machine drawing use positive magnitudes.
export function cycleState(hot, cold, reverse = false) {
  if (![hot, cold].every(Number.isFinite) || !(hot > cold && cold > 0)) {
    throw new RangeError('热源温度应满足高温大于低温，且都高于绝对零度。')
  }
  const entropy = 1.5, capacity = 12.47 // J/K
  const qh = hot * entropy, qc = cold * entropy, work = qh - qc
  const change = capacity * (hot - cold)
  const paths = [
    [1, 2, '高温等温', qh, 0],
    [2, 3, '可逆绝热', 0, -change],
    [3, 4, '低温等温', -qc, 0],
    [4, 1, '可逆绝热', 0, change],
  ]
  if (reverse) paths.reverse()
  const steps = paths.map(([a, b, type, q, du]) => {
    const sign = reverse ? -1 : 1
    const heat = sign * q, energy = sign * du, input = energy - heat
    const path = reverse ? b + ' → ' + a : a + ' → ' + b
    const name = type + (input < 0 ? '膨胀' : '压缩')
    const note = heat === 0
      ? (energy < 0 ? '隔热后，气体靠减少内能继续对外做功，温度从热端降至冷端。' : '隔热后，外界输入的功全部增加气体内能，温度从冷端升至热端。')
      : (heat > 0 ? '理想气体等温膨胀，内能不变。热源补给的热量与气体对外做的功相等。' : '理想气体等温压缩，内能不变。外界输入的功全部以热量形式传给热源。')
    return { name, path, heat, input, energy, note, edge: a - 1 }
  })
  return { hot, cold, reverse, qh, qc, work, efficiency: work / qh,
    cooling: qc / work, heating: qh / work, steps }
}

const fmt = n => Number(n.toFixed(2)).toString()
const signed = n => (n > 0 ? '+' : '') + fmt(n)
const performance = s => s.reverse
  ? '制冷系数 ' + fmt(s.cooling) + '　供热系数 ' + fmt(s.heating)
  : '热机效率 ' + fmt(s.efficiency * 100) + '%'

function diagram(s, active) {
  const red = '#b0412d', blue = '#1d67a0', green = '#137761'
  const arrow = (a, b, color) => {
    if (s.reverse) [a, b] = [b, a]
    const [x, y] = b, phi = Math.atan2(y - a[1], x - a[0]) * 180 / Math.PI
    return '<path d="M' + a.join(' ') + 'L' + b.join(' ') + '" stroke="' + color +
      '" stroke-width="4"/><path transform="translate(' + x + ' ' + y + ') rotate(' + phi +
      ')" d="M0 0L-11 -6V6Z" fill="' + color + '"/>'
  }
  const box = (x, y, w, color, text) => '<rect x="' + x + '" y="' + y + '" width="' + w +
    '" height="36" rx="8" fill="' + color + '"/><text fill="white" x="' +
    (x + w / 2) + '" y="' + (y + 23) + '">' + text + '</text>'
  const label = (x, y, color, text) => '<text x="' + x + '" y="' + y + '" fill="' + color + '">' + text + '</text>'
  const svg = (description, body) => '<svg role="img" aria-label="' + description +
    '" viewBox="0 0 312 224" style="flex:1 1 260px;min-width:0;max-width:398px;font:600 15px system-ui;text-anchor:middle">' + body + '</svg>'
  const mode = s.reverse ? '制冷机' : '热机'
  const flows = svg(mode + '一圈的能量流向',
    box(16, 4, 154, red, '高温热源 ' + s.hot + ' K') +
    box(16, 184, 154, blue, '低温热源 ' + s.cold + ' K') +
    box(38, 94, 110, '#263e58', mode) +
    arrow([93, 44], [93, 90], red) + arrow([93, 134], [93, 180], blue) +
    arrow([154, 112], [294, 112], green) +
    label(163, 71, red, s.qh + ' J') + label(163, 162, blue, s.qc + ' J') +
    label(224, 101, green, (s.reverse ? '输入 ' : '输出 ') + s.work + ' J'))
  const corners = [[87, 44], [266, 44], [266, 162], [87, 162]]
  let cycle = '<path d="M54 8V192H302" stroke="#99abbf" fill="none" stroke-width="1.5"/>' +
    label(24, 18, '#263e58', 'T/K') + label(22, 49, red, s.hot) + label(22, 167, blue, s.cold) +
    label(180, 216, '#263e58', '熵 S　·　温熵示意图') +
    label(176, 100, green, '每圈净功大小') + label(176, 125, green, s.work + ' J')
  corners.forEach(([x, y], i) => {
    const [u, v] = corners[(i + 1) % 4]
    const color = [red, '#375375', blue, '#375375'][i]
    if (i === active.edge) cycle += '<path d="M' + x + ' ' + y + 'L' + u + ' ' + v + '" stroke="#f2d282" stroke-width="15" stroke-linecap="round"/>'
    cycle += arrow([x, y], [u, v], color) + label(x, i < 2 ? y - 13 : y + 23, color, i + 1)
  })
  return flows + svg('温熵图，当前为 ' + active.path + active.name, cycle)
}

export function mount(root) {
  if (root.querySelector('[data-cycle]')) return
  root.innerHTML = `<section class="panel" data-cycle>
    <h2>可逆卡诺循环</h2>
    <p>先预测。固定冷端温度，升高热端温度，热机效率和制冷系数会同向改变吗？</p>
    <div class="controls">
      <label>高温热源 <output></output><input type="range" min="300" max="900" step="10" value="600"></label>
      <label>低温热源 <output></output><input type="range" min="180" max="590" step="10" value="300"></label>
    </div>
    <div class="actions"><button type="button" data-mode>正向热机</button><button type="button" data-mode>反向制冷</button>
      <button type="button" data-example>冷藏室与室温</button></div>
    <div data-figure style="display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:12px;margin-top:12px"></div>
    <p data-summary aria-live="polite"></p>
    <p data-formula></p>
    <div class="actions"><button type="button" class="primary" data-save>记录当前一圈</button>
      <button type="button" data-reset>重置实验</button></div>
  </section>
  <section class="panel">
    <h2>逐段查看热和功</h2>
    <p>取一摩尔单原子理想气体，定容热容约为 12.47 J/K。两段等温过程的熵变大小都固定为 1.50 J/K，因此热量大小等于各自的温度乘 1.50 J/K。</p>
    <div class="actions" data-steps></div>
    <p data-leg aria-live="polite"></p>
    <p data-note></p>
    <p>以气体为系统，吸热 Q 和外界对气体做功 W 取正。一圈后内能复原，两段绝热功互相抵消。</p>
  </section>
  <section class="panel">
    <h2>对照两次记录</h2>
    <div data-saved aria-live="polite"></div>
    <details><summary>核对预测</summary><p>冷端温度一定时，提高热端温度使排热占吸热的比例减小，热机效率提高。反过来搬运相同的冷端热量却需要更多的功，制冷系数随之降低。</p></details>
  </section>`
  const get = selector => root.querySelector(selector)
  const [hot, cold] = root.querySelectorAll('input')
  const modes = root.querySelectorAll('[data-mode]')
  const saved = []
  let reverse = false, index = 0
  const state = () => cycleState(hot.valueAsNumber, cold.valueAsNumber, reverse)
  const press = (button, selected) => {
    button.classList.toggle('primary', selected)
    button.setAttribute('aria-pressed', String(selected))
  }
  function render() {
    const s = state(), active = s.steps[index]
    hot.min = s.cold + 10
    cold.max = s.hot - 10
    for (const input of [hot, cold]) input.previousElementSibling.value = input.value + ' K'
    modes.forEach((button, i) => press(button, i === Number(reverse)))
    get('[data-figure]').innerHTML = diagram(s, active)
    get('[data-summary]').textContent = performance(s) + '。' + (reverse
      ? '从冷端吸热 ' + s.qc + ' J，输入功 ' + s.work + ' J，向热端放热 ' + s.qh + ' J。'
      : '从热端吸热 ' + s.qh + ' J，向冷端放热 ' + s.qc + ' J，输出功 ' + s.work + ' J。')
    get('[data-formula]').textContent = reverse
      ? '制冷系数 = ' + s.qc + ' / ' + s.work + '，供热系数 = ' + s.qh + ' / ' + s.work + '。两者相差 1。'
      : '效率 = ' + s.work + ' / ' + s.qh + ' = 1 − ' + s.cold + ' / ' + s.hot + '。'
    s.steps.forEach((step, i) => {
      const button = get('[data-steps]').children[i]
      button.textContent = step.path + '　' + step.name
      press(button, index === i)
    })
    get('[data-leg]').textContent = active.path + '　Q = ' + signed(active.heat) + ' J　W = ' +
      signed(active.input) + ' J　ΔU = Q + W = ' + signed(active.energy) + ' J'
    get('[data-note]').textContent = active.note
  }
  function compare() {
    const rows = saved.map((s, i) => {
      const row = document.createElement('p')
      row.textContent = ['甲', '乙'][i] + '　' + s.hot + ' K / ' + s.cold + ' K　' +
        (s.reverse ? '制冷机' : '热机') + '。热端 ' + s.qh + ' J，冷端 ' + s.qc + ' J，' +
        (s.reverse ? '输入 ' : '输出 ') + s.work + ' J。' + performance(s) + '。'
      return row
    })
    const [a, b] = saved
    const note = document.createElement('p')
    note.textContent = !a ? '先记录一圈，再改变循环方向或其中一个温度。'
      : !b ? '再记一圈即可对照。' : a.reverse !== b.reverse
        ? '循环倒转后，热和功的方向都改变。温度相同时三项的大小分别相等。'
        : '两次温差分别为 ' + (a.hot - a.cold) + ' K 和 ' + (b.hot - b.cold) +
          ' K。每圈净功的大小等于温差乘以固定的熵变大小 1.50 J/K。'
    get('[data-saved]').replaceChildren(...rows, note)
    get('[data-save]').textContent = b ? '替换较早记录' : '记录当前一圈'
  }
  function set(h, c, direction) {
    hot.min = 190
    cold.max = 890
    hot.value = h
    cold.value = c
    reverse = direction
    index = 0
    render()
  }
  for (const input of [hot, cold]) input.addEventListener('input', render)
  modes.forEach((button, i) => { button.onclick = () => { reverse = Boolean(i); index = 0; render() } })
  for (let i = 0; i < 4; i++) {
    const button = document.createElement('button')
    button.type = 'button'
    button.onclick = () => { index = i; render() }
    get('[data-steps]').append(button)
  }
  get('[data-example]').onclick = () => set(300, 270, true)
  get('[data-save]').onclick = () => {
    if (saved.length === 2) saved.shift()
    saved.push(state())
    compare()
  }
  get('[data-reset]').onclick = () => {
    saved.length = 0
    get('details').open = false
    set(600, 300, false)
    compare()
  }
  render()
  compare()
}
