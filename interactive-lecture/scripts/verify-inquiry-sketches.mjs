// Same scalar and same draw function in the student view, the lecturer's
// manual board, the enlargement and the private control window. Run after
// building the isolated inquiry target and starting its local HTTP server.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { prepare, previewData, previewRoot, sketches, setting, snap, nextMark } from './inquiry-test-kit.mjs'

const base='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const keys=process.argv.slice(2)
const selected=Object.keys(sketches).filter(k=>!keys.length||keys.some(x=>x===k||k.startsWith(x+'/'))).sort()
const out=resolve(previewRoot,'../evidence/sketch-controls')
mkdirSync(out,{recursive:true})
const modes=(process.env.MODES||'s1366,t1366,s390,t390,s320,t320').split(',')
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined,
  args:['--autoplay-policy=no-user-gesture-required','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
const journal=[],courses={}
const jobs=selected.flatMap(k=>modes.map(mode=>[k,mode]))
const dims={1366:768,390:844,360:780,320:568,844:390,568:320}
const report=async(el,focus=false)=>el.evaluate((node,focus)=>{
  const r=n=>n.getBoundingClientRect()
  const svg=node.querySelector('.iq-sketch-diagram')
  const scale=svg.getScreenCTM().a
  const box=r(node),f=r(svg),panel=node.querySelector('.iq-sketch-panel')
  let issues=[]
  if(f.width<1||f.height<1||scale<=0)issues.push('图形不可见')
  const fit=(n,k)=>{
    if(n.scrollWidth-n.clientWidth>2||n.scrollHeight-n.clientHeight>2)
      issues.push([k,n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight])
    const a=r(n)
    if(a.left<box.left-1||a.top<box.top-1||a.right>box.right+1||a.bottom>box.bottom+1)issues.push([k,'框外'])
  }
  fit(panel,'操作区')
  for(const c of panel.querySelectorAll('button,input,.iq-sketch-read,.iq-sketch-setting,.iq-sketch-slider'))
    fit(c,c.className||c.tagName)
  if(focus){
    fit(node,'放大窗口')
    fit(node.querySelector('header'),'标题')
    if(box.width>innerWidth+1||box.height>innerHeight+1)issues.push('对话框超出窗口')
    if([...node.querySelectorAll('button,input')].some(n=>r(n).height<39))issues.push('触控区域小于 39 像素')
  }
  return {plotWidth:Math.round(scale*720),scale,issues,caption:panel.querySelector('.iq-sketch-read').innerText}
},focus)
async function run(key,mode){
  const [id,n]=key.split('/'),teacher=mode[0]==='t',width=+mode.slice(1),height=dims[width]||900
  const course=courses[id]??=prepare(id,previewData(id))
  const pg=course.pages[n-1]
  const index=Math.min(1,pg.steps.length-1)
  const step=pg.steps[index]
  const model=sketches[key],v=model.at?.[step.id]??model.start
  const [lo,hi]=model.range
  const row={key,mode,width,height,step:step.id,baseline:v,phase:'入口',values:[],errors:[],at:new Date()}
  const shot=resolve(out,key.replace('/','-')+'-'+mode)
  journal.push(row)
  const touch=width<960
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'})
  const context=p.context()
  const tap=async b=>touch?b.tap():b.click()
  p.setDefaultTimeout(8000)
  p.on('pageerror',err=>row.errors.push(err.message))
  p.on('response',r=>{if(r.status()>=400&&!r.url().includes('/api/'))row.errors.push(r.status()+' '+r.url())})
  const figure=p.locator('figure.iq-sketch')
  const dialog=p.locator('.iq-sketch-focus[open]')
  const input=figure.locator('input')
  const audio=p.locator('audio')
  const confirm=async(loc,x,where)=>{
    const panel=loc.locator('.iq-sketch-panel')
    assert.equal(await panel.locator('output').textContent(),setting(model,x),where+' 数值')
    assert.equal(await panel.locator('.iq-sketch-read').textContent(),model.read(x,step.id),where+' 读数')
    const slider=await panel.locator('input').inputValue()
    assert.ok(Math.abs(Number(slider)-x)<model.range[2]/100,where+' 刻度 '+slider+' '+x)
    assert.equal(await p.locator('.iq-paper').getAttribute('data-page'),n,'误翻页')
    assert.equal(await p.locator('.iq-paper').getAttribute('data-stage'),String(index+1),'误换步')
    row.values.push([where,x])
  }
  const status=async place=>{
    const r=await report(place==='focus'?dialog:figure,place==='focus')
    row[place]=r
    if(r.issues.length)row.errors.push([place,r.issues])
  }
  try{
    const route=teacher?'/slides.html?course='+id+'&mode=step&page='+n+'&step='+(index+1):
      '/?course='+id+'&derive='+n+'&at='+(step.start+.03).toFixed(3)
    await p.goto(base+route,{waitUntil:'domcontentloaded'})
    await p.locator('.iq-paper[data-page="'+n+'"][data-stage="'+(1+index)+'"]').waitFor()
    await figure.waitFor()
    if(teacher)assert.equal(await p.locator('audio,.iq-caption').count(),0)
    else{
      await p.waitForFunction(()=>document.querySelector('audio')?.readyState>=2)
      await audio.evaluate(a=>{a.muted=true;a.pause()})
    }
    await p.evaluate(()=>document.fonts.ready)
    await confirm(figure,v,'初始')
    await status('baselineView')
    if(process.env.CAPTURE)await p.screenshot({path:shot+'-board.jpg',quality:88})
    row.phase='调节'
    const x=v===hi?lo:hi
    if(!teacher)await audio.evaluate(a=>a.play())
    await input.press(x===hi?'End':'Home')
    await confirm(figure,x,'微调')
    if(!teacher)assert.ok(await audio.evaluate(a=>a.paused),'改数值时讲解未暂停')
    await status('manual')
    row.phase='放大'
    await tap(figure.locator('.iq-sketch-open'))
    await dialog.waitFor()
    await confirm(dialog,x,'放大')
    await status('focus')
    if(process.env.CAPTURE)await p.screenshot({path:shot+'-focus.jpg',quality:88})
    if(width<=390){
      await tap(dialog.locator('[title="放大细看"]'))
      const pan=dialog.locator('[data-zoom="true"]')
      row.zoom=await pan.evaluate(e=>{
        const bounds=()=>e.getBoundingClientRect(),image=()=>e.querySelector('svg').getBoundingClientRect()
        e.scrollTo(0,0)
        const left=image().left-bounds().left,top=image().top-bounds().top
        e.scrollTo(e.scrollWidth,e.scrollHeight)
        return [e.scrollLeft,e.scrollWidth,e.clientWidth,left,top,image().right-bounds().right,image().bottom-bounds().bottom]
      })
      const [offset,,,left,top,right,bottom]=row.zoom
      assert.ok(offset>0&&left>=-1&&top>=-1&&right<=1&&bottom<=1,'放大后的图形必须能滑到四边')
      await tap(dialog.locator('[title="看全图"]'))
    }
    await tap(dialog.locator('[data-motion-reset]'))
    await confirm(dialog,v,'放大复位')
    const dial=dialog.locator('input')
    const z=await dial.boundingBox()
    const u=v>(hi+lo)/2 ? .12 : .88
    if(touch)await p.touchscreen.tap(z.x+u*z.width,z.y+z.height/2)
    else await p.mouse.click(z.x+u*z.width,z.y+z.height/2)
    const moved=snap(model,+await dial.inputValue())
    assert.notEqual(moved,v,'放大滑杆未响应')
    await confirm(dialog,moved,'指针')
    await tap(dialog.locator('header button').last())
    await dialog.waitFor({state:'detached'})
    await confirm(figure,moved,'收起')
    if(!teacher){
      row.phase='继续听讲'
      await audio.evaluate(a=>a.play())
      await p.waitForFunction(()=>{const d=document.querySelector('.iq-sketch').dataset;return d.at===d.value})
      await audio.evaluate(a=>a.pause())
      await confirm(figure,v,'跟随讲解')
    }else{
      row.phase='键盘复位'
      await p.keyboard.press('r')
      await confirm(figure,v,'快捷复位')
    }
    if(model.drag&&width===1366){
      row.phase='拖图'
      const coords=await figure.locator('.iq-sketch-diagram').evaluate(el=>{
        const m=el.getScreenCTM()
        return [[123,195],[391,330],[590,248]].map(([a,b])=>{const p=new DOMPoint(a,b).matrixTransform(m);return [p.x,p.y]})
      })
      await p.mouse.move(...coords[0])
      await p.mouse.down()
      for(const xy of coords.slice(1))await p.mouse.move(...xy,{steps:3})
      await p.mouse.up()
      const got=+await input.inputValue()
      await confirm(figure,got,'拖图')
      await tap(figure.locator('[data-motion-reset]'))
    }
    if(teacher&&width===1366){
      row.phase='讲者联动'
      const popup=context.waitForEvent('page',{timeout:7000})
      await p.locator('[aria-label="讲者视图"]').click()
      const notes=await popup
      notes.setDefaultTimeout(5500)
      const remote=notes.locator('.remote')
      await remote.locator('.iq-sketch-slider input').waitFor()
      await remote.locator('.iq-sketch-slider input').press(x===hi?'End':'Home')
      await confirm(figure,x,'讲者调节')
      await confirm(remote,x,'讲者同步')
      await remote.locator('[data-motion-reset]').click()
      await confirm(figure,v,'讲者复位')
      await notes.close()
      row.phase='手动演示'
      await p.keyboard.press('m')
      await p.waitForFunction(()=>document.querySelector('.iq-sketch [data-motion-toggle]').getAttribute('aria-pressed')==='true')
      await p.waitForFunction(()=>document.querySelector('.iq-sketch [data-motion-toggle]').getAttribute('aria-pressed')==='false')
      await confirm(figure,nextMark(model,v),'演示停点')
      await p.keyboard.press('r')
      await confirm(figure,v,'演示复位')
    }
    row.phase='完成'
  }catch(e){
    row.errors.push(e.message.slice(0,440))
    await p.screenshot({path:shot+'-issue.jpg',quality:88,timeout:1500}).catch(()=>{})
  }finally{
    if(row.errors.length)console.log(key,mode,row.phase,JSON.stringify(row.errors).slice(0,220))
    writeFileSync(shot+'.json',JSON.stringify(row))
    await context.close()
  }
}
await Promise.all(Array.from({length:+process.env.WALKERS||4},async()=>{
  while(jobs.length)await run(...jobs.shift())
}))
await browser.close()
const errors=journal.filter(r=>r.errors.length)
console.log(JSON.stringify({visits:journal.length,checkedValues:journal.reduce((t,r)=>t+r.values.length,0),
  motions:journal.filter(r=>r.values.some(([k])=>k==='演示停点')).length,errors:errors.length}))
if(!journal.length||errors.length)process.exitCode=1
