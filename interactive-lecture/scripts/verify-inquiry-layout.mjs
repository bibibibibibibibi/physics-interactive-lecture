// Visit each student reveal and each manual teacher reveal from the local
// entries. The full-page projection is a separate run. This seeks to the
// individual states and does not replace the uninterrupted playback test.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { lessons, prepare, previewRoot, previewData, sketches } from './inquiry-test-kit.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const tag=process.env.LAYOUT_EVIDENCE||'layout'
const saved=process.argv.includes('--saved')
const fullOnly=process.argv.includes('--whole-only')
const wanted=process.argv.slice(2).filter(q=>!['--saved','--whole-only'].includes(q))
const ids=wanted.length?wanted:Object.keys(lessons)
const widths=[1440,390,320]
const limit=Number(process.env.WALKERS||3)
assert.match(tag,/^[a-z0-9-]+$/)
assert.ok(Number.isInteger(limit)&&limit>0&&limit<=12)
for(const id of ids)assert.ok(Object.hasOwn(lessons,id),id)
const hash=p=>createHash('sha256').update(readFileSync(resolve(previewRoot,p))).digest('hex')
const sha=hash('index.html'), slides=hash('slides.html')
const plan=[],failures=[]
let states=0,count=0
for(const incremental of fullOnly?[false]:[true,false]){
  const out=resolve(previewRoot,'../evidence',(incremental?'board-':'whole-')+tag)
  if(!saved)mkdirSync(out,{recursive:true})
  for(const id of ids)for(const w of widths)for(const teacher of incremental?[false,true]:[true]){
    const mode=(teacher?'t':'s')+w
    const entry=teacher?'/slides.html?course='+id+'&mode='+(incremental?'step':'full')+'&page=1':'/?course='+id+'&derive=1'
    plan.push({incremental,id,w,teacher,mode,entry,file:resolve(out,mode+'-'+id+'.json')})
  }
}

// Keep this list independent of the implementation. These illustrations
// are data for a prediction, or the answer to the preceding oral question.
const given=new Set(['sp1/13','sp1/14','sp1/15','sp2/8','sp2/14','sp4/3','sp4/17','sp4/20','sp5/3','sp6/3'])
const defer={'sp4/18':2,'sp5/14':1,'sp7/10':1,'sp7/15':1}
function expected({id,teacher,incremental}){
  const {pages}=prepare(id,previewData(id))
  return pages.flatMap((page,i)=>{
    const {steps,lines,key,media,source}=page
    const rows=i===0?0:lines.length
    if(!incremental)return [{n:i+1,st:i===0?1:steps.length,expected:rows,media:i===0?0:media.length}]
    return steps.slice(0,teacher&&i===0?1:undefined).map(({id:step,start},j)=>{
      const t=start+Math.min(.78,((steps[j+1]?.start??source.t_end)-start)*.4)
      const model=sketches[key]
      const x=model?.at?.[step]??model?.start
      const visible=media.filter(item=>{
        if(given.has(key)&&item.type==='img'&&item.step===1)return true
        return Math.max(item.step,defer[key]||0)<=step
      })
      return {n:i+1,st:j+1,t,expected:rows,media:i===0?0:visible.length,sketch:model?[x,model.read(x,step)]:null}
    })
  })
}

function validate(job,report,checks) {
  const {id,w,mode,entry}=job
  assert.ok(report.id===id&&report.mode===mode&&report.entry===entry)
  assert.ok(report.sha===sha&&(!report.slides||report.slides===slides),'预览已变更')
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.http,[])
  assert.ok(report.questions.every(q=>q.paused),'答题卡打开时讲解仍在播放')
  assert.equal(report.rows.length,checks.length)
  for(const [i,r] of report.rows.entries()){
    const frame=checks[i]
    assert.ok(r.n===frame.n&&r.stage===frame.st&&r.expected===frame.expected,'页码或步骤不符')
    assert.ok(r.overflow<=3&&!r.bad.length&&r.crop<=3&&!r.absent&&!r.miss.length&&!r.noMedia&&
      r.capCrop<=3&&r.head<=3&&r.silent&&!r.mathErrors&&!r.empty&&!r.issues.length&&
      r.sz>=(w<=430?12:16)&&!!r.sketch===!!frame.sketch,'请复查第 '+r.n+' 页第 '+r.stage+' 步')
  }
  states+=report.rows.length
}

const browser=saved?null:await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
async function visit({id,w,mode,entry,file,teacher,incremental},checks){
  const report={id,mode,entry,sha,slides,errors:[],http:[],rows:[],questions:[],time:new Date()}
  const p=await browser.newPage({viewport:{width:w,height:w===390?844:w===320?568:900},hasTouch:w<=850})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>report.errors.push(String(e).slice(0,240)))
  p.on('response',r=>{if(r.status()>=400&&!r.url().includes('/api/'))report.http.push([r.status(),r.url()])})
  try{
    await p.goto(origin+entry,{waitUntil:'domcontentloaded'})
    await p.waitForFunction(()=>{const x=document.querySelector('.iq-paper');return x&&getComputedStyle(x).display==='grid'})
    if(!teacher)await p.waitForFunction(()=>document.querySelector('audio')?.readyState>=1)
    await p.evaluate(()=>document.fonts.ready)
    const values=await p.evaluate(async({teacher,frames,incremental})=>{
      const out=[],questions=[]
      const one=s=>document.querySelector(s)
      const a=one('audio')
      const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
      const integer=n=>Math.round(n*10)/10
      const css=(s,scale)=>s?integer(parseFloat(getComputedStyle(s).fontSize)*scale):0
      if(a){a.muted=true;a.pause()}
      const sel=one('select[aria-label=跳转到指定页]')
      const page=()=>one('.iq-paper')
      const ensure=async f=>{
       const start=Date.now()
       if(teacher){
         if(f.st>1&&incremental)one('button[aria-label=下一步]').click()
         else {sel.value=String(f.n-1);sel.dispatchEvent(new Event('change',{bubbles:true}))}
       }else{a.pause();a.currentTime=f.t}
       let checked=0
       while(Date.now()-start<9200){
         await raf()
         const now=page(),d=now?.dataset,q=one('.quiz-card')
         if(q) {
           const choice=one('[data-quiz-option]:enabled')
           if(choice) {
             questions.push({n:f.n,question:q.querySelector('[id]')?.textContent,paused:a.paused})
             choice.click();await raf()
           }
           const next=one('.quiz-next')
           if(next&&!next.disabled&&checked<2){next.click();a.pause();await raf();a.pause();a.currentTime=f.t;checked++}
           continue
         }
         if(!teacher&&!a.seeking&&Math.abs(a.currentTime-f.t)>.3){a.pause();a.currentTime=f.t;continue}
         if(+d?.page===f.n&&+d?.stage===f.st&&(teacher||!a.seeking&&Math.abs(a.currentTime-f.t)<.3))return
       }
       throw Error('jump '+f.n+' to step '+f.st+' got '+JSON.stringify(page()?.dataset)+' '+(a?.currentTime??''))
      }
      for(const f of frames) {
        try {
         await ensure(f)
         const b=page()
         await document.fonts.ready
         await raf()
         const q=s=>b.querySelector(s),nodes=s=>Array.from(b.querySelectorAll(s))
         const imgs=nodes('img')
         if(imgs.some(i=>!i.complete))await Promise.race([Promise.allSettled(imgs.map(i=>i.decode())),wait(2500)])
         const area=q('.iq-area'), body=q('.iq-writing'), head=q('.iq-band'), title=q('h2,h1'), caption=q('.iq-caption button')
         const br=b.getBoundingClientRect(),bs=body?.getBoundingClientRect(),box=area?.getBoundingClientRect()
         const scale=br.width/b.offsetWidth
         const ow=(x)=>x?x.scrollWidth-x.clientWidth:0,oh=(x)=>x?x.scrollHeight-x.clientHeight:0
         const items=nodes('.iq-line :is(.iq-math,p,table)').filter(x=>getComputedStyle(x).visibility!=='hidden')
         const total=nodes('.iq-line :is(.iq-math,p,table)').length
         const m=nodes('.iq-math')
         const visible=items.filter(x=>x.offsetHeight>0)
         const sz=[...visible.map(x=>css(x,scale)),css(body,scale)].filter(n=>n>0)
         const fields=nodes('.iq-line, .iq-math, .iq-writing, .iq-main, .iq-lead, .iq-band, h1,h2,.iq-caption button').filter(el=>el.offsetHeight>0)
         const bad=fields.filter(x=>ow(x)>3).map(x=>[x.className,ow(x),x.textContent.slice(0,28)])
         const graphic=q('.iq-sketch'),svg=q('.iq-sketch-diagram'),reading=q('.iq-sketch-read'),sl=q('.iq-sketch-slider')
         const rect=x=>x.getBoundingClientRect()
         const pg=q('.iq-page-name'),name=pg?.offsetWidth?pg:title
         const notes=visible.map(x=>[css(x,scale),x.innerText.trim().replace(/\n/g,'').slice(0,27)])
         const issues=[]
         const status=(object,label)=>{
           if(!object)return issues.push([label,'empty'])
           const r=rect(object)
           if(ow(object)>3||oh(object)>3)issues.push([label,'content',ow(object),oh(object)])
           if(r.right>br.right+1||r.left<br.left-1||r.bottom>br.bottom+1||r.top<br.top-1)issues.push([label,'off paper'])
         }
         let sketch
         if(f.sketch){
           if(!graphic||!svg)issues.push(['missing'])
           else {
             const current=+graphic.dataset.value
             const m=svg.getScreenCTM()
             const width=integer(m.a*720),height=integer(m.d*502)
             const top=rect(svg).top
             status(reading,'read')
             status(q('.iq-sketch-setting'),'setting')
             status(q('.iq-sketch-slider'),'slider')
             status(q('.iq-sketch-open'),'open')
             if(width<16||height<10)issues.push(['invisible',width,height])
             if(rect(body).bottom-top>1&&rect(body).right>rect(svg).left+1)issues.push(['body',integer(rect(body).bottom-top)])
             if(name?.offsetWidth&&rect(name).bottom>box.top+2)issues.push(['title',integer(rect(name).bottom-box.top)])
             if(current!==f.sketch[0]||reading.textContent!==f.sketch[1])issues.push(['mismatch',current,reading.innerText])
             sketch={width,height,read:css(reading,scale),input:integer(rect(sl.querySelector('input')).height),
               op:integer(rect(q('.iq-sketch-open')).height),writing:integer(bs.height),area:integer(box.height),white:integer(top-bs.bottom),current,issues}
           }
         }
         const row={n:f.n,stage:+b.dataset.stage,sz:Math.min(...sz),body:css(body,scale),title:css(name,scale),est:notes,sketch,issues,focus:!!body?.dataset.focusStep,
          cap:css(caption,scale),width:integer(br.width),height:integer(br.height),art:!!q('.iq-art'),
          overflow:integer(bs.height-box.height),head:oh(head),bad,crop:integer(Math.max(0,br.right-innerWidth,-br.left,br.bottom-innerHeight,-br.top)),
          capCrop:oh(caption),miss:imgs.filter(x=>!x.complete||x.naturalWidth===0).map(i=>i.src),
          math:m.length,mathErrors:nodes('.katex-error').length,media:nodes('.iq-object>.iq-image,.iq-object>.iq-media,.iq-object>video,.iq-object>.iq-phase').length,
          absent:f.n===1?0:f.expected-total,expected:f.expected,noMedia:f.n===1?0:f.media-nodes('.iq-object>.iq-image,.iq-object>.iq-media,.iq-object>video,.iq-object>.iq-phase').length,
          empty:!(body?.innerText??"").trim()&&!q('.iq-object')&&!graphic,rail:!!one('.live-nav'),silent:!teacher||(!one('audio')&&!one('.iq-caption'))}
         out.push(row)
        }catch(err){return {out,questions,error:String(err)}}
      }
      return {out,questions}
    },{teacher,frames:checks,incremental})
    report.rows=values.out
    report.questions=values.questions
    if(values.error)report.errors.push(values.error)
  }catch(e){report.errors.push(String(e).slice(0,620))}
  finally{
    writeFileSync(file,JSON.stringify(report))
    await p.close()
  }
  return report
}

async function worker(){
  while(plan.length){
    const job=plan.shift()
    try{
      const frames=expected(job)
      const report=saved?JSON.parse(readFileSync(job.file)):await visit(job,frames)
      validate(job,report,frames)
    }catch(e){failures.push([job.entry,job.mode,e.message.slice(0,240)])}
    count++
    if(!saved&&count%24===0)console.log(count,states)
  }
}
try{
  await Promise.all(Array.from({length:limit},worker))
}finally{await browser?.close()}
assert.equal(hash('index.html'),sha)
assert.equal(hash('slides.html'),slides)
console.log({views:count,states,failed:failures.length},failures.slice(0,5))
if(failures.length)process.exitCode=1
