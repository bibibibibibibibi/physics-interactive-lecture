// node scripts/verify-inquiry-plots.mjs [td-c02-s03 ...]. Use the running
// isolated site. Never answer the graded questions or send student data.
import assert from 'node:assert/strict'
import { mkdirSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { lessons,previewData,prepare,previewRoot } from './inquiry-test-kit.mjs'
import { api } from './inquiry-data.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const out=resolve(previewRoot,'../evidence/plot-frames')
mkdirSync(out,{recursive:true})
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(lessons).filter(id=>api.plotTask(id)).sort()
const widths=(process.env.WIDTHS||'1366,360,320').split(',').map(Number)
const jobs=ids.flatMap(id=>widths.flatMap(width=>[false,true].map(teacher=>({id,width,teacher}))))
const rows=[]
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||undefined})
function number(text){
  const decimal=text.replace('−','-').replace(/×10⁻(.+)$/,(_,exponent)=>
    'e-'+[...exponent].map(v=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(v)).join(''))
  return Number(decimal)
}
async function visit({id,width,teacher}){
  const file=resolve(out,id+'-'+width+(teacher?'-teacher':'-student'))
  const height=width===320?635:width<=600?780:width===1366?768:900
  const touch=width<=600
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'})
  const report={id,width,height,teacher,at:new Date(),errors:[],board:[],table:[],actions:0}
  rows.push(report)
  p.setDefaultTimeout(9500)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url())})
  await p.route('**/*',r=>{
    const req=r.request()
    return new URL(req.url()).origin===origin && ['GET','HEAD'].includes(req.method())?r.continue():r.abort()
  })
  const act=async b=>{if(touch)await b.tap();else await b.click();report.actions++}
  const snap=async name=>{if(process.env.PLOT_SHOTS==='all'||['td-c05-s01','td-c06-s03','td-c02-s03','td-c06-s04'].includes(id))
    await p.screenshot({path:file+'-'+name+'.jpg',quality:92})}
  try{
    const data=previewData(id),page=prepare(id,data).pages.at(-1)
    const n=page.source.id,d=api.plotTask(id)
    assert.equal(page.steps.length,2)
    assert.ok(page.plot?.question)
    const entry=teacher?'/slides.html?course='+id+'&mode=step&page='+n+'&step=1':'/?course='+id+'&derive='+n
    await p.goto(origin+entry,{waitUntil:'domcontentloaded'})
    const b=p.locator('.iq-paper[data-page="'+n+'"]')
    const lab=b.locator('iframe').contentFrame()
    const slider=lab.locator('.explore-read input')
    const explains=lab.locator('.explore-tools button:last-child')
    const header=b.locator('.lecture-experiment-head')
    const open=b.locator('.iq-enlarge')
    if(teacher)assert.equal(await p.locator('audio').count(),0)
    else{
      await p.waitForFunction(()=>document.querySelector('audio')?.readyState>=2)
      await p.locator('audio').evaluate((a,t)=>{a.pause();a.muted=true;a.currentTime=t},page.steps[0].start+.25)
    }
    const board=async stage=>{
      await p.locator('.iq-paper[data-page="'+n+'"][data-stage="'+stage+'"] .iq-plot-task').waitFor()
      await lab.locator('html[data-plot-inline] .explore-value').waitFor()
      await p.evaluate(()=>document.fonts.ready)
      const record=await b.evaluate(async el=>{
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
        const q=s=>el.querySelector(s), f=q('iframe'), doc=f.contentDocument
        const graph=doc.querySelector('svg').getBoundingClientRect()
        const live=doc.querySelector('.explore-value')
        const rows=[...live.querySelectorAll('span')].map(e=>e.getBoundingClientRect())
        const ink=q('.iq-writing'), area=q('.iq-area')
        const scale=el.getBoundingClientRect().width/el.offsetWidth
        return {
          text:ink.innerText,size:parseFloat(getComputedStyle(ink).fontSize)*scale,
          chart:Math.round(graph.width*scale), graphRatio:graph.width/f.clientWidth,
          overflow:Math.max(ink.offsetHeight-area.clientHeight,ink.scrollWidth-area.clientWidth,
            doc.documentElement.scrollHeight-f.clientHeight,doc.documentElement.scrollWidth-f.clientWidth,
            live.scrollWidth-live.clientWidth),
          collision:rows.length===2 && rows[0].right>rows[1].left,
          shown:!!doc.querySelector('section').getClientRects().length,
        }
      })
      report.board.push(record)
      assert.ok(record.text.includes(d.model),record.text)
      assert.equal(record.text.includes(d.question),stage===1)
      assert.equal(record.shown,false)
      assert.ok(!record.collision&&record.overflow<=3,JSON.stringify(record))
      assert.ok(record.chart>=Math.min(width*.59,290),record.chart)
    }
    const enlarge=async answer=>{
      await act(open)
      await lab.locator('html:not([data-plot-inline]) table').waitFor()
      await header.waitFor()
      assert.equal(await explains.isVisible(),answer&&!teacher,'解释的显示时机')
      assert.equal(await b.locator('iframe').evaluate(f=>f.contentDocument.documentElement.scrollWidth>f.clientWidth+2),false)
    }
    await board(1)
    await snap('ask')
    const rect=lab.locator('.exploration svg rect[fill=transparent]')
    const i0=+await slider.inputValue()
    const max=+await slider.getAttribute('max')
    const bounds=await rect.boundingBox()
    const x=bounds.x+bounds.width*(i0<max/2?.88:.12),y=bounds.y+.5*bounds.height
    if(touch)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
    report.actions++
    await slider.evaluate(el=>new Promise(r=>requestAnimationFrame(r)))
    const i1=+await slider.inputValue()
    assert.notEqual(i0,i1,'图上触控未改变读数')
    await enlarge(false)
    assert.equal(+await slider.inputValue(),i1)
    await act(lab.locator('.explore-tools button:first-child'))
    await slider.press(['td-c01-s05','td-c06-s01'].includes(id)||i1<max/2?'End':'Home')
    if(id==='td-c06-s02'){
      await slider.press('Home')
      for(let k=0;k<5;k++)await slider.press('PageUp')
      report.actions+=6
    }
    report.actions++
    const i2=+await slider.inputValue()
    assert.notEqual(i1,i2)
    const readings=i=>{
      const x=Number((d.min+i*d.step).toPrecision(12))
      return [x,d.fn(x),...(d.compare?[d.compare(x)]:[])]
    }
    const before=readings(i1),after=readings(i2)
    const table=()=>lab.locator('table tbody tr').evaluateAll(rr=>rr.map(tr=>[...tr.querySelectorAll('td')].map(x=>x.innerText.trim())))
    report.table=await table()
    assert.deepEqual(report.table.map(row=>row.map(number)),before.map((v,i)=>
      [v,after[i],after[i]-v].map(n=>Number(n.toPrecision(5)))))
    const overflow=await lab.locator('table td').evaluateAll(cells=>cells.filter(td=>{
      const range=document.createRange()
      range.selectNodeContents(td)
      return range.getClientRects().length!==1 || td.scrollWidth>td.clientWidth+1
    }).map(td=>td.textContent))
    assert.deepEqual(overflow,[],'比较表的数值不能拆行或越界 '+overflow.join(','))
    if(id==='td-c06-s02'||id==='td-c01-s05'){
      assert.equal(after[0],90)
      assert.ok(report.table.slice(1).every(r=>r[1]==='0'))
    }
    if(id==='td-c06-s01'){
      assert.equal(report.table[1][1],'1.9287×10⁻²⁰')
      assert.equal(await lab.locator('.explore-value b').first().innerText(),'1.929×10⁻²⁰')
    }
    await snap('compare')
    await act(header.locator('button'))
    await lab.locator('html[data-plot-inline]').waitFor({state:'attached'})
    assert.equal(+await slider.inputValue(),i2)
    if(teacher)await act(p.locator('button[aria-label=下一步]').first())
    else await p.locator('audio').evaluate((a,t)=>{a.pause();a.currentTime=t},page.steps[1].start+.12)
    await board(2)
    await snap('result')
    await enlarge(true)
    assert.deepEqual(await table(),report.table,'放大和返回后读数必须不变')
    if(!teacher){
      await act(explains)
      const insight=lab.locator('.explore-insight')
      await insight.waitFor()
      assert.equal(await insight.locator('p').innerText(),d.explain)
      await snap('explain')
      // Closing with the explanation still open must restore an active plot.
    }
    await act(header.locator('button'))
    await lab.locator('html[data-plot-inline] .explore-panel>div:not([inert]) input').waitFor()
    await slider.press('Arrow'+(i2===0?'Right':'Left'))
    report.actions++
    assert.notEqual(+await slider.inputValue(),i2)
    if(teacher)await act(p.locator('button[aria-label=上一步]').first())
    else await p.locator('audio').evaluate((a,t)=>{a.pause();a.currentTime=t},page.steps[0].start+.16)
    await board(1)
    await enlarge(false)
    assert.equal(await lab.locator('.explore-insight').count(),0)
    await act(header.locator('button'))
  }catch(e){
    report.errors.push(String(e).slice(0,720))
    await p.screenshot({path:file+'-problem.jpg'}).catch(()=>{})
    console.log(id,width,teacher,String(e).slice(0,160))
  }finally{
    writeFileSync(file+'.json',JSON.stringify(report,null,2)+'\n')
    await p.close()
  }
}
try{
  await Promise.all(Array.from({length:4},async()=>{while(jobs.length)await visit(jobs.shift())}))
}finally{await browser.close()}
console.log({views:rows.length,boards:rows.flatMap(r=>r.board).length,actions:rows.reduce((s,r)=>s+r.actions,0),
  readings:rows.flatMap(r=>r.table).length,errors:rows.filter(r=>r.errors.length).length})
if(rows.some(r=>r.errors.length))process.exitCode=1
