// Follow both projection routes from the first page. The optional practice
// appears only on the teacher's last page and in the private print layout.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { lessons, practice, previewData, previewRoot, readings, prepare } from './inquiry-test-kit.mjs'

const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||'8793')
const output=resolve(previewRoot,'../evidence/speaker-practice')
mkdirSync(output,{recursive:true})
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(lessons).sort()
const queue=ids.flatMap(id=>[true,false].flatMap(short=>[1366,360].map(width=>({id,width,short}))))
const browser=await chromium.launch({args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
const results=[]
const normalize=text=>text.replace(/\s/g,'')
const measure=el=>({over:el.scrollWidth-el.clientWidth,whole:el.ownerDocument.documentElement.scrollWidth-el.ownerDocument.documentElement.clientWidth})
async function fontReport(window){
  const result=await window.evaluate(async()=>{
    document.body.getBoundingClientRect()
    await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4500))])
    return {state:document.readyState,fonts:document.fonts.status,loaded:[...document.fonts].filter(f=>f.status==='loaded').length,
      pending:[...document.fonts].filter(f=>['loading','error'].includes(f.status)).map(f=>[f.family,f.status])}
  })
  assert.deepEqual(result.pending,[])
  assert.equal(result.fonts,'loaded')
  return result
}
async function checkInstrument(projection,notes,lab){
  const panel=projection.locator('.iq-instrument')
  const readout=panel.locator('.iq-meter strong')
  const remote=notes.locator('.iq-speaker-readouts strong')
  const controls=notes.locator('.remote .iq-stops button')
  const records=[]
  for(const [i,x] of lab.stops.entries()){
    await controls.nth(i).click()
    await panel.locator('.iq-stops button').nth(i).and(projection.locator('[aria-pressed=true]')).waitFor()
    const expected=readings(lab,x)
    assert.deepEqual(await readout.allInnerTexts(),expected)
    assert.deepEqual(await remote.allInnerTexts(),expected)
    const layout=await panel.evaluate(fig=>{
      const bounds=x=>x.getBoundingClientRect()
      const box=bounds(fig)
      const meter=bounds(fig.querySelector('.iq-meter'))
      const graph=bounds(fig.querySelector('svg'))
      const controls=bounds(fig.querySelector('.iq-control'))
      const visible=[...fig.querySelectorAll('.iq-meter strong')].every(n=>{
        const r=bounds(n)
        return r.width>0&&r.height>0&&r.left>=box.left-1&&r.right<=box.right+1&&
          n.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
      })
      return visible&&graph.height>0&&graph.bottom<=meter.top+1&&meter.bottom<=controls.top+1&&controls.bottom<=box.bottom+1
    })
    assert.ok(layout,'投影中的读数或控件被遮挡')
    records.push({x,values:expected})
  }
  return records
}

async function verify({id,width,short}){
  const row={id,width,short,started:new Date(),errors:[]},check=practice[id]
  const trace=phase=>{
    row.phase=phase
    if(process.env.TRACE)console.log(id,width,short?'short':'full',phase)
  }
  const file=resolve(output,id+'-'+width+'-'+(short?'short':'full'))
  const ctx=await browser.newContext({viewport:{width,height:width>600?768:780},hasTouch:width<600})
  ctx.setDefaultTimeout(16500)
  ctx.on('page',p=>p.on('pageerror',e=>row.errors.push(e.message)))
  ctx.on('response',r=>{if(r.status()>=400)row.errors.push(r.status()+' '+r.url())})
  if(process.env.TRACE)for(const name of ['request','requestfailed','requestfinished'])ctx.on(name,r=>{
    if(r.resourceType()==='font')console.log(id,width,short,name,r.url().split('/').at(-1),r.failure()?.errorText||'')
  })
  ctx.on('request',r=>{
    if(new URL(r.url()).origin!==origin||!['GET','HEAD'].includes(r.method()))row.errors.push(r.method()+' '+r.url())
  })
  const p=await ctx.newPage()
  const limit=setTimeout(()=>{
    row.errors.push('超过 45 秒 '+row.phase)
    void ctx.close()
  },45000)
  let notes
  const privacy=async()=>{
    assert.equal(await p.locator('audio,.iq-caption,.key,.handout,.clock,.practice-note,.iq-wrong,.speaker').count(),0)
    assert.ok(!(await p.locator('body').innerText()).includes(check.reasons[check.answer]))
  }
  try{
    trace('load')
    const raw=previewData(id)
    const order=short?lessons[id].pages:raw.slides.map(s=>s.id)
    await p.goto(origin+'/slides.html?course='+id+'&mode=step&page=1'+(short?'&segment=1':''),{waitUntil:'domcontentloaded'})
    await p.locator('.iq-paper[data-mode=teacher]').waitFor()
    await privacy()
    trace('open notes')
    const event=p.waitForEvent('popup')
    await p.locator('button[aria-label=讲者视图]').first().click()
    notes=await event
    await notes.setViewportSize({width:width<600?width:640,height:780})
    const select=notes.getByRole('combobox',{name:'跳转到授课页'})
    const shown=notes.locator('section .practice-note')
    const printed=notes.locator('.handout .practice-note')
    await select.waitFor()
    assert.equal(await select.locator('option').count(),order.length)
    assert.equal(await shown.count(),0)
    trace('misconceptions')
    const course=prepare(id,raw)
    const tasks=short?[course.lesson.predict,course.lesson.transfer]:course.recording.slides.flatMap(s=>s.interactions??[])
    const expected=tasks.map(q=>q.options.flatMap((_,i)=>q.answer===i?[]:[i]))
    const actual=await notes.locator('.handout .key').evaluateAll(keys=>keys.map(k=>
      [...k.querySelectorAll('.iq-wrong')].map(d=>d.querySelector('p').textContent.trim()?+d.dataset.choice:null)))
    assert.deepEqual(actual,expected)
    row.wrongOptions=actual.flat().length
    const interaction=short?0:course.recording.slides.findIndex(s=>s.interactions?.length)
    if(interaction)await select.selectOption(String(interaction))
    const group=notes.locator('section .prompt').first()
    await group.locator('summary').click()
    const wrong=group.locator('.iq-wrong')
    await wrong.last().waitFor()
    assert.deepEqual(await wrong.evaluateAll(r=>r.map(el=>+el.dataset.choice)),expected[0])
    for(const [i,n] of expected[0].entries()){
      const el=wrong.nth(i)
      const option=tasks[0].options[n]
      const reason=(tasks[0].feedbackPerOption??tasks[0].reasons)[n]
      if(!option.includes('$'))assert.ok(normalize(await el.locator('strong').innerText()).includes(normalize(option)))
      if(!reason.includes('$'))assert.ok(normalize(reason).startsWith(normalize(await el.locator('p').innerText())))
      const size=await el.evaluate(measure)
      assert.ok(size.over<=1&&size.whole<=1,'错项文字越界 '+JSON.stringify(size))
    }
    await privacy()
    await group.locator('summary').click()
    if(short){
      trace('compare readings')
      await select.selectOption(String(order[1]-1))
      await p.locator('.iq-segment[data-phase="1"]').waitFor()
      row.instrument=await checkInstrument(p,notes,lessons[id].lab)
      await privacy()
    }
    trace('jump to end')
    await select.selectOption(String(order.at(-1)-1))
    await p.locator(short?'.iq-segment[data-phase="5"]':'.iq-paper[data-page="'+order.at(-1)+'"]').waitFor()
    const toggle=notes.locator('summary').filter({hasText:'自主探究末题与错因追问'})
    await toggle.waitFor()
    assert.ok(!await shown.isVisible())
    trace('expand')
    await toggle.click()
    await shown.waitFor()
    trace('fonts')
    row.fonts=await fontReport(notes)
    const txt=normalize(await shown.innerText())
    assert.ok(txt.includes(normalize(check.setup+check.question)))
    for(const [i,reason] of check.reasons.entries()){
      const answer='ABC'[i]+check.options[i]+(i===check.answer?'（正确）':'')
      assert.ok(txt.includes(normalize(answer+reason)))
    }
    assert.equal(txt.match(/（正确）/g)?.length,1)
    row.options=check.options.length
    row.projection=await p.locator('.iq-paper').evaluate(el=>({...el.dataset}))
    row.screen=await shown.evaluate(measure)
    assert.ok(row.screen.over<=1 && row.screen.whole<=1)
    trace('read last choice')
    row.visible=await shown.locator('p').last().evaluate(el=>{
      el.scrollIntoView({block:'center',behavior:'instant'})
      const top=document.querySelector('header').getBoundingClientRect().bottom
      const bottom=document.querySelector('footer').getBoundingClientRect().top
      const r=el.getBoundingClientRect()
      return r.top>=top && r.bottom<=bottom
    })
    assert.ok(row.visible,'选项 C 与错因追问被遮挡')
    await privacy()
    if(id==='sp5'||id==='td-c04-s06'){
      trace('capture')
      await notes.screenshot({path:file+'.jpg',quality:88})
    }
    trace('print')
    await notes.emulateMedia({media:'print'})
    await printed.waitFor()
    row.printFonts=await fontReport(notes)
    assert.ok(!await shown.isVisible())
    assert.equal(normalize(await printed.innerText()),txt)
    row.handout=await printed.evaluate(measure)
    assert.ok(row.handout.over<=1)
    assert.equal(await notes.locator('.handout article').count(),order.length)
    assert.equal(await notes.locator('.katex-error').count(),0)
    await notes.emulateMedia({media:'screen'})
    trace('jump to start')
    await select.selectOption('0')
    await shown.waitFor({state:'detached'})
    await p.locator(short?'.iq-segment[data-phase="0"]':'.iq-paper[data-page="1"]').waitFor()
    await privacy()
    row.done=true
    trace('done')
  }catch(e){
    row.errors.push(String(e.stack).slice(0,550))
    console.log(id,short,width,row.errors[0])
    await notes?.screenshot({path:file+'-issue.jpg',timeout:3000}).catch(()=>{})
  }finally{
    clearTimeout(limit)
    await ctx.close()
    results.push(row)
    writeFileSync(file+'.json',JSON.stringify(row,null,1))
  }
}

await Promise.all(Array.from({length:Number(process.env.WORKERS||3)},async()=>{while(queue.length)await verify(queue.shift())}))
await browser.close()
const bad=results.filter(r=>r.errors.length||!r.done)
console.log({views:results.length,wrongOptions:results.reduce((n,r)=>n+(r.wrongOptions||0),0),options:results.reduce((n,r)=>n+(r.options||0),0),errors:bad.length})
if(bad.length)process.exitCode=1

