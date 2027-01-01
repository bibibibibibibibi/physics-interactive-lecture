// Test native video elements on the actual lecture pages. The separate
// synced-video.html experiments have their own controls and are excluded.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { lessons, prepare, previewRoot, previewData } from './inquiry-test-kit.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const keys=process.argv.slice(2)
const dir=resolve(previewRoot,'../evidence/film-view')
mkdirSync(dir,{recursive:true})
const plan=[]
for(const id of Object.keys(lessons)){
  for(const pg of prepare(id,previewData(id)).pages){
    const clips=pg.media.filter(x=>x.type==='video')
    if(!clips.length||keys.length&&!keys.includes(pg.key))continue
    const files=clips.map(v=>({path:'/weblec/'+id+'/'+v.src,begin:pg.source.stepTimes[v.step]??pg.source.t_start}))
    const i=pg.steps.findIndex(s=>clips.every(v=>v.step<=s.id))
    assert.ok(i>=0,pg.key)
    for(const width of [1366,360,320,780])for(const teacher of [true,false])
      plan.push({key:pg.key,id,n:pg.source.id,width,teacher,stage:i+1,at:pg.steps[i].start+1.15,files})
  }
}
assert.ok(plan.length)
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
const reports=[]
async function check(item){
  const {key,id,n,width,teacher,stage,at,files}=item
  const touch=width!==1366
  const p=await browser.newPage({viewport:{width,height:width===780?360:touch?780:820},hasTouch:touch})
  p.setDefaultTimeout(10000)
  const report={...item,errors:[],samples:[],started:new Date()}
  const file=resolve(dir,id+'-'+n+'-'+width+'-'+(teacher?'teacher':'student'))
  reports.push(report)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('response',q=>{if(q.status()>=400)report.errors.push(q.status()+' '+q.url())})
  await p.route('**/*',r=>new URL(r.request().url()).origin===origin&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort())
  const sample=async phase=>{
    const row=await p.evaluate(({phase,files})=>{
      const a=document.querySelector('audio')
      const b=document.querySelector('.iq-paper')
      const clips=Array.from(b.querySelectorAll('video'),(v,i)=>{
        const {width,height}=v.getBoundingClientRect()
        const target=a?Math.max(0,a.currentTime-files[i].begin)%v.duration:null
        const gap=a?Math.abs(v.currentTime-target):0
        return {path:new URL(v.currentSrc).pathname,muted:v.muted,controls:v.controls,loop:v.loop,
          time:v.currentTime,duration:v.duration,paused:v.paused,rate:v.playbackRate,ready:v.readyState,
          natural:[v.videoWidth,v.videoHeight],width,height,fit:getComputedStyle(v).objectFit,
          error:v.error?.message,frames:v.getVideoPlaybackQuality?.().totalVideoFrames,
          target,drift:Math.min(gap,Math.abs(v.duration-gap))}
      })
      return {phase,lesson:b.dataset.lesson,n:+b.dataset.page,stage:+b.dataset.stage,
        audio:a?{time:a.currentTime,paused:a.paused,rate:a.playbackRate}:null,clips}
    },{phase,files})
    report.samples.push(row)
    assert.equal(row.lesson,id)
    assert.equal(row.n,n)
    assert.equal(row.stage,stage)
    assert.equal(row.clips.length,files.length)
    if(teacher)assert.equal(row.audio,null)
    else assert.equal(row.audio.paused,phase!=='playing')
    for(const [i,v] of row.clips.entries()){
      assert.equal(v.path,files[i].path)
      assert.equal(v.controls,teacher)
      assert.ok(v.muted&&!v.error&&v.ready>=2&&v.duration>0&&v.natural.every(x=>x>0),JSON.stringify(v))
      assert.ok(v.width>0&&v.height>0&&v.fit==='contain',JSON.stringify(v))
      assert.equal(v.paused,phase!=='playing')
      if(teacher){
        if(phase==='seek')assert.ok(Math.abs(v.time-.6*v.duration)<.05)
        if(phase==='playing')assert.ok(v.time>.1)
      }else{
        assert.ok(v.loop&&v.rate===row.audio.rate)
        assert.ok(v.drift<(phase==='playing'?.2:.05),JSON.stringify(v))
      }
    }
    return row
  }
  const ready=()=>p.waitForFunction(count=>{
    const vs=[...document.querySelectorAll('.iq-paper video')]
    return vs.length===count&&vs.every(v=>v.readyState>=2&&!v.seeking)
  },files.length)
  try{
    const route=teacher?'/slides.html?course='+id+'&mode=step&page='+n+'&step='+stage:'/?course='+id+'&derive='+n+'&at='+at.toFixed(3)
    await p.goto(origin+route,{waitUntil:'domcontentloaded'})
    await p.locator('.iq-paper[data-page="'+n+'"][data-stage="'+stage+'"]').waitFor()
    if(!teacher)await p.locator('audio').evaluate(a=>{a.muted=true})
    await ready()
    const first=await sample('initial')
    const toggle=async()=>{const button=p.locator('.transport-play').first();if(touch)await button.tap();else await button.click()}
    if(teacher)await p.locator('.iq-paper video').evaluateAll(vs=>Promise.all(vs.map(v=>v.play())))
    else{assert.ok(Math.abs(first.audio.time-at)<.05);await toggle()}
    await p.waitForFunction(()=>[...document.querySelectorAll('.iq-paper video')].every(v=>!v.paused&&v.readyState>=2))
    await p.waitForTimeout(620)
    const playing=await sample('playing')
    if(teacher)await p.locator('.iq-paper video').evaluateAll(vs=>vs.forEach(v=>v.pause()))
    else{assert.ok(playing.audio.time>at+.2);await toggle()}
    await p.waitForFunction(()=>[...document.querySelectorAll('.iq-paper video')].every(v=>v.paused))
    await ready()
    await sample('paused')
    if(teacher)await p.locator('.iq-paper video').evaluateAll(vs=>vs.forEach(v=>{v.currentTime=v.duration*.6}))
    else await p.locator('audio').evaluate((a,t)=>{a.currentTime=t},at-.85)
    await p.waitForTimeout(240)
    await ready()
    const sought=await sample('seek')
    if(!teacher)assert.ok(Math.abs(sought.audio.time-at+.85)<.05)
    await p.locator('.iq-paper').screenshot({path:file+'.jpg',quality:90})
    report.opened=[]
    const detail=p.locator('dialog.iq-film-focus[open]')
    const act=loc=>touch?loc.tap():loc.click()
    const control=name=>detail.getByRole('button',{name,exact:true})
    const buttons=p.locator('.iq-paper .iq-film-open')
    assert.equal(await buttons.count(),files.length)
    for(const [i,clip] of files.entries()){
      const opener=buttons.nth(i)
      const name=await opener.getAttribute('aria-label')
      const hit=await opener.boundingBox()
      assert.ok(hit&&hit.width>=40&&hit.height>=40,name+JSON.stringify(hit))
      const before=await p.locator('.iq-paper video').nth(i).evaluate(v=>v.currentTime)
      await act(opener)
      await detail.waitFor()
      const large=detail.locator('video')
      await p.waitForFunction(()=>{const v=document.querySelector('.iq-film-focus video');return v&&v.readyState>=2&&!v.seeking})
      const inside=async()=>large.evaluate(v=>({time:v.currentTime,file:new URL(v.currentSrc).pathname,
        paused:v.paused,muted:v.muted,duration:v.duration,visible:v.getBoundingClientRect().width,
        overflow:v.closest('dialog').scrollWidth-v.closest('dialog').clientWidth,
        height:v.closest('dialog').scrollHeight-v.closest('dialog').clientHeight}))
      const opened=await inside()
      const row={name,before,opened,hit}
      report.opened.push(row)
      assert.equal(opened.file,clip.path)
      assert.ok(opened.paused&&opened.muted&&Math.abs(opened.time-before)<.05)
      assert.ok(opened.visible>=width*.72&&opened.overflow<2&&opened.height<2,JSON.stringify(opened))
      assert.equal(name,'放大录像　'+await detail.getAttribute('aria-label'))
      if(!teacher)assert.ok(await p.locator('audio').evaluate(a=>a.paused))
      if(clip.path.endsWith('/media7.mp4'))assert.ok((await detail.innerText()).includes('请勿模仿'))
      const slider=detail.getByRole('slider',{name:'录像进度'})
      await slider.press('Home')
      await p.waitForFunction(()=>!document.querySelector('.iq-film-focus video').seeking)
      // Both solenoid clips start at a presentation timestamp of 40 ms.
      row.start=(await inside()).time
      assert.ok(row.start<=.041&&row.start>=0)
      await act(control('进 1 秒'))
      row.forward=(await inside()).time
      assert.ok(Math.abs(row.forward-row.start-1)<.01,JSON.stringify(row))
      await act(control('退 1 秒'))
      row.backward=(await inside()).time
      assert.ok(Math.abs(row.backward-row.start)<.01)
      await act(control('播放'))
      await p.waitForFunction(()=>document.querySelector('.iq-film-focus video').currentTime>.16)
      await act(control('暂停'))
      const paused=await inside()
      assert.ok(paused.time>.14&&paused.paused&&paused.muted)
      await act(control('细看'))
      row.zoom=await inside()
      assert.ok(row.zoom.visible>opened.visible*1.4&&row.zoom.overflow<2&&row.zoom.height<2)
      const area=detail.locator('.iq-film-frame')
      if(!touch){
        const box=await area.boundingBox()
        await p.mouse.move(box.x+box.width*.7,box.y+box.height*.5)
        await p.mouse.down()
        await p.mouse.move(box.x+box.width*.4,box.y+box.height*.5,{steps:5})
        await p.mouse.up()
        row.pan=await area.evaluate(v=>v.scrollLeft)
        assert.ok(row.pan>box.width*.2)
      }
      await act(control('全图'))
      await slider.press('Home')
      await act(control('进 1 秒'))
      await p.waitForFunction(()=>!document.querySelector('.iq-film-focus video').seeking)
      row.selected=(await inside()).time
      assert.ok(Math.abs(row.selected-row.start-1)<.01)
      await p.screenshot({path:file+'-'+i+'-detail.jpg',quality:90})
      if(i===1&&!touch)await p.keyboard.press('Escape')
      else await act(control(teacher?'返回板书':'返回课堂'))
      // The native open attribute clears before React handles the close event.
      await p.locator('dialog.iq-film-focus').waitFor({state:'detached'})
      await ready()
      const v=await p.locator('.iq-paper video').nth(i).evaluate(v=>({time:v.currentTime,paused:v.paused}))
      row.returned=v
      assert.ok(v.paused&&Math.abs(v.time-(teacher?row.selected:before))<.01,JSON.stringify(v))
      if(!teacher)assert.ok(await p.locator('audio').evaluate((a,t)=>a.paused&&Math.abs(a.currentTime-t)<.05,sought.audio.time))
      assert.equal(await p.locator('.iq-paper').getAttribute('data-page'),String(n))
      assert.equal(await p.locator('.iq-paper').getAttribute('data-stage'),String(stage))
    }
    if(teacher){
      // Close the modal immediately after changing the time, while a large
      // frame may still be decoding. The selected frame belongs on the board.
      report.instant=[]
      for(const [i] of files.entries()){
        await act(buttons.nth(i))
        await detail.waitFor()
        await p.waitForFunction(()=>{const v=document.querySelector('.iq-film-focus video');return v.readyState>=2&&!v.seeking})
        const selected=await detail.evaluate(d=>{
          const v=d.querySelector('video')
          const initial=v.currentTime
          d.querySelector('.iq-film-play button:last-child').click()
          const now={initial,time:v.currentTime,seeking:v.seeking,ready:v.readyState}
          d.querySelector('header button:last-child').click()
          return now
        })
        await p.locator('dialog.iq-film-focus').waitFor({state:'detached'})
        await ready()
        const returned=await p.locator('.iq-paper video').nth(i).evaluate(v=>v.currentTime)
        report.instant.push({...selected,returned})
        assert.ok(Math.abs(selected.time-selected.initial-1)<.01&&Math.abs(returned-selected.time)<.01)
      }
    }else{
      await toggle()
      await p.waitForFunction(()=>!document.querySelector('audio').paused)
      await act(buttons.first())
      await detail.waitFor()
      await p.waitForFunction(()=>document.querySelector('audio').paused)
      const mark=await p.locator('audio').evaluate(a=>a.currentTime)
      await act(control('返回课堂'))
      await p.waitForFunction(t=>{const a=document.querySelector('audio');return !a.paused&&a.currentTime>t+.1},mark)
      await toggle()
      report.resumed=true
    }
  }catch(e){
    report.errors.push(String(e.stack).slice(0,480))
    console.log(key,width,teacher,report.errors.at(-1).slice(0,160))
    await p.screenshot({path:file+'-error.jpg'}).catch(()=>{})
  }finally{
    writeFileSync(file+'.json',JSON.stringify(report,null,2))
    await p.close()
  }
}
try{for(const item of plan)await check(item)}finally{await browser.close()}
const placements=reports.reduce((s,r)=>s+r.files.length,0)
const failed=reports.filter(r=>r.errors.length)
console.log({visits:reports.length,placements,failed:failed.length})
if(!keys.length){assert.equal(reports.length,64);assert.equal(placements,96)}
assert.equal(failed.length,0)
