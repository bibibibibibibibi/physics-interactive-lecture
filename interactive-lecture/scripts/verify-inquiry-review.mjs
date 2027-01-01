// Run the private teacher page from file://. Verify the paths, both audio
// takes, hit counts, and actual hand-off to one student page per course.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { previewRoot } from './inquiry-test-kit.mjs'

const here=resolve(previewRoot,'..')+sep
const bundled=Boolean(JSON.parse(readFileSync(here+'evidence/recordings.json')).sp5.flac)
const origin='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const browser=await chromium.launch({
  executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||process.env.CHROMIUM_PATH||undefined,
  args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
})

async function reviewDesk(){
  const sizes=[1366,390,320]
  const result={pages:[],errors:[]}
  for(const w of sizes){
   const p=await browser.newPage({viewport:{width:w,height:({320:568,390:844,1366:900})[w]},hasTouch:w<800})
   const r={width:w,tracks:[],cues:[]}
   result.pages.push(r)
   p.on('pageerror',e=>result.errors.push([w,e.message]))
   p.setDefaultTimeout(5000)
   const shot=async suffix=>p.screenshot({path:here+'evidence/review-'+w+'-'+suffix+'.jpg',quality:90,fullPage:true})
   try{
    await p.goto(pathToFileURL(here+'teacher-review.html').href)
    const tap=async selector=>w<800?p.locator(selector).tap():p.locator(selector).click()
    await p.locator('#play').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await p.evaluate(()=>{document.querySelector('audio').muted=true})
    await shot('start')
    assert.equal(await p.locator('#list button').count(),45)
    assert.ok((await p.locator('#nHits').innerText()).includes('520'))
    assert.ok((await p.locator('#text').innerText()).includes('切'))
    const play=async s=>{
     const src=await p.locator('#goto').getAttribute('href')
     const t=+new URL(src).searchParams.get('at')
     await tap(s)
     await p.waitForFunction(()=>{const a=document.querySelector('audio');return a.readyState>=2&&!a.paused&&!a.seeking})
     const playing=await p.locator('audio').evaluate(a=>[a.currentTime,decodeURI(a.currentSrc).split('weblec/')[1],a.duration])
     assert.ok(Math.abs(t-playing[0])<.6,JSON.stringify({t,playing}))
     r.tracks.push(playing)
     await tap('#stop')
     assert.ok(await p.locator('audio').evaluate(a=>a.paused))
     await tap('#stop')
     await p.waitForFunction(()=>!document.querySelector('audio').paused)
    }
    await play('#play');await play('#original')
    await tap('#next')
    assert.ok(await p.locator('audio').evaluate(a=>a.paused))
    await tap('#back')
    await tap('#scope')
    await p.locator('#search').fill('瑞利')
    await p.locator('#selection').selectOption('all')
    await tap('[data-id="sp5"]')
    await p.locator('#search').fill('')
    await p.locator('#cue').selectOption('53')
    await tap('#scope')
    await play('#play')
    if(bundled)assert.ok(await p.locator('#original').isHidden())
    else await play('#original')
    await tap('#guide summary')
    await shot('airy')
    await tap('#reset')
    assert.equal(await p.locator('#list button').count(),47)
    assert.equal((await p.locator('#nHits').innerText()).replace(/[\s,]/g,''),'47讲6712句')
    await p.locator('#search').fill('4.6 第 16 页')
    assert.equal(await p.locator('#list button').count(),1)
    assert.equal(await p.locator('#list button').getAttribute('data-id'),'td-c04-s06')
    assert.equal(await p.locator('#cue option').count(),5)
    await p.locator('#search').fill('不存在本句abc')
    assert.ok(await p.locator('#empty').isVisible())
    assert.ok(await p.locator('audio').evaluate(a=>a.paused))
    await tap('#reset')
    await tap('[data-id="td-c01-s03"]')
    assert.ok(await p.locator('#original').isHidden())
    await play('#play')
    await tap('#next')
    await p.locator('#selection').selectOption('gloss')
    assert.ok((await p.locator('#nHits').innerText()).includes('164'))
    await p.locator('#selection').selectOption('edits')
    const info=await p.evaluate(()=>{
     const rows=[],links=[],issues=[]
     for(const c of data.shelf){
       select(c,c.sentences)
       if(document.querySelector('#guide').textContent.includes('$'))issues.push([c.id,'guide'])
       for(let i=0;i<c.sentences.length;i++){
         const s=c.sentences[i]
         go(i)
         const u=new URL(document.querySelector('#goto').href)
         if(from>s.a+.01||to<s.b-.01||from<0||to>c.seconds||to<=from||u.searchParams.get('course')!==c.id||+u.searchParams.get('derive')!==s.page||Math.abs(s.a-(+u.searchParams.get('at')))>.082)issues.push([c.id,i+1,s.a,s.b,from,to,u.href])
         if(s.edits.length||i===0||i===c.sentences.length-1||s.explain){
          const ow=document.documentElement.scrollWidth-innerWidth
          if(ow>2)rows.push([c.id,i+1,ow])
         }
       }
       const k=c.sentences.find(q=>q.edits.length)||c.sentences[0]
       go(k.n-1)
       links.push(document.querySelector('#goto').href)
     }
     return {issues,rows,links,seen:data.shelf.flatMap(c=>c.sentences).length}
    })
    r.seen=info.seen
    assert.equal(info.issues.length,0,JSON.stringify(info.issues.slice(0,3)))
    assert.equal(info.rows.length,0,JSON.stringify(info.rows.slice(0,3)))
    if(w===1366)for(const href of info.links){
     const u=new URL(href)
     assert.equal(u.origin,origin)
     await p.goto(href,{waitUntil:'domcontentloaded'})
     const t=+u.searchParams.get('at'),n=u.searchParams.get('derive')
     await p.locator('.iq-paper[data-page="'+n+'"]').waitFor()
     await p.waitForFunction(()=>{const a=document.querySelector('audio');return a&&!a.seeking&&a.readyState>=1})
     const x=await p.locator('audio').evaluate(a=>a.currentTime)
     r.cues.push([u.searchParams.get('course'),n,x,t])
     assert.ok(Math.abs(t-x)<.15,JSON.stringify({href,x}))
    }
   }catch(e){await shot('issue').catch(()=>{});const msg=e.stack.slice(0,400);result.errors.push([w,msg]);console.log(w,msg)}
   await p.close()
  }
  writeFileSync(here+'evidence/review-desk.json',JSON.stringify(result,null,2))
  console.log('seen',result.pages.map(k=>k.seen),'return',result.pages.map(k=>k.cues.length),'tracks',result.pages.map(k=>k.tracks.length),'errors',result.errors.length)
  if(result.errors.length)process.exitCode=1
}

async function listeningControls(){
  const p=await browser.newPage({viewport:{width:1400,height:800}})
  const r={media:[],play:[],errors:[]}
  p.on('pageerror',e=>r.errors.push(e.message))
  try{
   await p.goto(pathToFileURL(here+'teacher-review.html').href)
   p.setDefaultTimeout(12000)
   await p.evaluate(()=>{a.muted=true;filter(true)})
   const cap=await p.evaluate(async()=>{
    const logs=[]
    const m=document.createElement('audio')
    m.muted=true
    for(const c of data.shelf){
     for(const file of [...new Set([c.audio,c.source])]){
      await new Promise((ok,no)=>{
        m.onloadedmetadata=ok
        m.onerror=()=>no(Error('load '+file))
        m.src=file
        m.load()
      })
      const error=Math.abs(c.seconds-m.duration)
      logs.push([c.id,file,m.duration,error])
     }
    }
    return logs
   })
   r.media=cap
   assert.ok(cap.length===(bundled?87:92)&&cap.every(q=>q[3]<.105),JSON.stringify(cap.filter(q=>q[3]>.105).slice(0,12)))
   for(const [id,num,src,tip]of [['td-c04-s06',86,'play',false],['td-c04-s06',86,'original',false],['sp5',54,'original',false],['sp5',54,'play',false],['td-c01-s03',0,'play',true]]){
    if(bundled&&id==='sp5'&&src==='original')continue
    const [l,h]=await p.evaluate(({id,num,tip})=>{
     const c=data.shelf.find(m=>m.id===id)
     $('scope').checked=tip
     select(c,c.sentences,num||c.sentences.length)
     return [from,to]
    },{id,num,tip})
    const seekBy=tip?Math.max(0,h-l-1.3):0
    if(seekBy)await p.locator('#seek').evaluate((n,k)=>{n.value=String(k);n.dispatchEvent(new Event('input'))},seekBy)
    await p.locator('#'+src).click()
    await p.waitForFunction(()=>a.readyState>=2&&!a.seeking&&!a.paused)
    const x=await p.evaluate(()=>a.currentTime)
    await p.waitForFunction(()=>$('state').innerText.includes('已播完'),null,{timeout:17000})
    const z=await p.evaluate(()=>a.currentTime)
    r.play.push({id,num,src,tip,x,z,first:l+seekBy,end:h})
    assert.ok(await p.evaluate(()=>a.paused&&a.muted))
    assert.ok(Math.abs(x-l-seekBy)<.3&&Math.abs(z-h)<.2)
   }
  }catch(e){r.errors.push(String(e.stack).slice(0,440))}
  await p.close()
  writeFileSync(here+'evidence/review-player.json',JSON.stringify(r,null,1))
  console.log('durations',r.media.length,'excerpts',r.play.length,'last',r.play.at(-1),'errors',r.errors)
  if(r.errors.length)process.exitCode=1
}

async function sheets(){
  const p=await browser.newPage({viewport:{width:680,height:1010}})
  const records=[]
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  try{
    await p.goto(pathToFileURL(here+'teacher-review.html').href)
    await p.evaluate(()=>{window.print=()=>{};document.querySelector('#guide').open=true})
    const ids=await p.evaluate(()=>data.shelf.map(c=>c.id))
    assert.equal(ids.length,47)
    for(const id of ids){
      await p.evaluate(id=>{
        const c=data.shelf.find(x=>x.id===id)
        select(c,c.sentences)
        document.getElementById('print').click()
      },id)
      await p.emulateMedia({media:'print'})
      const row=await p.evaluate(async()=>{
        await document.fonts.ready
        const paper=document.getElementById('trial')
        return {title:paper.querySelector('h1').textContent,shown:paper.clientHeight,overflow:paper.scrollWidth-paper.clientWidth,
          incorrect:paper.textContent.includes('$')||paper.textContent.includes('undefined')||paper.textContent.includes('[object'),
          fields:paper.querySelectorAll('section').length,math:paper.querySelectorAll('math').length}
      })
      if(['sp3','sp5','td-c01-s06','td-c04-s06','td-c06-s04'].includes(id)){
        await p.locator('#trial').screenshot({path:here+'evidence/review-form-'+id+'.jpg',quality:94})
      }
      const bytes=await p.pdf({format:'A4',preferCSSPageSize:true,printBackground:true})
      const pages=bytes.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length||0
      records.push({id,...row,pages})
      if(!row.shown||!row.title||row.overflow>1||row.incorrect||row.fields!==5||pages!==1)errors.push(id)
      await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
      await p.emulateMedia({media:'screen'})
      assert.ok(await p.locator('#trial').isHidden())
    }
  }finally{
    await p.close()
    writeFileSync(here+'evidence/review-forms.json',JSON.stringify({records,errors},null,2))
  }
  console.log('试讲记录单',records.length,'异常',errors)
  if(errors.length)process.exitCode=1
}

try{
  if(!process.argv.includes('--print-only')){
    await reviewDesk()
    await listeningControls()
  }
  await sheets()
}finally{
  await browser.close()
}
