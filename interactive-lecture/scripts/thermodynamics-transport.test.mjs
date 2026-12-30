import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { root, courseId } from './thermodynamics-source.mjs'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { studyFor, studyLink, transportGroups } from '../public/thermodynamics/transport-study.js'
import { proofSheet } from '../public/thermodynamics/worksheets.js'
import { derivationsFor } from '../../lecture_factory/courses_web/td-course/derivations.mjs'
import shear, { sample } from '../public/labs/td-shear.js'
import tracer, { tracerState, centerTrace } from '../public/labs/td-tracer.js'
import layers, { layerState } from '../public/labs/td-layers.js'
import collision, { collisionState } from '../public/labs/td-collision.js'
import survival, { survivalState } from '../public/labs/td-survival.js'
import exchange, { exchangeState } from '../public/labs/td-exchange.js'
import dewar, { arrange, dewarState, angularSurvival } from '../public/labs/td-dewar.js'

const load = path => JSON.parse(readFileSync(resolve(root, 'public', path), 'utf8'))
const { lessons, calendar } = load('thermodynamics/course.json')
const cards = load('thermodynamics/cards.json')
const units = lessons.filter(l=>l.c===3)
const labs = courseExperiments.filter(e=>e.menu==='thermodynamics' && e.section.startsWith('3.'))
const defaults = model => Object.fromEntries(model.controls.map(c=>[c.key,c.value]))
const close = (a,b,tol=1e-9) => assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),a+' vs '+b)

test('three optional groups cover source pages 1–55 without adding to 45 scheduled periods',()=>{
  const periods = calendar.flatMap(w=>w.periods)
  assert.equal(periods.length,45)
  assert.equal(calendar[9].periods.length,0)
  assert.equal(calendar[12].periods.at(-1).id,courseId(205))
  assert.ok(periods.every(p=>!p.id.startsWith('td-c03-')))
  assert.deepEqual(units.map(l=>l.id),Array.from({length:7},(_,i)=>courseId(301+i)))
  assert.deepEqual(units.map(l=>l.range),['1–23','24–26','27–29','30–37','38–42','43–49','50–55'])
  assert.deepEqual(transportGroups.map(g=>g.units),[[1,2,3],[4,5],[6,7]])
  for (const l of units) {
    const task=studyFor(l)
    assert.equal(l.week,0)
    assert.equal(studyLink(l.u),'?mode=study&group='+task.group.number+'#study-'+l.u)
    const sections=task.parts.flatMap(p=>Array.from({length:p.end-p.start+1},(_,j)=>p.start+j))
    assert.deepEqual(sections,Array.from({length:l.count-2},(_,i)=>i+2))
    assert.ok(l.figures[task.illustration-2])
    assert.equal(l.boards.length,2)
    assert.ok(l.derivations.length>=2)
    assert.deepEqual(l.derivations,cards[l.id].derivations)
    assert.equal(new Set(l.derivations.map(d=>d.page)).size,l.derivations.length)
    for(const d of l.derivations)assert.ok(l.pages[d.page-2] && d.steps.length>=4 && d.conclusion && d.setup && d.check)
    for (const b of l.boards) assert.ok(b.steps.length>=3 && l.pages[b.page-2])
    assert.equal(task.board,l.boards[1])
    assert.equal(task.measures.length,task.columns.length)
    for(const label of task.measures.flat()) assert.ok(task.keys.includes(label))
    for(const key of ['activity','prediction','check','question','answer','hint'])assert.ok(task[key].length>8)
  }
})

test('all 22 printable derivations follow the lesson text and link to that exact page in both views',()=>{
  const items=units.flatMap(l=>derivationsFor(l).map(d=>({l,d})))
  assert.equal(items.length,22)
  assert.equal(items.reduce((n,{d})=>n+d.steps.length,0),107)
  const helpers={
    inline: s=>s, link:(url,text)=>'<a href="'+url+'">'+text+'</a>',
    slides:(l,p)=>'/slides/'+l.id+'/'+p, reading:(id,p)=>'/read/'+id+'/'+p,
  }
  for(const [i,{l,d}] of items.entries()){
    assert.deepEqual(d,l.derivations.find(a=>a.page===d.page))
    const sheet=proofSheet(l,d,i,items.length,helpers)
    assert.ok(sheet.includes('/read/'+l.id+'/'+d.page+'#proof-'+d.page))
    assert.ok(sheet.includes('/slides/'+l.id+'/'+d.page+'"'))
    let pos=-1
    for(const line of [d.problem,d.setup,...d.steps,d.conclusion,d.check]){
      const found=sheet.indexOf(line,pos+1)
      assert.ok(found>pos,l.id+' '+d.page+' '+line)
      pos=found
    }
  }
})

test('all seven transport lectures have narrated steps, topic-based page migration and one prediction stop', async()=>{
  assert.equal(labs.length,7)
  assert.ok(units.reduce((s,l)=>s+l.count,0)>=193)
  assert.ok(units.reduce((s,l)=>s+l.figures.filter(Boolean).length,0)>=136)
  for (const [i,l] of units.entries()) {
    const { slides }=load('weblec/'+l.id+'/weblec.json')
    assert.equal(l.count,slides.length)
    assert.ok(l.seconds>=1100 && l.count>=26 && l.figures.filter(Boolean).length>=17)
    assert.equal(l.expanded.length,i===0?17:14)
    for(const map of [l.previous,l.expanded]){
      assert.equal(map[0],1)
      assert.equal(map.at(-1),l.count)
      assert.ok(map.every((p,j)=>!j||map[j-1]<p))
    }
    const tutorial=cards[l.id].tutorial
    assert.ok(tutorial.length>=9)
    assert.equal(new Set(tutorial.map(t=>t.q)).size,tutorial.length)
    assert.equal(l.quiz.length,3)
    assert.equal(l.review.length,3)
    for(const t of tutorial)assert.ok(l.pages[t.page-2] && t.a.length>6)
    assert.equal(slides.filter(s=>s.interactions?.length).length,1)
    for(const [j,row] of l.pages.entries()){
      const s=slides[j+1]
      assert.equal(s.heading,row[0])
      assert.equal(s.elements.filter(e=>e.type==='tex').length,3)
      assert.equal(s.bullets.length,3)
      assert.ok(s.duration>10 && s.narration.includes(row[1]))
    }
    const lab=labs[i]
    const { default:model }=await lab.load()
    assert.ok(l.directLab && lab.id===model.id && l.lab===model.id)
    assert.equal(lab.lesson,l.id)
    assert.ok(readFileSync(resolve(root,'public/labs/previews',lab.id+'.webp')).length>4096)
    const embeds=slides.flatMap((s,k)=>s.elements.filter(e=>e.src?.includes('embed=slide')).map(e=>[k+1,e]))
    assert.deepEqual(embeds.map(([p])=>p),l.u===7?[lab.page,20]:[lab.page])
    for(const [p,e] of embeds) {
      assert.ok(e.src.includes('lab='+lab.id+'&embed=slide'))
      assert.ok(e.poster && e.poster===l.figures[p-2])
      if(p===20)assert.match(e.src,/setup=leak/)
    }
    for(const [,preset] of model.presets) {
      const v={...defaults(model),...preset}
      const rows=model.read(v,model.calculate(v))
      const labels=[...model.controls,...rows].map(r=>r.label)
      for (const key of studyFor(l).keys)assert.ok(labels.includes(key),key)
      for (const row of rows)assert.doesNotMatch(row.value,/NaN|Infinity|undefined/)
    }
  }
})

test('3.1 reversing a moving wall reverses momentum flux and drive, while the viscous loss remains positive',()=>{
  const v=defaults(shear)
  const a=sample(v), wide=sample({...v,gap:4}), back=sample({...v,speed:-.2})
  close(a.velocity,wide.velocity)
  close(a.gradient,100)
  close(a.flux,-.1)
  close(a.stress,2*wide.stress)
  close(a.force,.002)
  close(a.power,.0004)
  close(a.force,-back.force)
  close(a.flux,-back.flux)
  close(a.power,back.power)
  close(sample({...v,speed:0}).power,0)
})

test('3.2 paired Brownian increments isolate the drift term from the central variance',()=>{
  const v=defaults(tracer)
  const a=tracerState(v), b=tracerState({...v,drift:2}), c=tracerState({...v,drift:2,time:4})
  for(const batch of ['0','1','2','3'])for(const size of ['64','256','1024']){
    for(const time of [.1,.55,2,3.85,4]){
      const settings={...v,batch,size,time,drift:-2,diffusion:2}
      const line=centerTrace(settings)
      close(line[Math.round(time/.05)],tracerState(settings).mean)
      assert.ok(line.every(y=>Math.abs(y)<10))
    }
  }
  close(b.mean-a.mean,4)
  close(a.variance,b.variance)
  close(b.raw-b.mean**2,b.variance*(b.n-1)/b.n)
  close(b.estimate,b.variance/4)
  close(b.raw-a.raw,2*4*a.mean+16)
  close(b.spread,4)
  close(b.second,20)
  close(c.second,72)
  close(a.sem,.0625)
  close(tracerState({...v,size:'64'}).sem,4*a.sem)
  assert.notEqual(tracerState({...v,batch:'1'}).mean,a.mean)
})

test('3.3 heat flux is continuous while temperature can jump at the contact',()=>{
  const v=defaults(layers)
  const a=layerState(v), swap=layerState({...v,order:'ba'}), b=layerState({...v,contact:.1})
  close(a.power,100)
  close(a.flux,1000)
  close(a.gradient2,2*a.gradient1)
  close(a.probe,60)
  close(swap.power,a.power)
  close(swap.probe,40)
  close(b.power,60/.7)
  close(b.profile(0),80)
  close(b.profile(4),20)
  close(b.profile(2,'left')-b.profile(2,'right'),b.power*.1)
  close(b.minus,80-b.r1*b.power)
  close(b.plus,20+b.r2*b.power)
  close(-100*b.left*b.gradient1,-100*b.right*b.gradient2)
})


test('3.4 an encounter uses the sum of the radii and one mean relative speed',()=>{
  const v={...defaults(collision),offset:.42}
  const a=collisionState(v), both=collisionState({...v,diameter:.70})
  const mixed=collisionState({...v,diameter:.70,gas:'trace'})
  assert.equal(a.hit,false)
  assert.equal(mixed.hit,true)
  close(collisionState({...v,offset:0}).degrees,180)
  close(collisionState({...v,offset:.35}).degrees,0)
  close(mixed.degrees,73.7398,1e-6)
  close(Math.hypot(...mixed.outgoing),1)
  close(mixed.area,Math.PI*(.70+.35)**2/4)
  close(mixed.frequency,2.5e25*mixed.area*1e-18*mixed.relative)
  close(a.lambda,73.49520948)
  close(a.lambda,4*both.lambda)
  close(a.lambda,2.25*mixed.lambda)
  close(a.lambda*2,collisionState({...v,density:1.25}).lambda)
  close(a.lambda,collisionState({...v,gas:'trace'}).lambda)
})

test('3.5 the same beam collapses at fixed x/λ and the censored estimate includes every distance at risk',()=>{
  const v=defaults(survival), a=survivalState(v)
  const b=survivalState({...v,x:4,lambda:4}), c=survivalState({...v,x:4})
  assert.equal(a.survivors,1504)
  assert.equal(a.survivors,b.survivors)
  assert.ok(a.survivors>c.survivors)
  close(a.theory,Math.exp(-1))
  close(a.half,Math.LN2*2)
  close(a.sem,Math.sqrt(a.theory*(1-a.theory)/4096))
  close(a.inferred,-2/Math.log(a.fraction))
  close(c.theory,a.theory**2)
  const exposure=a.group.slice(0,a.n).reduce((s,d)=>s+Math.min(v.x,d.distance*v.lambda),0)
  close(a.mle,exposure/(a.n-a.survivors))
  close(b.mle,2*a.mle)
  const start=survivalState({...v,x:0})
  assert.equal(start.survivors,start.n)
  assert.equal(start.inferred,null)
  assert.equal(start.mle,null)
})

test('3.6 density cancels from η and κ in the hard sphere estimate, which stops at the small gap',()=>{
  const v=defaults(exchange), a=exchangeState(v), half=exchangeState({...v,density:1.2})
  const hot=exchangeState({...v,density:1.2,temperature:600}), thin=exchangeState({...v,density:1.2,gap:.1})
  close(a.lambda,.07655750988)
  close(a.diffusion,12.15445,1e-6)
  close(a.msd,2*a.diffusion*v.time)
  close(a.eta,13.562935,1e-6)
  close(a.kappa,10.06862,1e-6)
  close(half.slope,2*a.slope)
  close(half.eta,a.eta)
  close(half.kappa,a.kappa)
  close(half.flux,.5*a.flux)
  close(hot.pressure,a.pressure)
  close(hot.diffusion,2*Math.SQRT2*a.diffusion)
  close(hot.eta,Math.SQRT2*a.eta)
  assert.ok(thin.kn>=.1)
  for (const key of ['diffusion','slope','msd','eta','kappa']) assert.equal(thin[key],null)
})

test('3.7 gap controls rarefaction, diffuse emission is flux-weighted and the Dewar has a non-gas heat leak',()=>{
  const v=defaults(dewar), a=dewarState(v), wide=dewarState({...v,gap:'70'})
  assert.equal(a.kn,.1)
  assert.equal(wide.kn,.01)
  assert.equal(a.total,null)
  assert.equal(wide.gas,null)
  close(angularSurvival(1),.2193839344,1e-6)
  for(const kn of [.1,.5,1,10,100])assert.ok(angularSurvival(kn)<Math.exp(-1/kn))
  const lowPressure=arrange('leak')
  const leak=dewarState(defaults(lowPressure))
  for (const [,v] of lowPressure.presets){
    const state=dewarState(v)
    const graph=lowPressure.dial(v,state)
    close(graph.x,state.pressure)
    close(graph.curves[0](0),state.floor)
    close(graph.curves[1](0),0)
    close(graph.curves[0](graph.x),state.total)
    close(graph.curves[1](graph.x),state.gas)
  }
  close(leak.pressure,10)
  close(leak.total,1)
  close(leak.warming,3600/4200)
  const gas=dewarState({...v,logPressure:0})
  close(gas.total,.460)
  close(dewarState({...v,logPressure:-1}).total,.406)
  close(dewarState({...v,logPressure:0,support:'long'}).total,.335)
  close(dewarState({...v,logPressure:0,shield:'on'}).total,.385)
  close(dewarState({...v,logPressure:0,shield:'on',support:'long'}).total,.260)
  close(dewarState({...v,gap:'70',logPressure:1}).kn,10)
})

