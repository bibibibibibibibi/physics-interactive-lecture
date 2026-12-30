import {test} from 'node:test'
import {readFileSync, statSync} from 'node:fs'
import {buildSync} from 'esbuild'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import katex from 'katex'
import {pages,outline} from '../public/thermodynamics/td-c04-s06/slides.js'
import {between,pathState,processState} from '../public/thermodynamics/td-c04-s06/physics.js'
import {courseExperiments,experimentUrl,labExperiments} from '../public/labs/lab-experiments.js'
import {quiz} from '../public/thermodynamics/td-c04-s06/quiz.js'
import {pv,curves} from '../public/thermodynamics/td-c04-s06/graphs.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, 'Expected '+a+' to match '+b)
test('calendar week 6, periods 7–9 only, Ch. 4 source slides 23–44',()=>{
  assert.equal(pages[0].title,'第一定律对气体的应用')
  assert.deepEqual(outline.map(o=>o[1]),['第 7 节','第 8 节','第 9 节'])
  const sources=new Set()
  for(const p of pages.slice(1)){
    const [a,b=a]=p.source.split('–').map(Number)
    for(let i=a;i<=b;i++)sources.add(i)
    for(const [tex,explain] of p.rows){
      assert.ok(explain)
      katex.renderToString(tex,{displayMode:true,throwOnError:true})
    }
  }
  assert.deepEqual([...sources].sort((a,b)=>a-b),Array.from({length:22},(_,i)=>23+i))
})
test('three intervals, W positive into the system, each value in joules',()=>{
  for(const [a,b,u,w,q] of [[1,2,75,-125,200],[2,2.5,-18.75,-43.75,25],[2.5,3,-56.25,-31.25,-25],[1,3,0,-200,200]]){
    const delta=between(a,b,3)
    near(delta.u,u);near(delta.w,w);near(delta.q,q)
    near(between(b,a,3).q,-q)
  }
})
test('temperature and local heat rate have different zero slopes or zeros',()=>{
  for(const f of [3,5]){
    const v=f===3?2.5:7/3
    near(pathState(v,f).turn,v);near(pathState(v,f).dq,0)
    near(pathState(1.99,f).T,pathState(2.01,f).T)
    near(pathState(2,f).dq,100)
    assert.ok(pathState(v-.01,f).dq>0&&pathState(v+.01,f).dq<0)
    assert.doesNotMatch(pv(v,f),/NaN|undefined/)
  }
})
test('process table covers isochoric, isobaric, isothermal, adiabatic and polytropic paths',()=>{
  for(const n of [Infinity,0,1,5/3,1.3]){
    const z=processState(n,1)
    near(z.q+z.w,z.u);near(z.w,n===Infinity?0:n===1?-150*Math.log(2):150*(2**(1-n)-1)/(n-1))
    assert.doesNotMatch(curves('compare',n,1),/NaN|undefined/)
  }
  near(processState(5/3,1).q,0)
  assert.ok(processState(1.3,1).q>0 && processState(1.3,1).u<0)
})


const dir = new URL('../public/weblec/td-c04-s06/', import.meta.url)
const deck = JSON.parse(readFileSync(new URL('weblec.json', dir), 'utf8'))
const card = JSON.parse(readFileSync(new URL('../src/lib/thermodynamics-card.json', import.meta.url), 'utf8'))
test('shared presenter and classroom reproduce all source equations with synchronized narration and laser cues', () => {
  assert.equal(deck.slides.length, pages.length)
  assert.equal(deck.slides[0].heading, '封面')
  assert.equal(deck.slides[0].t_start, 0)
  assert.equal(deck.duration, deck.slides.at(-1).t_end)
  assert.ok(statSync(new URL('audio.mp3', dir)).size > 0)
  for (const [index, page] of deck.slides.entries()) {
    const source = pages[index]
    assert.equal(page.id, index + 1)
    assert.equal(page.kind, source.kind)
    assert.equal(page.source, source.source)
    if (index) assert.equal(page.t_start, deck.slides[index - 1].t_end)
    near(page.duration, page.t_end - page.t_start)
    const subs = deck.subtitles.filter(cue => cue.slide === page.id)
    assert.equal(subs.map(cue => cue.text).join(''), page.narration)
    assert.ok(subs.length > 0)
    for (const [i, cue] of subs.entries()) {
      assert.ok(cue.start >= (i ? subs[i-1].end : page.t_start))
      assert.ok(cue.start < cue.end && cue.end <= page.t_end)
    }
    assert.deepEqual(page.elements.filter(e => e.type === 'tex').map(e => e.tex), (source.rows ?? []).map(row => row[0]))
    assert.equal(page.stepTimes[0], undefined)
    if (index) assert.equal(page.heading, source.title)
    for (const el of page.elements) {
      assert.ok(subs.some(cue => cue.start === (el.step === 0 ? page.t_start : page.stepTimes[el.step])))
      if (el.type === 'html') {
        assert.equal(el.src, 'figure.html?kind=' + page.kind)
        assert.ok(statSync(new URL(el.src, dir)).isFile())
      }
    }
    for (const {bullet, start, end} of page.laser) {
      const target = page.bullets[bullet]
      assert.ok(target.hotspot && target.qa.length)
      assert.ok(start >= page.stepTimes[page.elements[target.elIdx].step])
      assert.ok(end > start && end <= page.t_end)
      for (const {a} of target.qa) for (const [,tex] of a.matchAll(/\$([^$]+)\$/g))
        katex.renderToString(tex, {throwOnError:true})
    }
  }
})

test('only the prediction after finding h interrupts the lesson, before the explanation', () => {
  const prompts = deck.slides.flatMap(page => (page.interactions ?? []).map(() => page.id))
  assert.deepEqual(prompts, [14])
  const page = deck.slides[card.page - 1]
  assert.equal(page.kind, 'temp')
  const [q] = page.interactions
  const rows = pages[page.id - 1].rows.length
  assert.ok(page.stepTimes[rows] < q.t && q.t < page.stepTimes[rows + 1])
  assert.equal(q.type, 'choice')
  assert.equal(q.q, card.prediction)
  assert.deepEqual(q.options, card.options)
  assert.equal(q.answer, card.correct)
  assert.deepEqual(q.feedbackPerOption, card.feedback)
})

test('the sheet and key points present derivations and actions, with questions available on demand', () => {
  for (const page of deck.slides.slice(1)) {
    const visible = page.elements.flatMap(e => e.paras?.flat().map(run => run.t) ?? [])
    assert.equal(visible[0], page.heading)
    assert.doesNotMatch(visible.join(''), /[？?]/, 'projected page ' + page.id)
    assert.ok(page.bullets.length)
    for (const b of page.bullets) {
      assert.doesNotMatch(b.text, /[？?]/)
      assert.ok(b.qa.some(({q,a}) => q.endsWith('？') && a.trim()))
    }
  }
})

test('the independent six-chapter menu uses the shared player and the same energy model as the lab', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const {outputFiles} = buildSync({
    absWorkingDir: root,
    stdin: { contents: `export * from './src/lib/teaching-series'
      export * from './src/components/lecture/explorations/index'`, resolveDir: root },
    alias: { '@': './src' }, format:'esm', bundle:true, write:false,
  })
  const {teachingSeries, thermodynamicsSample, explorations, hasStudyMenu} = await import('data:text/javascript;base64,' +
    Buffer.from(outputFiles[0].contents).toString('base64'))
  const course = teachingSeries.find(c => c.id === 'thermodynamics')
  assert.equal(course.title, '热学')
  assert.equal(course.englishTitle, 'Thermal Physics')
  assert.equal(course.groups[0].name, course.title)
  assert.ok(hasStudyMenu(course.id) && hasStudyMenu('physics'))
  const chapters = course.groups.flatMap(group => group.chapters)
  assert.equal(chapters.length,6)
  assert.match(chapters[3].title, /热力学第一定律/)
  assert.match(chapters[4].title, /热力学第二定律与熵/)
  assert.equal(chapters[3].labs[0].href,'/labs/index.html?menu=thermodynamics&chapter=4')
  assert.equal(thermodynamicsSample.experimentUrl,experimentUrl(thermodynamicsSample.id)+'&unit='+thermodynamicsSample.id)
  assert.equal(course.resources.find(r => r.label === '交互实验').href, '/labs/index.html?menu=thermodynamics')
  assert.deepEqual(chapters.map(ch=>ch.courses.length), [6,7,7,8,6,5])
  assert.equal(chapters[3].courses[5],thermodynamicsSample)
  assert.equal(thermodynamicsSample.title, deck.title)
  assert.equal(thermodynamicsSample.lectureUrl,undefined)
  assert.equal(thermodynamicsSample.slidesUrl,undefined)
  for (const key of ['guideUrl','textbookUrl','selfCheckUrl'])
    assert.ok(thermodynamicsSample[key].startsWith('/thermodynamics/' + thermodynamicsSample.id + '/'))
  const graph = explorations[thermodynamicsSample.id]
  for (let i=0; i<=200; i++) {
    const v = 1 + i/100
    near(graph.fn(v),pathState(v).u)
    near(graph.compare(v),pathState(v).q)
  }
})

test('the 3D lab shares the workspace while keeping the course sign convention and catalog', async () => {
  const entry = courseExperiments.find(lab => lab.menu === 'thermodynamics' && lab.id === 'td-c04-s06')
  assert.equal(entry.views,'thermodynamic-first-law')
  assert.equal(deck.slides[entry.page - 1].kind,'lab')
  assert.ok(!labExperiments.some(lab => lab.id === entry.id))
  assert.ok(statSync(new URL('../public/labs/previews/' + entry.id + '.webp',import.meta.url)).size > 0)
  const {default: experiment,sample} = await entry.load()
  assert.equal(experiment.id,entry.id)
  for (const f of [3,5]) {
    const e = f === 3 ? 2.5 : 7/3
    const h = sample(2,f), final = sample(e,f,2)
    near(h.temperature,200/8.314462618)
    near(final.pressure,200-50*e)
    near(final.dq,0)
    assert.ok(final.temperature < h.temperature && final.heat > 0 && final.work < 0)
    near(final.deltaU,final.heat+final.work)
    const reverse = sample(2,f,e)
    for (const key of ['heat','work','deltaU']) near(reverse[key],-final[key])
  }
  const run = sample(2.5,3,2)
  assert.deepEqual([run.heat,run.work,run.deltaU],[25,-43.75,-18.75])
})

test('self-check initially offers three questions with an optional separate set', () => {
  const first = quiz()
  assert.equal(first.match(/data-qgo=/g).length,3)
  assert.match(first,/data-qswitch>选做练习/)
})
