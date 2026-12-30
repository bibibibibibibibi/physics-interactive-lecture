import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { root, courseId } from './thermodynamics-source.mjs'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { fluctuationWidth, gasPhotos } from '../public/labs/td-fluctuations.js'
import { galtonSample } from '../public/labs/td-galton.js'
import { selectorWindow } from '../public/labs/td-selector.js'
import { selectVelocities } from '../public/labs/td-velocity-space.js'
import { R, speedDensities } from '../public/labs/td-speed-distribution.js'
import { velocitySample } from '../public/labs/td-kinetics.js'
import { beamReadings } from '../public/labs/td-beam.js'
import { fieldReadings, fieldQuantile, fieldFraction, arrange } from '../public/labs/td-field.js'
import { calorimetry } from '../public/labs/td-equipartition.js'

const json = path => JSON.parse(readFileSync(resolve(root,path),'utf8'))
const { lessons,calendar } = json('public/thermodynamics/course.json')
const cards = json('public/thermodynamics/cards.json')
const units = lessons.filter(l=>l.c===2)
const labs = courseExperiments.filter(e=>e.section.startsWith('2.'))
const deck = l => json('public/weblec/'+l.id+'/weblec.json')
const close = (a,b,tol=1e-9) => assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),a+' vs '+b)
const defaults = model => Object.fromEntries(model.controls.map(c=>[c.key,c.value]))
function integrate(f,a,b,n=10000) {
  const h=(b-a)/n
  let area=0
  for(let i=0;i<n;i++)area+=f(a+(i+.5)*h)
  return area*h
}

test('seven equilibrium units have complete spoken derivations, optional answers and a working instrument each', async()=>{
  assert.equal(labs.length,7)
  assert.deepEqual(units.map(l=>l.id),Array.from({length:7},(_,i)=>courseId(201+i)))
  const oldCounts=[13,14,26,15,16,20,16]
  for(const [i,l] of units.entries()){
    assert.ok(l.directLab && l.lab===labs[i].id)
    const d=deck(l)
    assert.ok(l.count>=20 && l.count===d.slides.length && l.seconds>=780)
    assert.equal(l.expanded.length,oldCounts[i])
    for(const map of [l.previous,l.expanded]){
      assert.equal(map[0],1)
      assert.equal(map.at(-1),l.count)
      assert.ok(map.every((p,j)=>!j||map[j-1]<p))
    }
    assert.ok(l.figures.filter(Boolean).length>=9)
    const tutorial=cards[l.id].tutorial
    assert.ok(tutorial.length>=8 && l.quiz.length===3)
    assert.equal(new Set(tutorial.map(t=>t.q)).size,tutorial.length)
    for(const t of tutorial)assert.ok(l.pages[t.page-2] && t.a.length>6)
    assert.equal(d.slides.filter(s=>s.interactions?.length).length,1)
    for(const [j,p] of l.pages.entries()){
      const slide=d.slides[j+1]
      assert.equal(slide.heading,p[0])
      assert.equal(slide.elements.filter(e=>e.type==='tex').length,3)
      assert.equal(slide.bullets.length,3)
      assert.ok(slide.duration>10 && slide.narration.includes(p[1]))
    }
    const target=d.slides[labs[i].page-1]
    assert.match(target.heading,/^实验/)
    const live=target.elements.find(e=>e.src?.includes('lab='+labs[i].id+'&embed=slide'))
    assert.equal(live.poster,l.figures[labs[i].page-2])
    assert.ok(live.poster?.endsWith('.svg'))
    const { default: model }=await labs[i].load()
    assert.equal(model.id,l.lab)
  }
})

test('calendar separates the early equipartition lesson, speed and velocity work, wall readings and the final report',()=>{
  const periods=[4,11,12,13,14].flatMap(w=>calendar[w-1].periods.filter(p=>p.id.startsWith('td-c02-')).map(p=>[w,p]))
  assert.deepEqual(periods.map(([w,p])=>[w,p.number,+p.id.slice(-2)]),[
    [4,7,7],[11,7,1],[11,8,2],[12,7,3],[12,8,3],[12,9,3],
    [13,7,4],[13,8,5],[13,9,5],[14,7,6],[14,8,6],[14,9,6],
  ])
  const early=periods[0][1]
  assert.match(units[6].pages[early.last-1][0],/^第十四周回看/)
  assert.ok(labs[6].page<=early.last)
  assert.equal(calendar[12].periods[1].experiment,'td-wall-pressure')
  assert.equal(calendar[13].periods[1].setup,'rotor')
  const final=calendar[13].periods[2]
  assert.equal(final.experiment,'td-beam')
  const {recap}=final
  assert.equal(recap.id,early.id)
  assert.equal(recap.first,early.last+1)
  assert.equal(recap.last,units[6].count)
  assert.equal(recap.seconds+early.seconds,units[6].seconds)
  assert.equal(final.pace.review,Math.ceil(recap.seconds/60))
  const menu=json('src/lib/thermodynamics-units.json')
  assert.deepEqual(menu.periods.find(p=>p.week===14 && p.number===9).recap,recap)
  assert.equal(periods.reduce((n,[,p])=>n+p.seconds+(p.recap?.seconds??0),0),units.reduce((n,l)=>n+l.seconds,0))
  for(const l of units){
    const sessions=periods.map(x=>x[1]).filter(p=>p.id===l.id)
    let next=1
    for(const s of sessions){
      assert.equal(s.first,next)
      assert.ok(s.pace.activity>=5)
      assert.equal(Object.values(s.pace).reduce((a,b)=>a+b),45)
      next=s.last+1
    }
    if(l.u!==7)assert.equal(next,l.count+1)
  }
})

test('movable partitions recount the same 64 microstates and include both signs of pair covariance',()=>{
  const base={total:64,percent:50,pair:'none',batch:'0',frame:1}
  const half=gasPhotos(base),quarter=gasPhotos({...base,percent:25})
  assert.equal(half.sigma,4)
  assert.equal(half.relative,1/8)
  close(quarter.sigma,Math.sqrt(12))
  assert.deepEqual(quarter.points,half.points)
  assert.ok(quarter.counts.every((n,i)=>n<=half.counts[i]))
  const mirror=gasPhotos({...base,pair:'mirror'})
  assert.equal(mirror.sigma,0)
  assert.ok(mirror.counts.every(n=>n===32))
  for(const q of [.15,.25,.55,.8]){
    // Enumerate the three possible pair counts independently of the covariance formula.
    const both=Math.max(0,2*q-1),one=2*q-2*both
    close(fluctuationWidth(64,q,'mirror')**2,32*(4*both+one-(2*q)**2))
    close(fluctuationWidth(64,q,'same')**2,128*q*(1-q))
  }
  for(const pair of ['none','same','mirror']){
    const a=gasPhotos({...base,pair,percent:30})
    close(a.sd,a.estimate(.3))
    assert.equal(a.points.filter(p=>p[0]<a.q).length,a.count)
  }
})

test('Galton board paths, frequencies and exact probabilities describe the same Bernoulli trials',()=>{
  for(const rows of [4,5,8,10])for(const bias of [20,50,70,80]){
    const v={rows,bias,batch:'0',size:'64',ball:1}
    const s=galtonSample(v)
    const theoretical=Array(rows+1).fill(0),actual=Array(rows+1).fill(0)
    for(let path=0;path<2**rows;path++){
      const k=path.toString(2).replaceAll('0','').length
      theoretical[k]+=(bias/100)**k*(1-bias/100)**(rows-k)
    }
    for(let ball=1;ball<=64;ball++){
      const {path}=galtonSample({...v,ball})
      assert.ok(path.every((k,i)=>!i||[0,1].includes(k-path[i-1])))
      actual[path.at(-1)]++
    }
    assert.deepEqual(actual,s.counts)
    theoretical.forEach((p,k)=>close(p,s.probabilities[k]))
    close(s.mean,rows*bias/100)
    close(s.sd**2,rows*(bias/100)*(1-bias/100))
    if(rows===8 && bias===50)close(s.q,70/256)
    const large=galtonSample({...v,size:'1024'})
    close(large.se,s.se/4)
    close(large.sd,s.sd)
    assert.deepEqual(large.path,s.path)
  }
})

test('the finite acceptance angle is inclusive, inverted in speed, and narrows the transmitted beam',()=>{
  const v={half:2,frequency:50,probe:400}
  const s=selectorWindow(v)
  close(s.ms,1);close(s.low,360);close(s.high,450);close(s.central,400)
  for(const probe of [350,358,360,400,450,452,460]){
    const trial=selectorWindow({...v,probe})
    assert.equal(trial.passed,probe>=360&&probe<=450)
    close(trial.phase,360*v.frequency*trial.ms/1000)
  }
  assert.ok(selectorWindow({...v,half:1}).beamBand<s.beamBand)
  for(const frequency of [25,38,50,90])for(const half of [1,2,3.5,4]){
    const settings={frequency,half,probe:frequency*8}
    const {low,high,passed,peak,beamBand}=selectorWindow(settings)
    assert.ok(low>=0&&high<1000&&passed)
    close(integrate(x=>speedDensities(x,peak).beam,low,high,2000),beamBand,3e-8)
  }
})

test('slab and spherical-shell probabilities follow the one- and three-dimensional Gaussian measures',()=>{
  assert.equal(velocitySample.length,1200)
  const s=selectVelocities({kind:'slab',low:0,width:84})
  const v=selectVelocities({kind:'shell',low:0,width:84})
  close(s.halfRatio,.5049421,1e-6)
  close(v.halfRatio,.1272412,1e-6)
  const h=42/v.peak
  close(s.q*s.halfRatio,integrate(u=>Math.exp(-u*u)/Math.sqrt(Math.PI),0,h))
  close(v.q*v.halfRatio,integrate(u=>4*u*u*Math.exp(-u*u)/Math.sqrt(Math.PI),0,h))
  const speed=1/Math.sqrt(.028/(2*R*300))
  const [low,high]=[300,600].map(low=>selectVelocities({kind:'shell',low,width:200}))
  close(low.peak,speed)
  close(low.q,.37630779,1e-7);close(high.q,.19080395,1e-7)
  close(high.volume/low.volume,(800**3-600**3)/(500**3-300**3))
  close((high.q/high.volume)/(low.q/low.volume),.168,1e-3)
  for(const z of [low,high]){
    const counted=velocitySample.filter(({x,y,z:third})=>{
      const v=speed*Math.hypot(x,y,third)
      return z.low<=v && v<z.high
    }).length
    assert.equal(counted,z.count)
  }
})


test('speed weighting recovers the two molecular-beam windows, average energy and screen count',()=>{
  const v={temperature:300,center:400,width:200,distance:65,diameter:10}
  const low=beamReadings(v)
  const high=beamReadings({...v,center:700})
  assert.ok(low.beamBand<low.gasBand && high.beamBand>high.gasBand)
  for(const s of [low,high]){
    close(s.gasBand,selectVelocities({kind:'shell',low:s.low,width:200}).q)
    const tail=v=>(1+v*v/s.peak**2)*Math.exp(-((v/s.peak)**2))
    close(s.beamBand,tail(s.low)-tail(s.high),1e-8)
    close(s.beamRms**2/s.gasRms**2,4/3)
    close(s.beamMean/s.gasMean,3*Math.PI/8)
  }
  const solidAngle=integrate(a=>2*Math.sin(a)*Math.cos(a),0,Math.atan(.12/.65))
  close(low.acceptance,solidAngle)
  close(low.early,.65/500)
  close(low.late,.65/300)
  assert.equal(Math.round(low.count),978627)
  assert.equal(Math.round(low.noise),989)
  assert.equal(Math.round(high.count),844559)
})

test('the three-height inverse and the centrifugal slope use the same potential difference as the notes',()=>{
  const v=defaults(arrange('column'))
  const {column,H,b,rotor,omega}=fieldReadings(v)
  const end=fieldReadings({...v,percent:100})
  close(column**2,end.column)
  close(-8000/Math.log(end.column),H)
  close(H/1000,9.08089,1e-6)
  close(fieldReadings({...v,mass:'40'}).H/H,.7)
  close(omega,1000)
  close(rotor**4,end.rotor)
  close(2*R*v.temperature*Math.log(end.rotor),.028*v.rim**2)
  close(end.enrichment,fieldReadings({...v,mass:'40',percent:100}).rotor/end.rotor)
  const rotated=defaults(arrange('rotor'))
  assert.equal(rotated.field,'rotor')
  assert.equal(defaults(arrange('column')).field,'column')
  const mid=fieldReadings(rotated)
  close(mid.u,.25)
  close(mid.ordinate,b*.25)
  close(mid.fraction,.173,1e-3)
  close(fieldReadings({...rotated,rim:0}).fraction,.25)
  close(fieldReadings({...rotated,axis:'radius'}).u,.5)
})

test('inverse transform samples the three-dimensional volume including the r dr Jacobian',()=>{
  for(const a of [-1.28,-.88,0,.898,1.7]){
    const radial=r=>r*Math.exp(a*r*r)
    for(const q of [0,.01,.125,.5,.8,1]){
      const x=fieldQuantile(a,q)
      assert.ok(x>=-1e-12&&x<=1+1e-12)
      close(fieldFraction(a,x),q)
      close(integrate(radial,0,Math.sqrt(x))/integrate(radial,0,1),q,1e-8)
    }
  }
})

test('calorimeter removes the empty vessel, counts both vibrational terms, and scales with amount and temperature rise',()=>{
  for(const [gas,active,terms,Q] of [
    ['he','all',3,124.7],['n2','translate',3,124.7],['n2','rigid',5,207.9],
    ['n2','all',7,291.0],['co2','rigid',5,207.9],['co2','all',13,540.4],
    ['h2o','rigid',6,249.4],['h2o','all',12,498.9],
  ]){
    const v={gas,active,delta:10,amount:1,wall:10}
    const s=calorimetry(v)
    close(s.input-s.container,s.heat)
    close(s.heat,s.translation+s.rotation+s.vibration)
    close(s.cv/R,terms/2)
    close(Math.round(s.heat*10)/10,Q)
    close(calorimetry({...v,amount:2}).heat,2*s.heat)
    close(calorimetry({...v,delta:20}).input,2*s.input)
  }
})

test('new instruments keep readouts and graph scales finite at presets, endpoints and after control changes',async()=>{
  for(const entry of labs.filter(l=>l.id!=='td-beam')){
    const {default:m}=await entry.load()
    const initial=defaults(m),variants=[initial,...m.presets.map(p=>({...initial,...p[1]}))]
    for(const setting of m.controls){
      const values=setting.options?.map(o=>o.value)??[setting.min,setting.max]
      for(const value of values)variants.push({...initial,[setting.key]:value})
    }
    for(const edge of ['min','max'])variants.push(Object.fromEntries(m.controls.map(c=>[c.key,c[edge]??c.options.at(-1).value])))
    for(const v of variants){
      const s=m.calculate(v)
      const rows=m.read(v,s)
      assert.equal(rows.filter(row=>row.primary).length,1)
      assert.doesNotMatch(JSON.stringify(rows),/NaN|undefined|Infinity/)
      const {x,offset,curves,ceiling,band}=m.dial(v,s)
      assert.ok(offset>=0 && offset<=m.slider.max)
      assert.ok([x,...(band??[])].every(y=>y>=m.chart.xTicks[0]&&y<=m.chart.xTicks.at(-1)))
      for(const f of curves){
        for(const a of [x,...m.chart.xTicks]){
          const b=f(a)
          if(m.chart.discrete&&a>v.rows)continue
          assert.ok(b>=m.chart.yTicks[0] && b<=(ceiling??m.chart.yTicks.at(-1))+1e-9,
            m.id+' '+a+' '+b)
        }
      }
    }
  }
})
