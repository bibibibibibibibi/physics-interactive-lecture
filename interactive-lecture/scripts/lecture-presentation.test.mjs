import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
import katex from 'katex'
import { layouts, projectLecture } from './lecture-layouts.mjs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const json = file => JSON.parse(read(file))
const cards = json('public/learn/lesson-cards.json')
const questions = json('src/components/lecture/lesson-prompts.json')
const decks = Object.fromEntries(Object.keys(cards).map(id => [id, json('public/weblec/' + id + '/weblec.json')]))
const module = ts.transpileModule(read('src/lib/lecture-steps.ts'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
})
const { narratedPageAt, nextLectureStop, revealSteps, stepStops } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(module.outputText))
const geometry = ts.transpileModule(read('src/components/lecture/diagram-geometry.ts'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
})
const { projectile, downstreamLength, doubleSlitPaths, diffractionBundle } = await import(
  'data:text/javascript;charset=utf-8,' + encodeURIComponent(geometry.outputText)
)

test('the projectile trace meets the moving dot and has the velocity as its tangent', () => {
  const { point, velocity, path, flight } = projectile([110,430],210,210,196)
  assert.deepEqual(point(flight / 2), [335,317.5])
  assert.deepEqual(point(flight), [560,430])
  assert.deepEqual(velocity(flight / 2), [210,0])
  for (const t of [0.2,0.9,1.4,flight]) {
    const [x0,y0,cx,cy,x1,y1] = path(t).match(/-?[\d.]+/g).map(Number)
    assert.deepEqual([x0,y0], point(0))
    assert.deepEqual([x1,y1], point(t))
    const [vx,vy] = velocity(t)
    assert.ok(Math.abs(2*(x1-cx) / t - vx) < 1e-9)
    assert.ok(Math.abs(2*(y1-cy) / t - vy) < 1e-9)
  }
})

test('liquid slugs and velocity arrows obey continuity for circular sections', () => {
  for (const [length,r1,r2] of [[49,54,42],[49,88,44],[33,40,40],[50,15,30]]) {
    const next = downstreamLength(length,r1,r2)
    assert.ok(Math.abs(next*r2**2 - length*r1**2) < 1e-8)
  }
})

test('the double-slit arc marks the exact excess path, including zero on the axis', () => {
  const near = [529,220], far = [529,458]
  const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1])
  for (const p of [[1377,95],[1377,339],[610,160]]) {
    const { radius, cut } = doubleSlitPaths(near,far,p)
    assert.equal(radius,distance(near,p))
    assert.ok(Math.abs(distance(cut,p) - radius) < 1e-9)
    assert.ok(Math.abs(distance(cut,far) - (distance(far,p) - radius)) < 1e-9)
  }
})

test('parallel diffracted rays meet in the focal plane and the central ray stays straight', () => {
  for (const slope of [-0.2,0,0.12]) {
    const { focus, rays } = diffractionBundle(256,666,1022,390,slope)
    assert.equal(focus[0],1412)
    assert.ok(rays.some(ray => Math.abs(ray.atLens - 256) < 1e-10))
    for (const { incident, atLens } of rays) {
      const incoming = (atLens - incident) / (1022-666)
      const outgoing = (focus[1] - atLens) / 390
      assert.ok(Math.abs(incoming - slope) < 1e-10)
      assert.ok(Math.abs(outgoing - incoming + (atLens-256) / 390) < 1e-10)
    }
  }
})

test('narrated physics slides stay visible through pauses and switch on the next start cue', () => {
  assert.equal(narratedPageAt([], 0), null)
  for (const [id, { slides, duration }] of Object.entries(decks)) {
    assert.equal(narratedPageAt(slides, slides[0].t_start - 0.1), slides[0], id)
    assert.equal(narratedPageAt(slides, duration + 0.1), slides.at(-1), id)
    for (const [i, page] of slides.entries()) {
      const next = slides[i + 1]
      const where = id + ' p' + page.id
      assert.equal(narratedPageAt(slides, page.t_start), page, where)
      if (!next) continue
      assert.equal(narratedPageAt(slides, next.t_start - 0.001), page, where)
      if (page.t_end < next.t_start) {
        assert.equal(narratedPageAt(slides, page.t_end), page, where)
        assert.equal(narratedPageAt(slides, (page.t_end + next.t_start) / 2), page, where)
      }
    }
  }
})

test('classroom layouts preserve source steps, narration, interaction targets and embedded timelines', () => {
  for (const id of Object.keys(layouts)) assert.ok(decks[id], 'Missing deck ' + id)
  for (const [id, deck] of Object.entries(decks)) {
    const original = structuredClone(deck)
    const projected = projectLecture(id, deck)
    assert.deepEqual(deck, original, id + ' mutated source')
    assert.deepEqual(projectLecture(id, projected), projected, id + ' applying a second time')
    assert.equal(projected.slides.length, deck.slides.length, id)
    for (const n of Object.keys(layouts[id] ?? {}))
      assert.ok(deck.slides.some(page => page.id === Number(n)), id + ' stale page ' + n)
    for (const [index, page] of projected.slides.entries()) {
      const before = deck.slides[index]
      const where = id + ' p' + before.id
      const patch = layouts[id]?.[before.id] ?? {}
      for (const key of Object.keys(patch)) {
        if (key !== 'figure' && key !== 'title') assert.ok(before.elements[key], where + ' stale item ' + key)
      }
      assert.deepEqual({ ...page, elements: before.elements, heading: before.heading }, before, where)
      assert.deepEqual(revealSteps(page, index, true), revealSteps(before, index, true), where)
      assert.deepEqual(stepStops(page, index), stepStops(before, index), where)
      assert.equal(page.elements.length, before.elements.length + Number(!!patch.figure) + Number(!!patch.title), where)
      if (patch.title) {
        assert.equal(page.heading, patch.title, where)
        assert.equal(page.elements.at(-1).step, revealSteps(before, index, true)[0], where)
      }
      if (patch.figure) {
        assert.deepEqual(page.elements[before.elements.length], { type: 'diagram', ...patch.figure }, where)
        assert.ok(before.elements.some(el => el.step === patch.figure.step), where)
      }
      for (const [i, old] of before.elements.entries()) {
        const el = page.elements[i]
        for (const field of ['step','qa','hotspot','important','timelineSync','msgs','srcDoc'])
          assert.deepEqual(el[field], old[field], where + ' item ' + i + ' ' + field)
        if (old.type === 'html' || old.type === 'video') {
          assert.equal(el.type, old.type, where)
          assert.equal(el.src, old.src, where)
        }
        if (patch[i]?.text) assert.ok(!el.tex, where + ' formula hides revised text')
      }
    }
  }
})

test('all projected equations, inline expressions and table cells are valid KaTeX', () => {
  for (const [id, deck] of Object.entries(decks)) {
    for (const page of projectLecture(id, deck).slides) {
      for (const [i, el] of page.elements.entries()) {
        const where = id + ' p' + page.id + ' item ' + i
        const formulas = el.tex ? [el.tex] : []
        for (const run of [...(el.paras ?? []).flat().map(r => r.t), ...(el.rows ?? []).flat()]) {
          assert.doesNotMatch(run, /[\t\r\b\f\v]/, where)
          assert.equal(run.split('$').length % 2, 1, where + ' unmatched math delimiter')
          assert.doesNotMatch(run.replace(/\$[^$]+\$/g, ''), /\\[a-zA-Z]/, where + ' raw command')
          for (const [, tex] of run.matchAll(/\$([^$]+)\$/g)) formulas.push(tex)
        }
        for (const tex of formulas) {
          assert.doesNotMatch(tex, /[\t\r\b\f\v]/, where)
          assert.doesNotThrow(() => katex.renderToString(tex, { strict: 'error', throwOnError: true }), where + ' ' + tex)
        }
      }
    }
  }
})

const otherCourses = ['analytical-mechanics', ...json('public/weblec/courses_special.json').map(c => c.id)]
const allCourses = { ...decks, ...Object.fromEntries(otherCourses.map(id => [id, json('public/weblec/' + id + '/weblec.json')])) }

test('lettered quiz answers have selectable options and valid answer keys in both players', () => {
  for (const [id, { slides }] of Object.entries(allCourses)) {
    const questions = slides.flatMap(p => p.interactions ?? [])
    if (!questions.length && cards[id]) {
      const c = cards[id]
      questions.push({ q: c.prediction, options: c.options, answer: c.correct, feedbackPerOption: c.feedback })
    }
    assert.ok(questions.length, id)
    for (const { q, answer, options, feedbackPerOption, explain, type } of questions) {
      const where = id + ' ' + q
      if (!options) {
        assert.equal(typeof answer, 'string', where)
        assert.ok(answer.trim() && type !== 'choice', where)
        assert.doesNotMatch(answer, /^[A-Z](?:[、,，\s]+[A-Z])*$/i, where)
        assert.doesNotMatch(q, /A[.．、][\s\S]*B[.．、]/, where)
        continue
      }
      assert.ok(options.length >= 2 && options.every(s => s.trim()), where)
      assert.equal(new Set(options).size, options.length, where)
      const keys = [answer].flat()
      assert.ok(keys.length && keys.every(i => Number.isInteger(i) && i >= 0 && i < options.length), where)
      assert.equal(new Set(keys).size, keys.length, where)
      if (feedbackPerOption) assert.equal(feedbackPerOption.length, options.length, where)
      for (const field of [q, ...options, explain, ...feedbackPerOption ?? []].filter(Boolean)) {
        for (const [, tex] of field.matchAll(/\$([^$]+)\$/g)) {
          assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true }), where)
        }
      }
    }
  }
})

test('manual stepping reaches every classroom question before advancing past it', () => {
  for (const [id, {slides}] of Object.entries(allCourses)) {
    const useCard = !slides.some(p => p.interactions?.length)
    for (const [i, page] of slides.entries()) {
      const stops = decks[id] ? stepStops(page, i) : [page.t_start, ...Object.values(page.stepTimes)].sort((a,b) => a-b)
      const next = slides[i+1]?.t_start
      if (next > page.t_end) assert.equal(narratedPageAt(slides, (page.t_end + next) / 2), page)
      const questions = useCard && cards[id].page === i+1
        ? [page.t_start + .1] : (page.interactions ?? []).map(q => q.t)
      const expected = [...new Set([...stops, ...questions])].sort((a,b) => a-b)
      let t = page.t_start + .01
      for (const cue of expected.slice(1)) {
        const result = nextLectureStop(stops, t, next, questions.find(q => q > t))
        assert.equal(result, cue, id + ' p' + page.id + ' at ' + t)
        t = result + .01
      }
      assert.equal(nextLectureStop(stops, t, next), next, id + ' p' + page.id)
    }
  }
})

test('slide navigation reaches each content element and every stop stays on its own page', () => {
  assert.deepEqual(Object.keys(decks).sort(), Object.keys(json('src/lib/textbook-map.json')).sort())
  for (const [id, { slides }] of Object.entries(decks)) {
    const { page, example } = cards[id]
    assert.ok(slides[page-1], id)
    for (const [i, slide] of slides.entries()) {
      const where = id + ' p' + slide.id
      for (const el of slide.elements) {
        const parts = [el.tex, ...(el.paras ?? []).flat().map(r=>r.t), ...(el.rows ?? []).flat(),
          ...(el.qa ?? []).flatMap(qa=>[qa.q,qa.a])]
        for (const part of parts.filter(Boolean))
          assert.doesNotMatch(part, /[\t\r\b\f\v]/, where+' escaped formula command')
      }
      const steps = revealSteps(slide, i, true)
      const stops = stepStops(slide, i)
      assert.equal(stops[0], slide.t_start, where)
      assert.ok(stops.every((s,j) => s < slide.t_end && (!j || s > stops[j-1])), where)
      if (i === 0 && slide.heading === '封面') {
        assert.deepEqual(steps, [0], where)
        assert.ok(slide.elements.every(el => el.type === 'text'), where)
        assert.ok(example.problem && example.steps.length && example.conclusion, where)
        continue
      }
      const previous = revealSteps(slide, i, false)
      assert.equal(steps.at(-1), previous.at(-1), where)
      assert.ok(slide.elements.every(el => el.step <= steps.at(-1)), where)
      if (previous.length !== steps.length) {
        assert.deepEqual(steps, previous.slice(1), where)
        assert.ok(slide.elements.filter(el => el.step <= steps[0]).length > 1, where)
      }
      for (const el of slide.elements) {
        for (const cell of el.rows?.flat() ?? []) {
          for (const [, tex] of cell.matchAll(/\$([^$]+)\$/g))
            assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true }), where)
        }
      }
    }
  }
})

test('the three model lessons have a separate reasoning check for each content page', () => {
  for (const id of ['kin1-1', 'kin5-3', 'kin13-2']) {
    const items = questions[id]
    assert.deepEqual(Object.keys(items), decks[id].slides.slice(1).map(p => String(p.id)))
    for (const entry of Object.values(items)) {
      for (const key of ['question', 'hint', 'answer']) {
        const body = entry[key]
        assert.ok(body?.trim(), id)
        assert.equal(body.split('$').length % 2, 1)
        for (const [, tex] of body.matchAll(/\$([^$]+)\$/g))
          assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true, strict: 'error' }), id)
      }
    }
  }
})

test('embedded simulations keep their timeline commands, even between two text steps', () => {
  const page = { elements: [
    { type: 'text', step: 0, y: 120, paras: [[{ b: true }]] },
    { type: 'html', step: 1, timelineSync: true, msgs: { 2: 'draw' } },
    { type: 'text', step: 3 }
  ] }
  assert.deepEqual(revealSteps(page, 0, true), [0,1,2,3])
  assert.deepEqual(revealSteps(page, 0, false), [0,1,2,3])
})


const modelIds = ['kin1-1','kin5-3','kin13-2']
const subjects = ['mechanics','fields','waves','thermal','modern']
const activities = {}
const pageChecks = {}
const pageHints = {}
for (const subject of subjects) {
  const dir = 'src/components/lecture/explorations/' + subject
  const { outputText } = ts.transpileModule(read(dir + '.ts'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  })
  const bundle = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(outputText))
  for (const id of Object.keys(bundle[subject])) assert.ok(!activities[id], id)
  Object.assign(activities, bundle[subject])
  Object.assign(pageChecks, json(dir + '.json'))
  Object.assign(pageHints, json(dir + '-hints.json'))
}

test('every lecture has a distinct exploration with finite labelled values at all slider stops', () => {
  assert.deepEqual(Object.keys(activities).sort(),Object.keys(decks).filter(id=>!modelIds.includes(id)).sort())
  assert.equal(new Set(Object.values(activities).map(d => d.question)).size, 125)
  for (const [id,d] of Object.entries(activities)) {
    for (const key of ['question','instruction','model','x','y','explain']) assert.ok(d[key].trim(), id+' '+key)
    const steps = (d.max - d.min)/d.step
    assert.ok(steps > 0 && steps < 10000 && Math.abs(Math.round(steps)-steps)<1e-8, id)
    const start = (d.start - d.min)/d.step
    assert.ok(start >= 0 && start <= steps && Math.abs(Math.round(start)-start)<1e-8, id)
    if (d.compare) assert.ok(d.legend?.length === 2 && d.legend[0] !== d.legend[1], id)
    let varies = false
    for (const f of [d.fn,d.compare].filter(Boolean)) {
      const values = new Set()
      for (const count of [Math.round(steps), ...(d.discrete ? [] : [Math.max(480,Math.round(steps))])]) {
        for (let i=0;i<=count;i++) {
          const x = Number((d.min+i*(d.max-d.min)/count).toPrecision(12))
          const v = f(x)
          assert.ok(Number.isFinite(v), id+' x='+x)
          values.add(v)
        }
      }
      if (values.size>1) varies=true
    }
    assert.ok(varies,id)
  }
})

test('interactive plots use legible scales, integer orders, and unrounded data', async () => {
  const { outputText } = ts.transpileModule(read('src/components/lecture/exploration-scale.ts'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  })
  const { xTicks, yScale } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(outputText))
  for (const [id,d] of Object.entries(activities)) {
    const xs = xTicks(d)
    assert.ok(xs.length > 2 && xs.length <= 13, id)
    for (const [i,x] of xs.entries()) {
      assert.ok(x >= d.min && x <= d.max && (!i || x > xs[i-1]), id + ' x=' + x)
      if (d.discrete) assert.ok(Number.isInteger(x), id)
      if (i) assert.ok((x - xs[i-1]) * 649 / (d.max - d.min) >= 52, id + ' scale is crowded')
    }
    const count = Math.round((d.max - d.min) / d.step)
    const values = [d.fn, d.compare].filter(Boolean).flatMap(fn =>
      Array.from({ length: count + 1 }, (_,i) => fn(Number((d.min + i*d.step).toPrecision(12)))))
    const lo = Math.min(d.yRange?.[0] ?? 0, ...values)
    const hi = Math.max(d.yRange?.[1] ?? 0, ...values)
    const { labels, low, high } = yScale(lo, hi, Boolean(d.yRange))
    assert.ok(low <= lo && high >= hi && labels.length >= 3 && labels.length <= 6, id)
    if (d.yRange) assert.deepEqual([low, high], [lo, hi], id)
    if (lo <= 0 && hi >= 0) assert.ok(labels.includes(0), id)
    for (const [i,v] of labels.entries()) {
      assert.equal(Number(v.toPrecision(4)), v, id + ' rounded ordinate')
      if (i) assert.ok((v - labels[i-1]) * 278 / (high - low) >= 45, id + ' labels are crowded')
    }
  }
  assert.deepEqual(xTicks(activities['kin16-3']), [0,30,60,90,120,150,180])
  assert.ok(xTicks(activities['kin12-10']).includes(1))
  assert.ok(xTicks(activities['kin14-4']).includes(0.8))
})

test('all 1426 content pages provide a question, a relevant hint and an answer, with parseable math', () => {
  let count = 0
  for (const [id,deck] of Object.entries(decks)) {
    const pages = deck.slides.filter(p => p.heading !== '封面')
    if (!modelIds.includes(id)) {
      assert.deepEqual([...Object.keys(pageChecks[id] ?? {}), ...Object.keys(pageHints[id] ?? {})].sort(),
        pages.map(p=>String(p.id)).sort(), id)
    }
    for (const p of pages) {
      count++
      const first = p.bullets.flatMap(b=>b.qa??[]).find(a => a.q && a.a)
      const model = questions[id]?.[p.id]
      const triple = model ? [model.question,model.hint,model.answer] :
        pageChecks[id]?.[p.id] ?? [first?.q,pageHints[id]?.[p.id],first?.a]
      const where = id+' p'+p.id
      assert.equal(triple.length,3,where)
      for (const item of triple) {
        assert.ok(item?.trim(),where)
        assert.equal(item.split('$').length%2,1,where)
        for(const [,tex] of item.matchAll(/\$([^$]+)\$/g))
          assert.doesNotThrow(()=>katex.renderToString(tex,{strict:'ignore',throwOnError:true}), where+' '+tex)
      }
    }
  }
  assert.equal(count,1426)
})

test('independent physical checkpoints for the live graph calculations', () => {
  const check = (id,x,y,second=false) => {
    const value = activities[id][second?'compare':'fn'](x)
    assert.ok(Math.abs(value-y)<1e-6, id+' '+x+' → '+value+' vs '+y)
  }
  check('pre_vector',120,-5)
  check('kin1-2',6,4)
  check('kin1-2',6,4,true)
  check('kin5-1',2,90)
  check('kin5-1',2,90,true)
  check('kin5-2',0,0)
  check('shm',1,-4)
  check('opt11-9',45,12.5)
  check('kin12-2',5,24.609375)
  check('kin12-10',1,1)
  check('kin13-6',300,0)
  check('kin13-9',0,0)
  check('kin13-9',.5,1)
  check('kin14-5',.6,.5)
  check('kin14-6',.8,2/3)
  check('kin15-8',.5,0,true)
  check('kin15-9',0,0,true)
  check('kin15-9',1,1,true)
  check('kin15-13',Math.SQRT1_2,.5)
  check('kin16-1',2,25)
})
