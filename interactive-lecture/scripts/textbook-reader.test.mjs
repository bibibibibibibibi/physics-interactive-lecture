import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import katex from '../public/vendor/katex/katex.mjs'
import {labExperiments,experimentUrl} from '../public/labs/lab-experiments.js'
import {inquiryFor,plot,quantize} from '../public/learn/js/textbook-exploration.js'
import pilots,{walking,fluxAt,energyAt} from '../public/learn/js/inquiry-models.js'
import mechanics from '../public/learn/js/inquiry-mechanics.js'
import fields from '../public/learn/js/inquiry-waves.js'
import modern from '../public/learn/js/inquiry-modern.js'
import proofs from '../public/learn/js/textbook-proofs.js'

const load = name => JSON.parse(readFileSync(new URL('../public/learn/'+name+'.json',import.meta.url),'utf8'))
const index = load('reading/index')
const sections = Object.entries(index).flatMap(([ch,{sections}])=>sections.map(({sec})=>[ch,sec]))
const cards = load('lesson-cards'),plan=load('study-plan')
const close = (x,y,where) => assert.ok(Math.abs(x-y)<=Math.max(1e-30,Math.abs(y)*1e-8),where+' '+x+' vs '+y)
const math = tex => katex.renderToString(tex,{strict:'error',throwOnError:true,trust:false})
const text = (s,key) => {
  assert.ok(typeof s==='string' && s.trim(),key)
  for (const m of s.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)) math(m[1]??m[2])
}

test('three physical reference problems and their limiting cases',()=>{
  assert.deepEqual(walking(2),{position:4,distance:8,velocity:1,speed:2})
  assert.equal(walking(6).velocity,0)
  assert.ok(walking(8).velocity<0)
  for(let i=0;i<=8;i++) assert.ok(walking(i).speed>=Math.abs(walking(i).velocity))
  const centered=fluxAt(0),outside=fluxAt(3.5)
  close(centered.net,4e-9/8.8541878128e-12,'enclosed charge')
  close(centered.field,centered.net/(16*Math.PI),'central field')
  assert.equal(fluxAt(1.95).net,centered.net)
  assert.equal(fluxAt(2),null)
  assert.match(pilots['5.3'].render(2).why,/奇点/)
  assert.equal(outside.net,0)
  assert.equal(outside.inward,-outside.out)
  assert.ok(outside.field<0 && outside.out>0 && outside.out<fluxAt(2.05).out)
  close(outside.out/centered.net,(1-Math.sqrt(33)/7)/2,'exterior solid angle')
  for(let T=300;T<=540;T+=5){
    const {a,b,u,qa,qb}=energyAt(T)
    close(qa-a,u,'path A')
    close(qb-b,u,'path B')
    close(a-b,qa-qb,'fixed endpoints')
    close(u,3/8*8.314462618*(T-300),'monatomic ideal gas')
    assert.equal(a>b,T>300)
  }
  assert.match(pilots['13.2'].render(300).caption,/为零/)
})

test('each section has a distinct inquiry, reachable slider, finite graph and numerical reference',async()=>{
  const ids=[pilots,mechanics,fields,modern].flatMap(Object.keys)
  assert.equal(ids.length,135)
  assert.deepEqual(ids.sort(),sections.map(s=>s[1]).sort())
  const questions=new Set()
  for (const [,sec] of sections){
    const m=await inquiryFor(sec)
    for(const key of ['question','context','x','read','formula','summary'])text(m[key],sec+' '+key)
    questions.add(m.question)
    math(m.formula)
    const [l,h,s,o]=m.range
    assert.ok(l<h && s>0 && o>=l && o<=h && (h-l)/s<1e5,sec)
    for(const t of [o,h,...m.presets||[]])close(quantize(m.range,t),t,sec)
    if(!m.render){
      text(m.y,sec)
      const [input,expected]=m.test
      close(m.fn(input),expected,sec)
      for(let i=0;i<=500;i++)assert.ok(Number.isFinite(m.fn(i===500?h:l+i*(h-l)/500)),sec)
      for(let i=0;i<=Math.round((h-l)/s);i++)assert.ok(Number.isFinite(m.fn(quantize(m.range,l+i*s))),sec)
    }
    const render=m.render||plot(m)
    if(!m.render){
      const compared=render(h,false,l)
      assert.match(compared.why,/读数与记录值之差/,sec)
      assert.doesNotMatch(compared.why,/NaN|Infinity|undefined/,sec)
      assert.notEqual(compared.svg,render(h).svg,sec)
    }
    for(const t of [l,o,h,...m.presets||[]]){
      const graphic=render(t)
      assert.ok(graphic.svg && graphic.caption,sec)
      assert.doesNotMatch(JSON.stringify(graphic),/NaN|undefined|Infinity/,sec)
    }
  }
  assert.equal(questions.size,135)
})

test('all reading paths retain condition checks, independent practice and matching classroom links',async()=>{
  const covered=new Set(),standalone=[],shared=[]
  for(const [ch,sec] of sections){
    const data=load('reading/'+ch+'/'+sec.replace('.','-'))
    const m=await inquiryFor(sec)
    assert.equal(data.sec,sec)
    assert.equal(data.blocks[0].type,'section')
    assert.ok(!data.blocks.some(b=>b.type==='homework'),sec)
    for(const ex of data.blocks.filter(b=>b.type==='example'))assert.ok(ex.problem && ex.solution_steps.length,sec)
    const courses=data.courseIds || [data.courseId || data.homeworkLessonId || 'book-'+sec]
    if(courses.length>1)shared.push(sec)
    for(const key of courses){
      covered.add(key)
      const lesson=plan.lessons[key],card=cards[key]
      assert.equal(lesson.sec,sec)
      const q=m.prediction||card
      assert.ok(q.prediction && q.options.length>=2 && q.correct>=0 && q.correct<q.options.length && Number.isInteger(q.correct),key)
      assert.equal(q.options.length,q.feedback.length)
      const ex=card?.example||m.exercise
      assert.ok(ex.problem && ex.steps.length && ex.conclusion,key)
      if(!card){
        standalone.push(sec)
        const d=proofs[sec]
        assert.ok(!d.page && d.steps.length>=2,key)
        for(const f of ['question','conditions','trap','counter','bridge','check'])text(d[f],key+' '+f)
        for(const step of d.steps)text(step,key)
        for(const f of ['question','answer','goal'])text(lesson.check[f],key+' '+f)
      }
    }
  }
  assert.deepEqual(covered,new Set(Object.keys(plan.lessons)))
  assert.deepEqual(shared,['7.8','7.9'])
  assert.equal(standalone.length,9)
  assert.deepEqual(standalone.sort(),Object.keys(proofs).sort())
  for(const lab of labExperiments)for(const sec of [lab.section,...lab.related||[]]){
    assert.ok(plan.labs[sec].some(l=>l.url===experimentUrl(lab.id,lab.sectionViews?.[sec])),sec+' '+lab.id)
  }
})
test('essential diagrams are available before opening a solution',()=>{
  const ex=(name,i)=>load('reading/'+name).blocks.filter(b=>b.type==='example')[i].problem
  assert.match(ex('ch01/1-1',1),/<img[^>]+>/)
  assert.match(ex('ch05/5-3',0),/<img[^>]+>/)
})
