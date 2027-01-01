// Verify that a student can enter from the teaching calendar or chapter 3
// study group, pause on a derivation, listen, then return to the same step.
import { chromium } from 'playwright'
import { prepare, previewData, previewRoot } from './inquiry-test-kit.mjs'
import { studyLink } from '../public/thermodynamics/transport-study.js'
import { resolve, sep } from 'node:path'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const here=resolve(previewRoot,'..')+sep
const base='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
const data=JSON.parse(readFileSync(here+'site/thermodynamics/course.json'))
const ids=process.argv.slice(2)
const dir=resolve(here,'evidence/study-links')
mkdirSync(dir,{recursive:true})
const items=data.calendar.flatMap((w,i)=>w.periods.flatMap(a=>[a,...a.recap?[{...a.recap,number:a.number,earlier:true}]:[]].map(s=>({
  ...s,week:i+1,key:(i+1)+'-'+s.number+(s.earlier?'-revisit':''),url:'?mode=meeting&week='+(i+1)+'&route=week#period-'+s.number
})))).concat(data.lessons.filter(a=>a.c===3).map(s=>({id:s.id,key:'study-'+s.u,week:0,first:1,last:s.count,url:studyLink(s.u)})))
const queue=items.filter(z=>!ids.length||ids.includes(z.key)).flatMap(z=>[1366,360].map(w=>({...z,w})))
const reports=[]
async function run({w,id,first,last,week,key,url,earlier}){
  const touch=w===360,lesson=prepare(id,previewData(id))
  const portal='/thermodynamics/index.html'+url
  const p=await browser.newPage({viewport:{width:w,height:touch?780:820},hasTouch:touch})
  p.setDefaultTimeout(12000)
  const report={w,key,id,week,first,last,earlier,stage:'plan',actions:0,errors:[],visited:[]}
  reports.push(report)
  const file=dir+'/'+key+'-'+w
  const route=week?'week':null
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('response',q=>{if(q.status()>=400)report.errors.push(q.status()+' '+q.url())})
  await p.route('**/*',r=>new URL(r.request().url()).origin===base&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort())
  const click=async el=>{if(touch)await el.tap();else await el.click();report.actions++}
  const checkUrl=()=>{const u=new URL(p.url());report.visited.push(u.pathname+u.search+u.hash);assert.equal(u.searchParams.get('route'),route);return u.searchParams}
  const card=p.locator('#'+url.split('#')[1])
  async function entry(name){
    report.stage='enter-'+name
    await p.goto(base+portal,{waitUntil:'domcontentloaded'})
    await card.waitFor()
    const loc=card.getByRole('link',{name,exact:true}).first()
    await click(loc)
  }
  async function student(n,step=1){
    const paper=p.locator('.iq-paper[data-mode="student"]')
    await paper.waitFor()
    await p.waitForFunction(()=>{const a=document.querySelector('audio');return a.readyState>=2&&!a.seeking})
    const s=checkUrl()
    const item=lesson.pages[n-1].steps[step-1]
    const seen=await p.evaluate(()=>{const a=document.querySelector('audio'),page=document.querySelector('.iq-paper');a.muted=true;return{...page.dataset,t:a.currentTime,file:new URL(a.currentSrc).pathname,paused:a.paused}})
    assert.equal(s.get('course'),id)
    assert.equal(Number(s.get('derive')),n)
    assert.equal(+seen.page,n)
    assert.equal(+seen.stage,step)
    assert.equal(seen.lesson,id)
    assert.equal(seen.paused,true)
    assert.ok(Math.abs(item.start-seen.t)<.045,'错位 '+JSON.stringify([seen,item.start]))
    if(lesson.recording.inquiryTake)assert.ok(seen.file.endsWith('pronunciation.wav'))
    report.audio??=[];report.audio.push([n,step,item.start,seen.t,seen.file])
  }
  try{
    await entry(earlier?'听均分推导':'交互课堂')
    await student(first)
    await entry(earlier?'放映均分证明':'分步放映')
    const teacher=p.locator('.iq-paper[data-mode=teacher]')
    await teacher.waitFor()
    assert.equal(+checkUrl().get('page'),first)
    assert.equal(+await teacher.getAttribute('data-page'),first)
    assert.equal(await teacher.getAttribute('data-lesson'),id)
    assert.equal(await p.locator('audio,.iq-caption,.quiz-explanation').count(),0)
    const back=new URL(await p.locator('.presenter-back').evaluate(a=>a.href))
    assert.equal(back.searchParams.get('route'),route)
    assert.equal(+back.searchParams.get('derive'),first)
    await entry(earlier?'回看均分证明':week?'课本':'课本推导')
    if(id==='td-c04-s06'){
      await p.locator('.td-reading').waitFor()
      assert.equal(Number(checkUrl().get('page')),first)
      await click(p.locator('#transport [data-mode=lesson]'))
      await student(first)
    }else{
      await p.locator('#jump').waitFor()
      assert.equal(Number(checkUrl().get('page')),week?first:2)
      const n=Math.max(2,Math.min(lesson.pages.length-1,Math.floor((first+last)/2)))
      const step=(n+week+(touch?1:0))%5
      const block=p.locator('#page-'+n)
      report.stage='book-'+n+'-'+step
      await p.locator('#jump').selectOption(String(n))
      await click(p.locator('.book-mode'))
      for(let i=0;i<step;i++)await click(block.locator('[data-next]'))
      assert.equal(await block.locator('.book-think').getAttribute('data-step'),String(step))
      await click(block.locator('.book-controls').getByRole('link',{name:'听这一步',exact:true}))
      report.stage='listen'
      await student(n,Math.min(step+2,5))
      assert.equal(new URL(p.url()).searchParams.get('practice'),String(step))
      await click(p.locator('a[href*="practice="]:visible').first())
      report.stage='return'
      await block.waitFor()
      assert.equal(+checkUrl().get('page'),n)
      assert.equal(await block.locator('.book-think').getAttribute('data-step'),String(step))
      assert.equal(await p.locator('.book-mode').getAttribute('aria-pressed'),'true')
      assert.equal(await block.locator('h3:visible').count(),Math.min(3,step))
      assert.equal(await block.locator('.conclusion:visible').count(),Number(step===4))
      await p.reload({waitUntil:'domcontentloaded'})
      await block.waitFor()
      assert.equal(await block.locator('.book-think').getAttribute('data-step'),String(step))
      await click(p.locator('.book-mode'))
      assert.equal(await block.locator('.conclusion:visible').count(),1)
      assert.equal(checkUrl().has('practice'),false)
    }
    report.stage='done'
  }catch(err){
    report.errors.push(String(err.stack).slice(0,550))
    console.log('FAIL',key,w,report.stage,report.errors.at(-1).slice(0,135))
    await p.screenshot({path:file+'.jpg'}).catch(()=>{})
  }
  writeFileSync(file+'.json',JSON.stringify(report,null,1))
  await p.close()
}
try {
  const workers=Number(process.env.WALKERS||3)
  assert.ok(Number.isInteger(workers)&&workers>=1&&workers<=12)
  await Promise.all(Array.from({length:workers},async()=>{while(queue.length)await run(queue.shift())}))
} finally {await browser.close()}
const failures=reports.filter(r=>r.errors.length)
console.log({views:reports.length,errors:failures.length,actions:reports.reduce((s,r)=>s+r.actions,0),audio:reports.reduce((s,r)=>s+(r.audio?.length||0),0)})
if(failures.length||!reports.length||(!ids.length&&reports.length!==106))process.exitCode=1
