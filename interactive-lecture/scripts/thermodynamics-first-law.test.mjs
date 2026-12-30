import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { root, courseId, sample } from './thermodynamics-source.mjs'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { proofSheet, worksheet } from '../public/thermodynamics/worksheets.js'
import { reading } from '../public/thermodynamics/study-tools.js'
import { tutorialFor } from '../../lecture_factory/courses_web/td-course/tutorial.mjs'
import { derivationsFor } from '../../lecture_factory/courses_web/td-course/derivations.mjs'
import { loadState } from '../public/labs/td-loading.js'
import { loadWork, pathWork } from '../public/labs/td-work.js'
import { heatBalance, cupState } from '../public/labs/td-calorimeter.js'
import { expansionEnd, jouleState } from '../public/labs/td-joule.js'
import { processPoint } from '../public/labs/td-process.js'
import { engineState, arrange as engine } from '../public/labs/td-engine.js'
import { reservoirState, loopState, throttleState } from '../public/labs/td-throttle.js'
import { sample as piston } from '../public/thermodynamics/td-c04-s06/experiment.js'

const read = file => readFileSync(resolve(root,'public',file),'utf8')
const {lessons,calendar} = JSON.parse(read('thermodynamics/course.json'))
const cards = JSON.parse(read('thermodynamics/cards.json'))
const units = lessons.filter(l=>l.c===4)
const rigs = courseExperiments.filter(l=>l.menu==='thermodynamics' && l.section.startsWith('4.'))
const periods = calendar.flatMap((w,i)=>w.periods.filter(p=>p.id.startsWith('td-c04-')).map(p=>({...p,week:i+1})))
const close = (a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),a+' vs '+b)
const R=8.314462618

test('first law follows the 61 source pages and the eleven 45-minute periods in Weeks 4–7',()=>{
  assert.deepEqual(units.map(l=>l.range),['1–7','8–17','18–22','23–27','28–39','40–44','45–56','57–61'])
  assert.deepEqual(units.map(l=>l.count),[27,28,26,26,31,30,32,30])
  assert.equal(calendar[3].periods[0].id,courseId(207))
  assert.deepEqual(periods.map(p=>[p.week,p.number,Number(p.id.slice(-2)),p.first,p.last]),[
    [4,8,1,1,15],[4,9,1,16,27],
    [5,7,2,1,17],[5,8,2,18,28],[5,9,3,1,24],
    [6,7,4,1,26],[6,8,5,1,27],[6,9,6,12,30],
    [7,7,7,1,10],[7,8,7,11,24],[7,9,8,1,30],
  ])
  assert.equal(periods[1].pace.talk,12)
  for (const p of periods) {
    const l=units.find(l=>l.id===p.id)
    assert.equal(Object.values(p.pace).reduce((s,n)=>s+n,0),45)
    assert.equal(p.pace.explain,Math.ceil(p.seconds/60))
    assert.ok(p.pace.activity>=7 && p.pace.check>=6)
    assert.ok(p.board.page>=p.first && p.board.page<=p.last)
    const body=worksheet(p.week,p,l,x=>x)
    assert.ok(body.includes(p.focus) && body.includes(p.board.problem))
    assert.ok(body.includes('/weblec/'+l.id+'/figure-'))
    assert.ok(!body.includes(p.answer))
  }
})

test('each proof can be consulted from its own page and printed with the corresponding diagram',()=>{
  const all=units.flatMap(l=>l.derivations)
  assert.equal(all.length,34)
  assert.equal(all.reduce((n,d)=>n+d.steps.length,0),136)
  const helpers={inline:s=>s,link:(url,text)=>'<a href="'+url+'">'+text+'</a>',
    slides:(l,p)=>'/slides.html?course='+l.id+'&page='+p,reading}
  const seen=new Set()
  for(const l of units){
    const card=cards[l.id]
    assert.deepEqual(card.derivations,derivationsFor(l))
    assert.deepEqual(card.tutorial,tutorialFor(l))
    assert.equal(card.tutorial.length,9)
    for(const {page,q,a} of card.tutorial){
      assert.ok(l.pages[page-2] && a.length>8 && !seen.has(q),q)
      seen.add(q)
    }
    assert.equal(new Set(l.derivations.map(d=>d.page)).size,l.derivations.length)
    for(const d of l.derivations){
      const html=proofSheet(l,d,all.indexOf(d),all.length,helpers)
      assert.ok(html.includes(reading(l.id,d.page)+'#proof-'+d.page))
      assert.ok(html.includes(helpers.slides(l,d.page)+'"'))
      assert.ok(html.includes('/weblec/'+l.id+'/'+l.figures[d.page-2]))
      assert.ok(d.steps.length>=4)
      let cursor=-1
      for(const line of [d.problem,d.setup,...d.steps,d.conclusion,d.check]){
        const next=html.indexOf(line,cursor+1)
        assert.ok(line && next>cursor,l.id+' '+d.page+' '+line)
        cursor=next
      }
    }
  }
})

test('230 slides retain the existing example, one automatic prediction per unit and a narrated explanation per page',()=>{
  let illustrated=0
  for(const l of units){
    const folder='weblec/'+l.id+'/'
    const deck=JSON.parse(read(folder+'weblec.json'))
    const prompts=deck.slides.flatMap(p=>p.interactions?.map(()=>p.id)??[])
    assert.deepEqual(prompts,[l.id===sample?14:1])
    assert.ok(deck.subtitles.length>=4*l.count)
    for(const page of deck.slides) {
      assert.ok(deck.subtitles.some(t=>t.start>=page.t_start && t.start<page.t_end && t.text.trim()))
      const src=l.figures[page.id-2]
      if(!src){
        assert.ok(page.id===1 || page.id===l.count || l.id===sample)
        continue
      }
      const svg=read(folder+src)
      assert.match(svg,/^<svg /)
      assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<image/)
      illustrated++
    }
    if(l.id===sample)continue
    for(const pages of [l.previous,l.expanded]){
      assert.equal(pages[0],1)
      assert.equal(pages.at(-1),l.count)
      assert.ok(pages.every((p,i)=>!i || p>pages[i-1]))
    }
  }
  assert.equal(illustrated,199)
})


test('each of the sixteen activities has its own place in a scheduled period, including the original piston',async()=>{
  assert.deepEqual(rigs.map(r=>r.section),units.map(l=>'4.'+l.u))
  const setups=[]
  for(const r of rigs){
    const l=units.find(l=>l.lab===r.id)
    const mod=await r.load()
    assert.equal(l.id,r.lesson??r.id)
    const within=periods.filter(p=>p.id===l.id)
    const activities=r.stations??[[r.page,'']]
    for(const p of within){
      const local=activities.filter(([page])=>page>=p.first && page<=p.last)
      assert.ok(local.some(([,name])=>name===(p.setup??'')),p.focus)
    }
    for(const [page,name] of activities){
      assert.equal(within.filter(p=>page>=p.first && page<=p.last).length,1)
      setups.push([l.u,page,name])
      if(r.id===sample)continue
      const lab=mod.arrange?.(name)??mod.default
      assert.equal(lab.id,r.id)
      assert.equal(lab===mod.default,!name)
      const defaults=Object.fromEntries(lab.controls.map(c=>[c.key,c.value]))
      const cases=lab.presets.map(([,values])=>({...defaults,...values}))
      assert.ok(cases.length>=2)
      for(const control of lab.controls){
        const list=control.options?.map(a=>a.value)??[control.min,control.max]
        for(const value of list)cases.push({...defaults,[control.key]:value})
      }
      for (const values of cases) {
        const state=lab.calculate(values)
        const rows=lab.read(values,state)
        const {indicators,detail,curves}=lab.dial(values,state)
        assert.equal(indicators.length,3)
        assert.ok(rows.length>=3 && curves.length>=1)
        assert.doesNotMatch(JSON.stringify([rows,indicators,detail]),/NaN|Infinity|undefined/,r.id)
        for(const row of rows)assert.ok(row.label && row.value!==undefined)
      }
    }
  }
  assert.deepEqual(setups,[
    [1,15,'steps'],[1,20,''],[2,17,'load'],[2,22,''],[3,7,'empty'],[3,20,''],
    [4,10,''],[4,15,'attraction'],[5,26,''],[6,16,''],
    [7,8,'rectangle'],[7,15,'closure'],[7,21,''],[8,9,'pump'],[8,19,''],[8,29,'loop'],
  ])
})

test('4-1 equilibrium bounds converge, while dry friction survives the zero-speed limit',()=>{
  const v=1.5, drag=5
  for(const n of [1,2,4,8,16,32,64]){
    const s=loadState({v,n,direction:'up'})
    assert.ok(s.back>200*Math.LN2 && s.out<200*Math.LN2)
    close(s.loss,100/n)
    close(s.load,200/(1+Math.ceil((v-1)*n)/n))
    if(n===2)close(s.out,100/1.5+50)
  }
  for(const [speed,loss] of [[0,10],[.05,12],[.10,14]]){
    const s=loadState({v,drag,speed})
    close(s.back-s.out,loss)
    close((s.down+s.up)/2,200/v)
    close((s.down-s.up)*1000*.005/2,s.force)
  }
})

test('4-2 external work takes its sign from the boundary and its magnitude from the whole path',()=>{
  const a=loadWork({p:150,cm:30})
  close(a.delta,1.5)
  close(a.w,-225)
  close(a.u,337.5)
  close(a.q,562.5)
  const net=[]
  for (const turn of [1,1.5,2]){
    const at=progress=>pathWork({turn,progress,path:'steps'})
    close(at(100).w,at(200).w)
    const {u,q,w}=at(300)
    close(w,-100*(turn-1)-200*(2-turn))
    close(u,450)
    close(q+w,u)
    net.push(q)
  }
  close(net[0]-net[2],100)
  for(const path of ['linear','steps'])for(const turn of [1,1.5,2]){
    const start=pathWork({path,turn,progress:300})
    for(const t of [0,35,99,124,200,256,300]){
      const fwd=pathWork({path,turn,progress:300-t})
      const rev=pathWork({path,turn,progress:t,direction:'reverse'})
      close(fwd.p,rev.p)
      close(fwd.v,rev.v)
      for(const key of ['w','u','q'])close(fwd[key]-start[key],rev[key])
    }
  }
  const back=pathWork({turn:2,progress:300,path:'steps',direction:'reverse'})
  close(back.w,100)
  close(back.q+net[0],100)
  close(pathWork({turn:1,progress:300,path:'linear'}).q,net[1])
})

test('4-3 subtraction of empty-cup and heat loss terms, including a reversal of the thermal input',()=>{
  for(const leak of [0,.5,1]){
    const model=cupState({power:10,leak,fill:'full',delta:5})
    close(model.corrected,16)
    close(model.input-model.lost,model.stored)
    close(model.raw,160/(10-leak))
    if(!leak){close(model.t0,20);close(model.t1,28)}
  }
  for (const electric of [0,180,580,670]){
    const {q,h,w,u}=heatBalance({electric,rise:10})
    close(w,-20*R)
    close(h,580)
    close(u,w+electric+q)
    close(q,580-electric)
  }
})

test('4-4 the gas and calorimeter together conserve energy, and varying the empty volume recovers a',()=>{
  for(const volume of [.5,1,2]){
    const ideal=expansionEnd(volume,0,0)
    close(ideal.t,300)
    close(ideal.ratio,1/(1+volume))
    for(const wall of [0,4000]){
      const q=expansionEnd(volume,.2,wall)
      close(q.gasEnergy+q.wallEnergy,0)
      close(q.inferred,.2)
      close(q.drop,200*volume/((1+volume)*(20+wall)))
      const before=jouleState({volume,a:.2,wall,valve:'before'})
      const after=jouleState({volume,a:.2,wall,valve:'after'})
      close(before.right,0)
      close(after.right,after.left)
      close(after.temp,q.t)
    }
  }
  assert.equal(expansionEnd(0,.2,0).inferred,null)
})

test('4-5 all five processes obey the first law and the power integral approaches the logarithm continuously',()=>{
  for(const n of [0,1-1e-10,1,1+1e-10,1.4,5/3,2]){
    for(const f of [0,.5,1]){
      const s=processPoint('poly',n,f)
      close(s.u,s.q+s.w)
      close(s.p*s.v,2*s.t)
      if(Math.abs(1-n)<1e-9)close(s.w,-600*Math.log1p(f))
      else close(s.w,(s.p*s.v-600)/(n-1))
    }
  }
  const isoV=processPoint('isoV',1,1), isoP=processPoint('isoP',1,1)
  close(isoV.q,300)
  close(isoP.q,500)
  close(isoP.u,isoV.u)
  const ad=processPoint('adiabatic',1,1)
  close(ad.t,300/2**(2/3))
  close(ad.q,0)
  close(processPoint('isoT',1,1).q,600*Math.LN2)
  const poly=processPoint('poly',1.4,1)
  assert.ok(poly.t<300 && poly.q>0 && poly.w<0)
})

test('4-6 the temperature maximum is fixed but the zero of the heat derivative moves with heat capacity',()=>{
  for(const f of [3,5]){
    const h=piston(2,f), v=f===3?2.5:7/3
    assert.ok(h.dq>0)
    close(piston(1.97,f).temperature,piston(2.03,f).temperature)
    close(piston(v,f).dq,0)
    close(piston(v+.1,f,v-.1).heat,0)
    assert.ok(piston(v+.1,f,v).heat<0)
    assert.ok(piston(v,f,v-.1).heat>0)
    close(piston(v,f,2).heat,-piston(2,f,v).heat)
  }
})


test('4-7 rectangular cycles with identical mechanical area have different heat inputs',()=>{
  for(const [f,q] of [['3',650],['5',950]]){
    const s=engineState({f,progress:400})
    close(s.total.du,0)
    close(s.total.out,100)
    close(s.total.absorbed,q)
    close(s.efficiency,100/q)
  }
})

test('4-7 the fourth point must close the Carnot cycle before quoting an efficiency',()=>{
  const detent=engine('closure').calculate({progress:400,trial:28.284})
  assert.ok(detent.closed)
  close(detent.t,600)
  close(detent.total.du,0)
  const miss=engineState({progress:400,trial:25})
  assert.equal(miss.closed,false)
  assert.equal(miss.efficiency,null)
  close(miss.t,300*2.5**(2/3))
  for(const hot of [500,600,700])for(const ratio of [1.5,2,2.5]){
    const cold=300
    const cycle=direction=>engineState({hot,cold,ratio,progress:400,direction})
    const direct=cycle('forward'),reverse=cycle('reverse')
    assert.ok(direct.closed && reverse.closed)
    close(direct.v4/10,(hot/cold)**1.5)
    close(direct.v3/direct.v4,ratio)
    close(direct.total.absorbed,R*hot*Math.log(ratio))
    close(direct.total.rejected,R*cold*Math.log(ratio))
    close(direct.efficiency,1-cold/hot)
    close(reverse.cop,cold/(hot-cold))
    close(reverse.total.out,-direct.total.out)
    for(let i=0;i<4;i++){
      for(const name of ['q','u','output'])close(direct.complete[i][name],-reverse.complete[3-i][name])
    }
    for(const progress of [0,51,100,170,200,250,323,400]){
      const s=engineState({progress,cold,hot,ratio})
      close(s.running.du,s.running.absorbed-s.running.rejected-s.running.out)
    }
  }
})

test('4-8 cooling needs input work, the isenthalp can turn, and a two-phase valve conserves enthalpy',()=>{
  const ideal=reservoirState({cold:270,hot:300,gap:0})
  const finite=reservoirState({cold:270,hot:300,gap:5})
  close(ideal.power,100)
  close(finite.power,900*40/265)
  close(finite.rejected/finite.power,finite.cop+1)
  for (const [law,t] of [['ideal',300],['cool',299],['warm',301],['invert',300.5]]){
    close(throttleState({law,out:2}).t,t)
  }
  const turn=out=>throttleState({law:'invert',out})
  close(turn(3).t,turn(7).t)
  close(turn(5).t,299.6)
  close(turn(5).mu,0)
  for(const p of [2,3,4,5,6])close((turn(p+.01).t-turn(p-.01).t)/.02,turn(p).mu)
  for (const liquid of [200,220,240])for(const motor of ['ideal','loss']){
    const s=loopState({motor,liquid,mass:.05})
    close(s.h3,s.h4)
    close(s.x,(liquid-200)/200)
    close(s.heating,s.cooling+s.electric)
    close(s.cop,(400-liquid)/40)
    close(s.cooling/s.electric,s.cop*(motor==='loss'?.8:1))
  }
})

