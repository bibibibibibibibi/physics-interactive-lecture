// Exercise every non-cover question in its real dialog. The browser steps
// through media time and presses DOM controls. Touch and mouse are exercised
// separately in verify-inquiry-student.mjs and verify-inquiry-quiz.mjs.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import katex from 'katex'
import { lessons, prepare, previewData, previewRoot } from './inquiry-test-kit.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||'8793')
const requested=process.argv.slice(2)
const ids=requested.length?requested:Object.keys(lessons).sort()
const results=resolve(previewRoot,'../evidence/study-dialogs')
const jobs=ids.flatMap(id=>[1366,360].map(width=>({id,width,height:width===360?780:768})))
const all=[]
mkdirSync(results,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})

function marked(t){
  return t?.split('$').map((part,i)=>i%2?katex.renderToString(part,{output:'html',strict:'ignore'}):
    part.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\n','<br>')).join('')
}
async function check({id,width,height}){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce'})
  const r={id,width,height,at:new Date(),pages:[],errors:[]}
  const save=resolve(results,id+'-'+width)
  all.push(r)
  p.setDefaultTimeout(14000)
  p.on('pageerror',e=>r.errors.push(e.message))
  p.on('response',q=>{if(q.status()>=400)r.errors.push(q.status()+' '+q.url())})
  await p.route('**/*',route=>{
    const req=route.request()
    if(new URL(req.url()).origin!==origin||!['GET','HEAD'].includes(req.method()))return route.abort()
    return route.continue()
  })
  try{
    const data=prepare(id,previewData(id)).recording
    const pages=data.slides.slice(1).map(s=>({
      n:s.id,start:s.t_start+.03,at:Math.max(s.studyPrompts.at(-1).start+.035,
        s.checkPassage && s.studyPrompts[0].followUp?s.checkPassage.end+.04:0,...s.checkHints.map((_,j)=>s.interactions[j].t+.025)),
      prompts:s.studyPrompts.map(v=>[marked(v.question),marked(v.hint),marked(v.answer),!!v.followUp]),
      opening:s.studyPrompts.filter((v,i)=>!i || v.start<=s.t_start+.03001).length,
      hold:!!s.checkHints.length&&!s.studyPrompts[0].followUp,
      checks:s.checkHints.map((_,j)=>[s.interactions[j].t,s.interactions[j].answer]),
    }))
    await p.goto(origin+'/?course='+id+'&derive=2',{waitUntil:'domcontentloaded'})
    await p.locator('.iq-paper').waitFor()
    await p.waitForFunction(()=>document.querySelector('audio')?.readyState>=2)
    await p.evaluate(()=>document.fonts.ready)
    r.pages=await p.evaluate(async pages=>{
      const one=s=>document.querySelector(s)
      const a=one('audio')
      a.muted=true
      a.pause()
      const raf=()=>new Promise(r=>requestAnimationFrame(r))
      const panel=()=>one('.paper-prompt[open]')
      const eq=(ok,why)=>{if(!ok)throw new Error(why)}
      const expected=s=>{
        const span=document.createElement('span')
        span.innerHTML=s
        return span.textContent
      }
      const same=(node,s,where)=>eq(node?.textContent===expected(s),where+' '+node?.textContent.slice(0,55)+' / '+expected(s).slice(0,55))
      const act=async node=>{
        eq(node&&!node.disabled,'操作按钮不存在或被禁用')
        node.click()
        await new Promise(queueMicrotask)
      }
      const seek=async(page,t,quiz=false)=>{
        a.pause()
        a.currentTime=t
        const start=performance.now()
        while(performance.now()-start<13500){
          await raf()
          const anchor=one('.live-head-right a[aria-label="幻灯片"]')
          const rendered=anchor?Number(new URL(anchor.href).searchParams.get('at')):NaN
          if(!a.seeking&&Number(one('.iq-paper')?.dataset.page)===page&&Math.abs(a.currentTime-t)<.13&&
            Math.abs(rendered-t)<.035&&!!one('.quiz-card')===quiz)return
        }
        throw Error('无法定位 '+t+'，停在 '+a.currentTime+'，试题 '+!!one('.quiz-card'))
      }
      const inspect=o=>{
        const box=panel()
        eq(a.paused&&box,'打开思考时应暂停')
        eq(!box.querySelector('.katex-error'),'数学排版失败')
        const r=box.getBoundingClientRect()
        eq(r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,'对话框越界')
        o.frame=Math.max(o.frame,box.scrollWidth-box.clientWidth)
        const area=box.querySelector('.prompt-content')
        o.formulaScroll=Math.max(o.formulaScroll,area.scrollWidth-area.clientWidth)
      }
      const open=async()=>{await act(one('.paper-prompt-trigger'));eq(panel(),'未打开思考')}
      const close=async()=>{await act(panel().querySelector('.prompt-top button'));await raf();eq(!panel()&&a.paused,'返回后状态错误')}
      const reports=[]
      for(const f of pages){
        const o={n:f.n,questions:0,guided:0,hints:0,frame:0,formulaScroll:0,checks:0,protected:false}
        reports.push(o)
        try{
          await seek(f.n,f.start,f.checks.some(([q])=>q<=f.start))
          await open()
          const early=panel()
          inspect(o)
          eq(!early.querySelector('.prompt-content p'),'打开即显示解释')
          same(early.querySelector('.prompt-content h2'),f.prompts[f.hold?0:f.opening-1][0],'开场问题不符')
          if(f.hold){
            await act(early.querySelector('.prompt-actions button'))
            eq(![...early.querySelectorAll('button')].some(b=>/查看解释|换一题/.test(b.innerText)),'待答题过早开放解释')
            o.protected=true
          }
          await close()
          for(const [time,i] of f.checks){
            await seek(f.n,time+.025,true)
            await act(document.querySelectorAll('[data-quiz-option]')[i])
            await act(one('.quiz-next'))
            a.pause()
            await raf()
            a.pause()
            o.checks++
          }
          await seek(f.n,f.at)
          await open()
          for(let j=0;j<f.prompts.length;j++){
            const idx=(f.prompts.length-1+j)%f.prompts.length
            const [q,h,t,follow]=f.prompts[idx]
            const content=panel().querySelector('.prompt-content')
            same(content.querySelector('h2'),q,'问题 '+(idx+1))
            eq(!content.querySelector('p'),'切换后遗留解答')
            if(h){
              const hint=panel().querySelector('.prompt-actions button')
              eq(hint.innerText==='给我提示','未提供提示')
              await act(hint)
              same(content.querySelector('p span'),h,'提示')
              o.hints++
            }
            const detail=panel().querySelector('.prompt-primary')
            eq(detail?.innerText===(follow?'再追问':'查看解释'),'解释按钮状态不对')
            await act(detail)
            same(content.querySelector('p:last-child'),t,'解答 '+(idx+1))
            inspect(o)
            o.questions++
            if(follow)o.guided++
            if(j+1<f.prompts.length)await act(panel().querySelector('.prompt-actions button:last-child'))
          }
          await close()
        }catch(e){o.error=String(e.message).slice(0,190);break}
      }
      return reports
    },pages)
    for(const row of r.pages){
      if(row.error)r.errors.push(row.n+' '+row.error)
      if(row.frame>3)r.errors.push(row.n+' 外框横向溢出 '+row.frame)
    }
    if(pages.length!==r.pages.length)r.errors.push('未遍历全部页面')
  }catch(e){r.errors.push(String(e.stack).slice(0,460))}
  finally{
    if(r.errors.length){
      console.log('FAIL',id,width,r.errors[0].slice(0,125))
      await p.screenshot({path:save+'.jpg'}).catch(()=>{})
    }
    writeFileSync(save+'.json',JSON.stringify(r,null,2))
    await p.close()
  }
}
await Promise.all(Array.from({length:Number(process.env.WORKERS||4)},async()=>{while(jobs.length)await check(jobs.shift())}))
await browser.close()
const rows=all.flatMap(r=>r.pages)
const sum=k=>rows.reduce((n,o)=>n+(+o[k]||0),0)
const errors=all.filter(r=>r.errors.length)
console.log({views:all.length,errors:errors.length,pages:rows.length,questions:sum('questions'),hints:sum('hints'),
  guided:sum('guided'),checks:sum('checks'),protected:sum('protected'),scroll:rows.filter(o=>o.formulaScroll>3).length})
if(errors.length)process.exitCode=1
