// From interactive-lecture/ with the isolated preview running on 8793.
// node scripts/verify-inquiry-quiz.mjs [sp5 td-c04-s06 ...]
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { lessons, prepare, previewData, previewRoot } from './inquiry-test-kit.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||'8793')
const requested=process.argv.slice(2)
const ids=requested.length?requested:Object.keys(lessons).sort()
const results=resolve(previewRoot,'../evidence/quiz-options')
const sizes=[[1366,768],[360,780]]
const jobs=ids.flatMap(id=>sizes.map(([width,height])=>({id,width,height})))
const all=[]
mkdirSync(results,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})

async function check({id,width,height}){
  const touch=width<600
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'})
  const report={id,width,height,at:new Date(),questions:[],errors:[]}
  const save=resolve(results,id+'-'+width)
  all.push(report)
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url())})
  await p.route('**/*',r=>{
    const req=r.request()
    if(new URL(req.url()).origin!==origin||!['GET','HEAD'].includes(req.method()))return r.abort()
    return r.continue()
  })
  const card=p.locator('.quiz-card')
  const next=card.locator('.quiz-next')
  const choices=card.locator('[data-quiz-option]')
  const audio=()=>p.locator('audio').evaluate(a=>({time:a.currentTime,paused:a.paused,ended:a.ended}))
  async function press(button,scroll=false){
    if(scroll)await button.scrollIntoViewIfNeeded()
    const hit=await button.evaluate(b=>{
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      return {x,y,ok:!b.disabled&&r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1&&
        b.contains(document.elementFromPoint(x,y))}
    })
    assert.ok(hit.ok,'按钮不可见或遮挡 '+JSON.stringify(hit)+' '+(await button.innerText()).slice(0,40))
    if(touch)await p.touchscreen.tap(hit.x,hit.y)
    else await p.mouse.click(hit.x,hit.y)
  }
  try{
    const data=prepare(id,previewData(id)).recording
    await p.goto(origin+'/?course='+id+'&derive=1',{waitUntil:'domcontentloaded'})
    await p.locator('.iq-paper').waitFor()
    await p.waitForFunction(()=>document.querySelector('audio')?.readyState>=2)
    await p.locator('audio').evaluate(a=>{a.pause();a.muted=true})
    await p.evaluate(()=>document.fonts.ready)
    for(const slide of data.slides)for(const q of slide.interactions){
      const row={page:slide.id,t:q.t,answer:q.answer,options:[],resumed:false}
      report.questions.push(row)
      await p.locator('audio').evaluate((a,t)=>{a.pause();a.currentTime=t},q.t+.025)
      await card.waitFor()
      assert.equal(+await p.locator('.iq-paper').getAttribute('data-page'),slide.id)
      assert.equal((await audio()).paused,true)
      assert.equal(await choices.count(),q.options.length)
      assert.equal(await next.isDisabled(),true)
      assert.equal(await card.locator('.quiz-explanation').count(),0)
      const toggle=card.locator('.iq-clue-toggle')
      const clue=card.locator('.iq-clue')
      assert.equal(await toggle.count(),q.inquiryHint?1:0)
      if(q.inquiryHint){
        assert.equal(await toggle.getAttribute('aria-expanded'),'false')
        assert.equal(await toggle.getAttribute('aria-controls'),await clue.getAttribute('id'))
        assert.equal(await clue.isHidden(),true)
        for(const open of [true,false,true]){
          await press(toggle,true)
          await clue.waitFor({state:open?'visible':'hidden'})
          assert.equal(await toggle.getAttribute('aria-expanded'),String(open))
          assert.equal(await clue.textContent(),open?q.inquiryHint:'')
          assert.equal(await card.locator('.quiz-explanation,[aria-pressed=true]').count(),0)
          assert.equal(await next.isDisabled(),true)
          assert.equal((await audio()).paused,true)
          assert.ok(await card.evaluate(box=>[box,...box.querySelectorAll('.quiz-body,.iq-clue,.iq-clue-toggle')].every(b=>b.scrollWidth<=b.clientWidth+3)))
        }
        row.hinted=true
      }
      const order=q.options.map((_,i)=>i).filter(i=>i!==q.answer).concat(q.answer)
      for(const i of order){
        const button=choices.nth(i)
        await press(button,true)
        await card.locator('[data-quiz-option][aria-pressed=true]').nth(0).waitFor()
        assert.equal(await card.locator('.iq-clue-toggle,.iq-clue').count(),0)
        const state=await card.evaluate(box=>({
          selected:[...box.querySelectorAll('[data-quiz-option]')].map(b=>b.getAttribute('aria-pressed')==='true'),
          keys:[...box.querySelectorAll('[data-quiz-option]')].map(b=>b.lastElementChild.textContent),
          feedback:box.querySelector('.quiz-explanation')?.innerText.trim(),
          status:box.querySelector('.quiz-actions [role=status]')?.textContent,
          mathErrors:box.querySelectorAll('.katex-error').length,
          overflow:Math.max(...[box,...box.querySelectorAll('.quiz-body,.quiz-actions,[data-quiz-option],.quiz-explanation')].map(b=>b.scrollWidth-b.clientWidth)),
        }))
        assert.deepEqual(state.selected,q.options.map((_,n)=>n===i))
        assert.equal(state.keys[q.answer],'✓')
        assert.equal(state.status?.startsWith('回答正确'),i===q.answer)
        if(i!==q.answer)assert.equal(state.keys[i],'✗')
        assert.ok(state.feedback?.length,'缺少作答解释')
        assert.equal(state.mathErrors,0)
        assert.ok(state.overflow<=3,'有文字横向溢出 '+state.overflow)
        assert.equal((await audio()).paused,true)
        row.options.push({i,feedback:state.feedback,status:state.status})
      }
      if(q.feedbackPerOption)assert.equal(new Set(row.options.map(o=>o.feedback)).size,q.options.length)
      await press(next)
      await card.waitFor({state:'detached'})
      await p.waitForFunction(t=>{
        const a=document.querySelector('audio')
        return (a.ended||!a.paused)&&a.currentTime>t+.04
      },q.t)
      await p.locator('audio').evaluate(a=>a.pause())
      row.resumed=true
    }
  }catch(e){
    const row=report.questions.at(-1)
    report.errors.push(String(e.stack||e).slice(0,600))
    console.log('FAIL',id,width,row?.page,report.errors.at(-1).slice(0,140))
    await p.screenshot({path:save+'.jpg'}).catch(()=>{})
  }finally{
    writeFileSync(save+'.json',JSON.stringify(report,null,2))
    await p.close()
  }
}
try{
  await Promise.all(Array.from({length:4},async()=>{while(jobs.length)await check(jobs.shift())}))
}finally{await browser.close()}
const qs=all.flatMap(a=>a.questions)
const errors=all.flatMap(a=>a.errors)
console.log(JSON.stringify({courses:ids.length,sizes,checks:all.length,questions:qs.length,options:qs.flatMap(q=>q.options).length,
  hinted:qs.filter(q=>q.hinted).length,resumed:qs.filter(q=>q.resumed).length,errors:errors.length}))
assert.equal(qs.filter(q=>q.hinted).length,ids.length*sizes.length)
if(errors.length)process.exitCode=1

