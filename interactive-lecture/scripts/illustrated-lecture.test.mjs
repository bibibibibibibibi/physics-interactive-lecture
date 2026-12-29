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
      'export {onGrid} from "'+dir+'teaching/figures/kit"',
      'export {hasRecordedScenes} from "@/lib/illustrated-courses"',
      'export {kinematicsGuide as stories} from "'+dir+'kinematics/guide"',
      ...['models','guide','newton','dimensions','forces','applications','frames','solutions'].map(file=>'export * from "'+dir+'dynamics/'+file+'"'),
      ...['models','guide'].map(file=>'export * from "'+dir+'conservation/'+file+'"'),
      ...['models','guide'].map(file=>'export * from "'+dir+'electric/'+file+'"'),
      ...['models','guide'].map(file=>'export * from "'+dir+'matter/'+file+'"'),
      ...['models','guide'].map(file=>'export * from "'+dir+'foundations/'+file+'"'),
      ...['models','guide'].map(file=>'export * from "'+dir+'heatmodern/'+file+'"'),
      ...['models','guide'].map(file=>'export * from "'+dir+'waveoptics/'+file+'"'),
      ...['models','guide'].map(file=>'export * from "'+dir+'fieldwaves/'+file+'"'),
      ...['metal','polarization','displacement','capacitor','energy','transient','applications']
        .map(file=>'export * as c6'+file+' from "'+dir+'matter/'+file+'"'),
      ...['charge','field','drop','circulation','potential','gradient','dipole']
        .map(file=>'export * as c5'+file+' from "'+dir+'electric/'+file+'"'),
      ...['impulse','momentum','work','potential','energy','collisions','centroid','symmetry']
        .map(file=>'export * as c3'+file+' from "'+dir+'conservation/'+file+'"'),
      ...['models','motion','circular','relative'].map(file=>'export * from "'+dir+'kinematics/'+file+'"'),
    ].join('\n')},
  }],
  build:{write:false,minify:true,target:'esnext',lib:{entry,formats:['es']}},
})
const lib = await import('data:text/javascript;base64,'+Buffer.from(bundle.output[0].code).toString('base64'))
const contents = file => readFileSync(new URL('../public/'+file,import.meta.url))
const read = file => JSON.parse(contents(file))
const expected = {
  'pre_vector': [19, 56, 156, 5],
  'kin4-1': [19, 59, 146, 4],
  'kin4-2': [24, 77, 190, 4],
  'kin4-3': [24, 76, 167, 3],
  'kin4-4': [13, 43, 96, 3],
  'kin4-5': [14, 47, 103, 2],
  'kin4-6': [12, 36, 81, 3],
  'kin4-7': [11, 34, 75, 4],
  'kin4-8': [12, 37, 81, 2],
  'kin4-9': [12, 36, 84, 2],
  'kin16-1': [12, 35, 87, 2],
  'kin16-2': [9, 26, 65, 2],
  'kin16-3': [8, 24, 59, 2],
  'kin13-1': [11, 34, 84, 2],
  'kin13-2': [11, 33, 87, 2],
  'kin13-3': [11, 34, 78, 2],
  'kin13-4': [14, 45, 106, 2],
  'kin13-5': [14, 46, 107, 3],
  'kin13-6': [13, 41, 93, 3],
  'kin13-7': [14, 46, 116, 2],
  'kin13-8': [12, 35, 87, 2],
  'kin13-9': [10, 31, 73, 2],
  'kin14-1': [11, 32, 79, 2],
  'kin14-2': [9, 26, 65, 2],
  'kin14-3': [10, 30, 72, 2],
  'kin14-4': [12, 35, 85, 2],
  'kin14-5': [10, 29, 66, 2],
  'kin14-6': [13, 38, 93, 2],
  'kin14-7': [8, 23, 57, 2],
  'kin14-8': [8, 23, 55, 2],
  'kin15-1': [11, 33, 78, 2],
  'kin15-2': [11, 33, 80, 2],
  'kin15-3': [10, 30, 77, 2],
  'kin15-4': [10, 29, 65, 2],
  'kin15-5': [8, 23, 52, 2],
  'kin15-6': [10, 29, 68, 2],
  'kin15-7': [9, 26, 64, 2],
  'kin15-8': [11, 32, 82, 2],
  'kin15-9': [10, 30, 71, 2],
  'kin15-10': [8, 23, 51, 2],
  'kin15-11': [9, 26, 64, 2],
  'kin15-12': [8, 23, 57, 2],
  'kin15-13': [7, 20, 47, 2],
  'kin15-14': [8, 23, 51, 2],
  'kin15-15': [8, 23, 53, 2],
  'kin10-1': [12, 35, 79, 3],
  'kin10-2': [11, 38, 84, 3],
  'kin10-3': [11, 36, 87, 3],
  'kin10-4': [12, 40, 95, 3],
  'kin10-5': [11, 35, 82, 3],
  'kin10-6': [11, 37, 84, 3],
  'opt11-1': [14, 45, 103, 3],
  'opt11-2': [23, 73, 161, 3],
  'opt11-3': [16, 51, 118, 2],
  'opt11-4': [20, 67, 156, 2],
  'opt11-5': [9, 29, 68, 2],
  'opt11-6': [16, 48, 114, 2],
  'opt11-7': [14, 44, 99, 2],
  'opt11-8': [19, 58, 126, 2],
  'opt11-9': [13, 42, 95, 2],
  'opt11-10': [11, 33, 76, 2],
  'opt11-11': [10, 30, 68, 2],
  'opt11-12': [11, 36, 86, 2],
  'opt11-13': [10, 30, 70, 2],
  'opt11-14': [13, 42, 97, 2],
  'kin12-1': [11, 35, 81, 2],
  'kin12-2': [11, 31, 74, 2],
  'kin12-3': [9, 29, 70, 2],
  'kin12-4': [13, 43, 96, 3],
  'kin12-5': [11, 33, 79, 2],
  'kin12-6': [11, 35, 80, 2],
  'kin12-7': [11, 34, 78, 2],
  'kin12-8': [11, 36, 80, 2],
  'kin12-9': [11, 34, 76, 2],
  'kin12-10': [10, 30, 73, 2],
  'kin7-1': [12, 41, 99, 3],
  'kin7-2': [12, 39, 89, 3],
  'kin7-3': [10, 32, 76, 3],
  'kin7-4': [10, 33, 78, 3],
  'kin7-5': [9, 30, 72, 3],
  'kin7-6': [8, 28, 64, 3],
  'kin7-7': [8, 26, 61, 3],
  'kin7-8': [9, 30, 67, 3],
  'kin7-9': [9, 27, 66, 3],
  'kin8-1': [9, 31, 73, 3],
  'kin8-2': [10, 34, 81, 3],
  'kin8-3': [13, 43, 96, 3],
  'kin8-4': [9, 31, 68, 3],
  'kin8-5': [10, 34, 76, 3],
  'rotvec': [15, 44, 100, 2],
  'pendulum': [9, 29, 68, 2],
  'energy': [9, 31, 71, 2],
  'compose': [16, 49, 112, 2],
  'damping': [10, 33, 81, 2],
  'emosc': [8, 27, 66, 2],
  'nonlinear': [11, 36, 85, 2],
  'kin1-1': [31,104,314,4],
  'kin1-2': [18,56,168,4],
  'kin1-3': [12,40,120,3],
  'kin2-1': [14,43,129,4],
  'kin2-2': [12,39,117,4],
  'kin2-3': [19,61,183,5],
  'kin2-4': [25,80,240,6],
  'kin2-5': [15,49,147,4],
  'kin3-1': [17,53,159,6],
  'kin3-2': [12,41,123,5],
  'kin3-4': [14,43,129,6],
  'kin3-5': [12,37,111,6],
  'kin3-6': [24,76,228,10],
  'kin3-7': [11,39,117,7],
  'kin3-9': [20,64,192,10],
  'kin3-10': [12,37,111,6],
  'kin5-1': [12,39,117,5],
  'kin5-2': [15,51,153,6],
  'kin5-4': [9,28,84,4],
  'kin5-5': [10,29,87,6],
  'kin5-6': [11,37,111,5],
  'kin5-7': [10,32,96,5],
  'kin5-8': [8,26,78,4],
  'kin6-1': [10,31,93,5],
  'kin6-2': [10,31,63,3],
  'kin6-3': [8,27,54,3],
  'kin6-4': [10,35,70,2],
  'kin6-5': [8,27,54,3],
  'kin6-6': [7,25,50,3],
  'kin6-7': [6,21,42,4],
}
const close = (a,b,tol=1e-7) => assert.ok(Math.abs(a-b)<tol, a+' ≠ '+b)

for(const [id,counts] of Object.entries(expected)) {
  test(id+' links its spoken track to each explanation, diagram, projection step and quiz',()=>{
    const base = 'weblec/'+id+'/live/'
    const {studio,slides,subtitles,duration,narrationTrack} = read(base+'weblec.json')
    const cards = lib.stories[id] ?? lib.dynamicsGuide[id] ?? lib.conservationGuide[id] ?? lib.electricGuide[id] ?? lib.matterGuide[id] ?? lib.foundationsGuide[id] ?? lib.heatmodernGuide[id] ?? lib.waveopticsGuide[id] ?? lib.fieldwavesGuide[id]
    const figures = lib.models[id] ?? lib.dynamicsModels[id] ?? lib.conservationModels[id] ?? lib.electricModels[id] ?? lib.matterModels[id] ?? lib.foundationsModels[id] ?? lib.heatmodernModels[id] ?? lib.waveopticsModels[id] ?? lib.fieldwavesModels[id]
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
        if (lib.fieldwavesGuide[id]) {
          assert.ok(card.motion.every(v=>v>=figure.min&&v<=figure.max),label)
          assert.equal(figure,lib.classroomExperiments[id+'.'+page.id])
        }
        if (lib.waveopticsGuide[id]) {
          assert.ok(card.motion.every(v=>v>=figure.min&&v<=figure.max),label)
          assert.equal(figure,lib.waveExperiments[id+'.'+page.id])
        }
        if (lib.heatmodernGuide[id]) {
          assert.ok(card.motion.every(v=>v>=figure.min&&v<=figure.max),label)
          assert.equal(figure,lib.modernExperiments[id+'.'+page.id])
        }
        if (lib.foundationsGuide[id]) {
          assert.ok(card.motion.every(v=>v>=figure.min&&v<=figure.max),label)
          assert.equal(figure,lib.foundationExperiments[id+'.'+page.id])
        }
        if (lib.electricGuide[id] || lib.matterGuide[id]) {
          assert.notEqual(card.heading,block.title,label+' repeats its heading')
          assert.ok(card.motion.every(v=>v>=figure.min&&v<=figure.max),label)
          assert.equal(figure,(lib.matterGuide[id]?lib.chapterSixModels:lib.chapterFiveModels)[id+'.'+page.id])
        }
        if (lib.conservationGuide[id]) {
          assert.ok(card.motion.every(v=>v>=figure.min&&v<=figure.max),label)
          assert.equal(figure,lib.chapterThreeModels[id+'.'+page.id])
        }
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

const derivative = (f,x,h=.00001)=>(f(x+h)-f(x-h))/(2*h)
test('3-1 varied contact times have the same signed area, chain momentum includes pickup',()=>{
  const m=lib.c3impulse
  for(const ms of [8,25,50,100]) for(const peak of [false,true]){
    let J=0
    for(let i=0;i<400;i++) J+=m.impact((i+.5)*ms/400,ms,peak)*ms/400000
    close(J,-3)
  }
  for(const t of [5,22,43]) close(1000*derivative(x=>m.rebound(x).p,t),m.impact(t,50),.00001)
  for(const y of [.23,.8,1.3]){
    const v=m.chainSpeed(y)
    close(v*derivative(s=>s*m.chainSpeed(s),y),10*y)
  }
  close(m.impulseDelta(180),4)
  close(m.wallForce(90),0)
})

test('3-2 signed component sums, unforced separation and the relativistic limit',()=>{
  const m=lib.c3momentum
  for(const J of [0,12,60]){
    const {west,east}=m.skaterSpeeds(J)
    close(30*west+50*east,0)
    const {first,second}=m.separation(J)
    close(first-second,J)
    close(100*first+200*second,300*2500)
  }
  for(const t of [.2,.7,1]){
    const a=m.fragment(t,-1),b=m.fragment(t,1)
    close(a[0]+b[0],24*t)
    close(a[1]+b[1],-10*t*t)
  }
  for(const b of [.001,.5,.9,.99]){
    const p=m.relativisticP(b)
    close(p/Math.hypot(1,p),b)
  }
})

test('3-4 work derivatives recover force and power in their respective variables',()=>{
  const m=lib.c3work
  for(const x of [.2,2,3,4.1,5.9]){
    const z=m.variableWork(x)
    close(derivative(s=>m.variableWork(s).w,x),z.force)
    close(z.v*z.v/2,2+z.w)
    const r=m.submerged(x)
    close(derivative(s=>m.submerged(s).k,x),r.P)
    close(derivative(s=>m.submerged(s).d,x),r.v)
    const f=m.viewFrom(x)
    close(f.KB-f.KA,f.w)
  }
  close(m.quarterTurn(90),-6)
  close(m.swing(60).v,0,1e-6)
})

test('3-5 spring energy uses metres, gravitational work is radial, sliding dissipates on return',()=>{
  const m=lib.c3potential
  for(const x of [-12,-.5,0,4,8,15]){
    close(m.springF(x),-100*derivative(cm=>m.elasticU(cm),x))
    close(m.elasticWork(x,-x),0)
  }
  close(m.orbitalWork(m.orbitPoint(2).r),-.5)
  close(m.orbitalWork(1,2)+m.orbitalWork(2,1),0)
  close(m.roughTable(4).x,0)
  close(m.roughTable(4).w,-12)
})

test('3-6 external work, relative sliding, Bernoulli head and orbital escape',()=>{
  const m=lib.c3energy
  for(const t of [0,.1,.5,.9,1.2]){
    const a=m.pressed(t)
    close(a.K+a.U,a.W)
    close(derivative(s=>m.pressed(s).left,t)+derivative(s=>m.pressed(s).right,t),4*t)
    const b=m.stack(t)
    close(b.xA+b.xB+b.xC+b.xD,0)
    const velocity=k=>derivative(s=>m.stack(s)[k],t)
    const K=['xA','xB','xC','xD'].reduce((v,k)=>v+.5*velocity(k)**2,0)
    close(K+2*(.8+b.xB-b.xD)**2+b.loss,2*.8**2)
  }
  close(m.through(1).relative,1)
  close(m.sledge().stop,502.5062814,1e-6)
  for(const d of [.5,1,1.25]){
    const {v,pressure}=m.flow(d,.8)
    close(d**2*v,1)
    close(.5+pressure,.5*v*v+9.8*.8)
  }
  close(m.circularSpeed(0),7.91,.01)
  close(m.escapeSpeed(400)**2/2,398600.4418/(6371+400))
  close(m.sunFrame(0),Math.SQRT2*29.8)
  close(m.groundSpeed(m.afterEarth),16.66,.04)
})

test('3-7 momentum, restitution and energy loss for unequal masses including both endpoints',()=>{
  const m=lib.c3collisions
  for(const q of [.1,1,3,6]) for(const e of [0,.25,.9,1]){
    const {a,b,loss,K,minimum}=m.impact(q,e,3,-2)
    close(a+q*b,3-2*q)
    close(b-a,5*e)
    close(loss,.5*q/(1+q)*(1-e*e)*25)
    close(K-minimum,.5*q/(1+q)*25*e*e)
  }
  for(const t of [0,1,4]){
    close(derivative(x=>m.collector(x).x,t),m.collector(t).v)
    close(m.collector(t).mass*m.collector(t).v,4)
  }
  for(const angle of [0,15,55,90]){
    const s=m.splitShot(angle)
    close(s.ax+s.bx,1)
    close(s.ay+s.by,0)
    close(s.ax*s.bx+s.ay*s.by,0)
  }
})

test('3-9 centre of mass follows the unbroken path and equal-height spherical zones have equal area',()=>{
  const m=lib.c3centroid
  for(const t of [0,.3,.5,.6,.95]){
    const r=m.crossing(3*t,2,t)
    close(2*r.hull+r.person,3*r.center)
    const f=m.flight(t)
    close((f.left+f.right)/2,t)
    const fragments=Array.from({length:8},(_,i)=>m.burst(t,i))
    close(fragments.reduce((v,a)=>v+a[0]/8,0),f.x)
    close(fragments.reduce((v,a)=>v+a[1]/8,0),f.y)
  }
  close(m.midpointRod(1000),7/6,.000001)
  let area=0
  for(let i=0;i<10;i++){
    const band=m.bandGeometry(i)
    close(band.area,Math.PI/5)
    area+=band.area
  }
  close(area,2*Math.PI)
  const c=m.chain(.75,2)
  close(c.force+c.support-2*9.8,2*c.ac)
})

test('3-10 a discrete angular match does not imply zero torque between matches',()=>{
  const m=lib.c3symmetry
  for(const angle of [0,27,45,73,90,102,135,180]){
    const z=m.turning(angle)
    close(z.U1,1)
    close(z.T2,-derivative(a=>m.turning(a).U2,angle)*180/Math.PI)
  }
  close(m.turning(0).U2,m.turning(180).U2)
  close(m.turning(45).T2,-1)
  for(const dx of [-.4,0,.1,.2,.4]) close(m.springShift(dx).U1,m.springShift(dx).U2)
  for(const k of [40,100,240]) close(m.held(k).energy-m.held(100).energy,m.held(k).added)
})

test('5-1 separately checks equilibrium, initial acceleration and work in nJ',()=>{
  const {forces}=lib.c5charge
  close(forces(1.5).total,120)
  close(forces(2).total,0)
  close(forces(2).work,300)
  close(forces(6).left,forces(6).right)
})

test('5-2 compares projections, extrema and finite-size limits',()=>{
  const {ringField,axialRatio,fractionOfLine,diskFraction}=lib.c5field
  close(ringField(0),0)
  close(ringField(-Math.SQRT1_2),-2/(3*Math.sqrt(3)))
  close(axialRatio(1e5),2)
  close(fractionOfLine(1),Math.SQRT1_2)
  close(diskFraction(1),1-Math.SQRT1_2)
})

test('5-4 terminal velocity reverses, radius scaling and data residuals',()=>{
  const {terminal,settling,residuals}=lib.c5drop
  close(terminal(1),0)
  close(terminal(1.5),-.5)
  close(settling(1.6)/settling(.8),4)
  close(Math.max(...residuals(1.602).map(Math.abs)),.016)
  assert.ok(Math.abs(residuals(1.59)[4])>.02)
})

test('5-5 integrate work independently around both legs of a loop',()=>{
  const {route,radialWork}=lib.c5circulation
  for(const bend of [true,false]){
    let sum=0
    for(let i=0;i<5000;i++){
      const [x,y]=route((i+.5)/5000,bend)
      const [u,v]=route(i/5000,bend),[a,b]=route((i+1)/5000,bend)
      sum+=(x*(a-u)+y*(b-v))/Math.hypot(x,y)**3
    }
    close(sum+radialWork(2,1),0)
  }
})

test('5-6 compare numerical potential slopes and source superposition',()=>{
  const {midpoint,ringV,diskV}=lib.c5potential
  close(midpoint(0).V,0)
  close(midpoint(0).E,1797.52)
  for(const x of [-3,0,2]){
    const h=1e-4
    close((midpoint(x-h).V-midpoint(x+h).V)*100/(2*h),midpoint(x).E,2e-6)
  }
  close(ringV(.4),36)
  close(diskV(1e6)*2e6,1)
})

test('5-7 field is perpendicular to equipotentials, including at x = 0',()=>{
  for(const x of [-1,0,1]){
    const [a,b]=lib.c5gradient.localField(x)
    close(a-b*4*x/3,0)
    close(Math.hypot(a,b),x===0?3:5)
  }
})

test('5-8 nonlinear release preserves mechanical energy and passes through equilibrium',()=>{
  const {energy,torque,releaseAt}=lib.c5dipole
  for(let i=0;i<=100;i++){
    const {angle,omega}=releaseAt(i/100)
    close(.5*omega**2+energy(angle),0)
    const h=.001
    close(torque(angle),(energy(angle-h)-energy(angle+h))*90/(Math.PI*h))
  }
  close(releaseAt(.25).omega,-Math.SQRT2)
  close(releaseAt(.25).angle,0)
  close(releaseAt(.50).angle,-90)
  close(releaseAt(1).angle,90)
})

test('dragging past a plot edge respects the physical domain, including positive distances',()=>{
  for(const figures of Object.values(lib.electricModels)) for(const d of figures) {
    for (const x of [d.min-100, d.min-d.step, 0, d.start, d.max, d.max+100]) {
      const value = lib.onGrid(d,x)
      assert.ok(Number.isFinite(value) && value>=d.min && value<=d.max, d.question)
      if (x<=d.min) assert.equal(value,d.min)
      if (x>=d.max) assert.equal(value,d.max)
    }
  }
  const d = lib.electricModels['kin5-1'][0]
  const x = lib.onGrid(d,d.drag([90,231],d.start,1))
  assert.equal(x,1.2)
  assert.ok(Number.isFinite(lib.c5charge.forces(x).total))
})

test('6-1 and 6-2 shell charge accounting and symmetric dipole samples',()=>{
  for(const q of [-3,-.5,0,2]) for(const grounded of [true,false]){
    const {inner,outer,total}=lib.c6metal.shellCharge(q,grounded)
    close(inner+q,0)
    close(inner+outer,total)
    close(grounded?outer:total,0)
  }
  close(lib.c6polarization.average(0),1)
  close(lib.c6polarization.average(180),0)
})
test('6-3 displacement flux and 6-4 equal dielectric volumes and series voltages',()=>{
  for(const r of [.5,.8,1,1.5]) close(4*Math.PI*r*r*lib.c6displacement.radialD(r),4*Math.PI)
  const {layers,strips,seriesPair,cylindrical,spherical}=lib.c6capacitor
  for(const k of [1,2,4,8]){
    const {electric,polar}=lib.c6displacement.fractions(k)
    close(electric+polar,1)
    close(strips(k)-layers(k),(k-1)**2/(2*(k+1)))
  }
  assert.deepEqual(seriesPair(12),{q:24,first:8,second:4})
  close(cylindrical(Math.E),1)
  close(spherical(2),2)
})
test('6-5 and 6-6 conservation including the voltage source and heat in the resistor',()=>{
  const {state}=lib.c6transient
  for(const x of [1,1.25,2,3]){
    const {work,connected,returned}=lib.c6energy.pulling(x)
    close(connected-1+returned,work)
    for(const d of [true,false]){
      const {source,heat,field,u,i}=state(x,d)
      close(u+2*i,d?0:10)
      close(source+(d?.5:0),heat+field)
      assert.ok(heat>=0)
    }
  }
  close(state(Math.log(2)).field,.125)
  close(state(-Math.log(1-Math.SQRT1_2)).field,.25)
  close(state(Math.log(2)/2,true).field,.25)
})
test('6-7 dust drift, collection threshold, and wall interception',()=>{
  const {collector,drift}=lib.c6applications
  close(drift(40,5),2.36,.005)
  close(drift(40,10),1.18,.005)
  assert.ok(collector(1.5).hit)
  assert.ok(!collector(2).hit)
  close(collector(1).end,2/3)
  close(collector(2).offset,.03)
})

test('magnetism: orientation, symmetry, particle identification and history',()=>{
  const m=lib.fieldwavesModels
  const [probe]=m['kin7-1']
  close(probe.fn(0),0)
  close(probe.fn(180),0)
  close(probe.fn(90),1.602176634e-19*1e6*.1*1e15)
  const [pair,,element]=m['kin7-2']
  close(pair.compare(0),1)
  assert.ok(pair.compare(.5)>pair.fn(.5))
  close(element.fn(45),-element.fn(-45))
  const [box]=m['kin7-3']
  for(const a of [0,60,90,120,180]) close(box.fn(a)+box.compare(a),0)
  const [wire]=m['kin7-4']
  close(wire.fn(.5),wire.fn(2))
  close(wire.compare(.5),.25)
  const [beam,,,,helix,acceleration,selector]=m['kin7-5']
  close(beam.fn(20),beam.compare(40))
  close(helix.fn(35)**2+helix.compare(35)**2,1)
  close(acceleration.fn(4),2)
  close(selector.fn(1),0)
  const [arc]=m['kin7-6']
  close(arc.fn(360),0)
  close(arc.compare(360),Math.PI*.2)
  const [motor]=m['kin7-7']
  close(motor.fn(270),-1)
  close(motor.compare(270),1)
  const [core]=m['kin7-8']
  close(2*Math.PI*.08*core.fn(8),100)
  const [iron]=m['kin7-9']
  close(iron.fn(0),-iron.compare(0))
  close(iron.fn(-1),0)
  const virgin=m['kin7-9'][3]
  close(virgin.fn(0),0)
  close(virgin.compare(4)-virgin.fn(4),.6)
  assert.ok(virgin.fn(4)<1 && virgin.fn(4)>.99)
})

test('induction: phase, sign, motional emf, stored energy, displacement current',()=>{
  const m=lib.fieldwavesModels
  const overlap=m['kin8-3'][9]
  close(overlap.fn(.5),overlap.fn(1)/2)
  const [generator,,magnet]=m['kin8-1']
  const h=.001
  const emf=-(generator.fn(45+h)-generator.fn(45-h))/(2*h*Math.PI/180)
  close(emf,generator.compare(45))
  close(magnet.fn(1),-magnet.fn(4))
  close(magnet.fn(2.5),0)
  const [rod,,slider]=m['kin8-2']
  close(rod.fn(.5),.4*5*.5**2/2)
  close(slider.fn(-1),-slider.fn(1))
  const [coils]=m['kin8-3']
  close(coils.fn(.5),coils.compare(.5))
  const [cable,,,storage]=m['kin8-4']
  close(cable.fn(2),50)
  close(storage.fn(-2),storage.fn(2))
  close(storage.fn(2),4*storage.fn(1))
  const [charge]=m['kin8-5']
  close(charge.fn(.5),.5)
  close(charge.fn(1.5),2)
})

test('oscillations: projection, inertia, energy, resonance and finite amplitude',()=>{
  const {rotvec,pendulum,energy,compose,damping,emosc,nonlinear}=lib.fieldwavesModels
  const peaks=damping[2]
  assert.ok(peaks.min>0 && peaks.max<1)
  close(Math.log(peaks.fn(.08))*Math.sqrt(1-.08**2)/(2*Math.PI),.08)
  const phase=rotvec[3]
  close(phase.fn(90),phase.fn(270))
  close(phase.compare(90),-1)
  close(phase.compare(270),1)
  close(pendulum[0].fn(2),2*pendulum[0].fn(.5))
  const pivot=pendulum[2]
  close(pivot.fn(.5),2*Math.PI*Math.sqrt((2/3)/9.81))
  close(energy[0].fn(5),.25)
  close(energy[4].fn(0),32)
  close(energy[4].fn(2),0)
  close(compose[0].fn(180),0)
  close(compose[0].compare(180),1)
  for(const [f,z] of [[damping[0].fn,.1],[damping[0].compare,.3]]){
    const peak=Math.sqrt(1-2*z*z)
    assert.ok(f(peak)>f(peak+.001)&&f(peak)>f(peak-.001))
  }
  for(const t of [0,.125,.25,.5,.75,1])close(emosc[0].fn(t)+emosc[0].compare(t),50)
  close(emosc[0].compare(.25),50)
  close(nonlinear[0].fn(180),0)
  close(nonlinear[0].compare(180),-Math.PI)
})

test('waves: travelling-wave energy, destructive interference and moving sound source',()=>{
  const e=lib.waveopticsModels['kin10-3'][0]
  close(e.fn(0),1)
  close(e.compare(0),0)
  close(e.fn(90),0)
  close(e.compare(90),1)
  const sum=lib.waveopticsModels['kin10-4'][7]
  close(sum.fn(.5),0)
  close(sum.fn(1),4)
  const siren=lib.waveopticsModels['kin10-6']
  close(siren[3].fn(100),440*440/340)
  close(siren[4].fn(100),440*340/240)
})
test('optics: colour, inclined film, projection and refraction',()=>{
  const panel=lib.waveopticsModels
  const slit=panel['opt11-2'][0]
  close(slit.fn(1.3),1)
  close(slit.compare(.9),1)
  const film=panel['opt11-3'][2]
  close(film.fn(0),600)
  close(film.fn(30),600*Math.sqrt(8/9))
  const lens=panel['opt11-14']
  close(lens[1].fn(30),Math.asin(1/3)*180/Math.PI)
  close(lens[4].fn(0),.75)
  close(lens[5].fn(20),20)
})
test('kinetic theory: independent molecules, kinetic pressure, critical point',()=>{
  const gas=lib.waveopticsModels
  const p=gas['kin12-3'][0]
  close(p.fn(400)/p.fn(200),4)
  const h=gas['kin12-7'][0]
  assert.ok(h.fn(5)<h.compare(5))
  const state=gas['kin12-10'][0]
  close(state.fn(1),1)
  close((state.fn(1.0001)-state.fn(.9999))/.0002,0)
  const density=gas['kin12-1'][7]
  close(density.fn(80)/density.fn(10),.5)
})

test('a playback frame between two collision counts renders a whole flight',()=>{
  const walks=lib.waveopticsModels['kin12-8']
  for(const d of [walks[1],walks[2]]){
    assert.equal(d.discrete,true)
    for(const x of [1,1.2,2.6,6.9,8])assert.doesNotThrow(()=>d.paint(x,2))
  }
})

test('all wave, optics and gas figures can render fractional playback frames and stop on their presets',()=>{
  const check=element=>{
    if(Array.isArray(element))return element.forEach(check)
    if(typeof element==='string')assert.doesNotMatch(element,/NaN|Infinity|undefined/)
    else if(typeof element==='number')assert.ok(Number.isFinite(element))
    else if(element?.props){
      for(const [k,v] of Object.entries(element.props)){
        if(k==='children'||typeof v!=='object')check(v)
      }
    }
  }
  for(const pages of Object.values(lib.waveopticsModels))for(const d of pages){
    for(const [v] of d.presets)close(lib.onGrid(d,v),v)
    for(const fraction of [.017,.23,.574,.93]){
      const v=d.min+(d.max-d.min)*fraction
      check(d.paint(v,2))
      const position=d.discrete?lib.onGrid(d,v):v
      check(d.caption(position))
      check(d.reading(position,2))
    }
  }
})

test('worked examples use the apparatus described in the calculation',()=>{
  const optics=lib.waveopticsModels
  const sub=optics['opt11-10'][8]
  close(sub.fn(11.82),Math.atan(1.517/1.333)*180/Math.PI,.005)
  const spectrum=optics['opt11-8'][11]
  close(spectrum.fn(2),30)
  close(spectrum.fn(4),90)
  close(optics['opt11-4'][18].fn(2.927),107.2,.02)
  close(optics['opt11-14'][8].fn(1.5),0)
  close(optics['kin12-4'][9].fn(.24),.51,.002)
  close(optics['kin12-7'][8].fn(8848),.33,.002)
})
test('all thermal, relativity and quantum figures can render fractional playback frames and stop on their presets',()=>{
  const check=element=>{
    if(Array.isArray(element))return element.forEach(check)
    if(typeof element==='string')assert.doesNotMatch(element,/NaN|Infinity|undefined/)
    else if(typeof element==='number')assert.ok(Number.isFinite(element))
    else if(element?.props){
      for(const [k,v] of Object.entries(element.props)){
        if(k==='children'||typeof v!=='object')check(v)
      }
    }
  }
  for(const pages of Object.values(lib.heatmodernModels))for(const d of pages){
    for(const [v] of d.presets)close(lib.onGrid(d,v),v)
    for(const fraction of [.017,.23,.574,.93]){
      const v=d.min+(d.max-d.min)*fraction
      check(d.paint(v,2))
      const position=d.discrete?lib.onGrid(d,v):v
      check(d.caption(position))
      check(d.reading(position,2))
    }
  }
})

test('chapter 13: boundary work, heat capacities, entropy and the reversible limit',()=>{
  const a=lib.heatmodernModels
  const gas=a['kin13-1'][0]
  close(gas.fn(3),200)
  close(gas.compare(3),100*Math.log(3))
  close(a['kin13-2'][0].fn(120),-30)
  const heat=a['kin13-3'][0]
  close(heat.compare(300)/heat.fn(300),.6)
  for(const [i,d] of [3,5,6].entries())close(a['kin13-3'][8].fn(i+1),1+2/d)
  close(a['kin13-4'][8].fn(1),300*(1/50)**(2/7))
  close(a['kin13-5'][0].fn(600),50)
  close(a['kin13-6'][0].fn(300),50)
  close(a['kin13-7'][0].fn(2),5.763,.003)
  close(a['kin13-8'][0].fn(10),Math.log(184756))
  close(a['kin13-9'][0].fn(.5),1)
})

test('chapter 14: clocks, wavelengths, energy and field strength',()=>{
  const f=i=>lib.heatmodernModels['kin14-'+i][0].fn
  close(f(1)(8),0)
  close(f(2)(30),.4,.001)
  close(f(3)(.8),1.6/1.64)
  close(f(3)(-.8),0)
  close(f(4)(.6),1.25)
  close(f(5)(.6)*f(5)(-.6),1)
  close(f(6)(.8),2/3)
  close(f(7)(2)/f(7)(4),2)
  close(f(8)(2),Math.SQRT1_2)
})

test('chapter 15: check a measured quantity or limiting case in every lecture',()=>{
  const f=i=>lib.heatmodernModels['kin15-'+i][0].fn
  close(f(1)(6000),483)
  close(f(2)(500),0)
  close(f(3)(180),4.853,.002)
  close(f(4)(1),10.2)
  close(f(5)(3)-f(5)(2),4.9)
  close(f(6)(400)/f(6)(100),.5)
  close(f(7)(.5)/f(7)(1),2)
  close(f(8)(.5),2)
  close(f(9)(0),1)
  close(f(10)(3),9)
  close(f(11)(.5),0)
  close(f(12)(330),8.267,.001)
  close(f(13)(Math.SQRT1_2),.5)
  close(f(14)(.1),Math.exp(-2))
  close(f(15)(2)/f(15)(10),5)
})
test('all vector, rotation and particle figures can render fractional playback frames and stop on their presets',()=>{
  const check=element=>{
    if(Array.isArray(element))return element.forEach(check)
    if(typeof element==='string')assert.doesNotMatch(element,/NaN|Infinity|undefined/)
    else if(typeof element==='number')assert.ok(Number.isFinite(element))
    else if(element?.props){
      for(const [k,v] of Object.entries(element.props)){
        if(k==='children'||typeof v!=='object')check(v)
      }
    }
  }
  for(const pages of Object.values(lib.foundationsModels))for(const d of pages){
    for(const [v] of d.presets)close(lib.onGrid(d,v),v)
    for(const fraction of [.017,.23,.574,.93]){
      const v=d.min+(d.max-d.min)*fraction
      check(d.paint(v,2))
      const position=d.discrete?lib.onGrid(d,v):v
      check(d.caption(position))
      check(d.reading(position,2))
    }
  }
})

test('signed projections, moment of inertia, angular momentum, rolling and precession',()=>{
  const a=lib.foundationsModels
  for(const [angle,value] of [[60,5],[90,0],[120,-5]])close(a.pre_vector[0].fn(angle),value)
  close(a.pre_vector[7].fn(1),Math.sqrt(41))
  const wheel=a['kin4-1'][0]
  close(wheel.fn(4),2*wheel.compare(4))
  const masses=a['kin4-2'][0]
  close(masses.fn(.5)/masses.fn(1),4)
  close(a['kin4-2'][12].fn(32),(1-1/1024)/12)
  const spin=a['kin4-3']
  close(spin[0].fn(2)/spin[0].fn(6),3)
  close(spin[18].fn(.25),12/7)
  close(spin[21].fn(0),.25)
  close(a['kin4-4'][0].fn(12),0)
  const roll=a['kin4-5'][0]
  close(roll.fn(0),0)
  close(roll.fn(90),3*Math.SQRT2)
  close(roll.fn(180),6)
  close(a['kin4-6'][0].fn(1.2),.025)
})
test('pressure drop, shell potential, momentum error and particle measurements',()=>{
  const a=lib.foundationsModels
  close(a['kin4-7'][0].fn(.5),6)
  close(a['kin4-7'][9].fn(1),1.5)
  const shell=a['kin4-8'][0]
  close(shell.fn(0),shell.fn(1))
  close(shell.fn(2),-.5)
  const rel=a['kin4-9'][0]
  assert.ok(rel.fn(.1)<1&&rel.fn(.2)>2)
  const nuclei=a['kin16-1']
  close(nuclei[0].fn(2),25)
  close(nuclei[11].fn(2),27/64)
  close(nuclei[10].fn(70),45.506,0.01)
  const exchange=a['kin16-2'][0]
  close(exchange.fn(140),2*exchange.fn(280))
  const parity=a['kin16-3'][0]
  close(parity.fn(60),parity.fn(120))
  close(parity.compare(60),.7)
  close(parity.compare(120),1.3)
  close(parity.fn(90),parity.compare(90))
})

test('direction and endpoints correspond to each worked example',()=>{
  const a=lib.foundationsModels
  const angular=a['kin4-3'][3]
  close(angular.fn(-90),-6)
  close(angular.fn(90),6)
  close(angular.fn(0),0)
  const projected=lib.foundationsGuide
  const end=(id,i,j)=>projected[id][i-1][j-1].motion.at(-1)
  close(a['kin4-1'][6].fn(end('kin4-1',7,2)),4*Math.PI)
  close(a['kin4-3'][16].fn(end('kin4-3',17,2)),4)
  close(a['kin4-3'][18].fn(end('kin4-3',19,2)),12/7)
  close(a['kin4-7'][9].fn(end('kin4-7',10,2)),1.5)
  const limit=a['kin4-9'][11]
  const stop=lib.onGrid(limit,end('kin4-9',12,3))
  assert.ok(limit.fn(stop)<.1 && limit.fn(stop+limit.step)>.1)
  close(a['kin16-1'][10].fn(end('kin16-1',11,2)),45.506,.01)
})
