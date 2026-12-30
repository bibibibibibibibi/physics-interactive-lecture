import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { courseId, root } from './thermodynamics-source.mjs'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { worksheet, proofSheet } from '../public/thermodynamics/worksheets.js'
import { dewReport, measurementRows } from '../public/thermodynamics/notebook.js'
import { reading } from '../public/thermodynamics/study-tools.js'
import { orderState, retentionState } from '../public/labs/td-order.js'
import { filmState, curvatureState, columnState } from '../public/labs/td-surface.js'
import { capillaryState } from '../public/labs/td-capillary.js'
import { saturation, dewState, nucleusState, boilingState } from '../public/labs/td-dew.js'
import { sweep } from '../public/labs/td-phase-bench.js'
import { randomSequence } from '../public/labs/td-gas-bench.js'
import { coexistenceState, vaporTracer } from '../public/labs/td-coexistence.js'
import { coexistence, pressure, trial } from '../public/thermodynamics/coexistence.js'
import { phaseState, stripState, meltState } from '../public/labs/td-phase.js'

const read=f=>readFileSync(resolve(root,'public',f),'utf8')
const {calendar,lessons}=JSON.parse(read('thermodynamics/course.json'))
const units=lessons.filter(l=>l.c===6)
const cards=JSON.parse(read('thermodynamics/cards.json'))
const stations=courseExperiments.filter(l=>l.menu==='thermodynamics' && l.section.startsWith('6.'))
const periods=calendar.flatMap((week,i)=>week.periods.filter(p=>p.id.startsWith('td-c06-')).map(p=>({...p,week:i+1})))
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),a+' vs '+b)
test('the five lessons cover the 26 source pages and six Week 15–16 periods, preserving time for report 5',()=>{
  assert.deepEqual(units.map(l=>l.range),['1–6','7–13','14–17','18–21','22–26'])
  assert.deepEqual(units.map(l=>l.count),[31,40,32,36,33])
  assert.deepEqual(periods.map(p=>[p.week,p.number,Number(p.id.slice(-2)),p.first,p.last]),[
    [15,7,1,1,31],[15,8,2,1,21],[15,9,2,22,40],
    [16,7,3,1,32],[16,8,4,1,29],[16,9,5,1,21],
  ])
  assert.equal(periods[5].pace.talk,12)
  assert.deepEqual(periods.map(p=>p.setup??''),['retention','sphere','','','maxwell','melt'])
  assert.match(units[1].pages[20][0],/水在管壁/)
  assert.match(units[3].pages[28][0],/消元/)
  assert.match(units[4].pages[19][0],/第五次小组汇报/)
  assert.match(units[4].pages[20][0],/沿共存线/)
  assert.deepEqual(calendar[15].ids,[603,604,605].map(courseId))
  for(const p of periods){
    const unit=units.find(l=>l.id===p.id)
    assert.equal(Object.values(p.pace).reduce((s,n)=>s+n,0),45)
    assert.equal(p.pace.explain,Math.ceil(p.seconds/60))
    assert.ok(p.pace.activity>=6 && p.pace.check>=5)
    assert.ok(p.board.page>=p.first && p.board.page<=p.last)
    const page=worksheet(p.week,p,unit,x=>x)
    assert.ok(page.includes(p.focus) && page.includes(p.board.problem))
    assert.ok(page.includes('/weblec/'+unit.id+'/figure-') && !page.includes(p.answer))
  }
})
test('172 narrated slides keep both generations of saved positions and a single automatic prompt per lecture',()=>{
  const seen=new Set()
  const helpers={inline:s=>s,link:(url,text)=>'<a href="'+url+'">'+text+'</a>',reading,
    slides:(l,p)=>'/slides.html?course='+l.id+'&page='+p}
  const proofs=units.flatMap(l=>l.derivations)
  assert.equal(proofs.length,40)
  let drawings=0
  for(const l of units){
    const path='weblec/'+l.id+'/'
    const deck=JSON.parse(read(path+'weblec.json'))
    assert.deepEqual(deck.slides.filter(p=>p.interactions?.length).map(p=>p.id),[1])
    assert.equal(l.expanded.length,[14,17,14,16,16][l.u-1])
    for(const list of [l.previous,l.expanded]){
      assert.equal(list[0],1)
      assert.equal(list.at(-1),l.count)
      assert.ok(list.every((n,i)=>i===0||list[i-1]<n))
    }
    assert.equal(l.figures.length,l.count-1)
    assert.equal(l.figures.at(-1),null) // The last page is a quantitative activity.
    for (const [i,src] of l.figures.slice(0,-1).entries()){
      const svg=read(path+src)
      assert.match(svg,/^<svg /)
      assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<image/)
      const page=deck.slides[i+1]
      assert.equal(page.heading,l.pages[i][0])
      assert.equal(page.elements.filter(e=>e.type==='tex').length,3)
      assert.ok(deck.subtitles.some(t=>t.start>=page.t_start && t.start<page.t_end && t.text.trim()))
      drawings++
    }
    const card=cards[l.id]
    assert.deepEqual(card.derivations,l.derivations)
    assert.equal(card.tutorial.length,9)
    for(const {page,q,a} of card.tutorial){
      assert.ok(l.pages[page-2] && a.length>8 && !seen.has(q),q)
      seen.add(q)
    }
    assert.equal(new Set(l.derivations.map(d=>d.page)).size,l.derivations.length)
    for(const d of l.derivations){
      const sheet=proofSheet(l,d,proofs.indexOf(d),proofs.length,helpers)
      assert.equal(d.steps.length,4)
      assert.ok(sheet.includes('第六章') && sheet.includes(reading(l.id,d.page)+'#proof-'+d.page))
      assert.ok(sheet.includes(helpers.slides(l,d.page)) && sheet.includes(l.figures[d.page-2]))
      let previous=-1
      for(const part of [d.problem,d.setup,...d.steps,d.conclusion,d.check]){
        const at=sheet.indexOf(part,previous+1)
        assert.ok(part && at>previous,l.id+' p'+d.page)
        previous=at
      }
    }
  }
  assert.equal(drawings,162)
})
test('each of the 15 lab activities opens on its own board and belongs to one teaching period',async()=>{
  assert.equal(stations.length,5)
  assert.deepEqual(stations.map(r=>r.stations.map(([p])=>p)),[[13,22],[9,17,31,38],[10,22,29],[9,25,27],[3,19,20]])
  for(const r of stations){
    const unit=units.find(l=>l.lab===r.id)
    const local=periods.filter(p=>p.id===r.lesson)
    const mod=await r.load()
    assert.equal(unit.id,r.lesson)
    assert.ok(unit.directLab)
    for(const p of local)assert.ok(r.stations.some(([page,k])=>page>=p.first&&page<=p.last&&k===(p.setup??'')))
    const previews=new Set()
    for(const [page,key,title,prompt] of r.stations){
      assert.ok(title && prompt && prompt.length>16)
      const image=readFileSync(resolve(root,'public/labs/previews/'+r.id+(key?'-'+key:'')+'.webp'))
      assert.equal(image.toString('ascii',8,12),'WEBP')
      assert.ok(image.length>4000)
      previews.add(image.toString('base64'))
      assert.equal(local.filter(p=>page>=p.first && page<=p.last).length,1)
      assert.match(unit.pages[page-2][0],/^实验\u3000/)
      const lab=mod.arrange(key)
      assert.equal(lab===mod.default,!key)
      assert.equal(lab.id,r.id)
      assert.equal(typeof lab.mount,'function')
      if(r.id==='td-capillary'&&!key)continue // The angle scan uses its own controller and is tested separately.
      assert.ok(lab.presets.length>=2)
      const defaults=Object.fromEntries(lab.controls.map(c=>[c.key,c.value]))
      const changes=lab.presets.map(([,values])=>values)
      for(const c of lab.controls)for(const value of c.options?.map(a=>a.value)??[c.min,c.max])changes.push({[c.key]:value})
      for(const change of changes){
        const v={...defaults,...change},s=lab.calculate(v),rows=lab.read(v,s)
        const {indicators,detail,curves,x,offset}=lab.dial(v,s)
        assert.equal(indicators.length,3)
        assert.equal(curves.length,2)
        assert.equal(new Set(rows.map(row=>row.label)).size,rows.length)
        assert.doesNotMatch(JSON.stringify([rows,indicators,detail]),/NaN|Infinity|undefined/)
        const axis=lab.chart.views?.(v)??lab.chart
        assert.ok(x>=axis.xTicks[0]-1e-8 && x<=axis.xTicks.at(-1)+1e-8)
        assert.ok(offset>=0 && offset<=lab.slider.max+1e-8)
        assert.ok(Number.isFinite(curves[0](x)),r.id)
      }
    }
    assert.equal(previews.size,r.stations.length)
  }
})

test('6.1 lattice shells include full coordination spheres and no central particle',()=>{
  for(const [cell,first,z,second,total] of [
    ['sc',1,6,Math.SQRT2,18],['bcc',Math.sqrt(3)/2,8,1,14],['fcc',Math.SQRT1_2,12,1,18],
  ]){
    const sample=radius=>orderState({cell,radius})
    const s=sample(first)
    close(s.first,first)
    assert.equal(s.z,z)
    assert.equal(s.total,z)
    assert.equal(sample(first-1e-5).total,0)
    assert.equal(sample(second).total,total)
    assert.equal(new Set(s.sites.map(a=>String(a.xyz))).size,s.sites.length)
    for(const a of s.sites){
      assert.ok(a.r>0)
      close(Math.hypot(...a.xyz),a.r)
      assert.ok(s.sites.some(b=>a.xyz.every((v,i)=>v===-b.xyz[i])))
    }
  }
})
test('6.1 the clock counts first exchanges, with the same dimensionless survival for fast and slow samples',()=>{
  for(const tau of [.1,1,2,3]){
    const at=time=>retentionState({tau,time})
    assert.equal(at(0).retained,60)
    close(at(tau).survival,1/Math.E)
    close(at(at(tau).half).survival,.5)
    close(at(1.3).survival,at(.4).survival*at(.9).survival)
    assert.equal(at(tau).retained,22)
  }
  assert.equal(retentionState({time:.1,tau:2}).retained,57)
})
test('6.2 the two faces of a film give the same work from the spring reading and the area scale',()=>{
  for(const span of [2,5,8])for(const travel of [0,1,2,4])for(const tension of [25,30,73]){
    const s=filmState({span,travel,tension})
    close(s.force/1000,2*span*.01*tension/1000)
    close(s.work*1e-6,s.area*1e-4*tension/1000)
    close(s.work*1e-6,s.force*travel*1e-5)
  }
  assert.deepEqual(filmState({span:5,travel:2,tension:30}),{area:20,force:3,work:60})
  for(const drop of [.25,.5,1,2,3]){
    const one=curvatureState({drop,tension:30,kind:'drop'})
    const two=curvatureState({drop,tension:30,kind:'film'})
    close(one.pressure,60/drop)
    close(two.pressure,120/drop)
    close(two.pressure,curvatureState({drop:drop/2,tension:30,kind:'drop'}).pressure)
  }
})
test('6.2 capillary gauge sign, contact-angle reversal, force balance and both pinned ends',()=>{
  for(const radius of [.25,.5,1,1.5])for(let angle=0;angle<=180;angle+=5){
    const measure=a=>capillaryState({radius,angle:a,tension:73,drop:1})
    const s=measure(angle)
    close(s.height,-measure(180-angle).height)
    close(s.pressure,s.height*9.8)
    close(s.reference,s.height*radius)
    close(s.vertical,Math.PI*radius**2*s.pressure)
    close(s.film,292)
    if(angle===90)assert.equal(s.height,0)
  }
  const at=length=>columnState({length,tension:73})
  assert.equal(at(2).bottom,-96)
  assert.equal(at(4).bottom,100)
  assert.equal(at(2).shape,'下凹')
  assert.equal(at(4).shape,'下凸')
  const limit=292/98
  assert.equal(at(limit).flat,true)
  assert.equal(at(limit).radius,null)
  assert.equal(at(2*limit).valid,true)
  close(at(2*limit).radius,.5)
  assert.equal(at(2*limit+.01).valid,false)
  for(const length of [2,limit,4])close(at(length).bottom+at(length).head,98*length)
})
test('6.3 to 6.5 report checks a controlled swap, the full temperature uncertainty and instrument ranges',()=>{
  const run=(number,a,b,dew=19)=>({number,rows:Object.entries({a,b,dew}).map(([key,t])=>({key:'setting:'+key,value:t+' ℃'}))})
  const first=run(1,17,21)
  const report=dewReport([first,run(4,'21.0','17.0')])
  assert.ok(report.swapped)
  assert.match(report.lines[0],/双板模拟 #1.*17 ℃（−2.0 K）.*21 ℃（\+2.0 K）/)
  assert.equal(report.rounds[1].a.verdict,'未饱和')
  assert.equal(report.rounds[1].b.verdict,'利于凝露')
  const [border,clear]=dewReport([run(1,18.2,19.8),run(2,18.1,19.9)]).rounds
  assert.equal(border.a.verdict,'需复测')
  assert.equal(border.b.verdict,'需复测')
  assert.equal(clear.a.verdict,'利于凝露')
  assert.equal(clear.b.verdict,'未饱和')
  for(const changed of [run(2,21,17,19.1),run(2,21,18),run(2,17,21)]){
    assert.equal(dewReport([first,changed]).swapped,false)
  }
  assert.equal(dewReport([run(1,19,19),run(2,19,19)]).swapped,false)
  for(const bad of [[],[first],[first,null],[first,run(2,21,9)],[first,run(2,21,17,25)],[first,run(2,21,17,'18.7abc')]]){
    assert.equal(dewReport(bad),null)
  }
})
test('6.3 saturation, two-plate temperature exchange and the local enthalpy estimate agree',()=>{
  const sample=dewState({a:17,b:21,dew:19}),swap=dewState({a:21,b:17,dew:19})
  close(saturation(18),2.064)
  close(sample.p,2.20,.003)
  assert.equal(sample.a.wet,true)
  assert.equal(sample.b.wet,false)
  assert.deepEqual(sample.a,swap.b)
  assert.deepEqual(sample.b,swap.a)
  const same=dewState({a:19,b:19,dew:19})
  assert.equal(same.a.wet,false)
  close(same.a.excess,0)
  close(8.314*Math.log(saturation(25)/saturation(20))/(1/293.15-1/298.15),44000)
})
test('6.3 the Kelvin threshold is a barrier maximum while the zero of formation work is farther out',()=>{
  for(const excess of [.5,1,2,3]){
    const at=radius=>nucleusState({radius,excess})
    const {critical:r,barrier:g}=at(50)
    close(Math.exp(.144*18e-6/(8.314*300*r*1e-9)),1+excess/100)
    close(at(r).energy,1)
    close(at(1.5*r).energy,0)
    assert.ok(at(.99*r).energy<1 && at(1.01*r).energy<1)
    const b=8.314*300*Math.log1p(excess/100)/18e-6
    close(g/(16*Math.PI*.072**3/(3*b*b)),1)
    assert.equal(at(r).rate,'峰顶')
  }
})
test('6.3 hydrostatic and curvature pressures both oppose growth of a submerged vapor bubble',()=>{
  const state=depth=>boilingState({depth,radius:100,delta:2500})
  const s=state(10)
  assert.equal(s.hydro,980)
  assert.equal(s.laplace,1200)
  assert.equal(s.margin,320)
  close(s.critical,120000/1520)
  assert.ok(state(20).margin<0)
  close(state(20).critical,120000/540)
  assert.equal(boilingState({depth:10,radius:s.critical,delta:2500}).state,'临界平衡')
  assert.equal(boilingState({depth:10,radius:100,delta:980}).critical,null)
})
test('6.4 settings and calculated values with the same title both survive the notebook table',()=>{
  const data=measurementRows([
    {rows:[{key:'setting:gas',label:'气相摩尔分数',value:'25 %'},{key:'reading:气相摩尔分数',label:'气相摩尔分数',value:'25.0%'},{label:'旧读数',value:'5'}]},
    {rows:[{key:'reading:气相摩尔分数',label:'气相摩尔分数',value:'50.0%'},{key:'setting:gas',label:'气相摩尔分数',value:'50 %'}]}
  ])
  assert.deepEqual(data,[
    {label:'设定 · 气相摩尔分数',values:['25 %','50 %']},
    {label:'读数 · 气相摩尔分数',values:['25.0%','50.0%']},
    {label:'旧读数',values:['5','—']}
  ])
})
test('6.4 integrate signed areas independently on the linear axis, including both moving endpoints',()=>{
  for(const t of [.86,.9,.93,.99,.995]){
    const s=coexistence(t)
    const {left,middle,right,above,below}=trial(t,s.p)
    assert.ok(left<s.a && s.a<middle && middle<s.b && s.b<right)
    for(const u of [left,middle,right])close(pressure(t,u),s.p)
    const integrate=(a,b)=>{
      const h=(b-a)/2048
      let area=0
      for(let i=0;i<2048;i++){
        const x=a+i*h
        area+=(pressure(t,x)+4*pressure(t,x+.5*h)+pressure(t,x+h)-6*s.p)*h/6
      }
      return area
    }
    close(integrate(left,middle),-below)
    close(integrate(middle,right),above)
    close(above,below)
    const delta=1e-7
    close((trial(t,s.p+delta).difference-trial(t,s.p-delta).difference)/(2*delta),left-right,1e-6)
  }
  for(const [probe,difference] of [[.6,.09051],[.7,-.08144],[.65,-.00520]]){
    const s=coexistenceState({probe,u:1.5})
    close(s.test.difference,difference,6e-6)
    close(s.eq.p,.64699835,1e-8)
    close(s.eq.gas,.514,.001)
  }
})
test('6.4 and 6.5 plateau, lever rule, fraction by volume and projection all describe the same state',()=>{
  for(const t of [.86,.90,.95,.99,.995])for(const gas of [0,1,25,50,99,100]){
    const s=coexistenceState({t,gas}),q=phaseState({t,gas})
    close(s.eq.p,q.p)
    close(s.volume,q.u)
    close(q.gas,gas/100)
    close(q.p,phaseState({t,gas:0}).p)
    close(s.liquidVolume+s.vaporVolume,q.u)
    close(s.vaporShare,q.gas*s.sat.right/s.volume)
    if(gas>0&&gas<100)assert.ok(s.vaporShare>q.gas)
  }
  const c=phaseState({t:1,gas:70})
  assert.equal(c.gas,null)
  assert.equal(c.phase,'临界点')
  close(c.p,1)
  const fluid=coexistenceState({t:1.05,u:.8})
  assert.equal(fluid.sat,null)
  assert.equal(fluid.vaporShare,null)
  close(fluid.raw,fluid.eq.p)
  for(let u=.55;u<4.5;u+=.05)close(pressure(1,u)-1,-3*(u-1)**3/(u*u*(3*u-1)))
})
test('6.5 the cycle closes its energy balance, recovers Carnot efficiency and approaches the tangent slope',()=>{
  for(const step of [.1,1,2,10])for(const moles of [.25,.5,1]){
    const s=stripState({step,moles})
    close(s.qh-s.qc,s.work)
    close(s.work,step*50*moles)
    close(s.work/s.qh,1-400/(400+step))
    close(s.efficiency,s.work/s.qh)
    close(s.dp/step,20000/(400*.025))
    close(s.linear-s.efficiency,step**2/(400*(400+step)))
  }
  for(const increment of [0,.1,1,2,5]){
    const ice=meltState({material:'ice',increment}),other=meltState({material:'solid',increment})
    close(ice.delta,-other.delta)
    close(ice.delta,-.0728*increment)
    close(ice.energy,ice.delta*6000/273)
  }
})


test('6.1 and 6.2 clocks share displayed values with the controls, pause for a manual reading and replay from zero',()=>{
  for(const [key,limit,rate] of [['time',5,1],['travel',4,.5]]){
    const values={[key]:0}
    let shown,playing=true
    const scene=sweep({set(v){shown=v[key]}},key,limit,.05,rate)
    const api={
      getValues:()=>values,
      setPlaying(n){
        if(playing===n)return
        playing=n
        scene.setPlaying(n)
      },
      applyValues(changes){
        Object.assign(values,changes)
        scene.set(values)
        scene.frame(0)
      },
    }
    scene.connect(api)
    api.applyValues({[key]:.1})
    assert.equal(playing,false)
    for(let i=0;i<6;i++)scene.frame(1/60)
    close(shown,.1+.1*rate)
    api.setPlaying(true)
    scene.frame(1/60)
    api.applyValues({[key]:1})
    assert.equal(playing,false)
    api.setPlaying(true)
    for(let j=0;j<550&&playing;j++)scene.frame(1/60)
    assert.equal(shown,limit)
    assert.equal(playing,false)
    api.setPlaying(true)
    assert.equal(shown,0)
    scene.reset()
    assert.equal(playing,false)
  }
})
test('6.4 gas tracers move at unit path speed between elastic wall reflections and remain bounded',()=>{
  const rnd=randomSequence(604)
  for(let i=0;i<76;i++){
    const point=vaporTracer(rnd)
    for(const height of [.05,.14,.7,2.32])for(let n=0;n<60;n++){
      const s=.047*n
      const [x,y,z]=point(s,height)
      assert.ok(Math.hypot(x,z)<=.54500001 && y>=.021999 && y<=height-.021999)
      const h=1e-7
      const [a,b,c]=point(s+h,height)
      const ds=Math.hypot(a-x,b-y,c-z)
      assert.ok(ds<=h+1e-12)
      if(n===0)close(ds/h,1,1e-6)
    }
  }
})

