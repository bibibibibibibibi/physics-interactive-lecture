import { solidAngleGeometry } from './solid-angle.js'

// The calculation and its geometry are shared by the two editions. A lecturer
// can select a physical configuration without seeking to a line of speech.
export function gaussFigures() {
  const blue = '#2558c8',
    teal = '#02796f',
    warm = '#ca482d',
    navy = '#1d3659',
    gray = '#536b8d',
    light = '#85a8dc',
    mint = '#47a398',
    stroke = '#acbdd8'
  const { cos, sin, PI, atan2, hypot, sqrt, abs, pow } = Math,
    deg = PI / 180,
    max = Math.max,
    min = Math.min
  const r = (n) => Math.round(n * 100) / 100,
    V = (x, y) => r(x) + ' ' + r(y),
    clamp = (v) => min(1, max(0, v))
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const defs =
    '<defs>' +
    '<radialGradient id="shell2" cx=".28" cy=".2" r=".83"><stop stop-color="#fff"/><stop offset=".48" stop-color="#e0edff"/><stop offset="1" stop-color="#a9c8fa"/></radialGradient>' +
    '<linearGradient id="sheet2" x2=".82" y2="1"><stop stop-color="#ffe9dc"/><stop offset=".49" stop-color="#fff9f3"/><stop offset="1" stop-color="#f5b699"/></linearGradient>' +
    '<linearGradient id="gaussian" x2=".1" y2="1"><stop stop-color="#58c9bd" stop-opacity=".34"/><stop offset=".54" stop-color="#d7f6f0" stop-opacity=".31"/><stop offset="1" stop-color="#099e98" stop-opacity=".4"/></linearGradient>' +
    '<linearGradient id="tube" x2=".08" y2="1"><stop stop-color="#efa989" stop-opacity=".6"/><stop offset=".48" stop-color="#fff6f3" stop-opacity=".7"/><stop offset="1" stop-color="#f28e6c" stop-opacity=".46"/></linearGradient>' +
    '<pattern id="particle" x="0" y="0" width="31" height="31" patternUnits="userSpaceOnUse"><path d="M11 15h9m-4.5-4.5v9" stroke="#be462f" stroke-width="1.8"/></pattern>' +
    '<radialGradient id="redDot" cx=".32" cy=".27" r=".72"><stop stop-color="#f98d61"/><stop offset=".7" stop-color="#d34b2b"/><stop offset="1" stop-color="#b63a21"/></radialGradient>' +
    '<radialGradient id="blueDot" cx=".32" cy=".27" r=".72"><stop stop-color="#74a7fa"/><stop offset=".7" stop-color="#2e63cd"/><stop offset="1" stop-color="#19449d"/></radialGradient>' +
    '</defs>'
  const g = (x, y, body, extra = '') =>
    '<g transform="translate(' + V(x, y) + ') ' + extra + '">' + body + '</g>'
  const opacity = (o, s) => '<g opacity="' + r(o) + '">' + s + '</g>'
  const line = (x, y, a, b, c = blue, w = 3, d = '') =>
    '<path d="M' +
    V(x, y) +
    'L' +
    V(a, b) +
    '" stroke="' +
    c +
    '" fill="none" stroke-width="' +
    w +
    '" stroke-linecap="round" stroke-dasharray="' +
    (d || 'none') +
    '"/>'
  const path = (d, c = blue, w = 3, fill = 'none', dash = '') =>
    '<path d="' +
    d +
    '" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" fill="' +
    fill +
    '" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="' +
    (dash || 'none') +
    '"/>'
  const ellipse = (x, y, a, b, c = blue, fill = 'none', w = 2.3, dash = '') =>
    '<ellipse cx="' +
    r(x) +
    '" cy="' +
    r(y) +
    '" rx="' +
    r(max(0, a)) +
    '" ry="' +
    r(max(0, b)) +
    '" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" fill="' +
    fill +
    '" stroke-dasharray="' +
    (dash || 'none') +
    '"/>'
  const circle = (x, y, a, c, fill, w, dash) => ellipse(x, y, a, a, c, fill, w, dash)
  const txt = (x, y, s, c = navy, z = 26, math = false, anchor = 'middle') =>
    '<text x="' +
    r(x) +
    '" y="' +
    r(y) +
    '" fill="' +
    c +
    '" font-size="' +
    z +
    '" class="' +
    (math ? 'mv' : 'sv') +
    '" text-anchor="' +
    anchor +
    '">' +
    s +
    '</text>'
  const arr = (x, y, a, b, c = blue, w = 3.6, tip = 14) => {
    const len = hypot(b - y, a - x)
    if (len < 2) return ''
    let l = min(tip, len * 0.49),
      d = atan2(b - y, a - x)
    return (
      line(x, y, a - l * 0.74 * cos(d), b - l * 0.74 * sin(d), c, w) +
      g(
        a,
        b,
        path('M0 0L' + V(-l, -l * 0.48) + 'L' + V(-l * 0.85, 0) + 'L' + V(-l, l * 0.48) + 'Z', c, 1, c),
        'rotate(' + r(d / deg) + ')'
      )
    )
  }
  const ball = (x, y, sign = 1, b = 26) =>
    g(
      x,
      y,
      circle(0, 0, b + 3, '#fff', '#fff', 2) +
        circle(0, 0, b, 'none', 'url(#' + (sign > 0 ? 'redDot' : 'blueDot') + ')', 0) +
        line(-0.43 * b, 0, 0.43 * b, 0, '#fff', max(2, 0.16 * b)) +
        (sign > 0 ? line(0, -0.43 * b, 0, 0.43 * b, '#fff', max(2, 0.16 * b)) : '')
    )
  const cross = (x, y, b = 9, c = warm, neg = false) =>
    line(x - b, y, x + b, y, c, 2.6) + (neg ? '' : line(x, y - b, x, y + b, c, 2.6))
  const curve = (f, N = 125, start = 0, end = 1) =>
    'M' + Array.from({ length: N + 1 }, (_, i) => V(...f(start + ((end - start) * i) / N))).join('L')
  const polar = (R, d) => [R * cos(d), R * sin(d)]
  function surface(R = 177) {
    let s = circle(0, 0, R, '#6795d3', 'url(#shell2)', 2.7)
    for (let j = -2; j <= 2; j++) {
      const angle = (PI * j) / 6,
        k = R * cos(angle),
        b = R * sin(angle) * 0.965
      s += opacity(0.5, ellipse(0, b, k, k * 0.263, '#8baddd', 'none', 1.65, '5 6'))
      s += path(
        curve((t) => [k * cos(t), b + k * 0.263 * sin(t)], 48, 0, PI),
        '#79a2db',
        1.72
      )
    }
    for (let j = -1; j <= 1; j++) {
      s += path(
        curve(
          (t) => [
            R * sin(t) * sin((j * PI) / 4),
            R * (cos(t) * 0.965 + sin(t) * 0.263 * cos((j * PI) / 4)),
          ],
          60,
          -0.1,
          PI + 0.1
        ),
        '#7da4d8',
        1.64
      )
    }
    return s
  }
  function chargePosition(f, show = true, directionsOnly = false) {
    const R = 163,
      x = f * R
    let s = opacity(0.72, surface(R))
    s += line(-R - 32, 0, R + 32, 0, gray, 1.6, '4 6')
    if (abs(x) > 33) s += circle(0, 0, 3.6, navy, navy) + txt(0, 32, 'O', navy, 24, true)
    if (show) {
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6,
          [A, B] = polar(R, a),
          dx = A - x,
          dy = B,
          d = hypot(dx, dy)
        if (d < 20) continue
        const ratio = min(1, Math.max(0.12, abs(1 - f) ** 2 * 2.68))
        const l = (38 * R * R * ratio) / (d * d)
        const q = directionsOnly ? 40 : min(l, 112)
        s += arr(A, B, A + (q * dx) / d, B + (q * dy) / d, blue, 3.1, 13)
      }
    }
    // The schematic charge must not obscure the surface as it crosses.
    const marker = directionsOnly ? min(24, max(10, abs(x - R) - 6)) : 24
    return g(-29, -18, s + ball(x, 0, 1, marker))
  }
  // Curves are integrated from the superposed field of two equal opposite
  // 3-D point charges, in the section through both charges.
  const lines = []
  for (let a of [-142, -118, -95, -74, -54, -34, -16, 0, 16, 34, 54, 74, 95, 118, 142]) {
    let x = -135 + 25 * cos(a * deg),
      y = 25 * sin(a * deg),
      pts = [[x, y]]
    const field = (x, y) => {
      let x1 = x + 135,
        x2 = x - 135,
        L = hypot(x1, y) ** 3,
        R = hypot(x2, y) ** 3
      let u = x1 / L - x2 / R,
        v = y / L - y / R,
        len = hypot(u, v)
      return [u / len, v / len]
    }
    for (let i = 0; i < 600 && abs(x) < 286 && abs(y) < 208 && hypot(x - 135, y) > 24; i++) {
      const [dx, dy] = field(x, y),
        [u, v] = field(x + dx, y + dy)
      x += u * 2.2
      y += v * 2.2
      pts.push([x, y])
    }
    lines.push({ a, pts, d: 'M' + pts.map((p) => V(...p)).join('L') })
    if (pts.at(-1)[0] < -0.01) {
      const other = pts
        .slice()
        .reverse()
        .map(([x, y]) => [-x, y])
      lines.push({ a, pts: other, d: 'M' + other.map((p) => V(...p)).join('L') })
    }
  }
  function dipole(mode, frac = 1) {
    let s = ''
    if (mode === 'question') {
      const axis = line(-135, 0, 135, 0, gray, 1.8, '7 6') + circle(0, 0, 6, 'white', navy, 2.5)
      const outline = ellipse(0, 0, 239, 145, teal, '#6cbaaf0b', 3.6, '11 6')
      return g(0, -25, outline + axis + ball(-135, 0, 1, 24) + ball(135, 0, -1, 24))
    }
    const midpoint = mode === 'midpoint'
    for (const e of lines) {
      const { a, pts, d } = e
      if (midpoint && a === 0) {
        // At the midpoint the two fields both point towards the negative charge.
        s += path(d, blue, 2.4) + arr(0, 0, 73, 0, navy, 4.8, 17) + circle(0, 0, 6, 'white', navy, 2)
        continue
      }
      const active = a === -74,
        k = Math.floor((pts.length - 1) * 0.55),
        p = pts[k],
        u = pts[k + 1]
      let alpha = mode === 'tangent' || mode === 'cross' ? (active ? 1 : 0.29) : 0.85
      const color = active && mode === 'tangent' ? blue : '#5180cf',
        v = atan2(u[1] - p[1], u[0] - p[0])
      s += opacity(
        alpha,
        path(d, color, active ? 3.2 : 2.4) +
          arr(...p, p[0] + 20 * cos(v), p[1] + 20 * sin(v), color, 2.4, 11)
      )
      if (active && (mode === 'tangent' || mode === 'cross')) {
        const index = Math.round((pts.length - 1) * (0.21 + 0.2 * frac)),
          [x, y] = pts[index],
          [X, Y] = pts[index + 1],
          A = atan2(Y - y, X - x)
        s +=
          line(x - 64 * cos(A), y - 64 * sin(A), x, y, teal, 2.4, '7 6') +
          arr(x, y, x + 101 * cos(A), y + 101 * sin(A), teal, 4.1, 16)
        s +=
          circle(x, y, 7, 'white', teal, 2.5) +
          txt(x - 15, y + 36, 'P', navy, 27, true) +
          txt(x + 102 * cos(A) + 10, y + 101 * sin(A) - 12, 'E', teal, 30, true)
      }
    }
    if (mode === 'linesOnly') return s
    if (mode === 'density')
      s += ellipse(-78, 0, 15, 58, teal, '#00816d0d', 3) + ellipse(20, 0, 15, 58, teal, '#00816d0d', 3)
    if (mode === 'closed' || midpoint) s += ellipse(0, 0, 239, 145, teal, '#6cbaaf0b', 3.6, '11 6')
    return g(0, -25, s + ball(-135, 0, 1, 24) + ball(135, 0, -1, 24))
  }
  function flux(angle, projection = false, curved = false, teaching = false) {
    const a = -angle * deg,
      A = 169,
      dx = -sin(a),
      dy = cos(a),
      nx = cos(a),
      ny = sin(a)
    let s = ''
    for (let i = -3; i <= 3; i++) s += opacity(0.76, arr(-261, i * 53, 270, i * 53, '#4d79ca', 2.6, 14))
    s += txt(-235, -181, 'E', blue, 30, true)
    if (curved) {
      for (let j = -3; j <= 3; j++) {
        const t = 0.365 * j,
          b = atan2(-sin(t), 1.5 * cos(t)),
          x = 110 * cos(t) - 37,
          y = 176 * sin(t)
        s += arr(x, y, x + 57 * cos(b), y - 57 * sin(b), teal, 3.2, 12)
      }
      s += path(
        curve((t) => [110 * cos(t) - 37, 176 * sin(t)], 80, -1.26, 1.26),
        teal,
        6
      )
      return g(0, -20, s)
    }
    if (projection) {
      s +=
        line(-A * dx, -A * dy, -184, -A * dy, gray, 2.3, '7 7') +
        line(A * dx, A * dy, -184, A * dy, gray, 2.3, '7 7')
      s += line(-184, -A * dy, -184, A * dy, warm, 7) + txt(-196, teaching ? 85 : 22, '投影', warm, 23, false, 'end')
    }
    s += g(
      0,
      0,
      ellipse(0, 0, 32, A, teal, 'url(#gaussian)', 3.5) + line(0, -A, 0, A, teal, 3.7),
      'rotate(' + -angle + ')'
    )
    const length = teaching ? 159 : 192, offset = teaching ? 189 : 217
    s += arr(0, 0, length * nx, length * ny, teal, 4.4) + txt(offset * nx, offset * ny + 5, 'n̂', teal, 30, true)
    if (angle > 13)
      s +=
        path(
          curve((t) => polar(69, t), 26, a, 0),
          warm,
          3.3
        ) + txt(97 * cos(a / 2), 97 * sin(a / 2) + 8, 'θ', warm, 32, true)
    s += circle(0, 0, 5, navy, 'white', 2.7)
    return g(0, -11, s)
  }
  function box(n, reverse = false, side = 1) {
    let s = ''
    for (let j = -2; j <= 2; j++) s += arr(-264, j * 61, 267, j * 61, blue, 2.9, 16)
    if (n === 0) {
      return g(
        0,
        -14,
        s +
          ellipse(0, 0, 40, 182, teal, 'url(#gaussian)', 3) +
          arr(0, -28, reverse ? -144 : 144, -28, teal, 4.3) +
          txt(reverse ? -145 : 145, -60, 'n̂', teal, 29, true)
      )
    }
    const field = s
    s = ''
    const face = (x, c) =>
      path(
        'M' + V(x - 22, -107) + 'l44 -52v266l-44 52Z',
        c,
        c === gray ? 2 : 3,
        c === gray ? '#6685b828' : c + '28'
      )
    s +=
      path('M-154 -107H111L155 -159H-110Z', stroke, 2, '#97b6de2e') +
      path('M-154 159H111L155 107H-110Z', stroke, 2, '#97b6de21')
    s +=
      face(-132, warm) +
      face(133, teal) +
      line(-154, -107, -154, 159, gray, 2) +
      line(111, -107, 111, 159, gray, 2) +
      line(-154, -107, 111, -107, gray, 2) +
      line(-154, 159, 111, 159, gray, 2)
    if (side !== 1) {
      // Change the faces, leaving normals at unit length and labels legible.
      s = g(0, 0, s, 'scale(' + side + ')')
      for (const sign of [-1, 1]) {
        const a = sign * (sign < 0 ? 132 : 133) * side, color = sign < 0 ? warm : teal
        s += arr(a, -31, a + sign * 102, -31, color, 3.9)
        s += txt(a + sign * 84, -53, 'n̂', color, 29, true)
        if (n === 1) s += arr(0, sign * 139 * side, 0, sign * (139 * side + 77), teal, 3.8)
        else s += txt(sign * (133 * side + 14), 159 * side + 42, sign < 0 ? '穿入  −' : '穿出  +', color, 25)
      }
      return g(0, -28, field + s)
    }
    s +=
      arr(-132, -31, -234, -31, warm, 3.9) +
      arr(133, -31, 235, -31, teal, 3.9) +
      txt(-217, -53, 'n̂', warm, 29, true) +
      txt(217, -53, 'n̂', teal, 29, true)
    if (n === 1) s += arr(0, 139, 0, 216, teal, 3.8) + arr(0, -139, 0, -216, teal, 3.8)
    if (n >= 2) s += txt(-146, 201, '穿入  −', warm, 25) + txt(147, 201, '穿出  +', teal, 25)
    return g(0, -28, field + s)
  }
  function angleCone(degrees, distance, showProjection = true) {
    const geo = solidAngleGeometry(degrees, distance)
    const { r: dx, theta, radius, reference, c, s, alpha, beta, view, rim, onSphere } = geo
    const edge = (u) => view(rim(u))
    const cap = (u) => view(onSphere(rim(u)))
    const top = edge(alpha),
      bottom = edge(beta)
    const x0 = -248
    let art = ''
    // Use the same 3-D boundary for the disk, both silhouette rays and
    // their radial projection on the reference sphere.
    if (c > 0) {
      const outer = curve(edge, 84, alpha, beta)
      art += path(outer + 'L0 0Z', 'none', 0, '#629bfa29')
      for (const u of [0.5, 1.15, 1.92, 2.62]) {
        art += line(0, 0, ...edge(u), '#aac6ed', 1.1)
      }
      art += line(0, 0, ...top, '#5785cc', 2.5) + line(0, 0, ...bottom, '#5785cc', 2.5)
    }
    art += path(
      curve((u) => polar(reference, u), 72, -1.27, 1.27),
      '#6795d9',
      2.2,
      'none',
      '5 6'
    )
    art += line(0, 0, dx + 140, 0, gray, 1.9, '8 7')
    if (c > 0) {
      art += path(curve(cap, 120, 0, 2 * PI) + 'Z', blue, 2.6, '#6496f2aa')
      art += path(curve(edge, 128, 0, 2 * PI) + 'Z', teal, 3.6, 'url(#gaussian)')
      art += line(...edge(0), ...edge(PI), teal, 2.1)
    } else {
      art += path(curve(cap, 80, 0, 2 * PI), blue, 4)
      const half = hypot(radius, edge(PI / 2)[0] - dx)
      art += line(dx - half, 0, dx + half, 0, teal, 5)
    }
    art += circle(0, 0, 6, navy, navy) + txt(-25, 10, 'O', navy, 31, true)
    art += arr(dx, 0, dx + 101 * c, 101 * s, teal, 4.2, 15) + circle(dx, 0, 4, teal, teal)
    art += txt(dx + 124 * c, 124 * s + 8, 'n̂', teal, 32, true)
    if (degrees > 0) {
      art += path(
        curve((u) => [dx + 61 * cos(u), 61 * sin(u)], 32, 0, theta),
        warm,
        3.3
      )
      if (degrees >= 30) art += txt(dx + 91 * cos(theta / 2), 91 * sin(theta / 2) + 9, 'θ', warm, 31, true)
    }
    const [u, v] = cap(0)
    art += path('M' + V(u, v - 4) + 'L' + V(94, -117) + 'H50', blue, 1.9)
    art += txt(41, -108, c === 0 ? 'dΩ = 0' : 'dΩ', blue, 32, true, 'end')
    const [a, b] = edge(0)
    art += path('M' + V(a, b - 4) + 'L' + V(a, -117) + 'h24', teal, 1.9)
    art += txt(a + 33, -108, 'dS', teal, 32, true, 'start')
    // A dimension line avoids confusing the distance with a bounding ray.
    art +=
      line(0, 20, 0, 162, stroke, 1.7, '4 6') +
      line(dx, max(20, radius * c + 9), dx, 162, stroke, 1.7, '4 6')
    art += txt(33, 109, '单位球面', blue, 22)
    art += arr(dx / 2 - 26, 154, 0, 154, gray, 2, 11) + arr(dx / 2 + 26, 154, dx, 154, gray, 2, 11)
    art += txt(dx / 2, 163, 'r', navy, 32, true)
    // The lower view compares the two areas head on at a common scale.
    const H = 54,
      foot = H * c
    let strip = circle(-185, 0, H, teal, 'url(#gaussian)', 3.2)
    strip += line(-185 - H, 0, -185 + H, 0, gray, 1.8, '5 4')
    strip += line(-185, -H, -185, H, teal, 2.8)
    strip += txt(0, -13, '沿视线投影', gray, 24) + arr(-82, 12, 82, 12, gray, 2.4, 12)
    strip += circle(185, 0, H, '#a7c1ec', 'none', 2, '6 6')
    strip +=
      foot > 0 ? ellipse(185, 0, H, foot, blue, '#88adfa54', 3.3) : line(185 - H, 0, 185 + H, 0, blue, 4)
    if (foot > 0) {
      strip += line(185 - H, 0, 185 + H, 0, gray, 1.8, '5 4')
      strip += line(185, -foot, 185, foot, blue, 2.8)
    }
    strip +=
      txt(-185, 96, 'dS', teal, 29, true) +
      txt(
        185,
        96,
        'dS <tspan font-family="KaTeX_Main, serif" font-style="normal">cos</tspan> θ',
        blue,
        29,
        true
      )
    return g(x0, -111, art) + (showProjection ? g(0, 139, strip) : '')
  }

  function closedShape(distortion = 1, mode = 'paired', asPoint = true, progress = 1) {
    const R = 155,
      f = distortion
    const edge = (a) =>
      polar(R * (1 + f * (0.18 * cos(2 * a - 0.74) + 0.13 * sin(3 * a + 0.45) - 0.04 * cos(a))), a)
    const boundary = curve(edge, 200, 0, 2 * PI) + 'Z'
    let s = path(boundary, '#658ed2', 3, 'url(#shell2)')
    s += opacity(
      0.46,
      path(
        curve(
          (t) => {
            const [x, y] = edge(t)
            return [x, y * 0.27]
          },
          110,
          0,
          2 * PI
        ),
        '#577eba',
        2,
        'none',
        '7 6'
      )
    )
    if (mode === 'pair' || mode === 'external') {
      // Rays at exactly the same angle are used on both sides of the surface.
      const x0 = -271,
        y0 = 4
      const direction = -0.08,
        delta = 0.119
      s += path(
        'M' +
          V(x0, y0) +
          'L' +
          V(237, y0 + 508 * Math.tan(direction - delta)) +
          'L' +
          V(237, y0 + 508 * Math.tan(direction + delta)) +
          'Z',
        '#7b9cca',
        1.9,
        '#5489d023'
      )
      for (const a of [direction - delta, direction, direction + delta])
        s += arr(x0, y0, 237, y0 + 508 * Math.tan(a), blue, a === direction ? 3.4 : 1.9)
      let near = null,
        far = null
      for (let i = 0; i < 600; i++) {
        const a = (PI * 2 * i) / 600,
          [x, y] = edge(a),
          [X, Y] = edge(a + (2 * PI) / 600)
        const u = y - y0 - (x - x0) * Math.tan(direction),
          v = Y - y0 - (X - x0) * Math.tan(direction)
        if (u * v <= 0) {
          if (x < 0) near = [x, y]
          else far = [x, y]
        }
      }
      for (let [point, side, color] of [
        [near, -1, warm],
        [far, 1, teal],
      ]) {
        if (!point) continue
        const [x, y] = point
        s +=
          circle(x, y, 6, '#fff', color, 2) +
          txt(x + side * 2, y + 78, side < 0 ? '穿入  −' : '穿出  +', color, 23)
      }
      s += asPoint ? ball(x0, y0, 1, 21) : circle(x0, y0, 6, navy, navy) + txt(x0, 39, 'O', navy, 26, true)
      return g(20, -18, s)
    }
    if (mode === 'inside' || mode === 'angles') {
      s += many(14, (i) => {
        let theta = (2 * PI * i) / 14,
          [x, y] = edge(theta)
        return opacity(clamp(progress * 3 - i / 7), arr(0, 0, x * 1.22, y * 1.22, blue, 2.7, 13))
      })
    }
    if (mode === 'patch' || mode === 'distance' || mode === 'probe') {
      let t = -0.71,
        [x, y] = edge(t),
        dt = 0.0002,
        [X, Y] = edge(t + dt)
      let vx = (Y - y) / hypot(X - x, Y - y),
        vy = -(X - x) / hypot(X - x, Y - y)
      const mask = 'M0 0L' + V(...edge(t - 0.113)) + 'L' + V(...edge(t + 0.113)) + 'Z'
      s += path(mask, light, 1.3, '#54b6b842') + path(curve(edge, 25, t - 0.119, t + 0.119), teal, 8)
      s +=
        line(0, 0, x, y, blue, 3.3) +
        txt(x * 0.46 - 15, y * 0.48 - 18, mode === 'distance' ? 'r₁' : 'r', blue, 30, true)
      if (mode === 'distance') {
        const [u, v] = edge(0.69)
        s += line(0, 0, u, v, navy, 2.8, '7 5') + txt(u * 0.6 - 21, v * 0.6 + 28, 'r₂', navy, 27, true)
      } else {
        s +=
          arr(x, y, x + 108 * cos(t), y + 108 * sin(t), blue, 3.6) +
          txt(x + 127 * cos(t) + (mode === 'probe' ? 14 : 0), y + 127 * sin(t) + 9, 'E', blue, 27, true)
        s +=
          arr(x, y, x + (mode === 'probe' ? 78 : 108) * vx, y + (mode === 'probe' ? 78 : 108) * vy, teal, 3.6) +
          txt(x + 129 * vx - (mode === 'probe' ? 14 : 0), y + 129 * vy + (mode === 'probe' ? -10 : 5), 'n̂', teal, 27, true)
        const b = atan2(vy, vx),
          m = (t + b) / 2
        if (abs(t - b) > 0.17)
          s +=
            path(
              curve((h) => [x + 50 * cos(h), y + 50 * sin(h)], 24, t, b),
              warm,
              2.6
            ) + txt(x + 78 * cos(m), y + 78 * sin(m) + 6, 'θ', warm, 24, true)
        s += txt(x + 16, y + 42, 'dS', teal, 24, true)
      }
    }
    if (mode === 'many' || mode === 'pairCharges') {
      s += ball(-76, -21, 1, 23) + ball(55, 15, -1, 23)
      if (mode === 'many')
        s += ball(-20, 84, 1, 22) + ball(244 - 22 * progress, -86, 1, 22) + txt(229, -128, '面外', gray, 22)
    } else {
      s += asPoint ? ball(0, 0, 1, 22) : circle(0, 0, 6, navy, navy) + txt(-17, 31, 'O', navy, 26, true)
    }
    return g(-5, -17, s)
  }
  function chart(kind, f, style = 'one', trace = false) {
    // Scale both axes to surface values, avoiding a fake continuous jump at r = R.
    const teaching = style === 'teaching'
    const solid = kind === 'solid' || kind === 'rod',
      k = kind === 'rod' || kind === 'pipe' ? 1 : 2
    const yAt = (v) => (v < 1 ? (solid ? v : 0) : v ** -k)
    const xAt = (v) => -215 + 205 * v,
      Y = (h) => 135 - 265 * h
    let body = ''
    for (let j = 1; j <= 4; j++) body += line(-215, Y(j / 4), 223, Y(j / 4), '#c3d3eb', 1.6, '4 7')
    body += line(-10, 135, -10, -170, '#829fc6', 2.3, '6 6')
    body +=
      arr(-215, 135, 256, 135, gray, 2.5) +
      arr(-215, 135, -215, -201, gray, 2.5) +
      txt(teaching ? 237 : 238, teaching ? 116 : 172, 'r / R', navy, teaching ? 29 : 26, true) +
      txt(-207, -222, 'E / E₀', navy, teaching ? 29 : 26, true)
    body +=
      txt(-237, 144, '0', gray, 23) +
      txt(-10, 172, '1', gray, 24) +
      txt(195, 172, '2', gray, 24) +
      txt(-239, Y(1) + 7, '1', gray, 24)
    if (style === 'compare') {
      body +=
        path(
          curve((v) => [xAt(v), Y(1)], 2, 0.1, 2.1),
          teal,
          4.6
        ) +
        path(
          curve((v) => [xAt(v), Y(1 / v)], 64, 1, 2.1),
          blue,
          4.7
        )
      body += txt(139, -148, '平面', teal, 23) + txt(149, 58, '柱壳外', blue, 23)
    } else {
      // Trace each analytic branch separately so a shell never acquires a
      // fictitious vertical segment, even during the first reveal.
      const end = trace ? f : teaching ? 2 : 2.13
      const inner = min(1, end)
      if (end > 1) body += path(curve((v) => [xAt(v), Y(v ** -k)], 96, 1, end), blue, 4.8)
      if (inner > 0) body += line(-215, 135, xAt(inner), Y(solid ? inner : 0), teal, 5)
      if (style === 'spheres')
        body +=
          line(-215, 135, -10, 135, warm, 5) +
          txt(-110, 108, '球壳', warm, 22) +
          txt(-148, -66, '实心球', teal, 23)
      if (!solid && end >= 1) body += circle(-10, 135, 6, teal, '#fff', 3) + circle(-10, -130, 6, blue, '#fff', 3)
      if (solid || abs(f - 1) > (teaching ? 0 : 0.016)) {
        const x = xAt(f),
          y = Y(yAt(f))
        if (teaching && f > 0 && y < 135) body += line(-215, y, x, y, warm, 1.8, '5 6')
        body += line(x, 135, x, y, teaching ? warm : gray, 2, '6 4') +
          circle(x, y, teaching ? 9 : 8, 'white', warm, 2.8)
      }
      if (style === 'one') body += txt(124, -150, 'E₀ 取表面外侧的场强', gray, 19)
    }
    return g(0, -5, body)
  }
  function sphereSection(solid, u, atCenter = false, teaching = false) {
    const R = 119,
      rad = R * u
    let s = circle(0, 0, R, '#d67551', solid ? '#ffe7de' : '#fff5f140', 3.4)
    if (solid) s += circle(0, 0, R - 3, 'none', 'url(#particle)', 0)
    else s += many(18, (i) => cross(...polar(R, (PI * 2 * i) / 18), 6))
    if (rad > 3) {
      s += circle(0, 0, rad, teal, '#20a9930f', 3.6, '9 6')
      if (teaching ? (solid || u > 1) && u > 0.12 : u > 1.025 || solid)
        s += many(10, (i) => {
          const a = (2 * PI * i) / 10,
            l = 48 * (u < 1 ? u : u ** -2)
          return arr(...polar(rad, a), ...polar(rad + l, a), blue, 3.2)
        })
    }
    if (atCenter) {
      s +=
        arr(-R + 13, 0, -7, 0, blue, 3.8) +
        arr(R - 13, 0, 7, 0, blue, 3.8) +
        ball(-R, 0, 1, 13) +
        ball(R, 0, 1, 13)
    } else {
      s += line(0, 0, ...polar(R, 2.44), warm, 2.2) + txt(-72, 32, 'R', warm, 26, true)
      if (u > 0.18)
        s +=
          line(0, 0, ...polar(rad, -0.92), teal, 2.5) +
          txt(rad * 0.43 + 15, -rad * 0.45, 'r', teal, 28, true)
    }
    s += circle(0, 0, 4, navy, navy) + txt(-14, -13, 'O', navy, 23, true)
    return g(0, -16, s)
  }
  function cylinder(solid, u, hi = 'side') {
    let s = '',
      R = 87,
      rad = u * R,
      L = 181,
      A = 0.28
    function tube(radius, c, fill, charged, shade = 1) {
      let q = ellipse(-L, 0, radius * A, radius, c, 'none', 2.4, charged ? '' : '6 6')
      q +=
        path('M' + V(-L, -radius) + 'H' + L + 'V' + r(radius) + 'H-' + L + 'Z', 'none', 0, fill) +
        line(-L, -radius, L, -radius, c, 2.4) +
        line(-L, radius, L, radius, c, 2.4)
      if (charged) q += many(8, (i) => cross(-156 + i * 43, -radius, 5) + cross(-156 + i * 43, radius, 5))
      q += ellipse(
        L,
        0,
        radius * A,
        radius,
        c,
        charged ? (solid ? 'url(#particle)' : '#fff7f1ab') : hi === 'caps' ? '#18998c4d' : '#c5f3ec30',
        charged ? 2.5 : 3.4,
        charged ? '' : '7 4'
      )
      return opacity(shade, q)
    }
    if (hi === 'question') s += tube(R, warm, 'url(#tube)', true)
    else if (rad < R) s += tube(R, warm, 'url(#tube)', true, 0.7) + tube(rad, teal, 'url(#gaussian)', false)
    else s += tube(rad, teal, 'url(#gaussian)', false) + tube(R, warm, 'url(#tube)', true, 0.79)
    s += line(-268, 0, 274, 0, gray, 1.9, '11 7')
    if ((rad > R || solid) && hi !== 'question') {
      for (let j = -1; j <= 1; j++) {
        let x = j * 105,
          l = min(58, 52 * (u < 1 ? u : 1 / u))
        for (let dir of [-1, 1]) s += arr(x, dir * rad, x, dir * (rad + l), blue, 3.5)
      }
    }
    s += line(-62, 0, -62, R, warm, 2.6) + txt(-79, R * 0.62, 'R', warm, 25, true)
    if (hi === 'question') return g(0, -18, s)
    s += line(33, 0, 33, -rad, teal, 3) + txt(49, -rad * 0.5, 'r', teal, 26, true)
    if (hi === 'caps')
      s +=
        arr(181, 33, 271, 33, teal, 3.5) +
        arr(-181, 33, -271, 33, teal, 3.5) +
        txt(262, 69, 'n̂', teal, 26, true) +
        arr(179, 94, 179, 130, blue, 3.2)
    else
      s +=
        line(-L, 212, L, 212, gray, 1.7) +
        line(-L, 204, -L, 220, gray, 2.1) +
        line(L, 204, L, 220, gray, 2.1) +
        txt(0, 222, 'ℓ', gray, 28, true)
    return g(0, -18, s)
  }
  function sheet(cx, b = 1, h = 192, wide = 48) {
    const c = b > 0 ? warm : blue
    let d = 'M' + V(cx - wide, -h + 30) + 'l' + 2 * wide + ' -60v' + 2 * h + 'l-' + 2 * wide + ' 60Z'
    let s = path(d, c, 2.5, b > 0 ? 'url(#sheet2)' : 'url(#shell2)')
    for (let i = -2; i <= 2; i++) s += cross(cx, i * h * 0.35, 7, c, b < 0)
    return s
  }
  function pillbox(n, h) {
    let s = '',
      B = 83
    const L = 125 + h * 52
    s += ellipse(-L, 0, 29, B, teal, '#c0e9db4d', 2.7)
    s += sheet(0)
    s +=
      path('M' + V(-L, -B) + 'H' + r(L) + 'V' + B + 'H-' + r(L) + 'Z', 'none', 0, 'url(#gaussian)') +
      line(-L, -B, L, -B, teal, 2.8) +
      line(-L, B, L, B, teal, 2.8) +
      ellipse(L, 0, 29, B, teal, '#9bddd75c', 3)
    s += ellipse(0, 0, 27, B, warm, '#ffb5914a', 2, '6 5')
    for (let dir of [-1, 1]) {
      for (let j = -2; j <= 2; j++) s += arr(dir * 45, j * 59, dir * 243, j * 59, blue, 2.8)
      if (n === 2)
        s += arr(dir * 76, -B, dir * 76, -166, teal, 3.9) + txt(dir * 77, -182, 'n̂', teal, 28, true)
      if (n >= 3)
        s +=
          arr(dir * L, 30, dir * (L + 70), 30, teal, 3.9) +
          txt(dir * (L + 104), 41, 'n̂', teal, 28, true) +
          txt(dir * (L + 24), -95, 'S', teal, 27, true)
    }
    if (n === 0)
      s =
        sheet(0) +
        many(
          5,
          (i) => arr(45, (i - 2) * 67, 236, (i - 2) * 67) + arr(-45, (i - 2) * 67, -236, (i - 2) * 67)
        )
    return g(0, -17, s)
  }
  function plates(n, showMiddleOnly = false, gap = 110) {
    let s = sheet(-gap, 1, 179, 28) + sheet(gap, -1, 179, 28)
    s += txt(-gap, -223, '+σ', warm, 28, true) + txt(gap, -223, '−σ', blue, 28, true)
    if (n > 0 && n < 4) {
      for (const j of [-1, 0, 1]) {
        const color = j === 0 ? 2 : 3,
          x = j * (211 + 0.5 * (gap - 110)),
          d1 = j < 0 ? -1 : 1,
          d2 = j > 0 ? -1 : 1
        let inner = ''
        for (let k = -1; k <= 1; k++)
          inner +=
            arr(x - 41 * d1, k * 102 - 19, x + 41 * d1, k * 102 - 19, warm, 3.8) +
            arr(x - 41 * d2, k * 102 + 19, x + 41 * d2, k * 102 + 19, blue, 3.8)
        if (!showMiddleOnly || n === color) s += opacity(n === 1 || n === color ? 1 : 0.18, inner)
      }
    } else if (n >= 4) {
      s += many(6, (i) => arr(-79, -125 + i * 51, 79, -125 + i * 51, teal, 3.5))
      if (n === 4) s += txt(-217, 10, 'E = 0', navy, 28, true) + txt(217, 10, 'E = 0', navy, 28, true)
      if (n === 5) {
        s +=
          line(-110, 220, 110, 220, gray, 2.2) +
          line(-110, 213, -110, 227, gray, 2) +
          line(110, 213, 110, 227, gray, 2) +
          txt(0, 230, 'd', gray, 29, true)
        s +=
          line(182, -181, 182, 181, gray, 2.2) +
          line(173, -181, 191, -181, gray, 2) +
          line(173, 181, 191, 181, gray, 2) +
          txt(215, 7, 'L', gray, 29, true)
      }
    }
    return g(0, -14, s)
  }
  function oil() {
    let s = ''
    for (let j = -1; j <= 1; j += 2) {
      s += line(-226, 156 * j, 226, 156 * j, j < 0 ? blue : warm, 7)
      for (let i = -4; i <= 4; i++) s += cross(i * 46, j * 180, 6.8, j < 0 ? blue : warm, j < 0)
    }
    for (let i = -2; i <= 2; i++) if (i) s += arr(i * 92, 132, i * 92, -132, '#8caee4', 2.7)
    s += arr(0, -20, 0, -124, teal, 4.2) + arr(0, 20, 0, 124, navy, 4.2) + ball(0, 0, 1, 21)
    s += txt(50, -85, '电力', teal, 23) + txt(101, 95, '重力与浮力的合力', navy, 22)
    return g(0, -14, s)
  }

  function fieldBox() {
    let s = surface(153)
    for (let j = -3; j <= 3; j++) s += arr(-249, j * 50, 252, j * 50, teal, 3, 15)
    return g(0, -15, s + txt(-215, -180, 'B', teal, 31, true))
  }
  function symmetry() {
    return (
      g(-190, 0, sphereSection(false, 1.4), 'scale(.48)') +
      g(0, 0, cylinder(false, 1.4), 'scale(.38)') +
      g(195, 0, pillbox(3, 0), 'scale(.37)') +
      txt(-193, 139, '球面', navy, 23) +
      txt(0, 139, '圆柱面', navy, 23) +
      txt(196, 139, '小药盒', navy, 23)
    )
  }
  function externalPoint(reveal, distance = 2) {
    const R = 168, x = distance * R
    const moved = distance < 1
    const point = (x) => circle(x, 0, 5.5, '#fff', navy, 2)
    const radius = polar(R, -2.16)
    let s = surface(R) + line(0, 0, ...radius, navy, 2.5) + txt(-72, -54, 'R', navy, 31, true)
    s += line(0, 0, moved ? R : x, 0, gray, 2.2, '7 7') + point(0) + txt(-29, 42, 'O', navy, 30, true)
    // Keep both arrows readable even when E and n point in the same
    // direction. The dashed leader anchors the parallel copy of n at P.
    if (reveal) {
      s += line(R, 0, R, 57, gray, 1.9, '4 5') +
        arr(R, 57, R + 94, 57, teal, 4.2, 16) + txt(R + 119, 63, 'n̂', teal, 31, true)
      if (distance !== 1) {
        const direction = moved ? 1 : -1
        s += arr(R, 0, R + 94 * direction, 0, blue, 4.2, 16) + txt(R + 86 * direction, -20, 'E', blue, 31, true)
      }
    }
    s += point(R) + txt(R - 20, 42, 'P', navy, 30, true)
    const size = min(21, max(10, abs(x - R) - 8))
    s += line(x, -size, x, -42, warm, 1.8, '4 5') + ball(x, 0, 1, size) + txt(x, -54, '+q', warm, 31, true)
    return g(-83, 0, s)
  }
  return {
    defs, externalPoint, chargePosition, dipole, flux, box, angleCone, closedShape, chart,
    sphereSection, cylinder, pillbox, plates, symmetry, fieldBox, oil,
    g, surface, circle, line, txt, navy, gray, clamp, r,
    arr, ellipse, ball, polar, blue, teal, warm,
    tangentPath: lines.find((entry) => entry.a === -74).pts,
  }
}

export function makeIllustrations(svg) {
  const {
    defs, chargePosition, dipole, flux, box, angleCone, closedShape, chart,
    sphereSection, cylinder, pillbox, plates, symmetry, fieldBox, oil,
    g, surface, circle, line, txt, navy, gray, clamp, r,
  } = gaussFigures()
  const { abs, cos } = Math
  const deg = Math.PI / 180
  const pictures = svg.querySelector('g')
  svg.insertAdjacentHTML('afterbegin', defs)
  let previous = ''
  return function render(p, n, f, phrase, manual = null, distance = 1) {
    const tween = (a = 0, b = 1) => {
      let v = clamp((f - a) / (b - a))
      return v * v * (3 - 2 * v)
    }
    let body = '',
      note = '',
      temp = 0,
      angle
    switch (p) {
      case 1:
        temp =
          manual != null
            ? manual
            : n === 0
              ? 0.36 * tween(0.53, 0.95)
              : n === 1
                ? phrase < 3
                  ? 0.36
                  : 1.47
                : 0.36
        body = chargePosition(temp, n > 0 || f > 0.17 || manual != null)
        note =
          manual != null
            ? temp > 1
              ? '电荷在球外'
              : abs(temp) < 0.01
                ? '电荷在球心'
                : '电荷在球内'
            : n === 1 && phrase === 3
              ? '再把电荷放到球外'
              : n === 0
                ? '球面位置固定'
                : '箭头表示球面各点的电场'
        break
      case 2:
        body =
          n === 4
            ? box(2)
            : dipole(
                ['tangent', 'density', 'start', 'cross', 'closed', 'closed'][n],
                n === 0 ? tween(0.03, 0.42) : 1
              )
        note = [
          '电场线上的一点 P',
          '同一截面上的电场线示意',
          '等量异号点电荷的电场线',
          '一个点只有一个电场方向',
          '闭合面上，穿出减穿入',
          '虚线表示一个闭合面',
        ][n]
        break
      case 3:
        angle =
          manual != null ? manual : [54 * tween(0.2, 0.76), 54, 54, 54, 54 + 36 * tween(0, 0.41), 0][n]
        body = flux(angle, manual != null || n === 3, n === 5 && manual == null)
        note =
          n === 5 && manual == null
            ? '曲面上每个面元的法线可以不同'
            : 'θ = ' +
              Math.round(angle) +
              '°     ·     cos θ = ' +
              (Math.abs(cos(angle * deg)) < 0.0001 ? 0 : cos(angle * deg)).toFixed(2)
        break
      case 4:
        body = box(n, n === 0 && phrase === 2)
        note = [
          '开曲面的法线可选',
          '绿色箭头表示外法线',
          '比较左右两面的外法线',
          '闭合面上逐面相加',
          '左面  −ES     右面  +ES',
          '净电通量为零，场强不为零',
        ][n]
        break
      case 5: {
        // 05-01: the two spoken observations have different controls.
        // Hold the tilt fixed during recession, then keep the distance fixed.
        const tilt = manual ?? (n === 0 ? 60 * tween(0.675, 0.955) : 60)
        const range =
          manual != null ? distance : n === 0 ? 1 + tween(0.35, 0.635) : n === 6 ? 1 + tween(0.07, 0.58) : 2
        body =
          manual != null || n < 2 || n === 6
            ? angleCone(tilt, range)
            : n === 2
              ? g(
                  0,
                  -20,
                  surface() +
                    circle(0, 0, 6, navy, navy) +
                    line(0, 0, 125, -125, navy, 2.8) +
                    txt(79, -42, 'r', navy, 30, true)
                )
              : n === 3 || (n === 4 && phrase === 0)
                ? closedShape(0.83, 'inside', false, n === 3 ? tween(0.02, 0.93) : 1)
                : closedShape(0.78, 'pair', false)
        note =
          manual != null
            ? 'θ = ' +
              tilt +
              '°　' +
              (tilt === 90 ? '投影面积为零' : '投影面积为原面积的 ' + r(100 * cos(tilt * deg)) + '%')
            : [
                phrase < 1
                  ? '从 O 看向同一面元'
                  : phrase === 1
                    ? '只增大距离，投影面积不变'
                    : '固定距离，再倾斜面元',
                'θ = 60°，投影面积减半',
                '球心看向所有方向',
                '从面内出发，净穿出一次',
                phrase === 0 ? '面内的总有向立体角为 4π' : '从面外出发，进出成对',
                '穿入为负，穿出为正',
                '距离加倍，立体角减为四分之一',
              ][n]
        break
      }
      case 6:
        body =
          n === 0
            ? closedShape(0.15, 'many')
            : n === 1
              ? closedShape(0.15, 'angles', true, tween(0.06, 0.88))
              : n === 2
                ? closedShape(tween(0.07, 0.72), 'inside')
                : n === 3
                  ? closedShape(0.83, 'pairCharges')
                  : n === 4
                    ? closedShape(0.83, 'many', true, tween(0.06, 0.7))
                    : chargePosition(0)
        note = [
          '先确定闭合面',
          '点电荷在闭合面内',
          '高斯面是假想的几何面',
          '面内净电荷为零',
          '面外的电荷不计入 Qᵢₙ',
          '先取最简单的球面',
        ][n]
        break
      case 8:
        body =
          n < 5
            ? closedShape(
                n === 0 ? tween(0.2, 0.7) : 1,
                ['distance', 'patch', 'patch', 'angles', 'inside'][n],
                true,
                n === 3 ? tween(0.0, 0.88) : 1
              )
            : n === 5
              ? closedShape(1, 'pair')
              : closedShape(1, 'many')
        note = [
          '同一电荷，不同距离',
          '电场与外法线一般不平行',
          '绿色标出的是一个面元',
          '把所有方向的贡献加起来',
          '面内，总有向立体角为 4π',
          '面外，总有向立体角为零',
          '只保留面内的电荷',
          '曲面的形状不决定净通量',
        ][n]
        break
      case 9:
        body =
          n === 0
            ? g(0, -19, surface() + txt(0, 29, '?', navy, 84))
            : n === 3
              ? fieldBox()
              : dipole(n === 1 && phrase >= 1 ? 'midpoint' : 'closed')
        note = [
          '里面一定没有电荷吗？',
          [
            '闭合面内有一对等量异号电荷',
            '电场线从正电荷指向负电荷',
            '两电荷对净电通量的贡献相抵',
            '在中点，两电荷产生的电场都向右',
          ][phrase],
          '这里用静电场举例',
          '匀强磁场穿过闭合面',
          '图示为电场，面内有一对异号电荷',
          '电荷存在，总量为零',
        ][n]
        break
      case 10:
        temp = manual != null ? manual : [0, 0.58, 0.58, 0, 1.42, 1.42, 0.5 + 1.37 * tween(0.05, 0.89)][n]
        body =
          n === 6 && manual == null
            ? chart('shell', temp)
            : sphereSection(false, temp, n === 3 && manual == null)
        note =
          manual != null
            ? temp < 1
              ? '壳内，场强为零'
              : '壳外，场强按平方反比减小'
            : [
                '橙色标出带电球壳',
                '绿虚线是壳内的高斯面',
                '同一球面上，径向分量相同',
                '对径面元的贡献一一抵消',
                '绿虚线已包围整个球壳',
                '蓝色表示离开正球壳的电场',
                '理想薄壳表面，场强不连续',
              ][n]
        break
      case 11:
        temp =
          manual != null
            ? manual
            : [0, 1.39, 0.61, 0.61, 0.06 + 0.93 * tween(0.1, 0.92), 1 + 1.06 * tween(0.07, 0.85)][n]
        body = n >= 4 && manual == null ? chart('solid', temp) : sphereSection(true, temp)
        note =
          manual != null
            ? temp < 1
              ? '球内，场强与半径成正比'
              : '球外，场强按平方反比减小'
            : [
                '球体截面，橙色表示正电荷',
                '面内包含全部电荷',
                '绿虚线以内的电荷才计入',
                '比较半径的三次方和平方',
                '球心处场强为零',
                '球面处连续，场强最大',
              ][n]
        break
      case 12:
        body =
          n === 5
            ? chart('pipe', 1.04 + tween(0.25, 0.87))
            : cylinder(false, n === 6 ? 0.58 : 1.52, n === 3 ? 'caps' : n === 0 ? 'question' : 'side')
        note = [
          '橙色表示薄圆柱壳',
          '绿色表示同轴高斯面',
          '侧面各点到轴线等距',
          '底面法线沿轴向',
          '长为 ℓ 的柱壳片段',
          '柱壳外按距离的一次方反比衰减',
          '高斯面落在柱壳内部',
        ][n]
        break
      case 13:
        body = pillbox(n, n === 6 ? tween(0.08, 0.76) : 0)
        note = [
          '橙色平面均匀带正电',
          '绿色表示高斯面',
          '电场平行于侧面',
          '电场和两端的外法线同向',
          '带电面在药盒内的面积为 S',
          '两端共同贡献 2ES',
          '改变底面间距不影响场强',
        ][n]
        break
      case 14:
        body = plates(n)
        note = [
          '左正右负，面电荷密度大小相等',
          '橙色来自正板，蓝色来自负板',
          '板间沿同一方向',
          '两侧分别抵消',
          '绿色箭头为合电场',
          '当 d 远小于 L，关注中央区域',
        ][n]
        break
      case 15:
        body = [
          () => sphereSection(false, 1.45),
          () => cylinder(false, 1.5),
          () => pillbox(3, 0),
          () => sphereSection(true, 0.7),
          () => closedShape(0.91, 'patch'),
          symmetry,
        ][n]()
        note = [
          '例如，球对称',
          '同轴圆柱的侧面和底面分开算',
          '两个底面的通量相加',
          '体电荷按包围的体积来算',
          '形状不规则时不能随便提出场强',
          '常用的三类高斯面',
        ][n]
        break
      case 16:
        body =
          n === 2 || n >= 4
            ? chart(
                'rod',
                n === 2 ? 1.07 + 0.98 * tween(0.04, 0.66) : n === 4 ? 0.23 + 0.66 * tween(0.02, 0.8) : 1
              )
            : cylinder(true, n === 3 ? 0.37 * (1 + tween(0.19, 0.84)) : 1.48, n === 0 ? 'question' : 'side')
        note = [
          '橙色代表均匀带电的实心圆柱',
          '包围全部横截面',
          '柱外，距离加倍，场强减半',
          '绿色圆柱只包围一部分电荷',
          '柱内，距离加倍，场强加倍',
          '两条曲线在 r = R 处相接',
        ][n]
        break
      case 17:
        body = [
          () => flux(52, false, true),
          () => chargePosition(0),
          () => chargePosition(phrase >= 3 ? 1.48 : 0.36 * tween(0.07, 0.3)),
          () => chargePosition(0.35),
          () => chart('solid', 0.71, 'spheres'),
          () => chart('pipe', 1.6, 'compare'),
          symmetry,
          oil,
        ][n]()
        note = [
          '逐个面元带符号相加',
          '电荷在球心',
          phrase >= 3 ? '球外，净通量为零' : '偏离球心，净通量不变',
          '局部场强与净通量不同',
          '比较两个球体内部的场强',
          '分别用各自的参考场强归一化',
          '从对称性出发',
          '以带正电的油滴为例',
        ][n]
        break
    }
    if (body + note === previous) return
    previous = body + note
    pictures.innerHTML = body + txt(0, 277, note, gray, 24)
    svg.setAttribute('aria-label', note)
  }
}
