import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'
import katex from 'katex'
import { gaussFigures, makeIllustrations } from '../src/components/lecture/gauss/illustrations.js'

const folder = new URL('../src/components/lecture/gauss/', import.meta.url)
const source = name => readFileSync(new URL(name, folder), 'utf8')
// Load the projection model independently of React and the playback clock.
function moduleUrl(name, imports = {}) {
  const { outputText } = ts.transpileModule(source('teaching/' + name + '.ts'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  })
  let code = outputText
  for (const [spec, url] of Object.entries(imports)) code = code.replace("'" + spec + "'", "'" + url + "'")
  return 'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
}
const moduleFrom = (name, imports) => import(moduleUrl(name, imports))
const { topics, fullOrder, shortOrder, stepsFor, fromRecording, lecture } = await moduleFrom('lesson')
const { fieldRatio, normalizedFlux, projectedFraction } = await moduleFrom('measurements')
const { motionFor, pointerStop, quantity, trajectory, atTime } = await moduleFrom('motion')
const { plotArt, pointerValue, geometryFor } = await moduleFrom('plotArt', {
  '../illustrations.js': new URL('illustrations.js', folder).href,
  './motion': moduleUrl('motion'),
})
const recording = JSON.parse(source('timeline.json'))

test('The 45-minute class has a continuous timetable, an independent problem and an exit check', () => {
  assert.deepEqual(shortOrder.map(i => i + 1), [1, 3, 4, 6, 7, 9, 11, 15, 17])
  let end = 0
  for (const i of shortOrder) {
    const [start, stop] = topics[i].period
    assert.equal(start, end)
    assert.ok(stop > start)
    end = stop
  }
  assert.equal(end, 45)
  assert.match(topics[10].builds[0][1], /怎样选高斯面/)
  assert.match(topics[10].builds.at(-1)[1], /连续/)
  assert.match(topics[16].builds[0][1], /外法线/)
  assert.match(topics[8].builds[1][2], /电场线从正电荷出发，终止于负电荷/)
  assert.doesNotMatch(JSON.stringify(topics) + source('teaching/Sheet.tsx'), /负电荷是[“「]?汇/)
})

test('The teacher controls 17 pages and 56 reveals. Every student deep link lands on one reveal', () => {
  assert.equal(topics.length, 17)
  assert.equal(fullOrder.length, recording.length)
  assert.equal(lecture.slides.length, topics.length)
  assert.equal(lecture.subtitles.length, 0)
  assert.equal(lecture.duration, 0)
  assert.equal(topics.flatMap(t => t.builds).length, 56)
  for (const i of fullOrder) {
    const { title, builds, watch } = topics[i]
    assert.ok(title && watch && builds.length >= 2)
    assert.deepEqual(stepsFor(i), builds.map((_, n) => n + 1))
    const mapped = builds.flatMap(([blocks]) => blocks)
    // LectureHeader links by 1-based passage (partAt + 1). Several spoken
    // passages may share the same numbered animation step.
    assert.deepEqual(mapped.sort((a, b) => a - b), recording[i].blocks.map(b => Number(b.key.split('-')[1])))
    for (const [n, [blocks, prompt, explanation]] of builds.entries()) {
      assert.ok(prompt && explanation && blocks.length)
      blocks.forEach(block => assert.equal(fromRecording(i, block), n))
    }
    assert.equal(fromRecording(i, -1), -1)
    assert.equal(lecture.slides[i].id, i + 1)
    assert.equal(lecture.slides[i].narration, '')
  }
})

test('Spoken lines and private teaching cues never become slide subtitles', () => {
  const sheet = source('teaching/Sheet.tsx')
  assert.doesNotMatch(sheet, /gt-prompt|\.builds\[|\.narration|\.subtitles|<audio|<video|LiveBoard/)
  assert.ok(lecture.slides.every(page => !page.narration))
  const speaker = source('teaching/Speaker.tsx')
  assert.match(speaker, /createPortal\(<Notes/)
  assert.match(speaker, /win.document.body/)
})

test('The projected formulas compile in strict mode', () => {
  const sheet = source('teaching/Sheet.tsx')
  const authored = [...sheet.matchAll(/\btex="([^"]+)"/g)].map(m => m[1])
  assert.ok(authored.length >= 30)
  for (const tex of authored) {
    assert.doesNotThrow(() => katex.renderToString(tex, { displayMode: true, throwOnError: true, strict: 'error' }), tex)
  }
})

test('The demonstrator distinguishes signed flux, the on-surface singularity, and the two limits of a shell', () => {
  for (const d of [0, 0.5, 0.99]) assert.deepEqual(normalizedFlux(d), { inward: 0, outward: 1, net: 1 })
  assert.equal(normalizedFlux(1), null)
  for (const d of [1.01, 1.5, 2]) {
    const flux = normalizedFlux(d)
    assert.ok(flux.inward < 0 && flux.outward > 0)
    assert.equal(flux.inward + flux.outward, flux.net)
    assert.equal(flux.net, 0)
  }
  assert.ok(Math.abs(normalizedFlux(2).outward - (2 - Math.sqrt(3)) / 4) < 1e-12)
  assert.ok(Math.abs(projectedFraction(60, 2) - 1 / 8) < 1e-12)
  assert.equal(projectedFraction(90), 0)
  assert.ok(Math.abs(projectedFraction(120) + 0.5) < 1e-12)
  assert.equal(fieldRatio('shell', 0.999), 0)
  assert.equal(fieldRatio('shell', 1), null)
  assert.equal(fieldRatio('shell', 2), 0.25)
  for (const shape of ['solid', 'rod']) {
    for (const r of [0, 0.5, 1]) assert.equal(fieldRatio(shape, r), r)
  }
  assert.equal(fieldRatio('solid', 2), 0.25)
  assert.equal(fieldRatio('rod', 2), 0.5)
})

test('The shared diagram module supports the recording and the independent configurations', () => {
  const figures = gaussFigures()
  const changed = (a, b) => {
    assert.notEqual(a, b)
    assert.doesNotMatch(a + b, /undefined|NaN|Infinity/)
  }
  changed(figures.externalPoint(false), figures.externalPoint(true))
  changed(figures.dipole('question'), figures.dipole('midpoint'))
  changed(figures.plates(0), figures.plates(2, true))
  changed(figures.angleCone(60, 2, false), figures.angleCone(60, 2, true))
  changed(figures.sphereSection(true, 0), figures.sphereSection(true, 0.5))
  changed(figures.chart('shell', 1), figures.chart('solid', 1))
  const drawing = { innerHTML: '' }
  const render = makeIllustrations({
    querySelector: () => drawing, insertAdjacentHTML() {}, setAttribute() {},
  })
  for (const [page, { blocks }] of recording.entries()) {
    for (const [index, block] of blocks.entries()) {
      render(page + 1, index, 0.65, Math.max(0, block.count - 1))
      assert.ok(drawing.innerHTML.length)
      assert.doesNotMatch(drawing.innerHTML, /undefined|NaN|Infinity/)
    }
  }
})

test('All 56 builds have manipulable geometry and a bounded, finite demonstration', () => {
  let count = 0
  for (const [i, topic] of topics.entries()) {
    for (let k = 1; k <= topic.builds.length; k++) {
      const spec = motionFor(i + 1, k)
      const { min, max, home, tour, enter } = spec
      assert(min < max && min <= home && home <= max)
      const draw = v => plotArt(spec, v, false, true)
      assert.notEqual(draw(min).art, draw(max).art, topic.title)
      for (const v of new Set([min, home, max, 99, 100, 101, ...tour, ...enter ?? []])) {
        if (v < min || v > max) continue
        assert(quantity(spec, v))
        assert.doesNotMatch(draw(v).art, /NaN|Infinity|undefined/, [i + 1, k, v].join('/'))
      }
      for (const points of [[home, ...tour], ...(enter ? [enter] : [])]) {
        const path = trajectory(spec, points, points === enter)
        assert(path.length)
        for (const { from, to, start, duration, end } of path) {
          assert.equal(atTime(path, start), from)
          assert.equal(atTime(path, start + duration), to)
          assert.equal(atTime(path, end - 1), to)
          for (let t = start; t < end; t += 23) {
            const v = atTime(path, t)
            assert(Number.isInteger(v) && min <= v && v <= max)
          }
        }
        assert.equal(atTime(path, path.at(-1).end + 200), points.at(-1))
      }
      count++
    }
  }
  assert.equal(count, 56)
})

test('The local field vector disappears at P, and crossing a singular surface gets an exact pause', () => {
  for (const n of [1, 6, 10, 12, 17]) {
    const spec = motionFor(n, topics[n - 1].builds.length)
    const path = trajectory(spec, [160, 50, 160])
    assert.deepEqual(path.map(p => p.to), [100, 50, 100, 160])
    for (const leg of path.filter(p => p.to === 100)) assert(leg.end - leg.start - leg.duration >= 700)
    assert.equal(pointerStop(spec, 97, true), 100)
  }
  const plot = v => plotArt(motionFor(17, 3), v, false, true).art
  assert.match(plot(99), />E<\/text>/)
  assert.doesNotMatch(plot(100), />E<\/text>/)
  assert.match(plot(101), />E<\/text>/)
  assert.match(plot(100), />n̂<\/text>/)
  const shell = v => plotArt(motionFor(10, 3), v, false, true).art
  assert.doesNotMatch(shell(100), /stroke-width="3.2"/)
  assert.match(shell(101), /stroke-width="3.2"/)
})

test('Graph and section use a single radius, with no interpolation across a charged shell', () => {
  for (const [n, shape, inner, outer] of [
    [10, 'shell', 0, .25], [11, 'solid', .5, .25], [12, 'pipe', 0, .5], [16, 'rod', .5, .5],
  ]) {
    const spec = motionFor(n, topics[n - 1].builds.length)
    assert(spec.graph)
    assert.equal(geometryFor(n), shape)
    assert.equal(fieldRatio(shape, .5), inner)
    assert.equal(fieldRatio(shape, 1), inner === 0 ? null : 1)
    assert.equal(fieldRatio(shape, 2), outer)
    for (const v of [0, 50, 99, 100, 101, 150, 200]) {
      const art = plotArt(spec, v, false, false, true).art
      const x = -215 + v * 2.05
      assert.equal(pointerValue(spec, x, 0, false), v)
      assert.equal(art.includes('stroke-width="4.8"'), v > 100)
      const expected = fieldRatio(shape, v / 100)
      const point = art.match(/<ellipse cx="([^"]+)" cy="([^"]+)" rx="9" ry="9"/)
      if (expected === null) assert.equal(point, null)
      else {
        assert.ok(point)
        assert.ok(Math.abs(+point[1] - x) < .006)
        assert.ok(Math.abs(+point[2] - (135 - 265 * expected)) < .006)
      }
      if (v > 0) assert.ok(art.includes('rx="' + (46 * v / 100) + '"'))
    }
  }
})

test('Changing the sign of the source and changing the distance are independent of angle and radius', () => {
  for (const n of [5, 7]) {
    const spec = motionFor(n, 3)
    assert.notEqual(plotArt(spec, spec.home, true, true).art, plotArt(spec, spec.home, false, true).art)
  }
  assert.equal(pointerValue(motionFor(3, 2), 0, -160, false), 90)
  for (const near of [true, false]) {
    const x = near ? -54 : 140
    assert.equal(pointerValue(motionFor(5, 2), x, -32, near), 90)
    assert.equal(pointerValue(motionFor(5, 2), x + 101, -111, near), 0)
  }
  assert.equal(pointerValue(motionFor(17, 3), 85, 0, false), 100)
  assert.equal(pointerValue(motionFor(11, 2), 119, -16, false), 100)
  assert.equal(pointerValue(motionFor(12, 2), 0, -105, false), 100)
})
