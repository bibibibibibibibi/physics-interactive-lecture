// A real browser reading the generated files. Geometry is evaluated in the
// native SVG coordinate system by verify-inquiry-diagrams.mjs. Here we test
// which drawing and which numerical state a learner can actually open.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { previewRoot, sketches, setting } from './inquiry-test-kit.mjs'

const base='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const lessons=JSON.parse(readFileSync(resolve(previewRoot,'thermodynamics/course.json'))).lessons
const out=resolve(previewRoot,'../evidence/book-diagrams')
mkdirSync(out,{recursive:true})
const names=process.argv.slice(2)
const sizes=(process.env.WIDTHS||'1366,320').split(',').map(Number)
const jobs=lessons.filter(l=>!names.length||names.includes(l.id)).flatMap(l=>sizes.map(w=>[l,w]))
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||undefined,
  args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
const reports=[]
const deep=process.env.DEEP!=='0'
async function test(l,w){
  const id=l.id
  const sample=id==='td-c04-s06'
  const entries=sample?[18]:l.pages.flatMap((_,i)=>l.figures[i]?[i+2]:[])
  const touch=w<800
  const p=await browser.newPage({viewport:{width:w,height:({320:568,360:780,390:844})[w]??860},hasTouch:touch,reducedMotion:'reduce'})
  const r={id,w,errors:[],pictures:[],at:new Date()}
  reports.push(r)
  const active=p.locator('dialog.iq-sketch-focus[open]')
  const clip=async tag=>{if(process.env.CAPTURE){await p.waitForTimeout(220);await p.screenshot({path:resolve(out,id+'-'+w+'-'+tag+'.jpg'),quality:94})}}
  p.on('pageerror',e=>r.errors.push(e.message))
  p.on('response',q=>{if(q.status()>=400)r.errors.push(q.status()+' '+q.url())})
  p.setDefaultTimeout(6800)
  await p.route('**/*',route=>{
    const req=route.request()
    if(new URL(req.url()).origin!==base||!['GET','HEAD'].includes(req.method()))return route.abort()
    return route.continue()
  })
  const tap=async b=>touch?b.tap():b.click()
  let key,step
  try{
    const url=sample?'/thermodynamics/td-c04-s06/index.html?mode=read&page=18#lab-passage':
      '/thermodynamics/index.html?mode=read&id='+id+'&page=2#page-2'
    await p.goto(base+url,{waitUntil:'domcontentloaded'})
    const mode=p.locator('.book-mode')
    if(!sample)await mode.waitFor()
    await p.evaluate(()=>document.fonts.ready)
    let first=true
    for(const n of entries) {
      key=id+'/'+n
      const d=sketches[key]
      const block=sample?p.locator('.td-reading'):p.locator('#page-'+n)
      const trigger=block.locator('.book-diagram')
      await trigger.waitFor({state:'attached'})
      const reading=block.locator('.book-think')
      const opened={n,live:!!d,cases:[]}
      r.pictures.push(opened)
      if(!sample){
        assert.equal(await block.locator(':scope > img:visible').count(),1,key)
        if(d)assert.equal(await block.locator('.book-figure-note:visible').textContent(),l.pictureNotes[n][4])
      }
      async function tryFigure(j,zoom){
        step=j
        const trial={j}
        opened.cases.push(trial)
        const from=p.url()
        const actual=sample?null:await block.locator(':scope > img:visible').getAttribute('src')
        const point=d?(d.at?.[j]??d.start):undefined
        if(d&&!sample){
          const source='/weblec/'+id+'/inquiry/p'+n+'-'+j+'-figure-model.svg'
          assert.equal(new URL(actual,base).href,base+source)
          const caption=d.input[0]+' '+setting(d,point)+'　'+d.read(point,j)
          assert.equal(await block.locator('.book-figure-note:visible').textContent(),caption)
        }
        await trigger.evaluate(el=>el.scrollIntoView({block:'center'}))
        if(first&&(d||n===entries.at(-1)))await clip('reading-'+n)
        await tap(trigger)
        await active.waitFor()
        await p.evaluate(()=>document.fonts.ready)
        if(d){
          const knob=active.locator('input')
          const check=async x=>{
            assert.equal(await active.locator('output').textContent(),setting(d,x))
            assert.equal(await active.locator('.iq-sketch-read').textContent(),d.read(x,j))
            assert.ok(Math.abs(+await knob.inputValue()-x)<d.range[2]/100)
          }
          await check(point)
          const x=point===d.range[1]?d.range[0]:d.range[1]
          await knob.press(x===d.range[0]?'Home':'End')
          await check(x)
          trial.changed=x
          if(first){
            await clip('live-'+n)
            if(id==='td-c01-s04'||sample){
              await tap(active.locator('[data-motion-toggle]'))
              await p.waitForFunction(()=>document.querySelector('dialog[open] [data-motion-toggle]')?.getAttribute('aria-pressed')==='true')
              await p.waitForFunction(()=>document.querySelector('dialog[open] [data-motion-toggle]')?.getAttribute('aria-pressed')==='false')
              assert.notEqual(+await knob.inputValue(),x)
              trial.advanced=true
            }
            first=false
          }
          await active.locator('[data-motion-reset]').click()
          await check(point)
        }else{
          const image=active.locator('img')
          assert.equal(await image.getAttribute('src'),new URL(actual,base).href)
          await image.evaluate(img=>img.decode())
          assert.ok(await image.evaluate(img=>img.naturalWidth>0))
        }
        const problems=await active.evaluate(dialog=>{
          const b=dialog.getBoundingClientRect(),issues=[]
          if(b.x< -1||b.y< -1||b.right>innerWidth+1||b.bottom>innerHeight+1)issues.push('读图视窗')
          for(const el of dialog.querySelectorAll('button,input,.iq-sketch-read,.iq-sketch-setting')){
            const r=el.getBoundingClientRect()
            if(r.x<b.left-1||r.y<b.top-1||r.right>b.right+1||r.bottom>b.bottom+1||r.height<1)issues.push([el.tagName,el.className,'界外'])
            if(el.scrollWidth-el.clientWidth>2||el.scrollHeight-el.clientHeight>2)issues.push([el.tagName,el.className,'溢出'])
            if(el.matches('button,input')&&r.height<39)issues.push([el.tagName,'触控高度'])
          }
          return issues
        })
        assert.deepEqual(problems,[],key+' '+j+' '+JSON.stringify(problems))
        if(zoom){
          await tap(active.locator('header [aria-pressed]'))
          const view=active.locator('.iq-sketch-window[data-zoom="true"]')
          await view.waitFor()
          const extent=await view.evaluate(port=>{
            port.scrollTo(port.scrollWidth,port.scrollHeight)
            return [port.scrollWidth,port.scrollHeight,port.clientWidth,port.clientHeight,port.scrollLeft,port.scrollTop]
          })
          trial.zoom=extent.slice(0,4)
          assert.ok(extent[0]>extent[2]&&extent[4]>0)
          assert.ok(Math.abs(extent[4]+extent[2]-extent[0])<=2&&Math.abs(extent[5]+extent[3]-extent[1])<=2)
          if(touch&&d&&j===4)await clip('zoom-'+n)
          await tap(active.locator('header [aria-pressed]'))
        }
        if(j%2)await p.keyboard.press('Escape')
        else await tap(active.locator('header button').last())
        await active.waitFor({state:'detached'})
        await p.waitForFunction(()=>document.activeElement?.classList.contains('book-diagram'))
        assert.equal(p.url(),from)
        trial.closed=true
      }
      if(sample||d||deep)await tryFigure(4,!!d||touch)
      if(sample)continue
      if(!d){
        if(!deep)continue
        const staged=await block.locator('img.book-stage').count()>0
        const upto=staged?(n+w)%4:3
        await mode.evaluate(b=>b.click())
        for(let j=0;j<=upto;j++){
          const available=staged||j>=3
          assert.equal(await reading.getAttribute('data-step'),String(j))
          assert.equal(await block.locator('.book-diagram:visible').count(),Number(available),key+' 读图时机')
          assert.equal(await reading.locator('.book-controls .book-diagram:visible').count(),Number(available&&j>0),key+' 读图入口')
          if(j<upto)await reading.locator('[data-next]').evaluate(b=>b.click())
        }
        await tryFigure(upto,true)
        assert.equal(await reading.getAttribute('data-step'),String(upto),key+' 关图后练习位置')
        await mode.evaluate(b=>b.click())
        assert.equal(await block.locator('.book-figure-tools .book-diagram:visible').count(),1)
        continue
      }
      await mode.evaluate(b=>b.click())
      for(const j of [0,1,2,3,4]){
        assert.equal(await reading.getAttribute('data-step'),String(j))
        assert.equal(await reading.locator('.book-controls .book-diagram').count(),j===0?0:1,key+' 练习旁的调图入口')
        if(deep||j===0||j===2)await tryFigure(j,j===0)
        assert.equal(await reading.getAttribute('data-step'),String(j),key+' 关图后练习位置')
        if(j<4)await reading.locator('[data-next]').evaluate(b=>b.click())
      }
      await mode.evaluate(b=>b.click())
      assert.equal(await block.locator('.book-figure-tools .book-diagram:visible').count(),1,key+' 还原读图入口')
      assert.equal(await block.locator('.book-figure-note:visible').textContent(),l.pictureNotes[n][4])
    }
  }catch(e){
    r.errors.push({key,step,error:String(e).slice(0,480)})
    console.log(id,w,JSON.stringify(r.errors).slice(0,520))
    await p.screenshot({path:resolve(out,id+'-'+w+'-issue.jpg'),quality:88,timeout:2000}).catch(()=>{})
  }finally{
    writeFileSync(resolve(out,id+'-'+w+'.json'),JSON.stringify(r))
    await p.context().close()
  }
}
try{
  await Promise.all(Array.from({length:Number(process.env.WALKERS)||4},async()=>{while(jobs.length)await test(...jobs.shift())}))
}finally{await browser.close()}
const pics=reports.flatMap(r=>r.pictures),runs=pics.flatMap(p=>p.cases)
const bad=reports.filter(r=>r.errors.length)
console.log({views:reports.length,figures:pics.length,adjustable:pics.filter(p=>p.live).length,opened:runs.length,
  changes:runs.filter(t=>t.changed!=null).length,closed:runs.filter(t=>t.closed).length,errors:bad.length})
if(!reports.length||bad.length)process.exitCode=1
