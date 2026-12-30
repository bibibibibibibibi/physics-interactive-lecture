// Verify the opt-in question route in the same book as the full reading.
// The separate §4.6 reader has its own foldable derivations and controls.
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { previewRoot, thermalQuestions, prepare, previewData } from './inquiry-test-kit.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||'8793')
const units=JSON.parse(readFileSync(resolve(previewRoot,'thermodynamics/course.json'))).lessons
const names=process.argv.slice(2)
const sizes=(process.env.WIDTHS||'1366,360').split(',').map(Number)
const queue=units.filter(l=>l.practice&&(!names.length||names.includes(l.id))).flatMap(l=>sizes.map(width=>({l,width})))
const results=resolve(previewRoot,'../evidence/book-practice')
mkdirSync(results,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
const reports=[]
async function lesson({l,width}){
  const {id,practice}=l, touch=width<=600
  const p=await browser.newPage({viewport:{width,height:touch?780:860},hasTouch:touch,reducedMotion:'reduce'})
  const report={id,width,at:new Date(),actions:0,steps:[],errors:[]}
  const save=resolve(results,id+'-'+width)
  reports.push(report)
  p.setDefaultTimeout(16000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('response',q=>{if(q.status()>=400)report.errors.push(q.status()+' '+q.url())})
  await p.route('**/*',r=>{
    const req=r.request()
    if(new URL(req.url()).origin!==origin||!['GET','HEAD'].includes(req.method()))return r.abort()
    return r.continue()
  })
  const act=async el=>{if(touch)await el.tap();else await el.click();report.actions++}
  try{
    const course=prepare(id,previewData(id))
    for(const [i,row] of practice.entries()){
      const n=i+2
      assert.deepEqual(row,thermalQuestions[id+'/'+n])
      assert.equal(l.pages[i][0],course.pages[n-1].title)
      assert.equal(course.pages[n-1].steps.length,5)
      assert.deepEqual(course.recording.slides[n-1].studyPrompts.map(q=>q.question),row.slice(1))
    }
    const route=l.c===3?'':'&route=week'
    const path='/thermodynamics/index.html?mode=read&id='+id+'&page=2'+route+'#page-2'
    await p.goto(origin+path,{waitUntil:'domcontentloaded'})
    const mode=p.locator('.book-mode')
    await mode.waitFor()
    await p.evaluate(()=>document.fonts.ready)
    const panel=p.locator('#page-2')
    assert.equal(await p.locator('[id^=page-]').count(),practice.length)
    assert.equal(await panel.locator(':scope > h3:visible').count(),3)
    await act(mode)
    assert.equal(await panel.locator(':scope > h3:visible').count(),0)
    await act(panel.locator('.book-think summary'))
    await act(panel.locator('[data-next]'))
    await act(panel.locator('[data-prev]'))
    const steps=await p.evaluate(async({id,route,imgs})=>{
      const out=[]
      const show=n=>!!n&&getComputedStyle(n).display!=='none'&&n.getClientRects().length>0
      const ok=(test,reason)=>{if(!test)throw Error(reason)}
      for(const [k,img] of imgs.entries()){
        const n=k+2,card=document.getElementById('page-'+n)
        const select=document.querySelector('#jump')
        select.value=String(n)
        select.dispatchEvent(new Event('change',{bubbles:true}))
        const visible=s=>[...card.querySelectorAll(s)].filter(show)
        const coach=card.querySelector('.book-think')
        const source=img?'/weblec/'+id+'/'+img:''
        const staged=source.includes('/inquiry/p'+n+'-4-')
        try{
          ok(new URL(location.href).hash==='#page-'+n,'目录跳转')
          for(let j=0;j<=4;j++){
            const mode=Number(coach.dataset.step)
            const s={n,j,mode,staged,readings:0}
            out.push(s)
            ok(mode===j&&show(coach),'没有显示第 '+j+' 步')
            ok(visible(':scope > h3').length===Math.min(j,3),'板书步数提前')
            ok(visible(':scope > .math').length===Math.min(j,3),'公式步数提前')
            ok(visible(':scope > .conclusion').length===Number(j===4),'小结步数错误')
            ok(j===4||!visible(':scope > .extra-steps').length,'补充推导泄漏')
            if(j===0){
              coach.querySelector('summary').click()
              ok(show(coach.querySelector('details p')),'提示不可见')
              coach.querySelector('summary').click()
            }
            const link=new URL(coach.querySelector('a').href)
            const params=link.searchParams
            ok(params.get('course')===id&&+params.get('derive')===n&&+params.get('step')===Math.min(5,j+2),'讲解错页')
            ok(params.get('route')===(route?'week':null),'周历丢失')
            ok(params.get('practice')===String(j),'听课返回后练习步数丢失')
            const apparatus=card.querySelector('.lab-strip.apparatus .actions a,:scope > .actions a[href*="from=page"]')
            const experiment=coach.querySelector('.book-experiment')
            ok(!!experiment===!!apparatus,'实验入口与正文不符')
            if(experiment){
              const dest=new URL(experiment.href), q=dest.searchParams
              ok(show(experiment)&&experiment.href===apparatus.href,'实验入口隐藏或跳错实验台')
              ok(q.get('practice')===String(j)&&q.get('from')==='page'&&+q.get('page')===n,'实验台没有携带当前步骤')
              ok((q.get('unit')??q.get('id'))===id&&q.get('route')===(route?'week':null),'跨章实验返回路径错误')
              s.apparatus=q.get('lab')??'activity'
            }
            const seen=visible(':scope > img')
            ok(seen.length===Number(!!source&&(staged||j>=3)),'书图提前或缺失')
            if(seen.length){
              const expected=staged?source.replace('-4-figure-','-'+j+'-figure-'):source
              ok(new URL(seen[0].src).pathname===expected,'分步图路径不符')
              await seen[0].decode()
              ok(seen[0].naturalWidth>0,'分步图无法解码')
              s.readings++
            }
            ok(!card.querySelector('.katex-error'),'公式失败')
            s.overflow=Math.max(document.documentElement.scrollWidth-innerWidth,...[coach,card,...coach.querySelectorAll('p,button')].map(el=>el.scrollWidth-el.clientWidth))
            s.controls=[...coach.querySelectorAll('button,a')].map(el=>Math.floor(el.getBoundingClientRect().height))
            ok(s.overflow<=3,'横向溢出 '+s.overflow)
            ok(s.controls.every(h=>h>=38),'按钮太小')
            coach.querySelector('[data-next]').click()
          }
          ok(coach.dataset.step==='0','重来失败')
        }catch(e){out.push({n,error:e.message});break}
      }
      return out
    },{id,route,imgs:l.figures.slice(0,practice.length)})
    report.steps=steps
    const fail=steps.find(s=>s.error)
    assert.ok(!fail,JSON.stringify(fail))
    assert.equal(steps.length,practice.length*5)
    const n=practice.length+1
    const target=p.locator('#page-'+n)
    for(let j=0;j<4;j++)await act(target.locator('[data-next]'))
    assert.equal(await target.locator('.conclusion:visible').count(),1)
    await act(mode)
    assert.equal(await p.locator('.book-think:visible').count(),0)
    assert.equal(await p.locator('.lab-strip.apparatus a[href*="practice="],section[id^="page-"] > .actions a[href*="practice="]').count(),0)
    assert.equal(await p.locator('[id^=page-] > .math:visible').count(),practice.length*3)
    assert.equal(await p.locator('.katex-error').count(),0)
  }catch(e){
    report.errors.push(String(e.stack).slice(0,400))
    console.log('FAIL',id,width,report.errors[0].slice(0,145))
    await p.screenshot({path:save+'.jpg'}).catch(()=>{})
  }finally{
    writeFileSync(save+'.json',JSON.stringify(report))
    await p.close()
  }
}
await Promise.all(Array.from({length:Number(process.env.WORKERS||3)},async()=>{while(queue.length)await lesson(queue.shift())}))
await browser.close()
const steps=reports.flatMap(r=>r.steps),errors=reports.filter(r=>r.errors.length)
console.log({views:reports.length,errors:errors.length,steps:steps.length,apparatus:steps.filter(s=>s.apparatus).length,decoded:steps.filter(x=>x.readings).length,actions:reports.reduce((n,o)=>n+o.actions,0)})
if(errors.length)process.exitCode=1
