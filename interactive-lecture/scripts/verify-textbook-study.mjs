// Run against the local course site. Only anonymous GETs and the session check are allowed.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {studyGroup} from '../public/learn/js/textbook-self-study.js'

const origin=new URL(process.env.TEXTBOOK_ORIGIN || 'http://127.0.0.1:8787').origin
const load=name=>JSON.parse(readFileSync(new URL('../public/learn/'+name+'.json',import.meta.url),'utf8'))
const sections=Object.entries(load('reading/index')).flatMap(([ch,c])=>c.sections.map(({sec})=>({ch,sec})))
const samples=['0.1','1.1','5.3','7.2','7.8','10.8','11.7','12.4','13.2','13.8','15.6','16.3']
const records=new Map()
const launch={headless:true,args:['--disable-webgl']}
if(process.env.CHROMIUM_PATH)launch.executablePath=process.env.CHROMIUM_PATH
const browser=await chromium.launch(launch)
const errors=[]
let routes=0, links=0, touch=0
try {
  for(const width of [1280,390,320]){
    const mobile=width<500
    const context=await browser.newContext({viewport:{width,height:844},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
    await context.route('**/*',r=>{
      const url=new URL(r.request().url())
      if(url.origin!==origin)return r.abort()
      if(r.request().method()!=='GET' && url.pathname!=='/api/classroom/session'){
        errors.push(url.pathname)
        return r.abort()
      }
      return r.continue()
    })
    await Promise.all([0,1,2].map(async worker=>{
      const page=await context.newPage()
      page.setDefaultTimeout(8000)
      page.on('pageerror',e=>errors.push(e.message))
      const press=async el=>mobile?el.tap():el.click()
      for(const {ch,sec} of sections.filter((_,i)=>i%3===worker)){
        const b=load('reading/'+ch+'/'+sec.replace('.','-'))
        const group=studyGroup(sec)
        if(!records.has(group))records.set(group,load('data/self-study/'+group))
        const task=records.get(group)[sec]
        for(const id of b.courseIds || [b.courseId || b.homeworkLessonId || 'book-'+sec]){
          const url=origin+'/learn/textbook.html?ch='+ch+'&sec='+sec+'&from='+id+'#independent'
          await page.goto(url,{waitUntil:'domcontentloaded'})
          const quiz=page.locator('.rd-practice')
          await quiz.waitFor({state:'visible'})
          await page.waitForFunction(()=>{
            const y=document.querySelector('#independent').getBoundingClientRect().top
            const top=document.querySelector('.tb-head').getBoundingClientRect().bottom
            return y>=top && y<top+80
          },null,{timeout:3000}).catch(async()=>{
            const details=await page.evaluate(()=>({
              url:location.href,scrollY,y:document.getElementById('independent').getBoundingClientRect().top,
              height:document.body.scrollHeight,top:document.querySelector('.tb-head').getBoundingClientRect().bottom
            }))
            console.warn(width,details)
            errors.push(details)
          })
          assert.equal(await page.locator('#tb-content').getAttribute('data-reader'),sec)
          const homework=page.locator('#tb-links a').filter({hasText:/^作业$/})
          if(id.startsWith('book-'))assert.equal(await homework.count(),0)
          else assert.equal(new URL(await homework.getAttribute('href'),origin).searchParams.get('lesson'),id)
          const choices=quiz.locator('.rd-choice')
          const field=page.locator('#independent textarea')
          const sample=samples.includes(sec)
          if(sec==='11.7'){
            // Force the delayed diffraction frame to finish loading while the
            // student is at the quiz. Only the frame should move to its canvas.
            const frame=page.locator('iframe[src*="circular-aperture-diffraction-principles"]')
            await page.locator('.b-media').filter({hasText:'交互推导：圆孔衍射'}).scrollIntoViewIfNeeded()
            await frame.waitFor({state:'attached'})
            assert.equal(await frame.getAttribute('src'),'/labs/circular-aperture-diffraction-principles.html')
            await frame.evaluate(el=>new Promise(done=>{
              el.loading='eager'
              document.querySelector('#independent').scrollIntoView({block:'start',behavior:'instant'})
              el.addEventListener('load',done,{once:true})
              el.src=el.src
            }))
            await page.waitForFunction(()=>{
              const el=document.querySelector('iframe[src*="circular-aperture-diffraction-principles"]')
              const node=el.contentDocument?.getElementById('airyCanvas')
              if(!node||el.contentDocument.readyState!=='complete')return false
              const rect=node.getBoundingClientRect()
              return rect.top<el.clientHeight && rect.bottom>0
            })
            const top=await page.locator('#independent').evaluate(el=>el.getBoundingClientRect().top)
            assert.ok(top>0 && top<200,'11.7 parent scrolled to the embedded canvas: '+top)
          }
          if(sample){
            await field.fill('先判断方向，再核对单位。')
            const wrong=choices.nth((task.correct+1)%3)
            await press(wrong)
            for(const selector of ['.rd-cue:not(.rd-bridge)','.rd-bridge']){
              await press(quiz.locator('.rd-revisit button').nth(selector==='.rd-bridge'?1:0))
              await press(page.locator(selector+' button'))
              assert.equal(await wrong.getAttribute('aria-pressed'),'true')
            }
            assert.equal(await field.inputValue(),'先判断方向，再核对单位。')
            if(mobile)touch++
          }
          for(let i=1;i<=3;i++){
            const index=(task.correct+i)%3
            const choice=choices.nth(index)
            if(sample)await press(choice)
            else await choice.evaluate(el=>el.click())
            assert.equal(await quiz.locator('.rd-feedback strong').textContent(),index===task.correct?'判断正确':'再试一次')
            assert.equal(await quiz.locator('[aria-pressed=true]').count(),1)
          }
          const next=quiz.locator('.rd-unfold .rd-button')
          for(let step=1;step<=task.steps.length;step++){
            if(sample)await press(next)
            else await next.evaluate(el=>el.click())
            assert.equal(await quiz.locator('.steps li:visible').count(),step)
          }
          const answer=quiz.locator('.ex-answer')
          assert.ok((await answer.innerText()).includes('ABC'[task.correct]))
          assert.equal(await page.locator('.katex-error').count(),0,sec)
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),sec+' '+width)
          await quiz.locator('.rd-unfold .rd-plain').evaluate(el=>el.click())
          assert.ok(await answer.isHidden())
          routes++
          if(!task.review || width===320)continue
          const recall=page.locator('.rd-recall')
          await recall.locator('summary').evaluate(el=>el.click())
          const link=recall.locator('a')
          assert.equal(await link.getAttribute('target'),'_blank')
          const target=await link.evaluate(el=>el.href)
          assert.equal(new URL(target).searchParams.get('sec'),task.review.sec)
          assert.equal(new URL(target).hash,'#concept-'+task.review.id)
          // Check a real new tab for representative sections. Other routes can
          // reuse the same page after the exercise has been verified.
          const review=sample?(await Promise.all([page.waitForEvent('popup'),press(link)]))[0]:page
          if(!sample)await review.goto(target,{waitUntil:'domcontentloaded'})
          await review.waitForFunction(id=>{
            const node=document.activeElement
            if(!node?.classList.contains('tb-concept-target') || node.id!=='concept-'+id)return false
            const top=node.getBoundingClientRect().top
            return top>=document.querySelector('.tb-head').getBoundingClientRect().bottom && top<innerHeight
          },task.review.id,{timeout:8000})
          if(sample){
            await review.close()
            assert.equal(await field.inputValue(),'先判断方向，再核对单位。')
          }
          links++
        }
      }
    }))
    await context.close()
    console.log({width,routes,links,touch})
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
