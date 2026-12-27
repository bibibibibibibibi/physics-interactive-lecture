// With a classroom server running, walk the real student controls in both
// directions. Optional arguments select individual published lessons.
import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const root = process.env.LECTURE_ORIGIN || 'http://127.0.0.1:8787'
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)))
const courses = read('public/learn/study-plan.json').lessons
const live = Object.keys(courses).filter(id=>courses[id].edition==='live')
const ids = process.argv.length>2 ? process.argv.slice(2) : live
assert.ok(ids.length && ids.every(id=>live.includes(id)))
const b=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
const errors=[]
async function walk(id,touch){
 const g=id==='kin5-3', path='public/weblec/'+id+'/live/'
 const data=read(path+'weblec.json'), guide=read('public/learn/lesson-cards.json')[id]
 const pages=g?read('src/components/lecture/gauss/timeline.json'):data.studio
 const stops=pages.flatMap((pg,i)=>{
  const line=data.slides[i]
  const entries=pg.blocks.map(c=>({pg:i+1,key:c.key,time:c.start+(g?pg.start:0)}))
  const qs=g&&guide.page===i+1?[{t:line.t_start+.1,answer:guide.correct}]:line.interactions||[]
  return entries.concat(qs.map(q=>({pg:i+1,time:q.t,quiz:q}))).sort((a,b)=>a.time-b.time)
 })
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:768},hasTouch:touch,reducedMotion:'reduce'})
 p.setDefaultTimeout(4600)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(root+'/?course='+id)
 await p.waitForFunction(()=>document.querySelector('audio')?.readyState>=2)
 const use=el=>touch?el.tap():el.click()
 const next=p.locator('.lecture-transport [aria-label="下一步"]')
 const previous=p.locator('.lecture-transport [aria-label="上一步"]')
 const audio=p.locator('audio')
 let checked=0,count=0
 try{
  for(const item of stops){
   if(checked)await use(next)
   await p.waitForFunction(({time,key,g})=>{
     const a=document.querySelector('audio')
     const board=document.querySelector(g?'.gauss-board':'.hs-studio')
     return Math.abs(a.currentTime-time)<.1 && (!key||board?.dataset[g?'step':'card']===key)
   },{...item,g})
   if(item.quiz){
    const choices = [item.quiz.answer].flat()
    for(const choice of choices) await use(p.locator('.quiz-card [data-quiz-option]').nth(choice))
    if(Array.isArray(item.quiz.answer)) await use(p.locator('.quiz-next'))
    await p.locator('.quiz-explanation').waitFor()
    assert.match(await p.locator('.quiz-card [role=status]').innerText(),/回答正确/)
    await use(p.locator('.quiz-next'))
    await p.waitForFunction(()=>!document.querySelector('audio').paused)
    await use(p.locator('.transport-play'))
    assert(await audio.evaluate(a=>a.paused));count++
   }
   assert.equal(await p.locator('.quiz-card').count(),0)
   checked++
  }
  assert(await next.isDisabled())
  await use(previous);await use(next)
  assert(await next.isDisabled())
  console.log('navigation reached the end',id,touch?'touch':'mouse',checked,'stops',count,'quizzes')
 }catch(e){console.error(id,touch,checked,stops[checked],await audio.evaluate(a=>a.currentTime),e.message.slice(0,190));process.exitCode=1}
 await p.close()
}
try{
  for(const touch of [false,true]) {
    for(let i=0; i<ids.length; i+=3) await Promise.all(ids.slice(i,i+3).map(id=>walk(id,touch)))
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
