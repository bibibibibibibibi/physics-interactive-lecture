// Run against a local build. All practice, progress and readings stay in a fresh browser context.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { root, sample } from './thermodynamics-source.mjs'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { reading } from '../public/thermodynamics/study-tools.js'
import { studyFor } from '../public/thermodynamics/transport-study.js'

const site = 'http://127.0.0.1:' + (process.env.THERMODYNAMICS_PORT || 8788)
const projector = pathToFileURL(resolve(root, '../outputs/thermodynamics-slides.html')).href
const load = file => JSON.parse(readFileSync(resolve(root, 'public', file), 'utf8'))
const { calendar, lessons } = load('thermodynamics/course.json')
const chapterLabs = courseExperiments.filter(lab => lab.menu==='thermodynamics')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
async function newPage({ offline = false, graphs = false } = {}) {
  const page = await browser.newPage({
    offline, reducedMotion: 'reduce', viewport: { width: 1366, height: 768 },
  })
  page.setDefaultTimeout(18000)
  page.on('pageerror', err => errors.push([page.url(), err.message]))
  page.on('request', r => {
    const url = r.url()
    if (offline && !url.startsWith(projector) && !/^(data|blob|about):/.test(url)) errors.push(['offline request',url])
  })
  page.on('response', r => {
    if (r.status() >= 400) errors.push([r.status(),r.url()])
  })
  if (graphs) await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...args)
    }
  })
  return page
}
async function visit(page, path, ready) {
  await page.goto(path.startsWith('/') ? site + path : path, { waitUntil:'domcontentloaded' })
  await page.locator(ready).first().waitFor().catch(cause=>{
    throw new Error('Missing '+ready+' at '+page.url(),{cause})
  })
  const issues = await page.evaluate(() => ({
    overflow: Math.max(document.documentElement.scrollWidth - innerWidth,0),
    math: document.querySelectorAll('.katex-error').length,
  }))
  assert.ok(issues.overflow <= 1 && !issues.math, path + ' ' + JSON.stringify(issues))
}

async function schedule(page) {
  for (const width of [1366,390,320]) {
    await page.setViewportSize({width, height:810})
    for (const chapter of [1,2,3,4,5,6]) {
      await visit(page,'/?menu=thermodynamics&chapter='+chapter,'.course-lecture')
      const group = lessons.filter(l => l.c===chapter)
      assert.equal(await page.locator('.course-row').count(),group.length)
      assert.deepEqual(await page.locator('.course-row a.course-slides').allTextContents(),group.map(()=>'授课幻灯片'))
      const links = await page.locator('.course-row a').evaluateAll(as=>as.map(a=>a.href))
      for (const l of group) assert.ok(links.some(u=>u.includes('lab='+l.lab+'&unit='+l.id)),l.title)
      await page.getByRole('link',{name:'本章讲义',exact:true}).click()
      await page.locator('.work-sheet').first().waitFor()
      const expected = chapter===3 ? group.map(l=>l.title+'　'+chapterLabs.find(e=>e.id===l.lab).title)
        : calendar.flatMap(w=>w.periods.filter(p=>group.some(l=>l.id===p.id)).map(p=>p.focus))
      assert.equal(await page.locator('#sheet-chapter').inputValue(),String(chapter))
      assert.deepEqual((await page.locator('.work-sheet h2').allTextContents()).map(v=>v.replaceAll('\u00a0',' ')),expected)
      assert.ok(await page.locator('#course').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
      if (chapter===2 && width===320) {
        await page.selectOption('#sheet-chapter','0')
        await page.locator('.work-sheet').nth(44).waitFor()
        assert.equal(await page.locator('.work-sheet').count(),45)
      }
    }
    await visit(page,'/thermodynamics/index.html?mode=plan','#week-14')
    assert.equal(await page.locator('#week-10 .links a').count(),0)
    assert.equal(await page.locator('#week-11 details + ol').count(),1)
    const recap=calendar[13].periods.at(-1).recap
    const target=reading(recap.id,recap.first)+'&route=week'
    assert.equal(await page.locator('#week-14 li').last().locator('.links a').last().getAttribute('href'),target)
    await visit(page,target+'#guide','.back-to-plan')
    assert.equal(await page.locator('.back-to-plan').getAttribute('href'),'?mode=plan#week-14')
    await visit(page,target,'#jump')
    for(const n of [14,21]){
      await page.selectOption('#jump',String(n))
      assert.equal(await page.locator('.unit-rail a').nth(2).getAttribute('href'),'/slides.html?course='+recap.id+'&page='+n+'&route=week')
      assert.equal(await page.locator('.back-to-plan').getAttribute('href'),'?mode=plan#week-'+(n<20?4:14))
      const next=await page.locator('.unit-nav .next').getAttribute('href')
      assert.ok(next.includes(n<20?'td-c04-s01':'td-c06-s01'),next)
    }
    await page.locator('.unit-rail a').first().click()
    await page.locator('#practice').waitFor()
    assert.ok((await page.locator('.unit-rail a').nth(1).getAttribute('href')).includes('derive=21'))
    for (const [i,w] of calendar.entries()) {
      if (!w.periods.length) continue
      await visit(page,'/thermodynamics/index.html?mode=meeting&week='+(i+1)+'&route=week','#period-7')
      assert.equal(await page.locator('.period').count(),w.periods.length)
      assert.equal(await page.locator('#group-report').count(),w.report?1:0)
      if (w.report && width===390) {
        const [id,number,selector]={
          4:['td-c01-s06',9,'[data-state="3"]'],8:['td-limit',9],11:['td-c05-s04',7,'[data-path="free"]'],
          14:['td-beam',9],16:['td-dew',9],
        }[i+1]
        const report=page.locator('#group-report a')
        await report.first().click()
        await page.locator(selector??'[data-experiment-ready]').first().waitFor()
        const q=new URL(page.url()).searchParams
        assert.equal(q.get(selector?'id':'lab'),id)
        if (i===7) assert.equal(q.get('setup'),'pump')
        await page.getByRole('link',{name:/返回课堂讲义/}).click()
        await report.first().waitFor()
        assert.equal(new URL(page.url()).searchParams.get('week'),String(i+1))
        assert.equal(new URL(page.url()).hash,'#period-'+number)
        await report.last().click()
        if(i===15) await page.locator('#dew-report[open]').waitFor()
        else assert.equal(new URL(page.url()).hash,'#answer-'+number)
      }
      for (const p of w.periods) {
        const links = await page.locator('#period-'+p.number+' a').evaluateAll(ns=>ns.map(n=>n.href))
        assert.ok(links.some(h=>h.includes('course='+p.id+'&derive='+p.first)))
        assert.ok(links.some(h=>h.includes('course='+p.id+'&page='+p.first)))
        if (p.experiment) assert.ok(links.some(h=>h.includes('lab='+p.experiment)))
        if (p.setup) assert.ok(links.some(h=>h.includes('setup='+p.setup)))
        for(const block of p.recap?[p,p.recap]:[p]){
          const unit=lessons.find(l=>l.id===block.id)
          const proofs=unit.derivations.filter(d=>d.page>=block.first&&d.page<=block.last)
          for(const d of proofs)
            assert.ok(links.includes(site+reading(block.id,d.page)+'&route=week#proof-'+d.page),unit.title+' p.'+d.page)
        }
      }
    }
  }
  console.log('Course menu and weekly classroom / presenter links passed at 1366, 390 and 320 px.')
  await visit(page,'/thermodynamics/index.html?mode=plan','.week-resources')
  await page.getByRole('link',{name:'推导讲义',exact:true}).click()
  const search=page.getByLabel('搜索推导')
  const shown=page.locator('.proof-sheet:not([hidden])')
  await search.waitFor()
  const ids=await shown.evaluateAll(pages=>pages.map(p=>p.id))
  assert.equal(new Set(ids).size,207)
  assert.equal(await shown.locator('li').count(),847)
  assert.equal(await page.locator('.proof-pages a').count(),6)
  for (const text of ['2.7','2-7']){
    await search.fill(text)
    assert.equal(await shown.count(),5)
    assert.equal(await page.locator('.proof-sheet:not([hidden])[id^="work-2-7-"]').count(),5)
  }
  await search.fill('ΔU')
  assert.ok((await shown.count())>0)
  await search.fill('熵 自由膨胀')
  assert.ok(await page.locator('#work-5-4-3').isVisible())
  await search.fill('等面积')
  const pages=await shown.count()
  assert.ok(pages>=2)
  await page.emulateMedia({media:'print'})
  assert.equal(await page.locator('.proof-sheet:visible').count(),pages)
  assert.equal(await shown.last().locator('.sheet-top span').last().innerText(),pages+' / '+pages)
  await page.emulateMedia({media:'screen'})
  await page.selectOption('#sheet-chapter','6')
  await page.locator('#sheet-unit').waitFor()
  assert.equal(await search.inputValue(),'等面积')
  await page.selectOption('#sheet-unit','4')
  await page.waitForURL(url=>url.searchParams.get('unit')==='4')
  await page.locator('#work-4-19').waitFor()
  await search.fill('没有符合条件的推导')
  assert.equal(await shown.count(),0)
  assert.ok(await page.locator('#print-work').isDisabled())
  await search.clear()
  assert.equal(await shown.count(),lessons.find(l=>l.id==='td-c06-s04').derivations.length)
  assert.ok(await page.locator('#print-work').isEnabled())
  console.log('Combined A4 derivations, symbol and section filters passed.')
}

async function narrationLinks(page) {
  await page.setViewportSize({width:1366,height:815})
  const labLink=page.locator('.lesson-lab')
  const slideLink=page.locator('.studio-lesson-resources a[href^="/slides.html"]')
  const controls=page.locator('.presenter-mode')
  const hrefParams=async a=>new URL(await a.getAttribute('href'),site).searchParams
  for (const chapter of [1,2,3,4,5,6]){
    const l=lessons.find(u=>u.c===chapter&&u.u===(chapter===4?6:chapter===2?7:1))
    const deck=load('weblec/'+l.id+'/weblec.json')
    const sample=l.derivations.at(-1).page
    const cue=Object.values(deck.slides[sample-1].stepTimes)
    const at=Number((cue[0]+.8).toFixed(3))
    const route=l.week?'&route=week':''
    const path='/?course='+l.id+'&derive='+sample+route+'&at='+at
    await visit(page,path,'.lesson-lab')
    assert.equal((await slideLink.innerText()).trim(),'授课幻灯片')
    assert.equal(Number((await hrefParams(labLink)).get('at')),at,l.id)
    assert.equal((await hrefParams(slideLink)).get('step'),'2',l.id)
    await labLink.click()
    const nav=page.locator('.experiment-navigation')
    await nav.getByText('返回课堂',{exact:true}).click()
    await slideLink.waitFor()
    assert.equal(Number((await hrefParams(slideLink)).get('at')),at,l.id)
    await slideLink.click()
    await controls.waitFor()
    const back=page.locator('.presenter-back')
    assert.equal(Number((await hrefParams(back)).get('at')),at,l.id)
    const lab=page.locator('.presenter-head a[href*="experiment-3d.html"]')
    assert.equal((await hrefParams(lab)).get('step'),'2',l.id)
    await page.keyboard.press('ArrowRight')
    await page.waitForURL(url=>url.searchParams.get('step')==='3')
    assert.equal(Number((await hrefParams(back)).get('at')),cue[1],l.id)
    await lab.click()
    await nav.getByText('返回放映',{exact:true}).click()
    await controls.waitFor()
    assert.equal((await hrefParams(lab)).get('step'),'3',l.id)
    assert.equal((await hrefParams(back)).get('route'),l.week?'week':null,l.id)
    await back.click()
    await labLink.waitFor()
    assert.equal((await hrefParams(slideLink)).get('step'),'3',l.id)
    assert.equal(Number((await hrefParams(labLink)).get('at')),cue[1],l.id)
    await page.locator('.lecture-transport button[aria-label="下一页"]').click()
    await page.waitForURL(url=>url.searchParams.get('derive')===String(sample+1)&&!url.searchParams.has('at'))
  }
  console.log('Classroom time, presenter reveal and instrument round trips passed in all six chapters.')
}

async function instrumentPanels(page) {
  // A long legend or a wrapped navigation row must not push the
  // apparatus out of view when a student opens either panel.
  for(const id of ['td-wall-pressure','td-shear','td-c04-s06']){
    const lab=chapterLabs.find(l=>l.id===id)
    await page.setViewportSize({width:320,height:822})
    await visit(page,'/labs/experiment-3d.html?lab='+id+'&unit='+(lab.lesson??id)+'&page='+lab.page,'[data-experiment-ready]')
    for(const [width,height] of [[320,822],[375,667],[844,390]]){
      await page.setViewportSize({width,height})
      for(const panel of ['parameters','data']){
        const toggle=page.locator('[data-lab-toggle="'+panel+'"]')
        await toggle.click()
        await page.locator('#'+panel).waitFor()
        const fit=await page.evaluate(async pane=>{
          await document.fonts.ready
          const scene=document.querySelector('#scene3d')
          const tools=document.querySelector('.lab-workspace-bar')
          window.scrollTo(0,document.body.scrollHeight)
          const reachable=tools.getBoundingClientRect().bottom<=innerHeight&&tools.getBoundingClientRect().top>=-1
          window.scrollTo(0,0)
          return {height:scene.clientHeight,overflow:document.documentElement.scrollWidth-innerWidth,
            full:document.getElementById(pane).scrollHeight<=document.getElementById(pane).clientHeight+1,reachable}
        },panel)
        assert.ok(fit.height>=198 && fit.overflow<=1 && fit.full && fit.reachable,id+' '+width+' '+panel+' '+JSON.stringify(fit))
        await toggle.click()
      }
    }
  }
  console.log('Phone controls, full data tables and camera area passed.')
}

async function weeklyNavigation(page) {
  const stages=calendar.flatMap((w,i)=>w.periods.flatMap(p=>
    [p,...(p.recap?[p.recap]:[])].map(s=>({...s,week:i+1,number:p.number}))))
  const path=s=>'/?course='+s.id+'&derive='+s.first+'&route=week'
  await page.setViewportSize({width:1366,height:815})
  for(const [i,p] of stages.entries()){
    await visit(page,path(p),'.transport-number')
    await page.waitForFunction(n=>document.querySelector('.transport-number').textContent.startsWith(n+' /'),p.first)
    const meeting='/thermodynamics/index.html?mode=meeting&week='+p.week+'&route=week#period-'+p.number
    await page.locator('.lesson-goal a[href="'+meeting+'"]').waitFor()
    const links=await page.locator('.chrome-neighbors a').evaluateAll(items=>
      Object.fromEntries(items.map(a=>[a.rel,a.getAttribute('href')])))
    for(const [rel,next] of [['prev',stages[i-1]],['next',stages[i+1]]])
      assert.equal(links[rel],next&&path(next),p.focus+' '+rel)
    assert.equal(await page.locator('.studio-lesson-player-heading a[href$="#guide"]').getAttribute('href'),
      reading(p.id,p.first)+'&route=week#guide')
  }
  // A chapter-only visit still follows the previous/next unit in the book.
  await visit(page,'/?course=td-c03-s01&derive=2','.chrome-neighbors a[rel="prev"]')
  assert.match(await page.locator('.chrome-neighbors a[rel="prev"]').getAttribute('href'),/td-c02-s07/)
  for(const chapter of [1,2,3,4,5,6]){
    const unit=lessons.find(l=>l.c===chapter && l.u===(chapter===4?6:1))
    const proof=unit.derivations.at(-1)
    const suffix=unit.week?'&route=week':''
    const href=reading(unit.id,proof.page)+suffix+'#proof-'+proof.page
    await page.setViewportSize({width:320,height:815})
    await visit(page,'/?course='+unit.id+'&derive='+proof.page+suffix,'.lesson-worked summary')
    await page.locator('.lesson-worked > summary').click()
    await page.locator('.lesson-worked details > summary').click()
    const target=page.locator('.lesson-worked a')
    assert.equal(await target.getAttribute('href'),href)
    assert.equal(await page.locator('.lesson-worked li').count(),proof.steps.length)
    assert.ok(await page.locator('.lesson-worked').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await target.click()
    await page.locator('#proof-'+proof.page+'[open]').waitFor()
    const link=await page.locator('#proof-'+proof.page+' a').last().getAttribute('href')
    assert.equal(link,'/slides.html?course='+unit.id+'&page='+proof.page+suffix)
  }
  console.log('Both classroom directions and exact guide links passed for all '+stages.length+' stages.')
}

async function namedFormulas(page) {
  const cases=[
    ['Zeroth Law',1,2,'热平衡传递性怎样检验'],
    ['Maxwell-Boltzmann',2,3,'麦克斯韦速率曲线'],
    ['泊肃叶',3,1,'推导　流量为什么含四次方'],
    ['Mayer',4,4,'不用焓再推一次迈耶关系'],
    ['Gouy-Stodola',5,5,'推导　为什么损失的功与总熵产生有关'],
    ['Young-Laplace',6,2,'推导　小曲面上的两对边'],
  ].map(([name,c,u,heading])=>{
    const l=lessons.find(s=>s.c===c && s.u===u)
    const n=l.pages.findIndex(([title])=>title===heading)
    assert.ok(n>=0,name)
    return {name,id:l.id,page:n+2,rows:l.pages[n][2].length}
  })
  await page.setViewportSize({width:390,height:810})
  await visit(page,'/learn/formulas.html?menu=thermodynamics','.fx-item')
  for(const {name,id,page:p,rows} of cases){
    await page.fill('#fx-q',name)
    const selector='a.fx-item[href="'+reading(id,p)+'"]'
    await page.locator(selector).first().waitFor()
    assert.equal(await page.locator(selector).count(),rows)
  }
  await visit(page,'/learn/knowledge-map.html?menu=thermodynamics','#kg-search-input:enabled')
  for(const {name,id} of cases){
    await page.fill('#kg-search-input',name)
    await page.locator('#kg-search-results button').first().click()
    assert.equal(await page.locator('#kg-read').getAttribute('href'),reading(id))
  }
  console.log('Six-chapter equation lookups passed in the formula index and knowledge map.')
}

async function chessPredictions(page) {
  const url='/thermodynamics/index.html?mode=meeting&route=week&week='
  await visit(page,url+'9#period-9','#forecast')
  await page.locator('#forecast summary').click()
  const controls=page.locator('[data-guess]')
  await controls.nth(0).selectOption('b')
  await controls.nth(1).selectOption('equal')
  await page.fill('#answer-9','先比较制动功。')
  await page.locator('#period-9 [data-finish]').check()
  assert.ok(await page.locator('#forecast').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  const verify=text=>{
    assert.match(text,/左左左左更常见/)
    assert.match(text,/两者一样常见/)
  }
  verify(await page.locator('[data-sheet="9"]').textContent())
  await visit(page,url+'11#period-9','#period-9 .saved-note')
  verify(await page.locator('#period-9 .saved-note').innerText())
  verify(await page.locator('[data-sheet="9"]').textContent())
  await visit(page,'/thermodynamics/index.html?mode=notebook','.note-entry summary')
  await page.locator('.note-entry summary').filter({hasText:'第 9 周'}).first().click()
  await page.locator('.saved-note:visible').first().waitFor()
  const notes=await page.locator('.saved-note').allTextContents()
  verify(notes.find(s=>s.includes('先比较制动功。')))
  await visit(page,url+'9#period-9','#forecast')
  assert.deepEqual(await controls.evaluateAll(els=>els.map(el=>el.value)),['b','equal'])
  assert.equal(await page.locator('#answer-9').inputValue(),'先比较制动功。')
  console.log('Week 9 guesses kept separately through Week 11, print and notebook.')
}

async function phaseReferences(page) {
  const terms=[['Arrhenius',1,18],['Young-Laplace',2,20],['开尔文方程',3,15],['等面积定则',4,18],['Clausius-Clapeyron',5,24]]
  await page.setViewportSize({width:320,height:810})
  await visit(page,'/learn/formulas.html?menu=thermodynamics','.fx-item')
  await page.locator('#fx-chips button').filter({hasText:'物态与相变'}).click()
  const expected=lessons.filter(l=>l.c===6).flatMap(l=>l.pages.flatMap(([, ,rows],p)=>rows.map(([,tex])=>[reading(l.id,p+2),tex])))
  await page.waitForFunction(n=>document.querySelectorAll('.fx-item .katex').length===n,expected.length)
  const formulas=await page.locator('a.fx-item').evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('href'),n.querySelector('annotation').textContent]))
  assert.deepEqual(formulas,expected)
  await page.evaluate(()=>window.scrollTo(0,980))
  assert.ok(await page.evaluate(()=>document.getElementById('fx-q').getBoundingClientRect().top>=document.querySelector('.site-nav').getBoundingClientRect().bottom))
  assert.ok(await page.locator('.fx-grid').evaluateAll(grids=>grids.every(n=>n.scrollWidth<=n.clientWidth+1)))
  for(const [word,unit,p] of terms){
    await page.fill('#fx-q',word)
    await page.waitForFunction(([unit,p])=>{
      const links=[...document.querySelectorAll('a.fx-item')]
      return links.length===3&&links.every(l=>l.href.endsWith('td-c06-s0'+unit+'&page='+p))
    },[unit,p])
  }
  await visit(page,'/learn/knowledge-map.html?menu=thermodynamics','#kg-search-input:enabled')
  await page.locator('.kg-filter[data-group="td6"]').click()
  assert.equal(await page.locator('#kg-index-list button').count(),5)
  for(const width of [320,390,520,1366]){
    await page.setViewportSize({width,height:810})
    const rects=await page.locator('.kg-filter').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()))
    assert.ok(rects.every((r,i)=>r.right<=width&&(!i||r.top!==rects[i-1].top||r.left>rects[i-1].right)))
  }
  for(const [word,unit] of terms){
    await page.fill('#kg-search-input',word)
    await page.locator('#kg-search-results button').first().click()
    assert.equal(await page.locator('#kg-read').getAttribute('href'),reading('td-c06-s0'+unit))
  }
  console.log('Phase formula links, named equations and knowledge-map filters passed.')
}

async function phaseInstruments(page) {
  await page.setViewportSize({width:1366,height:768})
  const catalog='/labs/index.html?menu=thermodynamics&chapter=6'
  await visit(page,catalog,'.lab-card')
  assert.equal(await page.locator('.lab-card').count(),5)
  const cards=await page.locator('.lab-card').evaluateAll(items=>items.map(item=>item.href))
  for(const [lab,key,control,delta] of [['td-order','retention','time',.1],['td-capillary','film','travel',.05]]){
    const card=cards.find(url=>new URL(url).searchParams.get('lab')===lab)
    assert.ok(card,lab)
    await visit(page,card+'&setup='+key,'[data-experiment-ready]')
    assert.equal(await page.locator('.lab-return-link').first().getAttribute('href'),catalog)
    const input=page.locator('#setting-'+control)
    const first=Number(await input.inputValue())
    const step=page.locator('#step-motion')
    const read=page.locator('#readings')
    const initial=await read.innerText()
    await step.click()
    assert.ok(Math.abs(Number(await input.inputValue())-first-delta)<1e-9)
    assert.notEqual(await read.innerText(),initial)
    await page.locator('#toggle-motion').click()
    await page.waitForFunction(([id,minimum])=>Number(document.getElementById(id).value)>minimum,['setting-'+control,first+1.5*delta])
    await page.locator('.thermo-presets button').first().click()
    await step.waitFor()
    await page.locator('#reset-parameters').click()
    assert.equal(await read.innerText(),initial)
  }
  await visit(page,'/thermodynamics/index.html?mode=activity&id=td-c01-s06','[data-state="3"]')
  await page.locator('[data-state="3"]').click()
  await page.locator('[data-save]').click()
  await visit(page,'/thermodynamics/index.html?mode=activity&id=td-c06-s04','[data-prior] button')
  assert.match(await page.locator('[data-prior] .conclusion').innerText(),/104\.75 bar.*气液共存.*93\.61 bar/)
  await page.locator('[data-prior] button').click()
  assert.match(await page.locator('[data-value]').innerText(),/0\.64700.*53\.0%/)
  console.log('Phase lab catalog, step, replay, manual pause, reset and Week 3 isotherm comparison passed.')
}

async function review(page) {
  for (const l of lessons) {
    if(l.id===sample) {
      await visit(page,reading(l.id).replace('mode=read','mode=quiz'),'.q-answer')
      for(const [i,q] of l.quiz.entries()) {
        const wrong=(q[2]+1)%3
        await page.locator('[data-qanswer="'+wrong+'"]').click()
        assert.ok((await page.locator('.q-explain').innerText()).includes(l.review[i].hints[wrong]))
        assert.ok(await page.locator('.q-foot [data-page="'+(l.review[i].page-1)+'"]').isVisible())
        if(i+1<l.quiz.length)await page.locator('[data-qnext]').click()
      }
      continue
    }
    await visit(page,'/thermodynamics/index.html?mode=quiz&id='+l.id,'.choice')
    for (const [j,q] of l.quiz.entries()) {
      const wrong = (q[2]+1)%3
      await page.locator('[data-choice="'+wrong+'"]').click()
      const {hints,page:target} = l.review[j]
      assert.ok((await page.locator('#practice [role=status]').innerText()).replaceAll('\u00a0',' ').includes(hints[wrong]),l.id+' question '+(j+1))
      const href = await page.locator('#practice a[href*="#page-"]').getAttribute('href')
      assert.ok(href.endsWith('#page-'+target))
      await page.locator('#next').click()
    }
  }
  console.log('Chapters 1–6 review explanations and derivation links passed.')
}

async function savedPositions(page) {
  await page.setViewportSize({ width:1366, height:768 })
  for (const { id, count, expanded } of lessons.filter(l=>l.c>=2 && l.expanded)) {
    // The earlier edition has a different page count for every lecture.
    const oldPage = Math.floor(expanded.length * 0.63)
    const target = expanded[oldPage-1]
    const key = 'slides-annotations-'+id
    await page.evaluate(({ id, key, total, oldPage })=>{
      const progress = { total, page:oldPage, updatedAt:Date.now() }
      localStorage.setItem('physics-lecture-position:'+id,JSON.stringify(progress))
      const notes = { 1:['封面'], [oldPage]:[id], [total]:['末页'] }
      localStorage.setItem(key+':expanded',JSON.stringify({ strokes:{}, notes }))
    },{ id, key, total:expanded.length, oldPage })
    await visit(page,'/thermodynamics/index.html?mode=read&id='+id,'#jump')
    assert.equal(await page.locator('#jump').inputValue(),String(target))
    await visit(page,'/?course='+id+'&resume=1','.transport-number')
    await page.waitForFunction(v=>document.querySelector('.transport-number').textContent===v,target+' / '+count)
    await visit(page,'/slides.html?course='+id+'&page='+target+'&mode=full','.presenter-sheet')
    await page.waitForFunction(k=>localStorage.getItem(k),key+':kinetics')
    const notes = await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).notes,key+':kinetics')
    assert.deepEqual(notes,{ 1:['封面'], [target]:[id], [count]:['末页'] })
    assert.ok(await page.evaluate(k=>localStorage.getItem(k),key+':expanded'))
  }
  await page.evaluate(id=>localStorage.setItem('physics-lecture-position:'+id,JSON.stringify({
    page:16,total:18,updatedAt:Date.now(),
  })),sample)
  await visit(page,'/?course='+sample+'&resume=1','.transport-number')
  await page.waitForFunction(()=>document.querySelector('.transport-number').textContent==='16 / 30')
  console.log('Prior Chapters 2–6 positions and presenter notes still reach the same topics.')
}

async function speedWindows(page) {
  await visit(page,'/thermodynamics/index.html?mode=meeting&week=12&route=week','#period-9')
  await page.locator('#period-9 .actions a').filter({hasText:'直方图'}).click()
  await page.locator('[data-distribution] svg').waitFor()
  const reading = () => page.locator('[data-current]').innerText()
  const cold = await reading()
  assert.match(cold,/37.63%/)
  assert.match(cold,/401.85/)
  await page.selectOption('#speed-bin','100')
  assert.equal((await reading()).split('箱宽')[0],cold.split('箱宽')[0])
  await page.click('[data-hot]')
  assert.match(await reading(),/21.30%/)
  assert.match(await reading(),/409.12/)
  await page.check('#speed-scaled')
  assert.match(await reading(),/32.34%/)
  await page.click('[data-cold]')
  assert.match(await reading(),/32.34%/)
  console.log('Week 12 fixed and rescaled speed intervals passed at 300 and 600 K.')
}

async function playback(page) {
  await page.setViewportSize({width:1366,height:768})
  const boundaries = calendar.flatMap(w=>w.periods).filter(p =>
    lessons.some(l=>l.id===p.id && p.last<l.count))
  for (const period of boundaries) {
    const {id} = period
    const { slides } = load('weblec/'+id+'/weblec.json')
    const stop = slides[period.last-1].t_end
    console.log("Testing pause",id,period.last,stop)
    await visit(page,'/?course='+id+'&derive='+period.last+'&route=week','.transport-number')
    await page.waitForFunction(n => document.querySelector('.transport-number').textContent.startsWith(n+' /'),period.last)
    await page.evaluate(async end => {
      const audio = document.querySelector('audio')
      audio.currentTime = end - 1.2
      await audio.play()
    },stop)
    await page.waitForFunction(end=>{
      const a = document.querySelector('audio')
      return a.paused && a.currentTime > end-0.5 && a.currentTime < end
    },stop,{timeout:6000}).catch(async e=>{
      const snapshot=await page.locator('audio').first().evaluate(a=>[a.currentTime,a.paused,a.seeking,a.readyState,a.duration,document.querySelector('.transport-number').textContent])
      throw new Error(id+' page '+period.last+' expected stop '+stop+' got '+JSON.stringify(snapshot),{cause:e})
    })
    await page.evaluate(()=>document.querySelector('audio').play())
    await page.waitForFunction(end=>document.querySelector('audio').currentTime>end,stop,{timeout:6500})
      .catch(async e=>{
        const position=await page.locator('audio').first().evaluate(a=>[a.currentTime,a.paused,a.seeking,a.readyState])
        throw new Error(id+' page '+period.last+' resume '+JSON.stringify(position),{cause:e})
      })
    await page.evaluate(()=>document.querySelector('audio').pause())
  }
  console.log('Playback paused and resumed at '+boundaries.length+' calendar boundaries.')
}

async function derivationSteps(page, offline) {
  let total=0
  if (!offline) for (const chapter of [1,2,3,4,5,6]) {
    const sections=lessons.filter(l=>l.c===chapter).flatMap(l=>l.derivations)
    await visit(page,'/thermodynamics/index.html?mode=worksheets&chapter='+chapter,'.work-sheet')
    await page.getByRole('link',{name:'逐步推导讲义'}).click()
    await page.locator('.proof-sheet').first().waitFor()
    assert.deepEqual(await page.locator('.proof-sheet h2').allTextContents(),sections.map(d=>d.problem))
    assert.equal(await page.locator('.proof-sheet li').count(),sections.reduce((n,d)=>n+d.steps.length,0))
    assert.equal(await page.locator('.proof-verify').count(),sections.length)
    await page.emulateMedia({media:'print'})
    const overflow=await page.locator('.proof-sheet').evaluateAll(async sheets=>{
      await Promise.all([...document.images].map(im=>im.decode()))
      await document.fonts.ready
      const height=(297-2*14)*96/25.4
      return sheets.filter(s=>s.scrollWidth>s.clientWidth+1||s.scrollHeight>height).map(s=>s.id)
    })
    assert.deepEqual(overflow,[])
    await page.emulateMedia({media:'screen'})
  }
  for (const l of lessons) {
    if (!offline) {
      const p=l.derivations[0].page
      await visit(page,reading(l.id,p)+'#proof-'+p,'#proof-'+p+'[open]')
      assert.equal(await page.locator('.extra-steps').count(),l.derivations.length)
    }
    for(const d of l.derivations) {
      const url=(offline?projector:'/slides.html')+'?course='+l.id+'&page='+d.page+'&mode=full'
      await visit(page,url,'button.paper-prompt-trigger')
      await page.locator('button.paper-prompt-trigger:visible').first().click()
      const modal=page.locator('dialog.paper-prompt[open]')
      await modal.getByRole('button',{name:'逐步推导'}).click()
      const box=modal.locator('[aria-label="分步推导"]')
      assert.equal(await box.locator('.paper-problem').innerText(),d.problem)
      assert.equal(await box.locator('.paper-solution .paper-label').innerText(),'条件')
      for(const j of d.steps.keys()){
        await box.locator('.paper-actions button').last().click()
        assert.equal(await box.locator('.paper-solution .paper-label').innerText(),'第 '+(j+1)+' / '+d.steps.length+' 步')
        assert.equal(await box.locator('.katex-error').count(),0)
        total++
      }
      await box.getByRole('button',{name:'查看结论'}).click()
      assert.equal(await box.locator('.paper-solution .paper-label').innerText(),'结论')
      await box.locator('.paper-check summary').click()
      assert.ok(await box.locator('.paper-check p').isVisible())
      assert.equal(await box.locator('.katex-error').count(),0)
      await box.getByRole('button',{name:'推导上一步'}).click()
      await modal.getByRole('button',{name:'返回',exact:true}).click()
    }
  }
  console.log(offline?'Offline':'Local',total,'additional derivation steps passed.')
}

async function demonstration(page, offline) {
  if (offline) {
    const recap = calendar[13].periods[2].recap
    await visit(page,projector,'.sd-course-tools summary')
    await page.locator('.sd-course-tools summary').first().click()
    assert.equal(await page.locator('.sd-period').count(),45)
    await page.locator('.sd-weeks section').nth(13).locator('.sd-recap').click()
    await page.locator('.presenter-sheet').first().waitFor()
    const params = new URL(page.url()).searchParams
    assert.equal(params.get('course'),recap.id)
    assert.equal(params.get('page'),String(recap.first))
  }
  const inline=chapterLabs.filter(l=>l.id!==sample).flatMap(l=>l.stations?.map(([page,setup])=>({...l,page,setup}))??[l])
  for (const lab of inline) {
    const url = (offline ? projector : '/slides.html') + '?course='+lab.lesson+'&page='+lab.page+'&mode=full'
    await visit(page,url,'iframe[title^="3D 实验"]')
    const frame = page.frameLocator('iframe[title^="3D 实验"]').first()
    await frame.locator('[data-experiment-ready]').waitFor()
    if (lab.setup) {
      const actual=await frame.locator('html').evaluate(el=>el.dataset.instrumentSetup || new URLSearchParams(location.search).get('setup'))
      assert.equal(actual,lab.setup)
    }
    if (lab.id==='td-velocity-space') assert.equal(await frame.locator('#setting-kind').inputValue(),lab.page===21?'shell':'slab')
    if (lab.id==='td-field') assert.equal(await frame.locator('#setting-field').inputValue(),lab.page===15?'rotor':'column')
    if (lab.id==='td-dewar') assert.equal(await frame.locator('#setting-logPressure').inputValue(),lab.page===20?'1':'4')
    const canvas = await frame.locator('#scene3d').evaluate(el=>[el.clientWidth,el.clientHeight])
    assert.ok(canvas[0]>=400 && canvas[1]>=240,lab.id)
    await frame.locator('.thermo-presets button[aria-pressed=false]').first().click()
    await page.locator('.lecture-lab-open').first().click()
    await page.locator('dialog.lecture-experiment[open]').waitFor()
    const record = frame.locator('#record-observation')
    // The first desktop expansion opens the data pane on the media-query change.
    // Wait for that transition without toggling it closed.
    await record.waitFor()
    await record.click()
    await frame.locator('#observations summary').first().waitFor()
    await page.locator('dialog[open] .lecture-experiment-head button').first().click()
    await page.locator('dialog.lecture-experiment[open]').waitFor({state:'hidden'})
    await frame.locator('[data-experiment-ready]').waitFor()
    if (['td-rod','td-selector'].includes(lab.id)) {
      // Returning to the derivation and opening the same apparatus again
      // keeps the visible readings, including the observation just taken.
      await frame.locator('[data-lab-toggle="parameters"]').waitFor({state:'hidden'})
      await page.locator('.lecture-lab-open').first().click()
      await frame.locator('#observations summary').first().waitFor()
      await frame.locator('[data-lab-toggle="parameters"]').click()
      await page.locator('dialog[open] .lecture-experiment-head button').first().click()
      await frame.locator('[data-lab-toggle="parameters"]').waitFor({state:'hidden'})
      await page.locator('.lecture-lab-open').first().click()
      await record.waitFor()
      assert.equal(await frame.locator('[data-lab-toggle="parameters"]').getAttribute('aria-expanded'),'false')
    }
  }
  console.log(offline ? 'Offline' : 'Local','presenter, enlarged instruments and observations passed.')
  await derivationSteps(page,offline)
}

async function linkedReadings(page) {
  await visit(page,'/labs/experiment-3d.html?lab=td-tracer','[data-experiment-ready]')
  await page.locator('.thermo-link-toggle').click()
  const preset=page.locator('.thermo-presets button')
  await preset.nth(1).click()
  const center=page.locator('.thermo-plot-dock [data-center-trace]')
  await center.waitFor()
  assert.match(await center.getAttribute('aria-label'),/理论值 \+4\.00 微米/)
  const trace = await center.locator('[data-sample]').getAttribute('d')
  await preset.nth(2).click()
  for(const width of [1366,1024,390,320]) {
    await page.setViewportSize({width,height:768})
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    // The two time cursors should be vertically aligned even when the dock
    // has a height limit or moves below the instrument.
    const cursors=await page.locator('.thermo-plot-dock svg .thermo-guides').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().left))
    assert.ok(cursors.length===2 && cursors[0]>0 && Math.abs(cursors[0]-cursors[1])<1,width+'px '+cursors)
  }
  await page.setViewportSize({width:1366,height:768})
  await preset.nth(0).click()
  assert.notEqual(await center.locator('[data-sample]').getAttribute('d'),trace)
  await preset.nth(1).click()
  assert.equal(await center.locator('[data-sample]').getAttribute('d'),trace)
  await visit(page,'/labs/experiment-3d.html?lab=td-dewar&setup=leak','[data-experiment-ready]')
  await page.locator('.thermo-link-toggle').click()
  assert.match(await page.locator('.thermo-plot-dock .thermo-diagram').innerText(),/低压热漏标定/)
  for (const [i,expected] of ['1.000','0.460','0.406','0.335'].entries()) {
    await preset.nth(i).click()
    assert.equal(await page.locator('.thermo-balance dd').last().innerText(),expected)
  }
  console.log('Tracer time axes and Dewar low-pressure scan passed.')
}

async function selfStudy(page) {
  const sections = lessons.filter(l => l.c === 3)
  const plan = '/thermodynamics/index.html?mode=plan#elective'
  for (const [i,l] of sections.entries()) {
    const task = studyFor(l)
    const unit = '#study-'+l.u
    await visit(page,plan,'#elective')
    assert.equal(await page.locator('progress[max="45"]').getAttribute('value'),'0')
    await page.locator('#elective h3 a').nth(task.group.number-1).click()
    await page.locator(unit).waitFor()
    assert.equal(await page.locator('.transport-study .period').count(),task.group.units.length)
    const card = page.locator(unit)
    const derivations = await card.locator('.lesson-part li a').evaluateAll(ns=>ns.map(n=>n.hash))
    assert.deepEqual(derivations,task.parts.map(p=>'#page-'+p.start))
    const field = page.locator('#answer-'+l.u)
    await field.fill('预测 '+l.title)
    await card.getByText('打开实验台 →').click()
    await page.locator('#lab-webgl-fallback #record-observation').waitFor()
    const params = new URL(page.url()).searchParams
    assert.equal(params.get('lab'),l.lab)
    assert.equal(params.get('unit'),l.id)
    assert.equal(params.get('from'),'study')
    for (const j of [0,1]) {
      await page.locator('.numeric-presets button').nth(j).click()
      await page.locator('#record-observation').click()
    }
    // Earlier readings can stay in this tab. Choose the previous run as
    // reference and verify the original numbers are retained through export.
    const comparison=page.locator('#observation-comparison select')
    const count=await comparison.locator('option').count()
    if (count) await comparison.selectOption({index:count-1})
    await page.getByText('保存这两次读数到第三章自学').click()
    const pair = await page.evaluate(lab=>JSON.parse(localStorage.getItem('thermodynamics:measurements:v1:'+lab)).records,l.lab)
    const numbers=pair.map(r=>'第 '+r.number+' 次')
    assert.equal(pair.length,2)
    assert.equal(pair[0].number,pair[1].number-1)
    await page.getByText('返回自学讲义',{exact:true}).first().click()
    await card.locator('[data-copy]').waitFor()
    assert.equal(new URL(page.url()).hash,unit)
    assert.deepEqual(await card.locator('.records tbody th').allTextContents(), task.keys)
    await card.locator('[data-copy]').click()
    const text = await field.inputValue()
    assert.ok(text.startsWith('预测 '+l.title) && numbers.every(n=>text.includes(n)),text)
    assert.deepEqual((await card.locator('.records thead th').allTextContents()).slice(1),numbers)
    const printed=page.locator('[data-sheet="'+l.id+'"]').locator('..').locator('tbody tr')
    for (const [k,n] of numbers.entries()) assert.ok((await printed.nth(k).textContent()).includes(n))
    for (const k of task.keys) assert.ok(text.includes(k),l.id+' '+k)
    await card.locator('[data-copy]').click()
    assert.equal(await field.inputValue(),text)
    assert.equal(await page.locator('[data-sheet="'+l.id+'"]').textContent(),text)
    await card.locator('[data-completed]').check()
    assert.match(await page.locator('#study-total').innerText(),new RegExp((i+1)+' / 7'))
    if (l.u===task.group.units.at(-1)) {
      const file = page.waitForEvent('download')
      await page.locator('#export-work').click()
      const txt=readFileSync(await (await file).path(),'utf8')
      for (const u of task.group.units) assert.ok(txt.includes('预测 '+sections[u-1].title))
      assert.equal(txt.match(/第 \d+ 次　/g)?.length,2*task.group.units.length)
    }
    if (l.u===7) {
      await card.getByText('从 10 Pa 开始 →').click()
      await page.locator('.numeric-panel').waitFor()
      assert.match(await page.locator('.numeric-panel dl').innerText(),/1\.000 W/)
    }
  }
  await visit(page,plan,'#elective')
  assert.match(await page.locator('#elective').innerText(),/7 \/ 7/)
  assert.equal(await page.locator('progress[max="45"]').getAttribute('value'),'0')
  console.log('Seven study labs, paired readings, exports and independent progress passed.')
}

async function fallback(page) {
  await page.setViewportSize({width:320,height:760})
  const setups=chapterLabs.flatMap(l=>l.stations?.map(([p,key])=>({...l,page:p,key}))??[l])
  for (const lab of setups) {
    const {id,key,section}=lab
    const variant=key?'&setup='+key:''
    await visit(page,'/labs/experiment-3d.html?lab='+id+'&from=class'+variant,'#lab-webgl-fallback #record-observation')
    const panel = page.locator('.numeric-panel')
    const plots=panel.locator('.thermo-diagram svg')
    await plots.first().waitFor()
    const coupled=id==='td-tracer'||id==='td-coexistence'
    assert.equal(await plots.count(),coupled?2:1,id+variant)
    if(id==='td-coexistence'){
      assert.equal(await plots.nth(1).getAttribute('aria-label'),'从当前平衡点投影到压强温度图')
    }
    if(id==='td-tracer'){
      const cursors=await plots.locator('.thermo-guides').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().left))
      assert.ok(Math.abs(cursors[0]-cursors[1])<1)
    }
    const readings = [], projections = []
    for (const i of [0,1]) {
      if(id==='td-dew'&&!key&&i===1)await panel.getByRole('button',{name:'交换板温'}).click()
      else await panel.locator('.numeric-presets button').nth(i).click()
      readings.push(await panel.locator('dl').innerText())
      if(id==='td-coexistence'){
        const tracer=plots.nth(1).locator('.thermo-cursor')
        projections.push(await tracer.evaluate(dot=>['cx','cy'].map(k=>Number(dot.getAttribute(k)))))
        const [x,y]=projections.at(-1)
        assert.ok(x>=33&&x<=256&&y>=26&&y<=91,id+variant)
      }
      await panel.locator('#record-observation').click()
    }
    assert.notEqual(...readings)
    if(id==='td-coexistence'){
      // Moving the liquid fraction or the trial line does not change p(T).
      if(key==='critical')assert.notDeepEqual(...projections)
      else assert.deepEqual(...projections)
      if(key==='maxwell'){
        assert.equal(await plots.first().locator('path[opacity=".52"]').count(),2)
        assert.match(readings[0],/提高试探线/)
        assert.match(readings[1],/降低试探线/)
      }
    }
    await page.locator('#observation-comparison').waitFor()
    assert.ok(await page.locator('#lab-webgl-fallback').evaluate(el => el.scrollWidth<=el.clientWidth+1))
    if (!section.startsWith('3.') && !['td-wall-pressure','td-equipartition'].includes(id)) {
      const code=id+(key&&!lab.sharedReadings?':'+key:'')
      const week=calendar.findIndex(w=>w.periods.some(p=>p.id===(lab.lesson??id)))+1
      const period=calendar[week-1].periods.find(p=>p.id===(lab.lesson??id)&&lab.page>=p.first&&lab.page<=p.last)
      await page.getByText('保存这两次读数到第'+'一二三四五六'[Number(section[0])-1]+'章讲义').click()
      const pair=await page.evaluate(code=>JSON.parse(localStorage.getItem('thermodynamics:measurements:v1:'+code)),code)
      assert.equal(pair.records.length,2)
      assert.notDeepEqual(pair.records[0].rows,pair.records[1].rows)
      if(id===sample){
        assert.match(readings[1],/25\.00 J/)
        await panel.locator('select').selectOption('5')
        await panel.locator('.numeric-presets button').nth(1).click()
        assert.match(await panel.locator('dl').innerText(),/16\.67 J/)
      }
      const button='#period-'+period.number+' [data-retained="yes"][data-lab="'+code+'"]'
      await visit(page,'/thermodynamics/index.html?mode=meeting&week='+week+'&route=week',button)
      const output=page.locator('#answer-'+period.number)
      await page.locator(button).click()
      const saved=await output.inputValue()
      for(const r of pair.records)for(const row of r.rows)assert.ok(saved.includes(row.label+' '+row.value),code)
      await page.locator(button).click()
      assert.equal(await output.inputValue(),saved)
      if (code==='td-dew') {
        await page.locator('#dew-report summary').click()
        assert.match(await page.locator('#dew-report .conclusion').innerText(),/温度已对调/)
        const copy=page.locator('#dew-report [data-dew]')
        await copy.click()
        await copy.click()
        const report=await page.locator('#answer-9').inputValue()
        assert.equal(report.split('\n').length,2)
        assert.match(report,/双板模拟 .*−2\.0 K.*\+2\.0 K\n?/u)
        assert.match(report,/双板模拟 .*\+2\.0 K.*−2\.0 K/u)
        assert.equal(await output.inputValue(),saved)
      }
      if (id!==sample) {
        await visit(page,reading(lab.lesson,lab.page)+'#lab-passage','#lab-passage details')
        const name=lab.stations?.find(([p])=>p===lab.page)?.[2]??lab.title
        const caption=lab.sharedReadings?lab.title:name
        const table=page.locator('#lab-passage details').filter({hasText:caption+' · 已存对照'})
        await table.locator('summary').click()
        const rows=await table.locator('td').allTextContents()
        for(const r of pair.records)for(const row of r.rows)assert.ok(rows.includes(row.value),code)
        if (lab.stations) {
          const url=await page.locator('#lab-passage a[href*="experiment-3d.html"]').filter({hasText:name}).first().getAttribute('href')
          assert.equal(new URL(url,site).searchParams.get('setup'),key||'main')
        }
        const preview=page.locator('#page-'+lab.page+' .apparatus img')
        assert.equal(await preview.getAttribute('alt'),name)
        await preview.evaluate(img=>img.decode())
        assert.ok((await preview.getAttribute('src')).endsWith(id+(key?'-'+key:'')+'.webp'))
      }
    }
    if (id==='td-equipartition') {
      await page.getByText('保留这组量热数据到第 14 周').click()
      await visit(page,'/thermodynamics/index.html?mode=meeting&week=14&route=week','#period-9')
      const output=page.locator('#answer-9')
      await page.getByText('抄录第 4 周量热数据').click()
      const saved=await output.inputValue()
      for (const q of ['124.7 J','207.9 J']) assert.ok(saved.includes(q),saved)
      await page.getByText('抄录第 4 周量热数据').click()
      assert.equal(await output.inputValue(),saved)
      const link=page.locator('#period-9 a').filter({hasText:'放映均分证明'})
      const lesson=lessons.find(l=>l.id==='td-c02-s07')
      const firstProof=lesson.pages.findIndex(p=>p[0].startsWith('第十四周回看'))+2
      assert.ok((await link.getAttribute('href')).includes(lesson.id+'&page='+firstProof))
      await page.locator('#period-8 a').filter({hasText:'3D 实验'}).first().click()
      await page.locator('.numeric-panel').waitFor()
      assert.match(await page.locator('.numeric-panel dl').innerText(),/n\(r\).*n\(0\)\s+1\.25/)
    }
    if (id==='td-wall-pressure') {
      await page.getByText('保留这组对照到第 13 周').click()
      const pair = await page.evaluate(() => JSON.parse(localStorage.getItem('thermodynamics:measurements:v1:td-wall-pressure')))
      const values = label => pair.records.map(r=>r.rows.find(row=>row.label===label).value)
      assert.equal(pair.records.length,2)
      assert.equal(...values('压强'))
      assert.notEqual(...values('碰壁通量'))
    }
  }
  console.log('No-WebGL comparisons, retained readings, and Week 13 and Week 14 follow-ups passed.')
}

try {
  const weekly = await newPage()
  await weeklyNavigation(weekly)
  await namedFormulas(weekly)
  await instrumentPanels(weekly)
  await weekly.close()
  const handoff = await newPage({graphs:true})
  await narrationLinks(handoff)
  await handoff.close()
  const student = await newPage()
  await schedule(student)
  await chessPredictions(student)
  await phaseInstruments(student)
  await phaseReferences(student)
  await review(student)
  await savedPositions(student)
  await speedWindows(student)
  await playback(student)
  await linkedReadings(student)
  await demonstration(student,false)
  await student.close()
  const portable = await newPage({offline:true})
  await demonstration(portable,true)
  await portable.close()
  const graphs = await newPage({graphs:true})
  await fallback(graphs)
  await selfStudy(graphs)
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
