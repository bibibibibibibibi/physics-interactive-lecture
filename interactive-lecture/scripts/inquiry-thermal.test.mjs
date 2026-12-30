// Independent checks of the displayed thermodynamics models. Pass quantities in
// the labelled instrument units and reconstruct work, probabilities and rates
// from the physical assumptions rather than reusing the implementation helpers.
import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { get, lessons, prepare, readings, snap } from './inquiry-test-kit.mjs'

const { PI, exp, log, sqrt, abs } = Math
const R = 8.314462618
const covered = new Set()

function close(observed, expected, tolerance = 2e-8) {
  assert.ok(Number.isFinite(observed) && abs(observed - expected) <= tolerance * Math.max(1, abs(expected)),
    `${observed} ≠ ${expected} (tolerance ${tolerance})`)
}

function vector(actual, expected, tolerance) {
  assert.equal(actual.length, expected.length)
  expected.forEach((x, i) => close(actual[i], x, tolerance))
}

// Independent midpoint quadrature. In particular, no Maxwell CDF, Simpson
// weights, polytropic power primitive or analytic coexistence area is imported.
function area(f, a, b, n = 16384) {
  const dx = (b - a) / n
  let sum = 0
  for (let i = 0; i < n; ++i) sum += f(a + (i + .5) * dx)
  return sum * dx
}

// Each worked calculation checks one particular output. Keep the meter
// assignment in the cases, separate from the implementation of lab.check.
const unitSuffix = new Map([
  ['', ''], ['个', ''], ['%', '\\%'], ['°C', '\\,{}^\\circ{\\rm C}'],
  ['μm', '\\,\\mu{\\rm m}'], ['μm²', '\\,\\mu{\\rm m}^2'],
  ['μL/s', '\\,\\mu{\\rm L/s}'], ['nm²', '\\,{\\rm nm}^2'],
  ...['kPa', 'Pa', 'K', 'W', 'J', 'J/K'].map(unit => [unit, '\\,{\\rm ' + unit + '}']),
])

function checkSubstitution(lab, x, meter) {
  const formula = lab.check(x)
  assert.doesNotMatch(formula, /NaN|Infinity|undefined|\$|¶|\bmeasure\b|texNumber/)
  katex.renderToString(formula, { throwOnError: true, strict: 'ignore', output: 'html' })
  // The expression on the right is the corresponding meter reading, with
  // units or a percent sign allowed after the final numeric result.
  const result = formula.split(/=|\\simeq|\\approx/).at(-1).trim()
  const actual = result.match(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:\s*\\times\s*10\^\{[+-]?\d+\})?/)?.[0]
  assert.ok(actual, formula)
  const value = Number(actual.replace(/\s*\\times\s*10\^\{([+-]?\d+)\}/, 'e$1'))
  const reading = lab.measure(x)[meter]
  const shown = Math.abs(reading) < 1e-10 ? 0 : Number(reading.toPrecision(5))
  assert.equal(value, shown, formula + ' vs. ' + lab.outputs[meter][0] + ' ' + shown)
  const suffix = result.slice(actual.length).replace(/\\mathrm\{([^}]+)\}/g, '{\\rm $1}')
  assert.equal(suffix, unitSuffix.get(lab.outputs[meter][1]), formula)
  return formula
}

function checkRecording(id, section) {
  const source = get(id)
  assert.equal(source.title.split(' ')[0], section.replace('.', '-'))
  const { lesson, recording } = prepare(id, source)
  const original = source.slides.at(-1)
  const revised = recording.slides.at(-1)
  // The same transfer task can be the student's first encounter with this
  // particular apparatus. It must include the constraints and must not
  // replace an existing question or interrupt the spoken explanation.
  assert.deepEqual(revised.interactions.slice(0, -1), original.interactions ?? [])
  const exit = revised.interactions.at(-1)
  assert.ok(exit.t >= source.subtitles.at(-1).end)
  assert.ok(exit.t < Math.min(source.duration, original.t_end))
  assert.ok(exit.q.endsWith(lesson.transfer.question))
  assert.ok(exit.q.length > lesson.transfer.question.length, 'missing stand-alone assumptions')
  assert.equal(exit.answer, lesson.transfer.answer)
  assert.deepEqual(exit.options, lesson.transfer.options)
  assert.deepEqual(exit.feedbackPerOption, lesson.transfer.reasons)
  const texts = [
    lesson.given, lesson.action, exit.q, ...lesson.predict.options, ...lesson.predict.reasons,
    ...exit.options, ...exit.feedbackPerOption, ...lesson.proof.map(([, , reason]) => reason),
  ]
  for (const text of texts) {
    const parts = text.split('$')
    assert.equal(parts.length % 2, 1, text)
    for (let i = 0; i < parts.length; i++) {
      if (i % 2) katex.renderToString(parts[i], { throwOnError: true, strict: 'ignore' })
      else assert.doesNotMatch(parts[i], /_|\\[a-zA-Z]+/, text)
    }
  }
  for (const [, eq] of lesson.proof) katex.renderToString(eq, { throwOnError: true, strict: 'ignore' })
}

function check(section, meter, prediction, transfer, verify) {
  const [c, s] = section.split('.')
  const id = `td-c0${c}-s0${s}`
  assert.ok(!covered.has(id), 'duplicate physics case: ' + id)
  covered.add(id)
  test(section + ' ' + lessons[id].topic, () => {
    const { lab, predict, transfer: revised } = lessons[id]
    checkRecording(id, section)
    assert.equal(predict.options[predict.answer], prediction)
    assert.equal(revised.options[revised.answer], transfer)
    const evaluate = x => lab.measure(x)
    const [lo, hi, step] = lab.range
    // Cover every selectable setting, including the two end stops. Rounded
    // construction avoids counting 0.1 + 0.2 as a second setting near 0.3.
    const intervals = Math.round((hi - lo) / step)
    close(lo + intervals * step, hi)
    const points = new Set(Array.from({ length: intervals + 1 }, (_, i) =>
      Number((lo + i * step).toPrecision(12))))
    for (const stop of lab.stops) assert.ok(points.has(stop), 'unreachable preset ' + stop)
    verify(evaluate, points)
    assert.equal(typeof lab.check, 'function')
    const formulas = new Set([...points].map(x => {
      assert.equal(snap(lab, x), x)
      assert.equal(readings(lab, x).length, lab.outputs.length)
      return checkSubstitution(lab, x, meter)
    }))
    assert.ok(formulas.size >= lab.stops.length, 'substitution must respond to the live instrument')
  })
}

check('1.1', 1, '还无法判断', '−3.2 W', (at, points) => {
  for (const x of points) vector(at(x), [40, (1 - x) * 60 + x * 20])
  const slope = (at(.75)[1] - at(.25)[1]) / .5
  close(-400 * 1e-4 * slope, 1.6)
  close(-400 * 2e-4 * -slope, -3.2)
})

check('1.2', 1, '要看中间的响应', '21.6 °C', (at, points) => {
  for (const t of points) {
    const [resistance, displayed, error] = at(t)
    close(displayed, (resistance - at(0)[0]) * 100 / (at(100)[0] - at(0)[0]))
    close(error, displayed - t)
    close(error, at(100 - t)[2])
  }
  vector(at(50), [119.95, 52.5, 2.5])
  close(at(20)[1], 21.6)
})

check('1.3', 0, '锁住的那筒', '保持不变', (at, points) => {
  for (const T of points) {
    const [p, V, slope] = at(T)
    close(p * 3 / T, 1)
    close(100 * V / T, 1)
    close(slope, p / T)
  }
  close((at(360)[0] - at(330)[0]) / 30, 1 / 3)
  // At fixed volume the isobaric expansion cancels the fractional compression.
  const slope = (expansion, compression) => expansion / compression
  close(slope(.006, .02), slope(.003, .01))
})

check('1.4', 2, '变为 2 倍', '√8 μm', (at, points) => {
  for (const n of points) {
    let paths = [0]
    for (let i = 0; i < n; ++i) paths = paths.flatMap(x => [x - .5, x + .5])
    const mean = paths.reduce((a, x) => a + x, 0) / paths.length
    const second = paths.reduce((a, x) => a + x * x, 0) / paths.length
    vector(at(n), [n * .25, mean, sqrt(second)])
  }
  const pairs = countDistribution(8, .5)
  close(sqrt(pairs.reduce((sum,p,k) => sum + p * (2*k - 8) ** 2, 0)), sqrt(8))
})

check('1.5', 2, '四分之一', '√2/2', (at, points) => {
  const mass = .028 / 6.02214076e23
  for (const theta of points) {
    const [normal, impulse, relative] = at(theta)
    const tangent = 500 * Math.sin(theta * PI / 180)
    close(normal * normal + tangent * tangent, 500 ** 2)
    close(impulse, (normal - (-normal)) * mass * 1e23)
    close(relative, 100 * normal * impulse / (500 * at(0)[1]))
  }
  close(at(60)[1] / at(0)[1], .5)
  close(at(60)[2], 25)
  close(at(90)[2], 0)
  // Match arrival rates, instead of carrying over the fixed-density pressure.
  const densityRatio = at(0)[0] / at(45)[0]
  close(at(45)[2], 50)
  close(at(45)[1] / at(0)[1], sqrt(2) / 2)
  close(densityRatio * at(45)[2] / 100, sqrt(2) / 2)
})

check('1.6', 2, '向外排斥', 'r = r₀，力为零', (at, points) => {
  const energy = x => (x ** -6 - 1) ** 2 - 1
  for (const x of points) {
    const h = 1e-6
    const slope = (energy(x + h) - energy(x - h)) / (2 * h)
    vector(at(x), [energy(x), slope, -slope])
    if (x !== 1) assert.ok(at(x)[0] + 1 > 0)
  }
  const [u, , force] = at(2 ** (-1 / 6))
  close(u, 0)
  assert.ok(force > 0)
  vector(at(1), [-1, 0, 0])
  close(at(1)[0] + 1, 0)
  assert.ok(at(.891)[0] + 1 > .99 && at(1.05)[2] < 0)
  assert.ok(at(1.2)[2] < 0)
})

// Enumerate finite state spaces, using a recurrence for the large count model.
function countDistribution(n, p) {
  let previous = [1]
  for (let i = 0; i < n; ++i) previous = Array.from({length: i + 2}, (_, k) =>
    (previous[k - 1] ?? 0) * p + (previous[k] ?? 0) * (1 - p))
  return previous
}
function meanAndVariance(probabilities) {
  const mean = probabilities.reduce((sum, p, k) => sum + k * p, 0)
  return [mean, probabilities.reduce((sum, p, k) => sum + (k - mean) ** 2 * p, 0)]
}

check('2.1', 2, '标准差加倍，相对涨落减半', '20%', (at, points) => {
  for (const n of points) {
    const [mean, variance] = meanAndVariance(countDistribution(n, .5))
    vector(at(n), [mean, sqrt(variance), 100 * sqrt(variance) / mean])
  }
  vector(at(100), [50, 5, 10])
  const [mean, variance] = meanAndVariance(countDistribution(100, .2))
  vector([mean, variance, 100 * sqrt(variance) / mean], [20, 16, 20])
  const [larger, spread] = meanAndVariance(countDistribution(400, .5))
  close(100 * sqrt(spread) / larger, 5)
})

check('2.2', 2, '1/4', '5/16', (at, points) => {
  for (const p of points) {
    const distribution = countDistribution(4, p)
    vector(at(p), [...meanAndVariance(distribution), 100 * distribution[3]])
  }
  close(at(.5)[2], 25)
  close(countDistribution(6, .5)[3], 5 / 16)
})

const speedPDF = u => 4 / sqrt(PI) * u * u * exp(-u * u)
check('2.3', 1, '增大', '只有期望数', (at, points) => {
  for (const b of points) {
    const prob = area(speedPDF, .5, b)
    const mean = area(u => u * speedPDF(u), .5, b) / prob
    vector(at(b), [100 * prob, 10000 * prob, mean], 1e-7)
    assert.ok(.5 < at(b)[2] && at(b)[2] < b)
  }
  assert.ok(at(2)[2] > at(1)[2])
  const count = area(u => 20000 * speedPDF(u), .5, 1)
  const total = area(u => 20000 * u * speedPDF(u), .5, 1)
  vector([count / 20000, count, total / count], [at(1)[0] / 100, 2 * at(1)[1], at(1)[2]])
  const lab = lessons['td-c02-s03'].lab
  const labels = lab.draw(lab.stops[0], false).props.children.map(n => n?.props?.children)
  assert.ok(labels.includes('窗口　0.5 到 ' + lab.stops[0]))
})

check('2.4', 2, '变大', '2πu', (at, points) => {
  for (const u of points) {
    const [densityRatio, normalizedSurface, speedDensity] = at(u)
    close(densityRatio, exp(-(u ** 2)))
    close(normalizedSurface * 4 * PI, 4 * PI * u * u)
    close(speedDensity, densityRatio / PI ** 1.5 * normalizedSurface * 4 * PI)
  }
  close(at(1)[2] / at(.5)[2], 4 * exp(-.75))
  for (const u of [.5, 1, 1.75]) {
    const h = 1e-5
    close(PI * ((u+h)**2 - (u-h)**2) / (2*h), 2 * PI * u)
  }
})

check('2.5', 1, '偏高', '乘 1/v', (at, points) => {
  const mean = area(u => u * speedPDF(u), 0, 9)
  for (const u of points) {
    const body = speedPDF(u)
    const beam = body * u / mean
    vector(at(u), [body, beam, beam - body])
  }
  assert.ok(at(1.225)[1] > at(1)[1] && at(1.225)[0] < at(1)[0])
  const normalization = area(u => at(u)[1] / u, 0, 9)
  for (const u of [.5, 1, 1.225, 2]) close(at(u)[1] / u / normalization, at(u)[0])
})

check('2.6', 2, '低于 50%', '16 km', (at, points) => {
  for (const z of points) {
    const [light, heavy, fraction] = at(z)
    close(log(50 / light) * 8, z)
    close(log(50 / heavy) * 4, z)
    close(fraction / (100 - fraction), heavy / light)
  }
  close(at(8)[2], 100 / (1 + Math.E))
  const ratioAfterHeating = z => exp(-z / 8) / exp(-z / 16)
  close(ratioAfterHeating(16), at(8)[1] / at(8)[0])
  assert.ok(ratioAfterHeating(8) > ratioAfterHeating(16))
})

check('2.7', 1, 'R', '6R', (at, points) => {
  for (const modes of points) {
    const [quadratic, cv, cp] = at(modes)
    close(quadratic, 3 + 2 + 2 * modes)
    close(2 * cv, quadratic)
    close(cp - cv, 1)
  }
  close(at(4)[1], 6.5)
  close(at(4)[1] - at(3)[1], 1)
  const translations = 3, rotations = 3
  const vibrations = 3 * 3 - translations - rotations
  close((translations + rotations) / 2 + vibrations, 6)
})

check('3.1', 1, '16 倍', '50 Pa', (at, points) => {
  for (const mm of points) {
    const radius = mm * .001
    const viscosity = .001
    const speed = r => 800 * (radius * radius - r * r) / (4 * viscosity * 1)
    const volumeRate = area(r => 2 * PI * r * speed(r), 0, radius)
    const average = volumeRate / (PI * radius * radius)
    vector(at(mm), [average * 100, volumeRate * 1e9, 1000 * average * 2 * radius / viscosity])
  }
  close(800 * at(.5)[1] / at(1)[1], 50)
})

check('3.2', 2, '偏大', '−8 μm，4 μm²', (at, points) => {
  for (const t of points) {
    const D = .5
    const density = x => exp(-((x - 2 * t) ** 2) / (4 * D * t)) / sqrt(4 * PI * D * t)
    const first = area(x => x * density(x), -50, 50)
    const second = area(x => x * x * density(x), -50, 50)
    vector(at(t), [first, second - first * first, second])
  }
  close(at(4)[2] / 8, 8.5)
  const reverse = x => exp(-((x + 2*4) ** 2) / (4*.5*4)) / sqrt(4*PI*.5*4)
  const mean = area(x => x * reverse(x), -50, 50)
  vector([mean, area(x => (x-mean)**2 * reverse(x), -50, 50)], [-8, 4])
})

check('3.3', 2, '60 °C', '120 W，52 °C', (at, points) => {
  for (const k of points) {
    const [resistance, ti, power] = at(k)
    close(power, .10 * (80 - ti) / .02)
    close(power, .10 * k * (ti - 20) / .02)
    close(power * resistance, ti - 20)
  }
  vector(at(.5), [.4, 60, 100])
  close(80 - at(.5)[2] * at(.5)[0], 40)
  // Solve for equal Fourier fluxes at a different pair of end temperatures.
  // The original instrument has fixed 80 °C and 20 °C ends.
  const steady = (hotK, coldK, section) => {
    const ti = (hotK * 100 + coldK * 28) / (hotK + coldK)
    const power = section * hotK * (100 - ti) / .02
    close(power, section * coldK * (ti - 28) / .02)
    return [power, ti]
  }
  vector(steady(1, .5, .10), [120, 76])
  vector(steady(.5, 1, .10), [120, 52])
  vector(steady(.5, 1, .20), [240, 52])
  const lab = lessons['td-c03-s03'].lab
  const labels = lab.draw(lab.stops[0], false).props.children.map(n => n?.props?.children)
  assert.ok(labels.includes('λ₂ = ' + lab.stops[0]))
})

check('3.4', 0, '4 倍', '3Z', (at, points) => {
  const n = 1e24
  for (const d of points) {
    const radius = .5 * d * 1e-9
    const sigma = PI * (2 * radius) ** 2
    const frequency = sigma * n * 500
    vector(at(d), [sigma * 1e18, frequency / 1e6, n * frequency / (2e30)])
  }
  close(at(.4)[1] / at(.2)[1], 4)
  // An A sweeps out a volume containing B targets, and vice versa.
  const nA = 3 * n, nB = n
  const sweptPerSecond = PI * ((.2e-9 + .4e-9) / 2)**2 * 500
  const perA = nB * sweptPerSecond, perB = nA * sweptPerSecond
  close(perB / perA, 3)
  close(nA * perA, nB * perB)
})

check('3.5', 0, '36.8%', '约 8.2%', (at, points) => {
  for (const x of points) {
    const collided = area(d => .5 * exp(-d / 2), 0, x)
    const survive = 1 - collided
    vector(at(x), [100 * survive, 10000 * survive, 100 * collided], 1e-6)
  }
  const conditional = 1 - area(d => .5 * exp(-d / 2), 4, 9) / (at(4)[0] / 100)
  close(at(9)[1] / at(4)[1], conditional)
  assert.deepEqual([at(9)[0], at(4)[0], 100*conditional].map(x => x.toFixed(1)), ['1.1', '13.5', '8.2'])
})

check('3.6', 0, '自扩散系数', '2.5 倍', (at, points) => {
  for (const pressure of points) {
    const [diffusion, eta, conductivity] = at(pressure)
    close(diffusion * pressure, 1)
    close(eta, diffusion * pressure)
    close(conductivity, 1)
  }
  const density = pressure => pressure * .028 / (R * 300)
  close((at(.4)[1] / density(40000)) / (at(1)[1] / density(100000)), 2.5)
})

check('3.7', 1, '窄缝', '7 kPa', (at, points) => {
  for (const p of points) {
    const [microns, narrow, wide] = at(p)
    close(microns * 1000 * p, 70 * 100)
    close(narrow * 7, microns)
    close(wide * 70, microns)
  }
  close(at(1)[1], 1)
  close(at(.1)[2], 1)
  close(at(10)[0], .7)
  const newKn = (p, gap) => at(p)[0] / gap
  vector([3.5, 14, 7].map(p => newKn(p, 2)), [1, .25, .5])
  close(100 * 70e-9 / (.5 * 2e-6), 7)
  close(newKn(3.5, 4), .5)
})

test('第 1 至 3 章，教师投影和片尾题共用条件，复核读数对应实测位置', async () => {
  const { api } = await import('./inquiry-data.mjs')
  const cases = [
    ['1.1', /1 m.*60 °C.*20 °C.*1 cm².*400.*绝热.*无内热源.*对调.*两倍/],
    ['1.2', /0\.1t.*20 °C/, [20]],
    ['1.3', /同温同压.*非理想气体.*两倍/],
    ['1.4', /0\.5 μm.*同向.*独立.*16 步/, undefined, [1, 9]],
    ['1.5', /镜面.*速率不变.*法线.*45°.*碰壁数不变/, [0, 45]],
    ['1.6', /x\^\{-12\}.*x\^\{-6\}.*加上 ε.*零点/, [.891, 1], [1, 1.05]],
    ['2.1', /独立.*均匀.*100 个.*1\/5.*标准差.*平均值/, [100]],
    ['2.2', /独立.*向右总次数.*六排.*1\/2.*3 号槽/, undefined, [1]],
    ['2.3', /最概然速率.*0\.5 到 1.*总粒子数加倍/, undefined, [1, .6]],
    ['2.4', /方向均匀.*二维.*单位面积.*速率密度/],
    ['2.5', /远小于平均自由程.*真空.*非零速率/],
    ['2.6', /均匀重力场.*等温扩散平衡.*绝对温度加倍.*8 km/],
    ['2.7', /电子激发.*非线性三原子.*简谐振动.*定容/],
    ['3.1', /牛顿液体.*无滑移.*半径加倍.*体积流量.*800 Pa/],
    ['3.2', /0\.5 μm²\/s.*向右.*2 μm\/s.*反向.*原点.*4 s/],
    ['3.3', /2 cm.*0\.10 m².*热端到冷端.*1 和 0\.5.*100 °C.*28 °C.*对调/],
    ['3.4', /二体碰撞.*A 的数密度是 B 的 3 倍.*频率为 Z.*每个 B/],
    ['3.5', /指数分布.*2 mm.*4 mm.*再飞 5 mm/, [4, 9]],
    ['3.6', /连续介质区.*温度.*40%.*运动黏度/, [.4]],
    ['3.7', /100 kPa.*70 nm.*2 μm.*Kn = 0\.5/, [7], [7, 3.5]],
  ]
  for (const [section, data, transfer, oral] of cases) {
    const [chapter, number] = section.split('.')
    const id = 'td-c0' + chapter + '-s0' + number
    const course = prepare(id, get(id))
    const { pages, lab } = course.lesson
    const student = course.recording.slides.at(-1).interactions.at(-1)
    const teacher = api.focusTopic(course, course.pages[pages[4]-1], 4).checks[0]
    assert.match(student.q, data)
    assert.deepEqual(teacher, { ...student, t: 0 })
    for (const [build, expected] of [[1, transfer], [2, oral]]) {
      const values = api.comparison(id, build)?.slice(1)
      assert.deepEqual(values, expected, id)
      for (const x of values ?? []) assert.equal(snap(lab, x), x)
    }
  }
})

// The following six lessons use work ON the gas and dU = δQ + δW.
check('4.1', 2, '有干摩擦时仍不为零', '13 J', (at, points) => {
  const pistonArea = .005
  for (const force of points) {
    const [forward, back, loss] = at(force)
    close((forward + back) / 2 * 1.5, 200)
    close((back - forward) * 1000 * pistonArea, 2 * force)
    close(loss, force * 2 * .001 / pistonArea)
  }
  vector(at(0), [200 / 1.5, 200 / 1.5, 0])
  close(at(25)[2], 10)
  // Fit the viscous coefficient at one sample speed, then integrate power
  // over the doubled time needed to complete the same round trip.
  const speed = .10, path = 2 * .20, b = (16/path - 25) / speed
  const loss = v => area(() => 25*v + b*v*v, 0, path/v)
  close(loss(speed), 16)
  close(loss(speed/2), 13)
  close(loss(1e-12), at(25)[2])
  close(at(30)[1]-at(30)[0], 12)
})

check('4.2', 2, '200 kPa', '+160 J，−610 J', (at, points) => {
  for (const p of points) {
    const [work, energy, heat] = at(p)
    close(work, -p * (2 - 1))
    close(energy, 1.5 * (200 * 2 - 100 * 1))
    close(energy, heat + work)
  }
  vector(at(100), [-100, 450, 550])
  vector(at(200), [-200, 450, 650])
  const work = -area(() => 160, 2, 1)
  const internal = 1.5 * (100 * 1 - 200 * 2)
  vector([work, internal, internal - work], [160, -450, -610])
  vector(at(160).map(x => -x), [160, -450, -610])
})

check('4.3', 1, '400 J', '435 J', (at, points) => {
  for (const electric of points) {
    const [enthalpy, heat, boundary] = at(electric)
    close(enthalpy, 2 * 29 * 10)
    close(boundary, -2 * R * 10)
    close(heat + electric + boundary, 2 * (29 - R) * 10)
  }
  close(at(580)[1], 0)
  assert.deepEqual([...points].filter(w => w === 3 * at(w)[1]), [435])
  close(at(435)[1], 145)
})

check('4.4', 1, '理想气体相等，吸引模型降温', '8 K', (at, points) => {
  for (const volume of points) {
    const [ideal, real, deltaU] = at(volume)
    close(ideal, 0)
    close(20 * real, .2 / (.001 * volume) - .2 / .001)
    close(deltaU, 0)
  }
  close(at(2)[1], -5)
  // For the two heating paths compare the volume work at the same end
  // temperature. Use R rounded as specified, independently of gas heat capacity.
  const p = 100000, volume = t => .50 * 8.31 * t / p
  const fits = [8, 4, 16].filter(dT => abs(100 + p*(volume(300+dT)-volume(300)) - 133.24) < 1e-8)
  assert.deepEqual(fits, [8])
})

check('4.5', 0, '吸热', '2√2 L', (at, points) => {
  for (const n of [...points, 5 / 3]) {
    const pressure = v => 300 * (2 / v) ** n
    const [temperature, work, heat] = at(n)
    close(temperature * 2, pressure(4) * 4)
    close(work, -area(pressure, 2, 4))
    close(heat + work, 1.5 * (pressure(4) * 4 - 300 * 2))
  }
  close(at(1)[2], 600 * log(2))
  close(at(5 / 3)[2], 0)
  assert.ok(at(1.4)[2] > 0 && at(1.8)[2] < 0)
  assert.ok(at(1.66)[2] > 0 && at(1.67)[2] < 0)
  const until = v => area(x => 600/x, 2, v)
  close(until(2*sqrt(2)), 300*log(2))
  assert.ok(until(3) > at(1)[2]/2)
})

check('4.6', 2, '吸热', '+9 J', (at, points) => {
  for (const v of points) {
    const [energy, work, heat] = at(v)
    close(energy, 1.5 * ((200 - 50 * v) * v - 200))
    close(work, -area(x => 200 - 50 * x, 2, v))
    close(heat, area(x => 500 - 200 * x, 2, v))
    close(heat + work, energy)
  }
  vector(at(2.5), [-18.75, -43.75, 25])
  vector(at(3), [-75, -75, 0])
  vector(at(2.8), [-48, -64, 16])
  vector(at(2.5).map((x,i) => x-at(2.8)[i]), [29.25, 20.25, 9])
  close(area(v => 500 - 200*v, 2.8, 2.5), 9)
  close(at(3)[2] - at(2.9)[2], -9)
  assert.ok(at(2.5)[2] > at(2.49)[2] && at(2.5)[2] > at(2.51)[2])
})

check('4.7', 2, '650 J', '+125 J，−125 J', (at, points) => {
  for (const high of points) {
    const states = [[1,100],[1,high],[2,high],[2,100],[1,100]]
    let workOn = 0, positiveHeat = 0, totalHeat = 0
    for (let i = 0; i < 4; ++i) {
      const [v1, p1] = states[i], [v2, p2] = states[i+1]
      const work = -p1 * (v2 - v1)
      const heat = 1.5 * (p2 * v2 - p1 * v1) - work
      workOn += work
      positiveHeat += Math.max(0, heat)
      totalHeat += heat
    }
    close(workOn + totalHeat, 0)
    vector(at(high), [-workOn, positiveHeat, 100 * totalHeat / positiveHeat])
  }
  close(at(200)[1], 650)
  const reverseWork = -area(() => 100, 1, 2) - area(() => 225, 2, 1)
  vector([reverseWork, -reverseWork], [125, -125])
  close(at(225)[0], reverseWork)
  vector(at(240).slice(0,2), [140, 810])
})

check('4.8', 2, '4 kJ', '4.4 kJ', (at, points) => {
  for (const h3 of points) {
    const [h4, cooling, cop] = at(h3)
    close(h4, h3)
    close(cooling + (440 - 400), 440 - h3)
    close(cop + 1, (440 - h3) / (440 - 400))
  }
  close((at(220)[1] + 40) * .02, 4.4)
  close((440 - at(220)[0]) * .01, 2.2)
  close(at(220)[2], 4.5)
})

check('5.1', 0, '把 240 J 从冷源送到热源，无需外功', '冷源净得 50 J，输出功 250 J', (at, points) => {
  for (const w of points) {
    const [external, hot, cold] = at(w)
    close(external + w, 120)
    close(cold, 240)
    close(hot, cold + external)
  }
  vector(at(120), [0, 240, 240])
  const ordinary = [-550, 300, 550-300] // change at hot reservoir, cold reservoir, output
  const hypothetical = [250, -250, 0]
  vector(ordinary.map((x,i) => x+hypothetical[i]), [-300, 50, 250])
  const matches = [1,2,3,4].filter(n => n*90 % 120 === 0)
  assert.deepEqual(matches, [4])
  vector(at(90), [30, 270, 240])
  close(3 * 360 - 4 * 90, 3 * 240)
})

check('5.2', 1, '冷源独自供热 50 J，全部变成功', '429 J', (at, points) => {
  for (const w of points) {
    const [efficiency, net, fromCold] = at(w)
    close(efficiency / 100, w / 1000)
    close(net, w - 1000 * (1 - 300 / 600))
    close(fromCold, 1000 * 300 / 600 - (1000 - w))
  }
  vector(at(550), [55, 50, 50])
  close(Math.round(1000 * (1 - 400 / 700)), 429)
  const reservoirEntropy = w => (1000-w)/400 - 1000/700
  close(reservoirEntropy(3000/7), 0)
  assert.ok(reservoirEntropy(500) < 0)
})

check('5.3', 1, '800 J', '−120 J', (at, points) => {
  for (const t of points) {
    const heat = area(s => 300 + (t - 300) * s / 2, 0, 2)
    vector(at(t), [2, heat, heat / 2])
  }
  close(area(s => 300 + 100 * s, 2, 0), -800)
  const horizontal = area(() => 300, 0, 2)
  const vertical = area(() => 420, 2, 2)
  const backward = area(s => 300 + 60*s, 2, 0)
  vector([horizontal, vertical, backward], [600, 0, -720])
  close(horizontal + vertical + backward, -120)
  close(at(300)[1] - at(420)[1], -120)
})

check('5.4', 2, '热块减少，冷块增加得更多', '不变', (at, points) => {
  for (const initial of points) {
    const equil = (initial + 300) / 2
    const hot = area(t => 100 / t, initial, equil)
    const cold = area(t => 100 / t, 300, equil)
    vector(at(initial), [hot, cold, hot + cold])
    assert.ok(initial === 300 ? at(initial)[2] === 0 : at(initial)[2] > 0)
  }
  close(at(400)[2], 2.0619287203)
  const exchange = (cold,hot) => {
    const tf = (cold+hot)/2
    const gain = area(t => 100/t, cold, tf)
    const loss = area(t => 100/t, hot, tf)
    return [loss, gain, gain+loss]
  }
  vector(exchange(330,440), at(400))
  assert.equal(exchange(400,500)[2].toFixed(2), '1.24')
})

check('5.5', 2, '不变', '2.40 J/K', (at, points) => {
  const output = area(v => R * 300 / v, 1, 2)
  for (const fraction of points) {
    const [load, dissipated, entropy] = at(fraction)
    close(load + dissipated, output)
    close(dissipated / output, fraction / 12)
    close(entropy, R * log(2) + (dissipated - output) / 300)
  }
  close(at(4)[1], 576.31, 1e-5)
  close(at(12)[0], 0)
  const gasEntropy = area(v => R/v, 1, 2)
  const reservoirEntropy = (at(5)[1] - output) / 300
  assert.deepEqual([at(0)[0],at(5)[0],at(5)[1],gasEntropy+reservoirEntropy].map(n => n.toFixed(2)),
    ['1728.94', '1008.55', '720.39', '2.40'])
  assert.equal(((1728.94-1008.55)/300).toFixed(2), '2.40')
})

check('5.6', 2, 'K = 2 更大', '18', (at, points) => {
  for (const k of points) {
    let omega = 0
    for (let mask = 0; mask < 16; ++mask) {
      const selected = [1,2,4,8].filter(bit => mask & bit).length
      if (selected === k) omega++
    }
    vector(at(k), [omega, omega * 100 / 16, log(omega)])
  }
  // Each four-bit pattern encodes one board. Bit 0 is the numbered piece
  // that has to be on the same side in both boards.
  const boards = Array.from({length: 16}, (_,i) => i).filter(mask =>
    [1,2,4,8].filter(bit => mask & bit).length === 2)
  const pairs = boards.flatMap(a => boards.map(b => [a,b]))
  const shared = pairs.filter(([a,b]) => (a&1) === (b&1))
  vector([boards.length, pairs.length, shared.length], [at(2)[0],36,18])
  close(log(pairs.length)-log(shared.length), log(2))
})

test('第 4、5 章，保留原课停顿和题解，逐项核验新题条件、教师板书和复核按钮', async () => {
  const { api } = await import('./inquiry-data.mjs')
  // Original check, independent exit givens, three board positions, then
  // calculator settings offered privately for the exit and oral follow-up.
  const cases = [
    ['41', '不能，还要检查环境能否复原', /0\.20 m.*25 N.*黏滞.*16 J.*速率都减半/, [25,25,25], [25], [25]],
    ['42', '负', /1 L.*100 kPa.*2 L.*200 kPa.*B 回到 A.*160 kPa/, [150,100,200], [160]],
    ['43', '焓', /2 mol.*恒压.*10 K.*29 J.*电阻.*电功.*3 倍/, [180,180,400], [435]],
    ['44', '内能不变', /0\.50 mol.*理想气体.*8\.31.*100 J.*133\.24 J/, [2,2,2]],
    ['45', '可逆绝热线', /300 kPa.*2 L.*多方指数取 1.*300 ln 2 J/, [1.4,1.4,1.8], [1], [1.66,1.67]],
    ['46', '仍在吸热', /单原子.*p–V.*准静态.*2\.8 L.*60 kPa.*压缩.*2\.5 L.*75 kPa/, [2,2.5,3], [2.8,2.5], [2.9,3]],
    ['47', '零', /100 kPa.*1 L.*2 L.*225 kPa.*逆时针/, [200,200,300], [225]],
    ['48', 300+100+' J', /400.*440 kJ\/kg.*冷凝器.*220 kJ\/kg.*0\.02 kg\/s.*1 s/, [240,240,220], [220], [220]],
    ['51', '相容，气体体积也改变了', /同一对热源.*不耗功.*250 J.*550 J.*300 J/, [60,120,120], undefined, [90]],
    ['52', '不能，两台效率相同', /600 K.*300 K.*升高 100 K.*1000 J/, [500,550,550]],
    ['53', '每步吸热除以该步绝对温度再求和的极限', /可逆循环.*300 K.*2 J\/K.*等熵.*420 K.*沿直线.*返回/, [300,500,200], [300,420]],
    ['54', '增加约 '+(R*log(2)).toFixed(2)+' J/K', /100 J\/K.*绝热.*300 K.*400 K.*330 K.*440 K/, [400,400,400], [400]],
    ['55', '重物得到的功', /同一对端点.*300 K.*复原.*1728\.94 J.*1008\.55 J/, [0,4,4], [0,5], [12]],
    ['56', '左右各两枚', /甲、乙.*各有四枚.*两枚在左.*1 号棋子.*同一侧/, [2,4,2], [2]],
  ]
  for (const [section, oldAnswer, data, board, transfer, oral] of cases) {
    const id = 'td-c0' + section[0] + '-s0' + section[1]
    const source = get(id), course = prepare(id, source)
    const { lab, pages } = course.lesson
    const original = source.slides.flatMap(p => p.interactions ?? [])
    const revised = course.recording.slides.flatMap(p => p.interactions ?? [])
    const expected=section==='44'?[{...original[0],q:api.freeExpansionQuestion}]:original
    assert.deepEqual(revised.slice(0, -1), expected, id)
    if(section==='44')assert.match(revised[0].q,/全部气体.*与器壁不传热.*忽略开阀功/)
    assert.equal(original.length, 1)
    assert.equal(original[0].options[original[0].answer], oldAnswer)
    const last = revised.at(-1)
    assert.match(last.q, data)
    assert.deepEqual(api.focusTopic(course, course.pages[pages[4]-1], 4).checks[0], {...last, t:0})
    assert.deepEqual([1,2,3].map(n => api.referenceValue(course, 2, n)), board, id)
    for (const [build, expected] of [[1, transfer], [2, oral]]) {
      const values = api.comparison(id, build)?.slice(1)
      assert.deepEqual(values, expected, id)
      for (const x of values ?? []) assert.equal(snap(lab, x), x, id)
    }
  }
})

test('第 4、5 章，封面图示按初始档位作图，不提前替换成预测题的读数', () => {
  const strings = node => Array.isArray(node) ? node.flatMap(strings) :
    node?.props ? strings(node.props.children) : typeof node === 'string' ? [node] : []
  const cover = section => {
    const {lab} = lessons['td-c0' + section[0] + '-s0' + section[1]]
    return strings(lab.draw(lab.stops[0], false))
  }
  assert.ok(cover('43').includes('未通电'))
  assert.ok(cover('47').includes('150 kPa'))
  assert.ok(cover('48').includes('③ 260'))
  assert.ok(cover('51').includes('0 J'))
  for (const id of ['53','54']) assert.equal(cover(id).filter(x => x==='300 K').length, 2)
  assert.ok(cover('55').includes('未制动'))
  const piston = lessons['td-c04-s06'].lab
  for (const v of [2.5,2.8,2.9,3]) {
    const x = 116+(v-1)*257
    assert.equal(snap(piston, piston.drag(x,0,2)), v)
    const labels = strings(piston.draw(v, true))
    assert.ok(labels.includes((200-50*v).toFixed(1)+' kPa'))
    assert.ok(labels.includes(v.toFixed(2)+' L'))
  }
})

check('6.1', 1, '不能，观察时间太短', '30 s', (at, points) => {
  for (const t of points) {
    const [ratio, remaining, relaxed] = at(t)
    close(ratio * 10, t)
    close(log(100 / remaining), ratio)
    close(remaining + relaxed, 100)
  }
  const t = -100 * log(at(3)[1] / 100)
  close(t, 30)
  assert.ok([.3, 3].every(x => exp(-x / 100) > at(3)[1] / 100))
})

check('6.2', 2, '薄肥皂泡', '大泡流向小泡', (at, points) => {
  for (const mm of points) {
    const radius = mm * 1e-3
    const surfaceForce = 2 * PI * radius * .030
    const pressure = surfaceForce / (PI * radius ** 2)
    vector(at(mm), [pressure, pressure, 2 * pressure])
  }
  // The film pressures below use different surface tensions. The original
  // instrument holds tension fixed, which produces the opposite flow.
  close(at(1)[2] - at(2)[2], 60)
  const film = (radius, tension) => 2 * (2 * PI * radius * tension) / (PI * radius ** 2)
  const small = film(.001, .020), large = film(.002, .050)
  vector([small, large, large - small], [80, 100, 20])
  close(film(.002, .040), small)
})

check('6.3', 2, '小的缩小，大的长大', '半径不变，势垒加倍', (at, points) => {
  const sigma = .03, b = 4e6, critical = 2 * sigma / b
  const barrier = 16 * PI * sigma ** 3 / (3 * b * b)
  for (const ratio of [...points, 1, 1.5]) {
    const radius = ratio * critical
    const surface = 4 * PI * radius ** 2 * sigma
    const volume = -4 * PI * radius ** 3 * b / 3
    vector(at(ratio), [surface / barrier, volume / barrier, (surface + volume) / barrier])
  }
  close(at(1)[2], 1)
  close(at(1.5)[2], 0)
  assert.ok(at(.8)[2] > at(.79)[2] && at(1.2)[2] > at(1.21)[2])
  // Recompute the dimensional free energy with both parameters doubled,
  // and find its maximum on the original radius scale.
  const second = [...points].map(u => {
    const r = u * critical
    const height = 4 * PI * r * r * (2 * sigma - 2 * b * r / 3) / barrier
    close(height / 2, at(u)[2])
    return [u, height]
  })
  vector(second.reduce((a, b) => a[1] > b[1] ? a : b), [1, 2])
})

check('6.4', 2, '升高', '约 +0.00165', (at, points) => {
  const coexistence = .6469983518722513
  // Evaluate endpoint residuals using the polynomial equation of state,
  // and integrate across the entire two-lobe interval independently.
  for (const p of [...points, coexistence]) {
    const [liquid, vapor, signed] = at(p)
    const residual = v => 3*p*v**3 - (7.2+p)*v**2 + 9*v - 3
    const middle = (7.2 + p) / (3*p) - liquid - vapor
    assert.ok(1/3 < liquid && liquid < middle && middle < vapor)
    for (const v of [liquid, middle, vapor]) close(residual(v), 0)
    close(signed, area(v => -residual(v) / (v * v * (3*v - 1)), liquid, vapor, 65536))
  }
  vector(at(coexistence), [.6034019031780029, 2.3488423762022252, 0])
  assert.ok(at(.6)[2] > 0 && at(.65)[2] < 0 && at(.7)[2] < at(.65)[2])
  const [liquid, vapor] = at(.65)
  close((at(.650001)[2] - at(.649999)[2]) / .000002, liquid - vapor)
  const [left, right, before] = at(.660)
  const after = at(.659)[2]
  assert.equal((right - left).toFixed(3), '1.646')
  assert.equal(((left - right) * (.659 - .660)).toFixed(5), '0.00165')
  assert.equal((after - before).toFixed(5), '0.00165')
  assert.deepEqual([before, after].map(a => a.toFixed(5)), ['-0.02205', '-0.02040'])
  const lab = lessons['td-c06-s04'].lab
  const initial = lab.stops[0]
  assert.ok(at(initial)[2] > 0)
  const labels = lab.draw(initial, false).props.children.map(node => node?.props?.children)
  assert.ok(labels.includes('试探压强 ' + initial.toFixed(4)))
})

check('6.5', 0, '降低约 0.073 K', '加压约 1.37 MPa', (at, points) => {
  const dpdT = 6000 / (273 * -1.6e-6)
  for (const mpa of points) {
    const [ice, opposite] = at(mpa)
    close(ice * dpdT, mpa * 1e6)
    close(opposite, -ice)
  }
  close(-.10 * dpdT / 1e6, 1.37, .003)
  close(at(1.37)[0], -.10, .0003)
  assert.ok(at(.73)[0] > -.10 && 2 - 1.37 > 0)
})

test('第 6 章，片尾题和教师投影使用同一组新条件，复核按钮对应实测位置', async () => {
  const { api } = await import('./inquiry-data.mjs')
  const cases = [
    [1, /10 s.*100 s.*3 s/, [3]],
    [2, /1 mm.*20 mN\/m.*2 mm.*50 mN\/m/, undefined, [1, 2]],
    [3, /σ 和体驱动力 b 同时加倍/, undefined, [1, 1.2]],
    [4, /0\.660.*1\.646.*0\.659/, [.66, .659], [.659, .647]],
    [5, /2 MPa.*273 K.*6\.0 kJ\/mol.*−1\.6 cm³\/mol.*0\.10 K/, [1.37]],
  ]
  for (const [n, data, transfer, oral] of cases) {
    const id = 'td-c06-s0' + n
    const course = prepare(id, get(id))
    const { pages, lab } = course.lesson
    const student = course.recording.slides.at(-1).interactions.at(-1)
    const teacher = api.focusTopic(course, course.pages[pages[4]-1], 4).checks[0]
    assert.match(student.q, data)
    assert.deepEqual(teacher, { ...student, t: 0 })
    for (const [build, expected] of [[1, transfer], [2, oral]]) {
      const values = api.comparison(id, build)?.slice(1)
      assert.deepEqual(values, expected)
      for (const x of values ?? []) assert.equal(snap(lab, x), x)
    }
  }
})

test('each thermodynamics investigation has an independent physics case', () => {
  assert.equal(covered.size, 39)
  assert.deepEqual([...covered].sort(), Object.keys(lessons).filter(key => key.startsWith('td-')).sort())
})
