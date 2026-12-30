// Cross-check the teaching calendar, the classroom and the instruments as a single course.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {buildSync} from 'esbuild'
import {root} from './thermodynamics-source.mjs'
import {courseExperiments} from '../public/labs/lab-experiments.js'
import {paceText,proofSheet} from '../public/thermodynamics/worksheets.js'
import {reading} from '../public/thermodynamics/study-tools.js'
import {wallPressure} from '../public/labs/td-wall-pressure.js'
import beam, {beamReadings} from '../public/labs/td-beam.js'
import {collisionState} from '../public/labs/td-collision.js'
import {exchangeState} from '../public/labs/td-exchange.js'
import {sample} from '../public/thermodynamics/td-c04-s06/experiment.js'
import {column} from '../public/labs/td-surface.js'
import {arrange as loading} from '../public/labs/td-loading.js'
import {arrange as joule} from '../public/labs/td-joule.js'
import {cupState} from '../public/labs/td-calorimeter.js'
import {engineState} from '../public/labs/td-engine.js'
import {contactState} from '../public/labs/td-contact.js'
import {expansionState} from '../public/labs/td-expansion.js'
import {capillaryState} from '../public/labs/td-capillary.js'
import {coexistence,pressure,equilibrium} from '../public/thermodynamics/coexistence.js'
import {coexistenceState} from '../public/labs/td-coexistence.js'

const read=file=>readFileSync(resolve(root,'public',file),'utf8')
const {calendar,lessons}=JSON.parse(read('thermodynamics/course.json'))
const cards=JSON.parse(read('thermodynamics/cards.json'))
const labs=courseExperiments.filter(item=>item.menu==='thermodynamics')
const near=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),x+' vs '+y)
const integral=(f,lo,hi,n=8192)=>{
  const dx=(hi-lo)/n
  let sum=0
  for(let i=0;i<n;i++)sum+=f(lo+(i+.5)*dx)
  return sum*dx
}

test('both directions of the classroom route follow all periods, including the return to 2.7',async()=>{
  const bundle=buildSync({entryPoints:[resolve(root,'src/lib/teaching-series.ts')],bundle:true,write:false,format:'esm'})
  const {weeklyNeighbors,thermalPeriod,weeklyStart,thermodynamicsCourses}=await import('data:text/javascript;base64,'+
    Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
  const stages=calendar.flatMap((w,i)=>w.periods.flatMap(p=>
    [p,...(p.recap?[p.recap]:[])].map(s=>({...s,week:i+1,number:p.number}))))
  assert.equal(stages.length,46)
  assert.equal(weeklyStart('td-c04-s06'),12)
  assert.deepEqual(thermodynamicsCourses.map(l=>l.id),lessons.map(l=>l.id))
  const href=s=>s?'/?course='+s.id+'&derive='+s.first+'&route=week':undefined
  for(const [i,p] of stages.entries()){
    for(const page of [p.first,p.last]){
      const {prev,next}=weeklyNeighbors(p.id,page)
      const current=thermalPeriod(p.id,page)
      assert.equal(prev?.lectureUrl,href(stages[i-1]))
      assert.equal(next?.lectureUrl,href(stages[i+1]))
      assert.equal(current.week,p.week)
      assert.equal(current.number,p.number)
      assert.equal(current.focus,p.focus)
      assert.ok(current.href.endsWith('week='+p.week+'&route=week#period-'+p.number))
    }
  }
  for(const l of lessons.filter(l=>!l.week))assert.equal(weeklyNeighbors(l.id,1),null)
  for(const p of calendar.flatMap(w=>w.periods).filter(p=>p.pace.talk)){
    const time=paceText(p.pace,p.reportFirst)
    assert.equal(time.startsWith('汇报'),p.number===7)
    if(p.recap)assert.ok(time.indexOf('均分证明')<time.indexOf('汇报'))
  }
})

test('every narrated reveal selects the same presenter step and a valid playback offset',async()=>{
  const bundle=buildSync({entryPoints:[resolve(root,'src/lib/lecture-steps.ts')],bundle:true,write:false,format:'esm'})
  const {narrationCursor,stepStops,revealSteps}=await import('data:text/javascript;base64,'+
    Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
  for(const l of lessons){
    const deck=JSON.parse(read('weblec/'+l.id+'/weblec.json'))
    for(const [i,p] of deck.slides.entries()){
      const key=l.id+' p.'+(i+1)
      const stops=stepStops(p,i)
      assert.equal(stops.length,revealSteps(p,i,true).length,key)
      assert.deepEqual(stops,[p.t_start,...Object.values(p.stepTimes)],key)
      for(const [j,start] of stops.entries()){
        const end=stops[j+1]??p.t_end
        for(const at of [start,(start+end)/2]){
          const position=narrationCursor(p,i,at)
          assert.equal(position.step,j+1,key)
          assert.ok(Math.abs(Number(position.at)-at)<=.000501,key)
        }
      }
      assert.ok(Number(narrationCursor(p,i,p.t_end).at)<p.t_end,key)
    }
  }
})

test('every derivation has one shared set of steps, a diagram and the exact print and textbook targets',()=>{
  const counts=Array(6).fill(0)
  for(const l of lessons){
    assert.deepEqual(l.derivations,cards[l.id].derivations,l.id)
    assert.ok(l.derivations.length>0)
    const used=new Set()
    for(const [i,d] of l.derivations.entries()){
      const hint=l.id+' p.'+d.page
      assert.ok(!used.has(d.page),hint)
      used.add(d.page)
      const figure=l.figures[d.page-2]
      assert.ok(figure?.endsWith('.svg'),hint)
      assert.ok(d.steps.length>=3 && [d.problem,d.setup,...d.steps,d.check,d.conclusion].every(s=>s.trim()),hint)
      const sheet=proofSheet(l,d,i,l.derivations.length,{
        inline:s=>s, link:url=>url, reading, slides:(s,p)=>s.id+'@'+p,
      })
      for(const target of ['work-'+l.u+'-'+d.page,figure,reading(l.id,d.page)+'#proof-'+d.page,l.id+'@'+d.page,...d.steps])
        assert.ok(sheet.includes(target),hint)
      counts[l.c-1]++
    }
    for(const f of l.figures.filter(file=>file?.endsWith('.svg'))){
      const svg=read('weblec/'+l.id+'/'+f)
      assert.doesNotMatch(svg,/NaN|Infinity|undefined/,l.id+'/'+f)
      for(const [,key,value] of svg.matchAll(/\s(r|rx|ry|width|height|stroke-width|font-size|cx|cy|x|y|x1|y1|x2|y2)="([^"]*)"/g)){
        const n=Number(value.replace(/(?:px|em|%)$/,''))
        assert.ok(value && Number.isFinite(n) && (/[xy]/.test(key[0])||key.startsWith('c')||n>=0),
          l.id+'/'+f+' '+key+'='+value)
      }
      assert.doesNotMatch(svg,/\s(?:fill|stroke)="[.\d]+"/,l.id+'/'+f)
    }
  }
  assert.deepEqual(counts,[30,45,22,34,36,40])
})

// Five instruments do not use the generic dial. Probe their own measuring functions.
const special={
  'td-wall-pressure':v=>wallPressure(v,1e-6),
  'td-beam':v=>beamReadings(v),
  'td-c04-s06':v=>sample(2.25,Number(v.gas),2),
  'td-expansion':v=>expansionState(v,1),
  'td-capillary':capillaryState,
}
function combinations(controls){
  return controls.reduce((rows,c)=>rows.flatMap(v=>
    (c.options?.map(o=>o.value)??[c.min,c.max]).map(x=>({...v,[c.key]:x}))),[{}])
}
function checkChart(r,v,s,q,label){
  const chart=r.chart.views?.(v)??r.chart
  const inside=(x,t)=>x>=t[0]-1e-5 && x<=t.at(-1)+1e-5
  const xt=chart.xTicks
  const yt=q.ceiling?chart.yTicks.map(y=>y*q.ceiling/chart.yTicks.at(-1)):chart.yTicks
  assert.ok(inside(q.x,xt)&&!q.band?.some(a=>!inside(a,xt)),label+' range')
  assert.ok(inside(q.offset,[0,r.slider.max]),label+' slider')
  assert.doesNotMatch(JSON.stringify([q.indicators,q.detail,q.position,q.cursor]),/NaN|Infinity|undefined/,label)
  let visible=0
  for(const series of q.curves){
    const marker=series.marker??q.x
    const y=series(marker)
    assert.ok(inside(marker,xt),label+' abscissa')
    if(y!=null){
      assert.ok(inside(y,yt),label+' marker '+y+' outside '+yt)
      visible++
    }
    for(const [x,y] of series.vertices??[])assert.ok(inside(x,xt)&&inside(y,yt),label+' vertex')
  }
  // No bulk-diffusion line is valid when BOTH gases are in the wall-dominated regime.
  if(!visible)assert.ok(r.id==='td-exchange'&&s.kn>=.1&&s.slope===null&&s.baseline===null,label)
}

test('instrument presets, discrete choices and numerical endpoints keep their readings and markers on scale',async t=>{
  let setups=0,count=0
  for(const lab of labs){
    const mod=await lab.load()
    for(const [,key] of lab.stations??[[lab.page,'']]){
      const r=mod.arrange?.(key)??mod.default
      const defaults=Object.fromEntries(r.controls.map(c=>[c.key,c.value]))
      const states=[defaults,...(r.presets??[]).map(([,values])=>({...defaults,...values})),...combinations(r.controls)]
      setups++
      for(const v of states){
        const label=lab.id+'/'+key+' '+JSON.stringify(v)
        for(const c of r.controls){
          const x=v[c.key]
          assert.ok(c.options?c.options.some(o=>o.value===x):x>=c.min-1e-7&&x<=c.max+1e-7,label)
          if(c.step)near((x-c.min)/c.step,Math.round((x-c.min)/c.step))
        }
        const state=(r.calculate??special[lab.id])(v)
        for(const [name,x] of Object.entries(state)){
          if(typeof x==='number')assert.ok(Number.isFinite(x),label+' '+name)
        }
        if(r.read)assert.doesNotMatch(JSON.stringify(r.read(v,state)),/NaN|Infinity|undefined/,label)
        if(r.dial)checkChart(r,v,state,r.dial(v,state),label)
        count++
      }
    }
  }
  assert.equal(setups,68)
  t.diagnostic(count+' control combinations across '+setups+' experimental setups')
})

test('1.5 and 2.5: independently integrate the incident hemisphere for a two-speed population',()=>{
  const speed=500,n=2.7e25,m=.028/6.02214076e23
  const normal=integral(c=>c/2,0,1)
  const normal2=integral(c=>c*c/2,0,1)
  const v=[speed/2,3*speed/2]
  const flux=v.reduce((sum,x)=>sum+n/2*x*normal,0)
  const pressure=v.reduce((sum,x)=>sum+n/2*x*2*m*x*normal2,0)
  for(const direction of ['isotropic','six']){
    const s=wallPressure({direction,distribution:'pair',speed,density:2.7,angle:60},.002)
    near(s.flux,direction==='six'?flux*2/3:flux)
    near(s.pressure,pressure)
    near(s.impulse,pressure*1e-4*.002)
  }
})

test('2.3 and 2.5: independently count the gas and the effusive beam in the same speed window',()=>{
  for(const temperature of [200,300,600]){
    const peak=Math.sqrt(2*8.31446261815324*temperature/.028)
    const g=v=>v**2*Math.exp(-((v/peak)**2))
    const gas=integral(g,0,10*peak)
    const beam=integral(v=>v*g(v),0,10*peak)
    for(const center of [400,700]){
      const s=beamReadings({temperature,center,width:200,distance:65,diameter:10})
      const a=integral(g,center-100,center+100)
      const b=integral(v=>v*g(v),center-100,center+100)
      near(s.gasBand,a/gas,3e-8)
      near(s.beamBand,b/beam,3e-8)
      near(s.conditional,b/a,5e-8)
      if(temperature===300&&center===400)assert.equal(s.conditional.toFixed(2),'401.85')
    }
  }
})

test('3.4 and 3.6: convert the same free path from SI to both bench scales, then reach the wall limit',()=>{
  for(const density of [1.2,2.4,2.5])for(const diameter of [.2,.35,.5]){
    const v={density,diameter,gas:'pure',offset:.1,temperature:300,time:2,gap:20}
    const path=1/(Math.SQRT2*Math.PI*(diameter*1e-9)**2*density*1e25)
    const a=collisionState(v), b=exchangeState(v)
    near(a.lambda,path*1e9)
    near(b.lambda,path*1e6)
    near(a.frequency,Math.sqrt(8*8.314462618*300/(Math.PI*.028))/path)
    near(b.msd,2*path**2*a.frequency/3*v.time*1e6)
    const wall=exchangeState({...v,gap:.1})
    assert.ok(wall.kn>=.1)
    assert.deepEqual([wall.diffusion,wall.msd,wall.eta,wall.kappa],[null,null,null,null])
  }
})

test('4.3 and 4.6: calibrate the sample and integrate piston heat for either direction of travel',()=>{
  for(const leak of [0,.5,1]){
    const cup=cupState({power:5,delta:10,leak,fill:'cup'})
    const full=cupState({power:5,delta:10,leak,fill:'full'})
    near((full.time-cup.time)*(5-leak)/10,16)
  }
  for(const f of [3,5])for(const [a,b] of [[1,3],[3,1],[2,2.5],[2,7/3],[2.5,2.6]]){
    const p=x=>200-50*x
    const s=sample(b,f,a)
    near(s.work,-integral(p,a,b))
    near(s.heat,integral(x=>p(x)+f/2*(p(x)-50*x),a,b))
    near(s.heat+s.work,s.deltaU)
  }
  near(sample(2.5,3,2).heat,25)
  near(sample(7/3,5,2).dq,0)
})

test('4.7 and 5.2–5.4: entropy balances agree with the direction of the machine and contact temperatures',()=>{
  for(const hot of [500,600,700])for(const direction of ['forward','reverse']){
    const cold=300
    const s=engineState({hot,cold,direction,progress:400,ratio:1.6})
    const {absorbed,rejected,out}=s.total
    near(absorbed-rejected,out)
    const forward=direction==='forward'
    near(absorbed/(forward?hot:cold),rejected/(forward?cold:hot))
    near(forward?s.efficiency:s.cop,forward?1-cold/hot:cold/(hot-cold))
    near(s.total.du,0)
  }
  for(const plates of ['same','heavy']){
    const at=progress=>contactState({plates,boundary:'pair',progress})
    const {a,b,th,tc}=at(0),last=at(100)
    near(a*th+b*tc,(a+b)*last.final)
    near(last.total,integral(q=>1/(tc+q/b)-1/(th-q/a),0,last.q))
    assert.ok(last.total>0)
  }
})

test('6.2 and 6.4: geometry, hydrostatic sign, Maxwell area and pressure axes track the same state',()=>{
  for(const angle of [0,60,90,125,180]){
    const s=capillaryState({angle,radius:.5,tension:73,drop:1})
    const weight=1000*9.8*Math.PI*(.5e-3)**2*s.height/1000
    near(s.vertical*1e-6,weight,1e-12)
    near(s.pressure,s.height*9.8)
  }
  for(const t of [.86,.9,.95,.98,.99,.999]){
    const s=coexistence(t)
    near(pressure(t,s.left),s.p)
    near(pressure(t,s.right),s.p)
    near(integral(v=>pressure(t,v)-s.p,s.left,s.right,65536),0,1e-8)
    for(const fraction of [0,.1,.5,.95,1]){
      const q=coexistenceState({t,gas:100*fraction})
      near(q.volume,q.liquidVolume+q.vaporVolume)
      near(equilibrium(t,q.volume).gas,fraction)
      near(q.eq.p,s.p)
      if(fraction>0&&fraction<1)assert.ok(q.vaporShare>fraction)
    }
  }
  const compressed=coexistenceState({t:1.1,u:.5})
  near(compressed.eq.p,5.6)
  assert.ok(compressed.ceiling>compressed.eq.p)
})

test('students can reproduce named targets at the resolution of the controls',()=>{
  const exact=(rig,key,target)=>{
    const c=rig.controls.find(c=>c.key===key)
    assert.ok(target>=c.min&&target<=c.max,key)
    near(c.min+Math.round((target-c.min)/c.step)*c.step,target)
  }
  for(let tension=25;tension<=75;tension++){
    const {length}=column.action[1]({tension})
    exact(column,'length',length)
    assert.equal(column.calculate({length,tension}).flat,true)
    near(column.slider.move(length-1).length,length)
  }
  for(let temperature=200;temperature<=600;temperature+=10){
    const v={temperature,diameter:10,distance:65,width:200,center:400}
    const {center}=beam.action[1](v)
    exact(beam,'center',center)
    assert.equal(center.toFixed(1),beamReadings(v).gasMean.toFixed(1))
  }
  const friction=loading('')
  exact(friction,'speed',.025)
  near(friction.calculate({v:1.5,speed:.025,drag:5,direction:'up'}).loss,11)
  const tank=joule('attraction')
  const T=volume=>tank.calculate({volume,a:.2,valve:'after',wall:'0'}).temp
  for(const volume of [1,1.05,1.1]){
    exact(tank,'volume',volume)
    const v={volume,a:.2,valve:'after',wall:'0'}
    const q=tank.dial(v,tank.calculate(v))
    near(tank.slider.move(q.offset).volume,volume)
  }
  assert.equal(((T(1.1)-T(1))/.1).toFixed(2),'-2.38')
  assert.equal(((T(1.05)-T(1))/.05).toFixed(2),'-2.44')
})
