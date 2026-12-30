import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { root,courseId } from './thermodynamics-source.mjs'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { rod } from '../public/labs/td-rod.js'
import { calibrate } from '../public/labs/td-calibration.js'
import { response } from '../public/labs/td-response.js'
import { statistics, samplePaths } from '../public/labs/td-brownian.js'
import { wallPressure } from '../public/labs/td-wall-pressure.js'
import { potential } from '../public/labs/td-potential.js'
import { speedBand } from '../public/labs/td-speed-distribution.js'
import { gasAt } from '../public/thermodynamics/isotherm.js'
import { speedSample, distribution } from '../public/thermodynamics/distribution.js'
import { keepUnits, worksheet } from '../public/thermodynamics/worksheets.js'
import { markAttempt, practiceKey, recallQuestions, save, readPractice } from '../public/thermodynamics/notebook.js'
import { boardsFor } from '../../lecture_factory/courses_web/td-course/boards.mjs'

const json=path=>JSON.parse(readFileSync(resolve(root,path),'utf8'))
const {calendar,lessons}=json('public/thermodynamics/course.json')
const menu=json('src/lib/thermodynamics-units.json')
const near=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),String(a)+' vs '+String(b))

test('the three meetings of Chapter 1 have six independent instruments and nine complete periods',()=>{
  const first=lessons.filter(l=>l.c===1)
  assert.deepEqual(first.map(l=>l.week),[1,2,2,2,3,3])
  assert.deepEqual(first.map(l=>l.lab),['td-rod','td-calibration','td-response','td-brownian','td-wall-pressure','td-potential'])
  for(const l of first){
    const periods=calendar[l.week-1].periods.filter(p=>p.id===l.id)
    assert.equal(periods[0].first,1)
    assert.equal(periods.at(-1).last,l.count)
    assert.equal(periods.reduce((total,p)=>total+p.seconds,0),l.seconds)
    assert.ok(l.count>=15&&l.seconds>=540)
    assert.ok(l.directLab && l.figures.filter(Boolean).length>=4)
    for(const [i,page] of l.previous.entries()){
      assert.ok(page>0&&page<=l.count)
      if(i)assert.ok(page>l.previous[i-1])
    }
  }
  assert.equal(first[0].count,33)
  assert.deepEqual(calendar[0].periods.map(p=>[p.first,p.last]),[[1,8],[9,21],[22,33]])
})

test('every period has an original board exercise, time allocation, review answer and printable page',()=>{
  assert.equal(menu.periods.length,45)
  const unique=new Set()
  for(const l of lessons){
    assert.deepEqual(l.boards,boardsFor(l))
    for(const b of l.boards){
      assert.equal(b.steps.length,3)
      assert.ok(!unique.has(b.problem))
      unique.add(b.problem)
      assert.ok(b.page>=2&&b.page<=l.count&&b.conclusion.length>5)
    }
  }
  assert.equal(unique.size,45 + 2 * 7) // scheduled exercises plus two for each transport unit
  for(const [i,w] of calendar.entries()){
    assert.equal(w.periods.filter(p=>p.pace.talk>0).length,w.report?1:0)
    for(const [j,p] of w.periods.entries()){
      const l=lessons.find(s=>s.id===p.id)
      assert.equal(p.number,7+j)
      assert.ok(p.first<=p.board.page && p.board.page<=p.last)
      assert.ok(l.boards.some(b=>b.problem===p.board.problem))
      assert.equal(Object.values(p.pace).reduce((n,a)=>n+a,0),45)
      assert.equal(p.pace.explain,Math.ceil(p.seconds/60))
      assert.ok(p.answer.length>10&&p.hint.length>6)
      const html=worksheet(i+1,p,l,s=>s)
      assert.ok(html.includes(p.board.problem)&&html.includes(p.question))
      assert.ok(!html.includes(p.answer))
      const image=html.match(/src="(\/[^"]+)"/)[1]
      assert.ok(existsSync(resolve(root,'public'+image)),image)
    }
  }
  const optional=calendar.flatMap(w=>w.periods.filter(p=>p.extension))
  assert.deepEqual(optional.map(p=>[p.id,p.last]),[[courseId(207),19],[courseId(403),24],[courseId(405),27],[courseId(407),24],[courseId(502),29],[courseId(604),29],[courseId(605),21]])
})

test('all 117 core items target a real argument and give distinct feedback for both distractors',()=>{
  const questions=new Set()
  for(const l of lessons){
    assert.equal(l.review.length,3)
    for(const [i,r] of l.review.entries()){
      assert.ok(l.pages[r.page-2]?.[0])
      const [q,choices,k,why]=l.quiz[i]
      questions.add(q)
      assert.equal(choices.length,3)
      assert.ok(why)
      assert.equal(r.hints[k],null)
      assert.equal(new Set(r.hints.filter(h=>typeof h==='string'&&h.length>=6)).size,2,q)
    }
  }
  assert.equal(questions.size,117)
})

test('1-1 rod readings recover heat flow, sign reversal and the energy crossing in one minute',()=>{
  const s={left:60,right:20,area:2}
  for(const [position,t] of [[.25,50],[.5,40],[.75,30]]){
    const a=rod({...s,position}),b=rod({...s,position,left:20,right:60})
    near(a.temperature,t);near(a.temperature+b.temperature,80)
    near(a.power*60,192);near(b.power,-a.power)
    near(a.flux,16000)
  }
  near(rod({...s,position:.25,left:20}).power,0)
})

test('1-2 calibration can be inverted across the entire dial, including zero and both endpoints',()=>{
  for(let j=0;j<=20;j++)for(let bath=0;bath<=100;bath++){
    const curve=j/20
    const a=calibrate({bath,curve})
    near(a.corrected,bath)
    near(a.gap,calibrate({bath:100-bath,curve}).gap)
    if(!bath||bath===100)near(a.gap,0)
    assert.ok(a.gap<=25*curve+1e-8)
  }
})

test('1-3 three constrained paths recover the response coefficients and finite compression',()=>{
  const x=path=>[response({path,change:-1}),response({path,change:1})]
  const [a,b]=x('constantP'),[c,d]=x('constantV'),[e,f]=x('constantT')
  const beta=(b.V-a.V)/(b.T-a.T)/3
  const alpha=(d.p-c.p)/(d.T-c.T)/100
  const kappa=-(f.V-e.V)/(f.p-e.p)/3
  near(beta,1/300);near(alpha,1/300)
  near(kappa,.01,1.1e-6);near(100*kappa*alpha,beta,4e-7)
  near(response({path:'constantT',change:10}).V,3/1.1)
  for(const s of [a,b,c,d,e,f])near(s.p*s.V/s.T,1)
})

test('1-4 scaling and subtracting the drift use identical microscopic increments',()=>{
  const params={sample:0,amount:256,time:4,diffusion:2,drift:0}
  const a=statistics(params),b=statistics({...params,drift:2}),c=statistics({...params,diffusion:8})
  near(a.theory(16),2*a.theory(4))
  near(b.mean-a.mean,8);near(b.variance,a.variance)
  near(b.rms**2,b.variance+b.mean**2)
  near(c.rms,2*a.rms);near(c.first,2*a.first)
  assert.deepEqual(samplePaths(77)[0],samplePaths(77)[0])
  assert.notEqual(a.first,statistics({...params,sample:1}).first)
})

test('1-5 equal speed means can hide unequal pressures, and angular weights do not alter that result',()=>{
  const v={speed:400,density:1,angle:60}
  for(const direction of ['six','isotropic']){
    const simple=wallPressure({...v,direction}),pair=wallPressure({...v,direction,distribution:'pair'})
    near(pair.flux,simple.flux)
    near(pair.pressure,1.25*simple.pressure)
    near(1-simple.pressure/pair.pressure,.2)
  }
})

test('1-6 force is a negative derivative, and turning points and zero-potential radii differ',()=>{
  const value=(distance,energy=1)=>potential({distance,energy})
  near(value(1).F,0);near(value(1).U,-1)
  near(value(2**(-1/6)).U,0);assert.ok(value(2**(-1/6)).F>0)
  const h=1e-6
  for(const x of [.79,.94,1.1,1.5,1.8])near(value(x).F,(value(x-h).U-value(x+h).U)/(2*h),1e-7)
  for(let energy=0;energy<=8;energy+=.25)near(value(value(1,energy).turn,energy).K,0)
  near(gasAt(0,0,1).z,1)
  assert.ok(gasAt(2,.05,1).z<1&&gasAt(2,.05,.1).z>1)
  assert.throws(()=>gasAt(2,.05,.05),RangeError)
})

test('the Week 12 histogram reuses the sample and preserves scaled windows under heating',()=>{
  const v={t:300,m:28,n:6000,bin:25,lo:300,hi:600,scaled:true}
  const sample=speedSample(140,v.n)
  const a=distribution(v,sample),b=distribution({...v,t:1200,bin:50},sample)
  assert.equal(a.hits,b.hits)
  assert.equal(a.bins.reduce((n,k)=>n+k,0),v.n)
  assert.deepEqual(a.bins,b.bins)
  near(b.conditional,2*a.conditional)
  const all=speedBand(a.peak,0,10*a.peak)
  near(all.gasBand,1,1e-7);near(all.beamBand,1,1e-7);near(all.moment,a.avg,1e-7)
  assert.throws(()=>speedBand(a.peak,100,99),RangeError)
})

test('reviewing the first mistake in an older quiz preserves both other attempts and the original score',()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const data=new Map()
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>data.get(key)??null,
    setItem:(key,value)=>data.set(key,value)
  }})
  try {
    for (const l of lessons){
      const answers=l.quiz.map(q=>(q[2]+1)%3)
      save(practiceKey(l.id),{complete:true,score:0,answers})
      assert.deepEqual(recallQuestions([l]).map(entry=>entry.value),answers)
      for(const i of [1,0,2]){
        markAttempt(l.id,i,l.quiz[i][2],l.quiz[i][2])
        assert.equal(recallQuestions([l]).length,2-[1,0,2].indexOf(i))
      }
      assert.deepEqual(readPractice(l.id),{complete:true,at:3,score:0,answers})
    }
  } finally {
    if(old)Object.defineProperty(globalThis,'localStorage',old)
    else delete globalThis.localStorage
  }
})

test('all lesson questions link to valid derivations and worksheet units stay with the value',()=>{
  const cards=json('public/thermodynamics/cards.json')
  let count=0
  for (const l of lessons){
    if(l.id==='td-c04-s06')continue
    for (const item of cards[l.id].tutorial){
      assert.ok(item.q && item.a && item.page>=2 && item.page<l.count,l.id)
      if(l.c===1)count++
    }
  }
  assert.ok(count>=38)
  assert.equal(keepUnits('5 s 内升高 1.2 ℃，共吸热 14 J。'), '5\u00a0s 内升高 1.2\u00a0℃，共吸热 14\u00a0J。')
  assert.equal(keepUnits('2 mol 和 120 kPa'), '2\u00a0mol 和 120\u00a0kPa')
})

test('embedded instruments use the course registry and open beside the corresponding derivation',async()=>{
  const registry = new Map(courseExperiments.map(lab => [lab.id,lab]))
  const seen = new Set()
  const embedded = []
  for (const l of lessons) {
    const {slides} = json('public/weblec/'+l.id+'/weblec.json')
    for (const slide of slides) {
      for (const frame of slide.elements.filter(e => e.type==='html' && e.src.includes('embed=slide'))) {
        const lab = registry.get(l.lab)
        const station=lab.stations?.find(([page])=>page===slide.id)
        if (lab.stations) assert.ok(station,l.id+' p'+slide.id)
        const variant=station?.[1]
        assert.equal(frame.src,'../../labs/experiment-3d.html?lab='+lab.id+'&embed=slide'+(variant?'&setup='+variant:''))
        assert.ok(lab.lesson===l.id || lab.also.includes(l.id))
        if (l.id===lab.lesson && !variant) assert.equal(slide.id,lab.page)
        assert.equal(slide.elements.filter(e => e.type==='tex').length,3)
        if (frame.poster) assert.ok(existsSync(resolve(root,'public/weblec',l.id,frame.poster)))
        const setup=variant?l.id+'-'+variant:l.id
        assert.ok(!seen.has(setup))
        seen.add(setup)
        embedded.push(lab.id)
      }
    }
  }
  assert.equal(embedded.length,67)
  assert.ok(seen.has('td-c02-s04-shell'))
  assert.ok(seen.has('td-c02-s06-rotor'))
  assert.ok(seen.has('td-c03-s07-leak'))
  for (const lab of registry.values()) {
    const module = await lab.load()
    assert.equal(module.default.id,lab.id)
    assert.equal(typeof module.showFallback,'function')
    if (lab.id==='td-c04-s06') continue
    assert.ok(seen.has(lab.lesson))
    if (/^[1-5]\./.test(lab.section)) {
      const experiment=module.default
      assert.ok(experiment.presets.length>=2)
      const chart=experiment.chart
      if(chart.views){
        for (const view of ['pv','ts'])assert.equal(chart.views({view}).legend.length,2)
      }else assert.equal(chart.legend.length,2)
    }
  }
})

test('Week 6 has a piston experiment and a unique textbook target for each content slide',async()=>{
  const {slides} = json('public/weblec/td-c04-s06/weblec.json')
  const {page} = courseExperiments.find(lab => lab.id==='td-c04-s06')
  assert.ok(slides[page-1].elements.some(el => el.type==='html' && el.src==='figure.html?kind=lab'))
  const { reading } = await import('../public/thermodynamics/td-c04-s06/reading.js')
  const katex=(await import('katex')).default
  const source=reading(katex)
  const targets = [...source.matchAll(/data-reading="([\d ]+)"/g)].flatMap(m=>m[1].split(' ').map(Number))
  assert.deepEqual(targets.sort((a,b)=>a-b),slides.slice(1).map(slide=>slide.id))
})
