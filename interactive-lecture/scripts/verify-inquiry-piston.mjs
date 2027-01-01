// Exercise the actual classroom and projector controls in §4.6.
// Evaluate heat and work independently by integrating the straight line.
import { chromium } from 'playwright'
import { resolve, sep } from 'node:path'
import { previewRoot } from './inquiry-test-kit.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const here=resolve(previewRoot,'..')+sep
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined})
const visits=[]
for(const width of [1366,1024,820,690,390,320])for(const side of ['s','t']){
 const teacher=side==='t',touch=width<=1024
 const url=base+(teacher?'/slides.html?course=td-c04-s06&mode=step&page=16&step=1':'/?course=td-c04-s06&derive=16')
 const p=await browser.newPage({viewport:{width,height:width===320?568:width===690?390:850},hasTouch:touch})
 const report={width,side,url,states:[],errors:[]}
 visits.push(report)
 p.on('pageerror',e=>report.errors.push(e.message))
 p.setDefaultTimeout(7500)
 const act=async el=>touch?el.tap():el.click()
 const paper=p.locator('.iq-paper[data-page="16"]'), dialog=paper.locator('dialog')
 const frame=dialog.locator('iframe').contentFrame()
 const press=async name=>act(frame.getByRole('button',{name,exact:true}))
 const value=async (id)=>Number.parseFloat((await frame.locator('#'+id).innerText()).replace('−','-'))
 const check=async (origin,v,n,label)=>{
  const a=await frame.locator('#from').innerText()
  const V=await value('volumeText'), u=await value('u'),w=await value('w'),q=await value('q')
  const volumePressure=x=>x*(200-50*x)
  const U=n/2*(volumePressure(v)-volumePressure(origin))
  const W=25*(v*v-origin*origin)-200*(v-origin)
  const rec={label,a,V,u,w,q,U,W,Q:U-W}
  report.states.push(rec)
  assert.equal(a,'从 '+origin+' L 起')
  for(const [x,y] of [[V,v],[u,U],[w,W],[q,U-W]])assert.ok(Math.abs(x-y)<.0051,JSON.stringify(rec))
 }
 const screenshot=async stage=>p.screenshot({path:here+'evidence/piston-'+side+width+'-'+stage+'.jpg',quality:92})
 try{
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await paper.locator('.iq-enlarge').waitFor()
  if(teacher)assert.equal(await p.locator('audio').count(),0)
  else await p.locator('audio').evaluate(a=>{a.pause();a.muted=true})
  await act(paper.locator('.iq-enlarge'))
  await dialog.locator('.iq-guide summary').waitFor()
  await act(dialog.locator('.iq-guide summary'))
  assert.ok((await dialog.locator('details').innerText()).includes('记录起点'))
  await act(dialog.locator('.iq-guide summary'))
  await press('单原子')
  assert.ok(await frame.locator('#same-end').isHidden())
  await press('h 最高温')
  await press('记录起点')
  await check(2,2,3,'起点')
  await press('e 分界点')
  await check(2,2.5,3,'降温吸热')
  await screenshot('first')
  await press('b 终点')
  await check(2,3,3,'总热量为零')
  await press('重置起点')
  await press('e 分界点')
  await press('记录起点')
  await press('h 最高温')
  await check(2.5,2,3,'逆向')
  await press('刚性双原子')
  await check(1,2,5,'换气体')
  await press('h 最高温')
  await press('记录起点')
  await press('e 分界点')
  await check(2,7/3,5,'新分界')
  await screenshot('turn')
  const layout=await frame.locator('.stops').evaluate(el=>{
   const box=x=>el.querySelector(x).getBoundingClientRect()
   return {excess:el.scrollWidth-el.clientWidth,width:box('input').width,
     left:box('#same-end').left,right:innerWidth-box('#volumeText').right}
  })
  report.control=layout
  assert.ok(layout.excess<2&&layout.width>=48&&layout.left>=0&&layout.right>=0,JSON.stringify(layout))
  await frame.locator('#volume').fill('2.8')
  await check(2,2.8,5,'连续调节')
  await press('到 2.5 L')
  assert.equal(await frame.locator('#same-end').getAttribute('aria-pressed'),'true')
  assert.equal(await frame.locator('#points button[aria-pressed="true"]').count(),0)
  await check(2,2.5,5,'同一终点')
  await screenshot('end')
  await act(dialog.locator('.lecture-experiment-head button'))
  await paper.locator('.iq-enlarge').waitFor()
  await act(paper.locator('.iq-enlarge'))
  await check(2,2.5,5,'复查保留')
  await press('单原子')
  await check(1,2.5,3,'换回单原子')
  assert.ok(await frame.locator('#same-end').isHidden())
  assert.equal(await frame.getByRole('button',{name:'e 分界点'}).getAttribute('aria-pressed'),'true')
 }catch(e){report.errors.push(String(e.stack).slice(0,420));await screenshot('issue').catch(()=>{})}
 await p.close()
 console.log(side,width,report.states.length,report.errors)
}
await browser.close()
writeFileSync(here+'evidence/piston-review.json',JSON.stringify(visits,null,2))
if(visits.some(v=>v.errors.length))process.exitCode=1
