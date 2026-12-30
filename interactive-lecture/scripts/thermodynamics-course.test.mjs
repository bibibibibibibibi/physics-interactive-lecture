import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildSync } from 'esbuild'
import { courseExperiments,labExperiments } from '../public/labs/lab-experiments.js'
import { readChapter,courseId,sample,root,script,weeks,ranges } from './thermodynamics-source.mjs'

const json=path=>JSON.parse(readFileSync(resolve(root,path),'utf8'))
const {calendar,lessons}=json('public/thermodynamics/course.json')
const cards=json('public/thermodynamics/cards.json')
const catalog=json('src/lib/thermodynamics-units.json')
const content=(await Promise.all(ranges.map((_,i)=>readChapter(i+1)))).flat()
const compiled=buildSync({entryPoints:[resolve(root,'src/components/lecture/explorations/thermodynamics.ts')],
  bundle:true,write:false,format:'esm'})
const {thermalCourse}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].contents).toString('base64'))

test('the six chapters cover each original page once in the source index',()=>{
  const ids=lessons.map(l=>l.id)
  assert.equal(new Set(ids).size,39)
  assert.deepEqual(ids,catalog.menu.map(l=>l.id))
  assert.equal(ids[0],courseId(101))
  assert.equal(lessons.filter(l=>l.id===sample).length,1)
  for(const [i,total] of [33,54,55,61,50,26].entries()){
    const pages=lessons.filter(l=>l.c===i+1).flatMap(l=>{
      const [a,b]=l.range.split('–').map(Number)
      assert.ok(l.reference && l.task && l.goal && l.prior,l.id)
      return Array.from({length:b-a+1},(_,i)=>i+a)
    })
    assert.deepEqual(pages,Array.from({length:total},(_,i)=>i+1))
  }
})
test('weekly links share chapter IDs and keep the holiday and optional material separate',()=>{
  const ids=calendar.flatMap(w=>w.ids)
  assert.deepEqual(calendar.map(w=>w.ids),weeks.map(group=>group.map(courseId)))
  assert.deepEqual(ids,catalog.order)
  assert.deepEqual(ids.slice(6,8),[courseId(207),courseId(401)])
  assert.equal(new Set(ids).size,32)
  assert.equal(calendar.filter(w=>w.ids.length).length,15)
  assert.deepEqual(calendar[9].ids,[])
  assert.deepEqual(calendar.flatMap((w,i)=>w.report?[i+1]:[]),[4,8,11,14,16])
  for(const l of lessons)assert.equal(l.week,calendar.findIndex(w=>w.ids.includes(l.id))+1)
  assert.equal(lessons.filter(l=>!l.week&&l.c===3).length,7)
})
test('the same words, formulas and step timings drive narration, presenter and reader',()=>{
  for(const l of content){
    const path=resolve(root,'public/weblec',l.id)
    const deck=json(resolve(path,'weblec.json'))
    const reader=lessons.find(r=>r.id===l.id)
    assert.equal(deck.title,reader.title)
    assert.deepEqual(reader.pages,l.pages)
    assert.equal(deck.slides.length,l.pages.length+2)
    assert.equal(reader.count,deck.slides.length)
    assert.ok(statSync(resolve(path,'audio.mp3')).size>10000)
    const cues=script(l)
    for(const [i,s] of deck.slides.entries()){
      assert.equal(s.t_start,i?deck.slides[i-1].t_end:0)
      assert.ok(s.t_start<s.t_end)
      const subs=deck.subtitles.filter(t=>t.slide===s.id)
      assert.deepEqual(subs.map(t=>t.text),cues[i])
      for(const sub of subs)assert.ok(sub.start>=s.t_start&&sub.end<=s.t_end&&sub.end>sub.start)
      if(i>0)assert.deepEqual(Object.values(s.stepTimes),subs.slice(1).map(t=>t.start))
      if(i>0&&i<deck.slides.length-1)assert.deepEqual(s.elements.filter(e=>e.type==='tex').map(e=>e.tex),l.pages[i-1][2].map(r=>r[1]))
      for(const el of s.elements.filter(e=>e.type==='img'))assert.ok(statSync(resolve(path,el.src)).size)
      for(const cue of s.laser)assert.ok(s.bullets[cue.bullet]?.qa.length&&cue.start<cue.end&&cue.end<=s.t_end)
    }
    assert.equal(deck.duration,deck.slides.at(-1).t_end)
  }
})
test('one automatic prediction, three independent practice items, no mixed course IDs',()=>{
  const other=json('src/lib/textbook-map.json')
  for(const l of lessons){
    assert.ok(!Object.hasOwn(other,l.id))
    const deck=json('public/weblec/'+l.id+'/weblec.json')
    const choices=deck.slides.flatMap(s=>s.interactions??[])
    assert.equal(choices.length,1)
    if(l.id===sample)continue
    assert.equal(choices[0].q,cards[l.id].prediction)
    assert.equal(choices[0].answer,l.quiz[0][2])
    assert.ok(choices[0].t<deck.slides[0].t_end)
    assert.equal(l.quiz.length,3)
    assert.ok(deck.slides.at(-1).elements.some(e=>e.type==='html'&&e.src.endsWith('thermal-plot='+l.id)))
  }
})
test('compiled graph readouts reproduce every control position from the source',()=>{
  for(const {id,explore:e} of content){
    const d=thermalCourse[id]
    const count=Math.round((e.max-e.min)/e.step)
    assert.ok(Math.abs(count*e.step+e.min-e.max)<1e-7,id)
    for(let i=0;i<=count;i++){
      const x=Number((e.min+e.step*i).toPrecision(12))
      for(const key of e.compare?['fn','compare']:['fn']){
        assert.ok(Number.isFinite(d[key](x)),id)
        assert.equal(d[key](x),e[key](x),id)
      }
    }
  }
})
test('each chapter registers its own 3D experiment, camera views, preview and lesson',async()=>{
  const labs=courseExperiments.filter(e=>e.menu==='thermodynamics')
  const views=readFileSync(resolve(root,'public/labs/experiment-views.js'),'utf8')
  assert.equal(labs.length,39)
  assert.deepEqual(labs.map(l=>l.section),['1.1','1.2','1.3','1.4','1.5','1.6','2.1','2.2','2.3','2.4','2.5','2.6','2.7','3.1','3.2','3.3','3.4','3.5','3.6','3.7','4.1','4.2','4.3','4.4','4.5','4.6','4.7','4.8','5.1','5.2','5.3','5.4','5.5','5.6','6.1','6.2','6.3','6.4','6.5'])
  assert.deepEqual(catalog.labs,labs.map(({id,title,section})=>({id,title,section})))
  for(const lab of labs){
    const l=lessons.find(l=>l.id===(lab.lesson??lab.id))
    assert.equal(l.c+'.'+l.u,lab.section)
    assert.equal(l.lab,lab.id)
    assert.ok(lab.page>=1&&lab.page<=l.count)
    assert.ok(!labExperiments.some(other=>other.id===lab.id))
    assert.ok(views.includes("'"+(lab.views??lab.id)+"'"))
    const module=await lab.load()
    assert.equal(module.default.id,lab.id)
    assert.equal(typeof module.showFallback,'function')
    const image=readFileSync(resolve(root,'public/labs/previews/'+lab.id+'.webp'))
    assert.equal(image.toString('ascii',8,12),'WEBP')
  }
})
