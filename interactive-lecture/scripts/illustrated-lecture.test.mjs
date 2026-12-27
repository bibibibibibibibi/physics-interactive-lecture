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
}
const close = (a,b,tol=1e-7) => assert.ok(Math.abs(a-b)<tol, a+' ≠ '+b)

for(const [id,counts] of Object.entries(expected)) {
  test(id+' links its spoken track to each explanation, diagram, projection step and quiz',()=>{
    const base = 'weblec/'+id+'/live/'
    const {studio,slides,subtitles,duration,narrationTrack} = read(base+'weblec.json')
    const cards = lib.stories[id]
    const figures = lib.models[id]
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
