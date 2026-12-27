// A point charge at the centre of the Gaussian sphere (page 7).
// The recording's original visual time is mapped from the revised narration.
const pageSteps = [
  ['ask', 0],
  ['sign', 12.307],
  ['local', 24.713],
  ['sum', 33.26],
  ['reduce', 46.455],
  ['check', 61.472],
]
const K = {
  center: 2.787,
  sketch: 4.307,
  sphere: 5.327,
  double: 6.837,
  twice: 8.237,
  question: 8.417,
  sign: 12.307,
  normal: 13.427,
  positive: 16.197,
  out: 17.277,
  negative: 18.487,
  inside: 19.467,
  projection: 21.307,
  signed: 23.027,
  local: 24.713,
  patch: 25.605,
  flux: 26.98,
  dot: 28.405,
  scalar: 29.345,
  times: 30.655,
  ds: 31.451,
  sum: 33.26,
  radial: 34.863,
  pull: 38.076,
  area: 39.694,
  wash: 40.603,
  whole: 42.343,
  surf: 43.253,
  reduce: 46.455,
  inverse: 47.34,
  prop: 50.23,
  product: 53.375,
  highlight: 54.44,
  cancel: 55.952,
  reveal: 57.254,
  epsilon: 59.144,
  check: 61.472,
  again: 63.252,
  grown: 64.606,
  small: 64.732,
  quarter: 66.421,
  big: 67.772,
  four: 69.207,
  both: 70.05,
  answer: 71.552,
  unchanged: 73.34,
}
const total = 75.2

export function sphereClock(root) {
  const $ = (id) => root.getElementById(id)
  const entrances = [...root.querySelectorAll('[data-on]')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const clamp = (v) => Math.min(1, Math.max(0, v))
  function ease(t, a, b) {
    const s = clamp((t - a) / (b - a))
    return reduced ? +(s >= 0.5) : s * s * (3 - 2 * s)
  }
  const fade = (node, n) => {
    node.style.opacity = n
    node.style.visibility = n > 0 ? 'visible' : 'hidden'
  }
  const set = (node, s) => {
    if (node.textContent !== s) node.textContent = s
  }
  const round = (x) => +x.toFixed(4),
    svgNS = 'http://www.w3.org/2000/svg',
    sin = Math.sin,
    cos = Math.cos
  const attr = (id, o) => {
    for (let k in o) $(id).setAttribute(k, String(o[k]))
  }
  const arrows = []
  for (let i = 0; i < 8; i++) {
    const path = document.createElementNS(svgNS, 'path')
    path.setAttribute('transform', 'rotate(' + 45 * i + ')')
    $('vectors').append(path)
    arrows.push(path)
  }
  // Orthographic sphere. Graticule, rear dashes and the small area element
  // all use the same projected latitude/longitude coordinates.
  const tilt = Math.asin(0.27),
    rad = Math.PI / 180
  function project(lat, lon) {
    const a = lat * rad,
      b = lon * rad,
      x = cos(a) * sin(b),
      y = sin(a),
      z = cos(a) * cos(b)
    return [210 * x, 210 * (sin(tilt) * z - cos(tilt) * y), sin(tilt) * y + cos(tilt) * z]
  }
  function xy(v) {
    return round(v[0]) + ' ' + round(v[1])
  }
  function grid(fn, first, last) {
    let paths = ['', ''],
      side = -1
    for (let i = first; i <= last; i += 1) {
      const v = fn(i),
        near = +(v[2] >= 0)
      paths[near] += (near === side ? 'L' : 'M') + xy(v)
      side = near
    }
    for (const [i, d] of paths.entries()) {
      if (!d) continue
      const path = document.createElementNS(svgNS, 'path')
      path.setAttribute('d', d)
      $(i ? 'gridNear' : 'gridFar').append(path)
    }
  }
  for (const a of [-60, -30, 0, 30, 60]) grid((lon) => project(a, lon), -180, 180)
  for (let l = -158; l < 202; l += 45) grid((lat) => project(lat, l), -90, 90)
  const points = []
  for (let j = 0; j < 20; j++) points.push(project(-1, 42 + j))
  for (let j = 0; j < 20; j++) points.push(project(-1 + j, 62))
  for (let j = 0; j < 20; j++) points.push(project(19, 62 - j))
  for (let j = 0; j < 20; j++) points.push(project(19 - j, 42))
  attr('tile', { d: 'M' + points.map(xy).join('L') + 'Z' })
  attr('guide', { d: 'M' + xy(project(10, 52)) + 'L209 -64H256' })
  const dpath = (s, e, w) => {
    const dir = Math.sign(e - s),
      l = Math.abs(e - s),
      tip = Math.min(14.5, l * 0.44),
      elbow = e - dir * tip
    return ['M', s, -w, 'H', elbow, 'V', -tip * 0.59, 'L', e, 0, elbow, tip * 0.59, 'V', w, 'H', s, 'Z']
      .map((a) => (typeof a === 'number' ? round(a) : a))
      .join(' ')
  }
  // Project the advancing latitude onto the front hemisphere. Its edge follows
  // the same parallel as the wire grid, even near the back of the north pole.
  function capPath(progress) {
    if (progress <= 0) return 'M0 0Z'
    const lat = 90 - progress * (180 - tilt / rad),
      s = sin(lat * rad),
      ct = cos(tilt)
    if (s <= -ct + 0.00005) return 'M-211 -211H211V211H-211Z'
    const a = s >= ct ? 180 : Math.acos(-Math.tan(lat * rad) * Math.tan(tilt)) / rad
    const start = project(lat, -a),
      pts = [xy(start)]
    for (let i = 1; i <= 122; i++) pts.push(xy(project(lat, -a + (2 * a * i) / 122)))
    return 'M' + pts.join('L') + (s >= ct ? '' : 'A210 210 0 ' + (s < 0 ? '1' : '0') + ' 0 ' + pts[0]) + 'Z'
  }
  for (const el of root.querySelectorAll('#cut svg line')) {
    for (const [k, v] of Object.entries({
      x1: '16%',
      x2: '83%',
      y1: '100%',
      y2: '0%',
      pathLength: '1',
      'stroke-linecap': 'round',
      'stroke-width': '.062em',
      'stroke-dasharray': '1 1',
    }))
      el.setAttribute(k, v)
    el.style.stroke = '#b93419'
  }
  function diagram(t) {
    const first = t < K.sign,
      check = t >= K.check,
      sign = t >= K.sign && t < K.local
    const f = (a, d = 0.27) => ease(t, a, a + d)
    const grow = first ? ease(t, K.double, K.twice) : check ? ease(t, K.again, K.grown) : 1
    const radius = 105 * (1 + grow)
    const neg = sign && t >= K.negative
    const signed = t >= K.positive,
      symbol = !signed ? 'q' : neg ? '−' : '+'
    // In each fixed-radius explanation use the same vector scale. On the
    // quantitative final comparison the exact field length follows r^-2.
    const length = check ? 102 * (105 / radius) ** 2 : 57
    const showField = check
      ? 1
      : f(K.positive, 0.29) *
        (1 - f(K.negative - 0.17, 0.16) + f(K.negative, 0.165)) *
        (1 - f(K.local - 0.17, 0.17) + f(K.local, 0.17))
    const normal = f(K.normal, 0.7) * (1 - f(K.local - 0.2, 0.2))
    const selected = f(K.patch, 0.34) * (1 - f(K.sum + 0.24, 0.45))
    const light = f(K.wash, 1.87)
    const cover = light * (1 - f(K.reduce - 0.38, 0.38))
    const areaGlow =
      f(K.prop, 0.66) * (1 - f(K.product - 0.41, 0.41)) + 0.86 * f(K.big, 0.48) * (1 - f(K.both, 0.44))
    const fieldGlow =
      f(K.inverse, 0.52) * (1 - f(K.prop - 0.51, 0.51)) + f(K.small, 0.32) * (1 - f(K.big - 0.47, 0.47))
    attr('skin', { transform: 'scale(' + round(radius / 210) + ')' })
    attr('outline', { 'stroke-width': round((2.55 * 210) / radius) })
    fade($('skin'), first ? 0.21 + 0.79 * ease(t, K.sketch, K.sphere) : 1)
    fade($('ghost'), first || check ? clamp(grow * 3) * 0.84 : 0)
    attr('radius', { x2: round(first ? 31 + (radius - 31) * f(K.center, 0.92) : radius) })
    attr('tick', { transform: 'translate(' + round(radius) + ' 0)' })
    fade($('tick'), first ? f(K.center + 0.72) : 1)
    fade($('meter'), first ? f(K.center) * (1 - f(K.sign - 0.31, 0.3)) : f(K.sign + 0.08))
    attr('r', { x: round(radius * 0.215 - 26), y: round(-radius * 0.52 - 3) })
    set($('r'), first || check ? (grow > 0.995 ? '2r' : grow < 0.005 ? 'r' : '') : 'r')
    attr('ball', { fill: !signed ? '#304a83' : neg ? '#2858bf' : '#d25435' })
    $('q').classList.toggle('letter', !signed)
    attr('q', { y: !signed ? 6 : 10 })
    set($('q'), symbol)
    fade($('vectors'), showField)
    fade($('normal'), normal)
    fade($('patch'), selected)
    attr('washFront', { d: capPath(light) })
    fade($('wash'), Math.max(cover, areaGlow * 0.75))
    attr('vectors', { fill: fieldGlow > 0.09 ? '#174dcc' : '#2056bf' })
    const labelDistance = radius + (neg ? 32 : length * 0.57)
    attr('Elabel', {
      transform:
        'translate(' + round(-labelDistance * 0.707 - 37) + ' ' + round(-labelDistance * 0.707 + 39) + ')',
    })
    const path = dpath(radius, radius + (neg ? -1 : 1) * length, 2.48 + 0.87 * fieldGlow)
    for (const a of arrows) a.setAttribute('d', path)
    let legend = '真空中的点电荷'
    if (t >= K.center) legend = '以点电荷为球心'
    if (t >= K.sphere) legend = '半径为 r 的高斯球面'
    if (first && grow > 0.01) legend = '虚线表示原来的球面'
    if (sign) legend = !signed ? '球面的外法线沿半径向外' : neg ? '负电荷 · 电场向内' : '正电荷 · 电场向外'
    if (sign && t < K.normal) legend = '取半径为 r 的同心球面'
    if (t >= K.local) legend = '以正电荷为例'
    if (t >= K.patch && t < K.sum) legend = '绿色区域是一个面元'
    if (t >= K.sum && t < K.wash) legend = '同一半径，径向分量相同'
    if (t >= K.wash && t < K.reduce) legend = '把所有面元的面积加起来'
    if (t >= K.reduce && t < K.check)
      legend =
        t < K.prop
          ? '场强大小与半径平方成反比'
          : t < K.reveal
            ? '球面面积与半径平方成正比'
            : '总电通量与球面半径无关'
    if (check) legend = grow > 0.01 ? '虚线表示原来的球面' : '仍以同一个正电荷为例'
    if (t >= K.quarter) legend = '场强大小变为原来的 1/4'
    if (t >= K.big) legend = '绿色表示扩大后的球面'
    if (t >= K.both) legend = '虚线表示原来的球面'
    set($('figtext'), legend)
    $('art').setAttribute(
      'aria-label',
      legend + (signed && t >= K.local ? '。正电荷居中，电场沿半径向外。' : '')
    )
  }
  function drawOriginal(seconds) {
    const t = Math.max(0, Math.min(seconds, total))
    let i = 0
    while (i + 1 < pageSteps.length && pageSteps[i + 1][1] <= t) i++
    for (const [j, [id, a]] of pageSteps.entries())
      fade($(id), j === i ? (i === 0 ? 1 : 0.32 + 0.68 * ease(t, a, a + 0.22)) : 0)
    for (const n of entrances) n.style.opacity = ease(t, K[n.dataset.on], K[n.dataset.on] + 0.23)
    root.querySelector('#signs .positive').classList.toggle('current', t >= K.positive && t < K.negative)
    root.querySelector('#signs .negative').classList.toggle('current', t >= K.negative && t < K.local)
    const pull = ease(t, K.pull, K.pull + 1.07),
      arc = Math.sqrt(1 - (2 * pull - 1) ** 4)
    $('constant').style.transform = 'translate(' + round(-1.82 * pull) + 'em,' + round(-1.76 * arc) + 'em)'
    $('loop').style.transform = 'translate(' + round(1.76 * pull) + 'em,' + round(0.54 * arc) + 'em)'
    for (const id of ['loop', 'element']) $(id).style.color = t >= K.area ? 'var(--teal)' : 'inherit'
    const cut = ease(t, K.cancel, K.cancel + 0.37)
    for (const n of root.querySelectorAll('#cut svg line')) {
      n.setAttribute('stroke-dashoffset', round(1 - cut))
      n.style.opacity = Number(cut > 0)
    }
    $('projected').style.color = t >= K.scalar ? 'var(--blue)' : 'inherit'
    $('smallarea').style.color = t >= K.times ? 'var(--teal)' : 'inherit'
    const boost = ease(t, K.times, K.times + 0.48) * (1 - ease(t, K.ds, K.ds + 0.64))
    attr('tile', { 'stroke-width': round(2.65 + 3.2 * boost), 'fill-opacity': round(0.72 + 0.24 * boost) })
    diagram(t)
  }
  // A student can resize the Gaussian surface at fixed charge. Same projection
  // as the r -> 2r demonstration. A single scale for both signs keeps
  // inward arrows outside the visible marker at the minimum radius.
  function probeSphere(factor, sign) {
    const radius = 105 * factor,
      length = 64 / (factor * factor)
    for (const [id] of pageSteps) fade($(id), 0)
    for (const id of ['patch', 'normal', 'wash']) fade($(id), 0)
    for (const id of ['vectors', 'skin', 'meter', 'tick']) fade($(id), 1)
    fade($('ghost'), factor > 1.015 ? 0.82 : 0)
    attr('skin', { transform: 'scale(' + round(factor / 2) + ')' })
    attr('outline', { 'stroke-width': round((2.55 * 210) / radius) })
    attr('radius', { x2: radius })
    attr('tick', { transform: 'translate(' + radius + ' 0)' })
    attr('r', { x: round((radius + 29) * cos(67.5 * rad)), y: round(10 - (radius + 29) * sin(67.5 * rad)) })
    set($('r'), 'r')
    attr('ball', { fill: sign > 0 ? '#d25435' : '#2858bf' })
    $('q').classList.remove('letter')
    attr('q', { y: 10 })
    set($('q'), sign > 0 ? '+' : '−')
    attr('vectors', { fill: '#2056bf' })
    const dist = radius + length * 0.54
    attr('Elabel', {
      transform: 'translate(' + round(-dist * 0.707 - 37) + ' ' + round(-dist * 0.707 + 39) + ')',
    })
    const path = dpath(radius, radius + sign * length, 2.5)
    for (const a of arrows) a.setAttribute('d', path)
    const info = sign > 0 ? '正电荷，电场向外' : '负电荷，电场向内'
    set($('figtext'), info + '　·　r = ' + factor.toFixed(2) + ' r₀')
    $('art').setAttribute('aria-label', info + '。半径增大，场强按半径平方的反比减小。')
  }

  return { drawOriginal, probeSphere }
}
