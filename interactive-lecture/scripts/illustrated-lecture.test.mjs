// Exercise the same exported physics and cue data that the browser uses.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import katex from 'katex'
import { build } from 'vite'

const src = fileURLToPath(new URL('../src',import.meta.url))
const dir = '@/components/lecture/'
const entry = fileURLToPath(new URL('classroom-models-for-tests.js',import.meta.url))
const [bundle] = await build({
  configFile:false, publicDir:false, logLevel:'error',
  resolve:{alias:{'@':src}}, esbuild:{jsx:'automatic'},
  define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{
    name:'classroom-models-for-tests', resolveId(id){if(id===entry) return '\0'+entry},
    load(id){if(id==='\0'+entry) return [
      'export {hasRecordedScenes} from "@/lib/illustrated-courses"',
      'export {kinematicsGuide as stories} from "'+dir+'kinematics/guide"',
      ...['models','guide','newton','dimensions','forces','applications','frames','solutions'].map(file=>'export * from "'+dir+'dynamics/'+file+'"'),
      ...['models','motion','circular','relative'].map(file=>'export * from "'+dir+'kinematics/'+file+'"'),
    ].join('\n')},
  }],
  build:{write:false,minify:true,target:'esnext',lib:{entry,formats:['es']}},
})
const lib = await import('data:text/javascript;base64,'+Buffer.from(bundle.output[0].code).toString('base64'))
const contents = file => readFileSync(new URL('../public/'+file,import.meta.url))
const read = file => JSON.parse(contents(file))
const expected = {
  'kin1-1': [31,104,314,4],
  'kin1-2': [18,56,168,4],
  'kin1-3': [12,40,120,3],
  'kin2-1': [14,43,129,4],
  'kin2-2': [12,39,117,4],
  'kin2-3': [19,61,183,5],
  'kin2-4': [25,80,240,6],
  'kin2-5': [15,49,147,4],
}
const close = (a,b,tol=1e-7) => assert.ok(Math.abs(a-b)<tol, a+' ≠ '+b)

for(const [id,counts] of Object.entries(expected)) {
  test(id+' links its spoken track to each explanation, diagram, projection step and quiz',()=>{
    const base = 'weblec/'+id+'/live/'
    const {studio,slides,subtitles,duration,narrationTrack} = read(base+'weblec.json')
    const cards = lib.stories[id] ?? lib.dynamicsGuide[id]
    const figures = lib.models[id] ?? lib.dynamicsModels[id]
    const questions = slides.flatMap(s=>s.interactions??[])
    assert.equal(read('learn/study-plan.json').lessons[id].edition,'live')
    assert.ok(lib.hasRecordedScenes(id))
    assert.equal(narrationTrack.sha256, createHash('sha256').update(contents(base+'audio.mp3')).digest('hex'))
    assert.deepEqual([slides.length,cards.flat().length,subtitles.length,questions.length],counts)
    for(const pages of [studio,cards,figures]) assert.equal(pages.length,slides.length)
    let now = 0, first = 0
    for(const [i,page] of studio.entries()) {
      const slide = slides[i], figure = figures[i]
      assert.equal(page.id,i+1)
      assert.equal(page.blocks.length,cards[i].length)
      assert.equal(slide.t_start,now)
      for(const [j,block] of page.blocks.entries()) {
        const card = cards[i][j]
        const label = id+' '+card.key
        assert.equal(block.key,card.key)
        assert.equal(block.step,card.step,label)
        assert.equal(block.start,now,label)
        assert.equal(slide.stepTimes[j+1],now,label)
        assert.equal(block.first,first,label)
        assert.ok(Number.isInteger(card.revealAt) && card.revealAt>=0 && card.revealAt<block.count,label)
        assert.ok(card.motion.length===1 || card.motion.length===block.count+1,label)
        assert.ok(card.motion.every(v=>Number.isFinite(v)),label)
        if (lib.dynamicsGuide[id]) {
          // Two narrated investigations vary a different quantity than the lab.
          const bounds=id==='kin2-4' && page.id===11 ? [0,180] :
            id==='kin2-3' && card.key==='11-04' ? [0,2] : [figure.min,figure.max]
          assert.ok(card.motion.every(v=>v>=bounds[0]&&v<=bounds[1]),label)
          assert.equal(figure,lib.chapterTwoModels[id+'.'+page.id])
        }
        for(const text of [card.heading,...card.paragraphs,card.equation,card.question,card.hint,card.answer]) {
          assert.ok(text.trim(),label)
          assert.equal((text.match(/\$/g)?.length??0)%2,0,label)
          for(const m of text.matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1],{throwOnError:true,strict:'error'})
        }
        for(const cue of subtitles.slice(first,first+block.count)) {
          assert.equal(cue.slide,page.id)
          assert.ok(cue.text.trim() && now<=cue.start && cue.start<cue.end && cue.end<=block.end,label)
          now=cue.end
        }
        first+=block.count
        now=block.end
      }
      assert.equal(slide.t_end,now)
      for(const v of [figure.min,figure.start,figure.max,...figure.stops]) {
        assert.ok(Number.isFinite(v) && v>=figure.min && v<=figure.max,id+' page '+page.id+' '+v)
        if(figure.drag) {
          for(const x of [0,360,720]) for(const y of [0,251,502]) {
            assert.ok(Number.isFinite(figure.drag([x,y],v,4)),id+' invalid drag on page '+page.id)
          }
        }
        assert.doesNotMatch(figure.caption(v)+' '+figure.reading(v,4),/NaN|Infinity|undefined/)
      }
      for(const q of slide.interactions??[]) {
        const prior = subtitles.findLast(s=>s.start<q.t)
        const after = subtitles.find(s=>s.start>q.t)
        assert.equal(prior.slide,page.id)
        assert.equal(after.slide,page.id)
        assert.ok(q.t-prior.end>.35 && after.start-q.t>.5,'Stop in silence before the explanation')
        assert.ok([q.answer].flat().every(n=>q.options[n]))
        assert.equal(q.feedbackPerOption.length,q.options.length)
        for(const item of [q.q,...q.options,...q.feedbackPerOption]) {
          assert.ok(item.trim())
          assert.equal((item.match(/\$/g)?.length??0)%2,0)
          for(const m of item.matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1],{throwOnError:true,strict:'error'})
        }
      }
    }
    assert.equal(first,subtitles.length)
    assert.equal(now,duration)
  })
}

test('1-1 distinguishes path length, vector change, and speed on a curve',()=>{
  close(lib.lap(20).chord,200/Math.PI)
  close(lib.lap(40).chord,0)
  close(lib.lap(40).distance,200)
  for(const t of [0,1,2,3,4]) {
    const p=lib.trajectory(t), h=1e-4
    close(p.speed,Math.hypot(p.vx,p.vy))
    for(const axis of ['x','y']) close(p['v'+axis],(lib.trajectory(t+h)[axis]-lib.trajectory(t-h)[axis])/(2*h))
  }
  for(const f of [0,.25,.5,.75,1]){
    const {x,y,ratio} = lib.rod(lib.slideAngle(f))
    close(x*x+y*y,1)
    close(ratio,x/y)
    close(x,lib.rod(70).x*(1-f)+lib.rod(12).x*f)
  }
})
test('1-1 motion with drag and projectile assumptions',()=>{
  const threshold = lib.fall(Math.log(10000))
  close(threshold.speed,.001)
  close(threshold.y,9.999)
  close(lib.flight(45).range,40)
  close(lib.flight(30).range,lib.flight(60).range)
  close(lib.flight(45,.5).vy,0)
  close(lib.flight(38,1,14).y,0)
  assert.ok(lib.flight(38,1,14).range>lib.flight(45,1,14).range)
})
test('1-2 normal acceleration, curvature and aircraft speed integral',()=>{
  assert.match(lib.models['kin1-2'][7].caption(-2.62),/2\.62/)
  close(lib.bend(6,-3).n,4)
  close(lib.bend(6,-3).net,5)
  close(lib.bend(6).n,lib.bend(-6).n)
  for(const x of [-1,-.4,0,.6,1]){
    const {center,q,r} = lib.curvatureAt(x)
    const dx=center[0]-q[0], dy=center[1]-q[1]
    close(dx*dx+dy*dy,r*r)
    close(dx-x*dy,0) // screen y points down
  }
  const end=lib.diveAt(3)
  close(end.speed,2192/3.6)
  close(end.distance,3*(2192+1940)/(2*3.6))
  close(end.turn,end.distance/3500)
  close(end.normal,end.speed**2/3500)
})
test('1-3 translated frames, an accelerating carriage, and a backward throw',()=>{
  close(lib.riverAt(3).across,5)
  close(lib.riverAt(4).drift,0)
  assert.ok(lib.riverAt(5).drift>0)
  for(const a of [-2,0,2]){
    const t = lib.tossAt(2,a)
    close(t.y,0)
    close(t.relative,-2*a)
    close(t.x,t.carriage+t.relative)
  }
  close(lib.backward(lib.apex).vy,0)
  const landing = lib.backward(2*lib.apex)
  close(landing.height,0)
  close(landing.cartX+landing.relativeX,landing.groundX)
})

test('2-1 distinguishes mutual forces, motion and the scale reading',()=>{
  for(const f of [0,60,120]){
    const a=lib.icePair(f)
    close(40*a.left+60*a.right,0)
    close(a.left,-1.5*a.right)
  }
  for(const f of [0,1,2]){
    const {x,v}=lib.coast(f)
    close(2*(v-4),-f*2)
    close(x,(4+v)/2*2)
  }
  close(lib.resolveForce(8).net,5)
  close(lib.resolveForce(-8).ay,-4)
  close(lib.liftReading(-2),16)
  close(lib.liftReading(2),24)
})

test('2-2 scaling changes period, gravity and shear in distinct ways',()=>{
  const period=lib.pendulumPeriod
  for(const g of [1.62,9.8,10]) {
    close(period(1,g)/period(.25,g),2)
    close(period(1,g)*Math.sqrt(g),2*Math.PI)
    close(lib.gravityRatio(g)*g*g,1)
  }
  for(const speed of [.1,.5,1,2]){
    const {gradient,force}=lib.shear(speed)
    close(gradient,100*speed)
    close(force/.05/gradient,.20)
  }
})

test('2-3 cuts in a massive rope and the light-rope limit',()=>{
  for(const x of [0,.4,1,1.6,2]) {
    close(lib.cutTension(x),6+2*x)
    close(lib.cutTension(x,0),10)
  }
  close(lib.cutTension(1.2)-lib.cutTension(.8),.8)
  close(lib.capstanRatio(.5),Math.exp(-Math.PI/4))
  close(lib.capstanRatio(1),lib.capstanRatio(.5)**2)
  close(lib.capstanRatio(1,0),1)
  close(lib.ratioSine(.001),1)
})
test('2-3 distinguishes actual static friction, limiting friction and slip',()=>{
  assert.equal(lib.frictionLimits(26.56).static,true)
  assert.equal(lib.frictionLimits(26.57).static,false)
  const {need,cap}=lib.frictionLimits(lib.tiltLimit)
  close(need,cap)
  close(lib.rampFriction(3),3)
  close(lib.rampFriction(8),8)
  close(lib.rampFriction(8.01),6)
  close(lib.roadDemand(10),5)
  assert.ok(lib.roadDemand(12)>5)
})

test('2-4 verifies each side of the moving support in the ground frame',()=>{
  for(const m of [1,2,3,6]) for(const A of [0,2,2.5,3,4]){
    const {T,one,two,relative}=lib.atwood(m,A)
    close(m*10-T,m*one)
    close(T-2*10,2*two)
    close(relative,one+A)
    close(relative,two-A)
  }
  close(lib.atwood(3).T,24)
  close(lib.atwood(1).T,40/3)
  close(lib.atwood(3,3).one,-.4)
  close(lib.atwood(3,3).T,31.2)
})
test('2-4 enforces unilateral constraints in a vertical loop and conical motion',()=>{
  for(const k of [2,3,4,4.99,5,6]){
    const stop=lib.slackAngle(k)
    const top=lib.circle(Math.PI,k*10)
    const last=lib.circle(stop,k*10)
    assert.equal(top.possible,k>=5)
    assert.ok(last.possible)
    close(last.T,Math.max(0,k-5)*10)
    if(k<5)assert.ok(!lib.circle(stop+.001,k*10).possible)
  }
  close(lib.circle(Math.PI).v2,10)
  assert.equal(lib.loopEnd(2),'turn')
  close(lib.circle(lib.slackAngle(2),20).v2,0)
  assert.ok(lib.circle(Math.PI/2-.01,20).T>0)
  for(const k of [2.01,3,4,4.99]){
    assert.equal(lib.loopEnd(k),'slack')
    assert.ok(lib.circle(lib.slackAngle(k),10*k).v2>0)
  }
  assert.equal(lib.loopEnd(5),'critical')
  assert.equal(lib.loopEnd(6),'over')
  assert.equal(lib.cone(2).ok,false)
  assert.equal(lib.cone(2.5,1.6).ok,false)
  for(const w of [3.2,4,6]){
    const {theta,r}=lib.cone(w)
    close(w*w*r,10*Math.tan(theta))
  }
})
test('2-4 projectile satisfies the equations, the positive landing root and zero-drag limit',()=>{
  close(lib.landing(0).t,2)
  close(lib.landing(0).range,20)
  close(lib.landing(1).range,7.9681213,1e-6)
  for(const lambda of [0,1e-10,1e-5,.5,1,1.5]){
    const {t,top,range}=lib.landing(lambda)
    assert.ok(t>top && top>0 && range>0)
    close(lib.projectile(t,lambda).y,0)
    close(lib.projectile(top,lambda).vy,0)
    for(const s of [0,.25,top,1,t]){
      const f=lib.projectile(s,lambda)
      const h=1e-5, left=lib.projectile(s-h,lambda),right=lib.projectile(s+h,lambda)
      for(const [field,rate] of Object.entries({x:f.vx,y:f.vy,vx:-lambda*f.vx,vy:-10-lambda*f.vy})) {
        close((right[field]-left[field])/(2*h),rate,1e-6)
      }
      if(lambda===1)close(lib.flightAt(f.x),s)
    }
  }
})
test('2-4 a settling sphere and a neutrally buoyant sphere have different limits',()=>{
  for(const z of [0,1,3,5,100]){
    const a=lib.settling(z),b=lib.settling(z,true)
    close(a.speed+a.a,1)
    close(a.speed,b.y)
    close(b.speed,-b.a)
    close(b.y+b.speed,1)
    close(a.y,z-a.speed)
  }
  close(lib.settling(3).speed,.950213,1e-6)
})
test('2-5 nonrotating frames and two independent force balances',()=>{
  const deg=Math.PI/180
  close(lib.platform(3,4).relative,-2)
  close(lib.platform(4,3).relative,-3)
  close(lib.surfaceAcceleration(90),0)
  close(lib.surfaceAcceleration(0),.03385,1e-4)
  for(const a of [-8,-5,0,5,8]){
    const {angle,T}=lib.plumb(a)
    close(T*Math.sin(angle*deg),a)
    close(T*Math.cos(angle*deg),10)
  }
  for(const alpha of [5,15,30,45]){
    const {A,N,up}=lib.rampState(alpha)
    close(up,0)
    close(N*Math.cos(alpha*deg),10)
    close(N*Math.sin(alpha*deg),A)
  }
  assert.ok(lib.rampState(30,3).up<0 && lib.rampState(30,8).up>0)
})
