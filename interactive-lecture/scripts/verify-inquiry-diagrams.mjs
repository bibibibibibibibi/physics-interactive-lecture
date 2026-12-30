// Render the authored sketches directly from their definitions. No network,
// screenshot OCR, or timing shortcuts. Text bounds include the actual font
// metrics, transformed group positions and mathematical minus signs.
import { chromium } from 'playwright'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { get, prepare, previewRoot, sketches, snap, setting } from './inquiry-test-kit.mjs'

const wanted=process.argv.slice(2)
const root=resolve(previewRoot,'../evidence/diagram-measurements')
mkdirSync(root,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
const page=await browser.newPage({viewport:{width:760,height:512}})
await page.setContent(`<style>
  * { box-sizing:border-box }
  body { margin:0; font-family:'PingFang SC','Microsoft YaHei',sans-serif; font-variant-numeric:tabular-nums }
  svg { display:block; width:720px; height:502px }
</style><main></main>`)
const failures=[],summary=[],prepared={}
const full=process.env.SAMPLE!=='1'
async function measure(batch){
  return page.evaluate(async batch=>{
    const main=document.querySelector('main')
    main.innerHTML=batch.map(o=>o.svg).join('')
    await document.fonts.ready
    const round=v=>Math.round(v*10)/10
    return [...main.children].map((svg,index)=>{
      const box=svg.getBoundingClientRect()
      const points=[...svg.querySelectorAll('text')].map(el=>{
        const {left,right,top,bottom}=el.getBoundingClientRect()
        return {l:left-box.left,r:right-box.left,t:top-box.top,b:bottom-box.top,name:el.textContent}
      })
      const errors=[]
      for(const [i,p] of points.entries()){
        if(p.l < -.25 || p.r>720.25 || p.t<-.25 || p.b>502.25)
          errors.push(['文字越界',p.name,...[p.l,p.r,p.t,p.b].map(round)])
        for(const a of points.slice(i+1)){
          const dx=Math.min(p.r,a.r)-Math.max(p.l,a.l)
          const dy=Math.min(p.b,a.b)-Math.max(p.t,a.t)
          if(dx>1&&dy>1)errors.push(['文字相交',p.name,a.name,round(dx),round(dy)])
        }
      }
      const b=svg.getBBox()
      if(b.x<-.5||b.y<-.5||b.x+b.width>720.5||b.y+b.height>502.5)
        errors.push(['图形越界',...[b.x,b.y,b.x+b.width,b.y+b.height].map(round)])
      return {s:batch[index].s,x:batch[index].x,count:points.length,errors}
    })
  },batch)
}
try {
  for(const [key,model] of Object.entries(sketches).sort()){
    const [id,no]=key.split('/')
    if(wanted.length&&!wanted.includes(key)&&!wanted.includes(id))continue
    const lesson=prepared[id]??=prepare(id,get(id))
    const pg=lesson.pages[no-1]
    const [lo,hi,tick]=model.range
    const hash=createHash('sha256')
    const batch=[],states=[],issues=[]
    const flush=async()=>{
      if(!batch.length)return
      const rows=await measure(batch)
      batch.length=0
      states.push(...rows)
      issues.push(...rows.filter(r=>r.errors.length))
    }
    for(const {id:s} of pg.steps){
      const grid=full ? Array.from({length:Math.round((hi-lo)/tick)+1},(_,i)=>snap(model,lo+i*tick)):
        [lo,hi,...Array.from({length:7},(_,i)=>snap(model,lo+(hi-lo)*(i+1)/8))]
      const values=new Set([model.start,model.at?.[s]??model.start,...(model.marks??[]),...grid])
      for(const x of values){
        const svg=renderToStaticMarkup(createElement('svg',{viewBox:'0 0 720 502'},model.draw(x,s)))
        const text=model.read(x,s)
        const settingText=setting(model,x)
        assert.doesNotMatch(svg+text+settingText,/NaN|Infinity|undefined|null/,[key,s,x].join(' '))
        hash.update(JSON.stringify([s,x,settingText,text,svg]))
        batch.push({s,x,svg})
        if(batch.length>=36)await flush()
      }
    }
    await flush()
    const row={key,sha256:hash.digest('hex'),full,states:states.length,labels:states.reduce((n,r)=>n+r.count,0),issues:issues.length}
    summary.push(row)
    if(row.issues)failures.push([key,issues.length,issues[0]])
    writeFileSync(resolve(root,id+'-'+no+'.json'),JSON.stringify({...row,measurements:states}))
  }
}finally{await browser.close()}
const count=k=>summary.reduce((n,r)=>n+r[k],0)
console.log(JSON.stringify({pages:summary.length,states:count('states'),labels:count('labels'),issues:count('issues'),full,failures:failures.slice(0,20)}))
if(failures.length||!summary.length)process.exitCode=1
