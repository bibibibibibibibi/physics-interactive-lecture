// Run against the isolated preview. Press the actual controls, including
// the negative cases that a static formula or screenshot test cannot cover.
import { chromium } from 'playwright'
import katex from 'katex'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { api } from './inquiry-data.mjs'
import { lessons, practice, readings, setting, snap, previewRoot } from './inquiry-test-kit.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||'8793')
const requested=process.argv.slice(2)
const ids=requested.length?requested:Object.keys(lessons).sort()
const results=resolve(previewRoot,'../evidence/student-investigation')
const widths=(process.env.WIDTHS||'1366,360').split(',').map(Number)
const jobs=ids.flatMap(id=>widths.map(width=>({id,width,height:width>=600?768:width<=320?640:780})))
const all=[]
mkdirSync(results,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})

async function check({id,width,height}){
  const touch=width<600
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'})
  const report={id,width,height,at:new Date(),stages:[],errors:[],taps:0,states:[]}
  const save=resolve(results,id+'-'+width)
  all.push(report)
  p.setDefaultTimeout(11000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url())})
  await p.route('**/*',r=>{
    const req=r.request()
    if(new URL(req.url()).origin!==origin||!['GET','HEAD'].includes(req.method()))return r.abort()
    return r.continue()
  })

  const dialog=p.locator('.iq-lab[open]')
  const next=dialog.locator('.iq-next')
  const back=dialog.locator('.iq-back')
  const pick=dialog.locator('.iq-answers button')
  const record=dialog.locator('.iq-log>div>button')
  const range=dialog.locator('input[type=range]')
  const stops=dialog.locator('.iq-stops button')
  const {lab,predict}=lessons[id]
  const exercise=practice[id]
  const value=async()=>Number(await range.inputValue())
  const raf=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())))
  async function press(button){
    const el=typeof button==='string'?p.locator(button):button
    await el.waitFor()
    const hit=await el.evaluate(b=>{
      const old=b.getBoundingClientRect()
      const d=b.closest('.iq-lab')
      const start=d?.querySelector('header').getBoundingClientRect().bottom??0
      const end=d?.querySelector('footer').getBoundingClientRect().top??innerHeight
      if(!b.closest('header,footer')&&(old.top<start||old.bottom>end||old.left<0||old.right>innerWidth))
        b.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      return {x,y,ok:!b.disabled&&x>=0&&x<=innerWidth&&y>=0&&y<=innerHeight&&b.contains(document.elementFromPoint(x,y))}
    })
    assert.ok(hit.ok,'按钮被遮挡 '+JSON.stringify(hit)+' '+(await el.innerText()).slice(0,32))
    if(touch)await p.touchscreen.tap(hit.x,hit.y)
    else await p.mouse.click(hit.x,hit.y)
    report.taps++
  }
  async function visible(selector){
    const r=await dialog.evaluate((d,selector)=>{
      const b=d.querySelector(selector).getBoundingClientRect()
      const top=d.querySelector('header').getBoundingClientRect().bottom
      const bottom=d.querySelector('footer').getBoundingClientRect().top
      return {top,first:b.top,last:b.bottom,bottom}
    },selector)
    assert.ok(r.first>=r.top-1 && r.last<=r.bottom+1,selector+' 内容受遮挡 '+JSON.stringify(r))
  }
  async function inspect(stage){
    const data=await dialog.evaluate(d=>{
      const nodes=[d,...d.querySelectorAll('header,footer,.iq-task,.iq-answers,.iq-log,.iq-instrument,section,.iq-meter,.iq-control-line,.iq-proof li,p')]
      const over=nodes.map(n=>[n.className||n.tagName,n.scrollWidth-n.clientWidth]).filter(x=>x[1]>3)
      const math=[...d.querySelectorAll('.iq-proof li>div,.iq-check[open]>div')].map(n=>n.scrollWidth-n.clientWidth)
      const errors=d.querySelectorAll('.katex-error').length
      const pauses=document.querySelector('audio').paused
      return {stage:Number(d.querySelector('.iq-task').dataset.stage),over,math,errors,pauses}
    })
    report.stages.push(data)
    assert.equal(data.stage,stage)
    assert.equal(data.errors,0)
    assert.ok(data.pauses)
    assert.deepEqual(data.over,[],id+'/'+stage+' '+JSON.stringify(data.over))
  }
  async function readMeter(x){
    assert.ok(Math.abs(await value()-x)<1e-7,'读数未跟随输入')
    const meter=dialog.locator('.iq-instrument>.iq-meter')
    await meter.scrollIntoViewIfNeeded()
    const rendered=await meter.evaluate(m=>{
      m.scrollIntoView({block:'nearest',behavior:'instant'})
      const area=m.getBoundingClientRect()
      return [...m.querySelectorAll('strong')].map(n=>{
        const r=n.getBoundingClientRect(),s=getComputedStyle(n)
        const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
        return {
          label:n.innerText,visible:r.width>0&&r.height>0&&r.left>=area.left-1&&r.right<=area.right+1&&
            s.visibility==='visible'&&Number(s.opacity)>0&&n.contains(hit),
        }
      })
    })
    await visible('.iq-instrument>.iq-meter')
    assert.deepEqual(rendered,readings(lab,x).map(label=>({label,visible:true})))
    assert.equal(await range.getAttribute('aria-valuetext'),setting(lab,x))
    report.states.push(x)
  }
  async function rows(xs){
    const body=dialog.locator('.iq-log>table tbody')
    assert.deepEqual(await body.evaluate(n=>[...n.rows].map(r=>[...r.cells].map(c=>c.textContent))),
      xs.map(x=>[setting(lab,x),...readings(lab,x)]))
    assert.equal(await next.isEnabled(),xs.length===2)
    assert.equal(await dialog.locator('.iq-log [role=status]').count(),Number(xs.length===2))
  }
  try{
    await p.goto(origin+'/?course='+id,{waitUntil:'domcontentloaded'})
    await p.locator('.iq-begin').waitFor()
    await p.waitForFunction(()=>document.querySelector('audio')?.readyState>=2)
    await p.locator('audio').evaluate(a=>{a.pause();a.muted=true})
    await p.evaluate(()=>document.fonts.ready)
    await press('.iq-begin')
    await inspect(0)
    assert.ok(await next.isDisabled())
    await press(pick.nth((predict.answer+1)%3))
    assert.equal(await dialog.locator('[data-correct],.iq-feedback,.iq-meter').count(),0)
    await press(next)
    await inspect(1)
    assert.ok(await next.isDisabled())
    await readMeter(lab.stops[0])
    await press('.iq-lab [data-motion-toggle]')
    await p.waitForFunction(x=>Number(document.querySelector('.iq-lab input').value)!==x,lab.stops[0])
    await press('.iq-exit')
    await dialog.waitFor({state:'detached'})
    await raf()
    await raf()
    const stopped=await p.locator('.iq-lab input').inputValue()
    await press('.live-lab')
    await dialog.waitFor()
    await raf()
    assert.equal(await range.inputValue(),stopped)
    assert.equal(await dialog.locator('[data-motion-toggle]').getAttribute('aria-label'),'演示到下一读数')
    await press('.iq-lab [data-motion-reset]')
    await readMeter(lab.stops[0])
    if(!touch){
      await range.focus()
      await range.press('End')
      await readMeter(lab.range[1])
      await range.press('Home')
      await readMeter(lab.range[0])
    }
    if(lab.drag){
      const svg=dialog.locator('.iq-picture')
      const old=await value()
      const pts=await svg.evaluate(el=>{
        el.scrollIntoView({block:'center',behavior:'instant'})
        const m=el.getScreenCTM()
        return [[110,175],[590,336],[346,142]].map(([x,y])=>{
          const pt=new DOMPoint(x,y).matrixTransform(m)
          return [pt.x,pt.y,x,y]
        })
      })
      const point=pts.find(([, ,x,y])=>snap(lab,lab.drag(x,y,old))!==old)
      assert.ok(point,'没有可移动的示意点')
      const [x,y]=point
      if(touch)await p.touchscreen.tap(x,y)
      else {
        await p.mouse.move(pts[2][0],pts[2][1])
        await p.mouse.down()
        await p.mouse.move(x,y,{steps:3})
        await p.mouse.up()
      }
      const moved=await value()
      assert.notEqual(moved,old,'图上操作没有改变读数')
      await readMeter(moved)
      report.drag=true
    }
    await press('.iq-log .iq-link')
    await rows(lab.stops.slice(1))
    await press(stops.nth(0))
    await press(record)
    await rows([lab.stops[0]])
    assert.ok(await record.isDisabled())
    await press(stops.nth(2))
    await readMeter(lab.stops[2])
    await press(record)
    await rows([lab.stops[0],lab.stops[2]])
    const revisit=dialog.locator('.iq-revisit')
    assert.ok((await revisit.textContent()).includes(predict.question))
    await press(revisit.locator('summary'))
    await press(dialog.locator('[data-motion-toggle]'))
    await press(revisit.locator('tbody button').first())
    assert.equal(await dialog.locator('[data-motion-toggle]').getAttribute('aria-label'),'演示到下一读数')
    await readMeter(lab.stops[1])
    await rows([lab.stops[0],lab.stops[2]])
    await press(revisit.locator('summary'))
    await press('.iq-log>table tbody tr:first-child button')
    await readMeter(lab.stops[0])
    assert.ok(await record.isDisabled())
    await inspect(1)
    await press(next)
    const proofAt=i=>api.referenceValue({id,lesson:lessons[id]},2,i)
    async function proofStep(i){
      const value=proofAt(i)
      assert.equal(await dialog.locator('.iq-proof li').count(),i)
      assert.equal(await dialog.locator('.iq-proof [aria-current=step] .iq-proof-setting').textContent(),
        '本步图示　'+lab.input[0]+' '+setting(lab,value))
      await readMeter(value)
    }
    for(let i=1;i<=3;i++){
      if(i>1)await press(next)
      await proofStep(i)
      assert.equal(await dialog.locator('.iq-check').count(),Number(i===3))
      await inspect(2)
    }
    await press('.iq-check summary')
    await dialog.locator('.iq-check[open]').waitFor()
    // The native details toggle event scrolls the equation into view after
    // opening. Read the next pointer coordinates only once layout has settled.
    await raf()
    await (await stops.nth(2).elementHandle()).waitForElementState('stable')
    const verify=async x=>{
      const pair=await dialog.locator('.iq-check>div>span').evaluate((el,html)=>{
      const expected=document.createElement('span')
      expected.innerHTML=html
      return [el.textContent,expected.textContent]
      },katex.renderToString(lab.check(x),{output:'html',strict:'ignore'}))
      assert.equal(pair[0],pair[1],'验算式与读数不符 '+JSON.stringify(pair))
    }
    await verify(proofAt(3))
    if(['td-c04-s06','td-c05-s04','td-c03-s01','sp5','sp1','sp7'].includes(id))
      await p.screenshot({path:save+'-meter.jpg',quality:90})
    const other=proofAt(3)===lab.stops[2]?0:2
    await press(stops.nth(other))
    await verify(lab.stops[other])
    await readMeter(lab.stops[other])
    assert.match(await dialog.locator('.iq-proof-setting').innerText(),/已手调/)
    await inspect(2)
    await press(dialog.locator('[data-motion-reset]'))
    await proofStep(3)
    await verify(proofAt(3))
    await press(stops.nth(other))
    await press(back)
    await proofStep(2)
    assert.equal(await dialog.locator('.iq-check').count(),0)
    await press(back)
    await proofStep(1)
    await press(back)
    await rows([lab.stops[0],lab.stops[2]])
    await readMeter(lab.stops[0])
    for(let i=1;i<=3;i++){
      await press(next)
      await proofStep(i)
    }
    await press(next)
    await press(back)
    await proofStep(3)
    await press(next)
    await inspect(3)
    assert.ok(await next.isDisabled())
    assert.equal(await dialog.locator('h2').textContent(),exercise.question)
    assert.equal(await dialog.locator('section>p').textContent(),exercise.setup)
    assert.deepEqual(await pick.allTextContents(),exercise.options.map((v,i)=>'ABC'[i]+v))
    assert.equal(await dialog.locator('.iq-feedback').count(),0)
    await visible('h2')
    await visible('section > p')
    if(['td-c04-s06','td-c05-s04','td-c03-s01','sp5','sp1'].includes(id))
      await p.screenshot({path:save+'-exercise.jpg',quality:90})
    const order=exercise.options.map((_,i)=>i).filter(i=>i!==exercise.answer).concat(exercise.answer)
    report.exercise={question:exercise.question,order,feedback:[]}
    for(const i of order){
      await press(pick.nth(i))
      const ok=i===exercise.answer
      assert.equal(await next.isEnabled(),ok)
      assert.equal(await pick.nth(i).getAttribute('data-correct'),String(ok))
      assert.equal(await dialog.locator('.iq-feedback strong').innerText(),ok?'判断正确。':'再想一步。')
      const reason=await dialog.locator('.iq-feedback>span').textContent()
      assert.equal(reason,exercise.reasons[i])
      await visible('.iq-feedback')
      report.exercise.feedback.push(reason)
      await inspect(3)
      if(ok && ['td-c04-s06','td-c05-s04','td-c03-s01','sp5','sp1'].includes(id))
        await p.screenshot({path:save+'-solution.jpg',quality:90})
      if(!ok){
        await dialog.locator('h2').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
        await visible('h2')
        await visible('section > p')
        assert.equal(await pick.nth(i).getAttribute('aria-pressed'),'true')
      }
    }
    await press(next)
    await dialog.waitFor({state:'detached'})
    assert.equal(await p.locator('audio').evaluate(a=>a.paused),true)
    await press('.live-lab')
    await press('.iq-lab footer .iq-link')
    await inspect(0)
    assert.ok(await next.isDisabled())
    assert.equal(await dialog.locator('[aria-pressed=true]').count(),0)
    await press('.iq-exit')
    await dialog.waitFor({state:'detached'})
    report.completed=true
  }catch(e){
    report.errors.push(String(e.stack).slice(0,520))
    console.log('FAIL',id,width,report.taps,String(e.message).slice(0,140))
    await p.screenshot({path:save+'.jpg'}).catch(()=>{})
  }finally{
    writeFileSync(save+'.json',JSON.stringify(report,null,2))
    await p.close()
  }
}
await Promise.all(Array.from({length:Number(process.env.WORKERS||4)},async()=>{while(jobs.length)await check(jobs.shift())}))
await browser.close()
const bad=all.filter(r=>r.errors.length>0||!r.completed)
console.log({views:all.length,errors:bad.length,states:all.flatMap(r=>r.stages).length,
  taps:all.reduce((n,r)=>n+r.taps,0),drags:all.filter(r=>r.drag).length,readings:all.flatMap(r=>r.states).length})
if(bad.length)process.exitCode=1
