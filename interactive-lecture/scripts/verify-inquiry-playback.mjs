// Browser timing test only. Muted playback at 1× is separate from listening
// for speech errors, which is recorded independently for each source take.
import { chromium } from 'playwright'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { lessons, prepare, recordedLine, previewRoot, previewData } from './inquiry-test-kit.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||'8793')
const requested=process.argv.slice(2)
const ids=requested.length?requested:Object.keys(lessons)
const queue=ids.map(id=>({id,length:previewData(id).duration})).sort((a,b)=>b.length-a.length)
const run=process.env.PLAYBACK_EVIDENCE||'playback-final'
assert.match(run,/^[a-z0-9-]+$/)
const output=resolve(previewRoot,'../evidence',run)
mkdirSync(output,{recursive:true})
const hash=path=>createHash('sha256').update(readFileSync(resolve(previewRoot,path))).digest('hex')
const startHash=hash('index.html')
const workers=Number(process.env.THREADS||4)
assert.ok(Number.isInteger(workers)&&workers>0&&workers<=16)
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
const results=[]
async function play({id}){
  const data=previewData(id)
  const {pages,recording}=prepare(id,data)
  const src='weblec/'+id+'/'+(/^sp[2-6]$/.test(id)?'inquiry/':'')
  const audio=src+(data.inquiryTake?'pronunciation.wav':/^sp[2-6]$/.test(id)?'audio.wav':'audio.mp3')
  const p=await browser.newPage({viewport:{width:1366,height:768}})
  const path=resolve(output,id+'.json')
  const report={id,start:new Date(),index:hash('index.html'),script:hash(src+'weblec.json'),audio:hash(audio),file:audio,
    expected:{duration:data.duration,slides:pages.length,stages:pages.reduce((v,c)=>v+c.steps.length,0),captions:data.subtitles.length},
    rate:1,muted:true,manualListening:false,questions:[],playedTo:0,errors:[]}
  results.push(report)
  const save=()=>writeFileSync(path,JSON.stringify(report,null,1))
  p.setDefaultTimeout(18000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url())})
  await p.route('**/*',r=>{
    const req=r.request()
    if(new URL(req.url()).origin===origin&&['GET','HEAD'].includes(req.method()))return r.continue()
    return r.abort()
  })
  try{
    assert.equal(report.index,startHash,'预览构建发生变化')
    await p.goto(origin+'/?course='+id,{waitUntil:'domcontentloaded'})
    await p.locator('.iq-paper[data-mode=student]').waitFor()
    await p.waitForFunction(()=>{const a=document.querySelector('audio');return a&&!a.seeking&&a.readyState>=2})
    const media=await p.evaluate(()=>{
      const a=document.querySelector('audio')
      a.muted=true
      const stats=window.playbackObservation={seeks:[],captions:[],steps:[],warnings:[]}
      a.addEventListener('seeking',()=>stats.seeks.push(a.currentTime))
      let last='',at=''
      const record=()=>{
        const b=document.querySelector('.iq-paper')
        if(!b)return
        const label=b.querySelector('.iq-caption button'),text=label?.textContent??''
        const page=+b.dataset.page,stage=+b.dataset.stage,key=page+'/'+stage
        if(at!==key){
          stats.steps.push({page,stage,at:a.currentTime})
          at=key
        }
        const current=page+'/'+text
        if(last===current)return
        last=current
        if(!text)return
        const row={page,at:a.currentTime,text}
        if(label.scrollHeight>label.clientHeight+2||label.scrollWidth>label.clientWidth+2)
          stats.warnings.push({kind:'caption-clipping',...row})
        stats.captions.push(row)
      }
      const watch=new MutationObserver(record)
      watch.observe(document.body,{attributes:true,attributeFilter:['data-page','data-stage'],childList:true,subtree:true,characterData:true})
      record()
      return {path:new URL(a.currentSrc).pathname,duration:a.duration,at:a.currentTime}
    })
    report.media=media
    assert.equal(media.path,'/'+audio)
    assert.ok(Math.abs(media.duration-data.duration)<.1)
    assert.ok(media.at<.05)
    const targets=recording.slides.flatMap(s=>s.interactions.map(q=>[s.id,q.t]))
    await p.locator('.transport-play').first().click()
    const started=Date.now()
    let lastSave=0,progress=started
    while(Date.now()-started<(media.duration+185)*1000){
      await p.waitForTimeout(174)
      const a=await p.evaluate(()=>{
        const m=document.querySelector('audio'),paper=document.querySelector('.iq-paper'),quiz=document.querySelector('.quiz-card')
        return {at:m.currentTime,rate:m.playbackRate,muted:m.muted,paused:m.paused,ended:m.ended,error:m.error?.message,
          page:+paper?.dataset.page,quiz:!!quiz,cues:window.playbackObservation.captions.length}
      })
      assert.ok(a.rate===1&&a.muted&&!a.error,a.error??'录音状态异常')
      if(a.at-report.playedTo>.001)progress=Date.now()
      report.playedTo=a.at
      report.cues=a.cues
      if(a.quiz){
        const [page,t]=targets[report.questions.length]??[]
        report.questions.push({page:a.page,t,at:a.at,error:Math.abs(a.at-t),paused:a.paused})
        assert.equal(a.page,page)
        assert.ok(a.paused,'没有在题前停下')
        await p.locator('[data-quiz-option]').first().click()
        await p.locator('.quiz-next').first().click()
        progress=Date.now()
      }
      if(a.ended){report.ended=true;break}
      if(Date.now()-progress>18000)throw Error('播放停滞')
      if(Date.now()-lastSave>=30000){lastSave=Date.now();save()}
    }
    report.elapsed=(Date.now()-started)/1000
    const seen=await p.evaluate(()=>window.playbackObservation)
    report.observed=seen
    // Compare positions in order. Repeated lines must not pass by matching
    // an earlier occurrence. Keep the individual delays in the raw log.
    const stagePlan=pages.flatMap(c=>c.steps.map(({start},i)=>({page:c.source.id,stage:i+1,start})))
    report.missingSteps=[]
    const stageDelays=[],lineDelays=[]
    for(const [i,{page,stage,start}] of stagePlan.entries()){
      const actual=seen.steps[i]
      if(actual?.page!==page||actual.stage!==stage)report.missingSteps.push([page,stage])
      else stageDelays.push(actual.at-start)
    }
    report.missingLines=[]
    for(const [i,line] of recording.subtitles.entries()){
      const match=seen.captions[i]
      if(match?.page!==line.slide||match.text!==recordedLine(id,line.slide,line.text)||
          match.at<line.start-.2||match.at>=line.end)
        report.missingLines.push([line.slide,i+1,line.start,line.end])
      else lineDelays.push(match.at-line.start)
    }
    function timing(seconds){
      const sorted=seconds.slice().sort((a,b)=>a-b)
      return {maxLate:Math.max(0,...sorted),maxEarly:Math.max(0,-sorted[0]||0),
        p50:sorted[Math.ceil(.5*sorted.length)-1],p95:sorted[Math.ceil(.95*sorted.length)-1],
        p99:sorted[Math.ceil(.99*sorted.length)-1],over200ms:sorted.filter(t=>t>.2).length}
    }
    report.onsets=timing(lineDelays)
    report.stageTiming=timing(stageDelays)
    const exact=report.questions.length===targets.length&&report.questions.every(q=>q.error<.2)
    report.passed=!!(report.ended&&exact&&report.missingSteps.length===0&&report.missingLines.length===0&&
      report.elapsed>=media.duration-.1&&Math.abs(report.playedTo-media.duration)<.1&&
      seen.captions.length===recording.subtitles.length&&seen.steps.length===stagePlan.length&&
      !seen.warnings.length&&!seen.seeks.length&&!report.errors.length&&hash('index.html')===startHash&&
      report.script===hash(src+'weblec.json')&&report.audio===hash(audio))
  }catch(e){report.errors.push(String(e.stack).slice(0,350));report.passed=false}
  finally{
    report.stop=new Date();save();await p.close()
    console.log(id,report.passed,report.cues,'cues',report.questions.length,'pauses',report.errors[0]??'')
  }
}
await Promise.all(Array.from({length:Math.min(workers,ids.length)},async()=>{while(queue.length)await play(queue.shift())}))
await browser.close()
const failed=results.filter(r=>!r.passed).map(r=>r.id)
console.log(results.length,'lessons. Failed',failed)
if(failed.length)process.exitCode=1
