// Bind the isolated book, study cards, weekly worksheets and recordings to
// the same terms, figures and review pages. Inputs always come from public/,
// except for the already time-matched copy of the five audio scripts.
import { strict as assert } from 'node:assert'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { buildSync } from 'esbuild'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { api } from './inquiry-data.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const input=resolve(root,'public/thermodynamics')
const dir=resolve(root,'src/components/lecture/inquiry')
const file=p=>readFileSync(p,'utf8')
const source=name=>file(resolve(input,name))
const data=name=>JSON.parse(source(name))
const edits=JSON.parse(file(resolve(root,'scripts/inquiry-companions.json')))
const staged=JSON.parse(file(resolve(root,'scripts/inquiry-figures.json')))
const bookOnly=new Set(['1-5/14','2-1/11','2-4/20','2-6/15','4-2/22','4-4/15','4-5/26','5-5/25','6-1/13'])

function once(source,from,to){
  const parts=source.split(from)
  assert.equal(parts.length,2,'请核对课本接口 '+from.slice(0,70))
  return parts.join(to)
}
function one(values,match,label){
  const matches=values.filter(match)
  assert.equal(matches.length,1,label)
  return matches[0]
}
function reviseText(s,replace){
  return typeof s==='string'?replace(s):Array.isArray(s)?s.map(z=>reviseText(z,replace)):s
}

function bindHomework(site){
  const paths=[]
  for(let n=1;n<=8;n++){
    const id='sp'+n
    for(const folder of n>=2&&n<=6?['','inquiry']:['']){
      const p=resolve(site,'weblec',id,folder,'weblec.json')
      const data=JSON.parse(file(folder?p:resolve(root,'public/weblec',id,'weblec.json')))
      // Retain all audio, caption and laser anchors. A source snapshot stays
      // outside the served site. No homework solution is sent as hotspot data.
      data.slides=data.slides.map(page=>api.assignmentPage(id,page))
      paths.push([p,JSON.stringify(data)])
    }
  }
  return paths
}

// The printed reading and each practice step use exactly the same scale,
// labels and starting values as the student board. No screenshot assets.
function prepareSketch(site,lesson,n,model){
  const key=lesson.id+'/'+n
  const title=lesson.pages[n-2][0]
  const dir=resolve(site,'weblec',lesson.id,'inquiry')
  mkdirSync(dir,{recursive:true})
  lesson.pictureNotes??={}
  lesson.pictureNotes[n]=[0,1,2,3,4].map(step=>{
    const point=model.at?.[step]??model.start
    const text=model.input[0]+' '+api.setting(model,point)+'　'+model.read(point,step)
    const svg=renderToStaticMarkup(createElement('svg',{
      xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 720 502',width:720,height:502,role:'img',
      fontFamily:'"PingFang SC","Microsoft YaHei",sans-serif',
      style:{fontVariantNumeric:'tabular-nums'},
    },createElement('title',null,title),createElement('desc',null,text),model.draw(point,step)))
    assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|foreignObject|\shref=/,key)
    const file='p'+n+'-'+step+'-figure-model.svg'
    writeFileSync(resolve(dir,file),svg+'\n')
    if(step===4)lesson.figures[n-2]='inquiry/'+file
    return text
  })
}

function bookModule(){
  // Only the reader imports this entry. Its CSS is included in the page
  // stylesheet below. The presenter-window copy is not needed here.
  return buildSync({
    absWorkingDir:root,entryPoints:[resolve(dir,'book-diagram.tsx')],
    platform:'browser',format:'esm',bundle:true,write:false,jsx:'automatic',
    target:'es2021',minify:true,loader:{'.css':'empty'},alias:{'@':resolve(root,'src')},
    define:{'process.env.NODE_ENV':'"production"'},
  }).outputFiles[0].contents
}

export function prepareCompanions(site, evidence=resolve(site,'../evidence')){
  const {thermalQuestions,qualifications,experimentReadings,thermalCorrections}=api
  const content=data('course.json'), cards=data('cards.json')
  const stats={review:0,quiz:0,hints:0,boards:0,periods:0,tutorial:0,linked:0,staged:0,printed:0,practice:0,models:0,qualified:0,reading:0,stations:0}
  const target=name=>resolve(site,'thermodynamics',name)
  const periods=content.calendar.flatMap(w=>w.periods)
  const sample=content.lessons.find(l=>l.id==='td-c04-s06')
  const sampleQuestion=sample.quiz[2][0]
  const samplePage=sample.review[2].page

  for(const l of content.lessons){
    const card=cards[l.id]
    const unit=l.c+'-'+l.u
    for(const [j,question] of l.quiz.entries()){
      const key=unit+'/'+(j+1)
      const [text,options,correct,explain]=question
      const entry=one(card.tutorial,q=>q.q===text,key)
      assert.equal(entry.page,l.review[j].page,key)
      assert.equal(entry.a,explain,key)
      const change=key==='4-4/1'?{q:api.freeExpansionQuestion}:edits.quiz[key]
      if(change?.q){
        if(j===0 && card.prediction===text)card.prediction=change.q
        entry.q=question[0]=change.q
        stats.quiz++
      }
      for(const [choice,hint] of Object.entries(change?.hints??{})){
        const i=Number(choice)
        assert.ok(options[i] && i!==correct && l.review[j].hints[i] && hint.trim(),key+' 错答提示')
        l.review[j].hints[i]=hint
        stats.hints++
      }
      if(change?.page){
        assert.ok(l.pages[change.page-2],key)
        entry.page=l.review[j].page=change.page
        stats.review++
      }
      // The standalone local search has no highlighted option to point to.
      entry.a=explain.includes(options[correct])?explain:options[correct]+'。'+explain
      stats.linked++
    }
    for(const board of l.boards){
      const key=unit+'/'+board.page
      const change=edits.boards[key]
      if(!change)continue
      const duplicates=[...card.examples,card.example,...periods.filter(t=>t.id===l.id).map(t=>t.board)]
        .filter(other=>other?.page===board.page)
      assert.ok(duplicates.length,key)
      for(const other of duplicates){
        assert.deepEqual(other,board,key)
        Object.assign(other,change)
      }
      Object.assign(board,change)
      stats.boards++
    }
    for(const [key,change] of Object.entries(edits.tutorial)){
      const [section,n]=key.split('/')
      if(section===unit){
        Object.assign(one(card.tutorial,t=>t.page===Number(n)&&!l.quiz.some(q=>q[0]===t.q),key),change)
        stats.tutorial++
      }
    }
    for(const [i,body] of l.pages.entries()){
      const n=i+2, key=l.id+'/'+n, folio=unit+'/'+n
      if(qualifications[key] && l!==sample){
        const next=reviseText(body,qualifications[key].revise)
        assert.notDeepEqual(next,body,key)
        l.pages[i]=next
        stats.qualified++
      }
      const img=l.figures[i]
      const model=api.sketches[key]
      if(model&&l!==sample){
        assert.ok(!img,key+' 已有教材图，需人工对照')
        prepareSketch(site,l,n,model)
        stats.models++
      }else if(img){
        const name=staged[folio]?'inquiry/p'+n+'-4-'+img:
          bookOnly.has(folio)?'inquiry/book-p'+n+'-'+img:img
        assert.ok(existsSync(resolve(site,'weblec',l.id,name)),key+' '+name)
        l.figures[i]=name
        if(staged[folio])stats.staged++
        if(bookOnly.has(folio))stats.printed++
      }
      const cue=api.bookStations[key]?.task??thermalCorrections[key]
      if(cue){
        l.labCues??={}
        l.labCues[n]=cue
        stats.stations++
      }
      if(l===sample)continue
      assert.ok(thermalQuestions[key],key)
      assert.equal(body[2].length,3,key)
      l.practice??=[]
      l.practice.push(thermalQuestions[key])
      stats.practice++
    }
    const plot=api.plotTask(l.id)
    if(plot){
      // The closing graph lives in explore, after the numbered lessons.
      // Its instructions must agree with both the book and the projector.
      const rule=qualifications[l.id+'/'+l.count]
      if(rule){
        const next=rule.revise(l.explore.instruction)
        assert.notEqual(next,l.explore.instruction,l.id)
        assert.equal(next,plot.instruction,l.id)
        stats.qualified++
      }
      for(const key of ['question','instruction','model'])l.explore[key]=plot[key]
    }
    const final=experimentReadings[l.id+'/'+l.count]
    if(final){l.explore.explain=final;stats.reading++}
  }
  for(const [key,edit] of Object.entries(edits.periods)){
    const [week,n]=key.split('/').map(Number)
    const period=one(content.calendar[week-1].periods,t=>t.number===n,key)
    Object.assign(period,edit)
    stats.periods++
  }
  let sampleSlides=source('td-c04-s06/slides.js')
  for(const [key,rule] of Object.entries(qualifications)){
    if(!key.startsWith(sample.id+'/'))continue
    const updated=rule.revise(sampleSlides)
    assert.notEqual(updated,sampleSlides,key)
    sampleSlides=updated
    stats.qualified++
  }
  const qualified=Object.keys(qualifications).filter(key=>key.startsWith('td-')).length
  const reading=Object.keys(experimentReadings).filter(key=>key.startsWith('td-')).length
  assert.deepEqual(stats,{review:12,quiz:25,hints:2,boards:10,periods:12,tutorial:9,linked:117,staged:755,printed:9,practice:972,models:150,qualified,reading,stations:16})

  let script="import { enablePrint } from './book-print.js'\nimport { bindPractice, focusPractice } from './book-practice.js'\n"+source('course.js')
  script=once(script,'start().catch(error=>{','enablePrint()\nstart().catch(error=>{')
  script=once(script,"    const select=main.querySelector('#jump')",
    "    bindPractice(main,l,inline,lecture)\n    const select=main.querySelector('#jump')")
  script=once(script,'reading(l.id,p)+route+back',
    "reading(l.id,p)+route+(params.get('from')==='page'&&/^[0-4]$/.test(params.get('practice')??'')?'&practice='+params.get('practice'):'')+back")
  script=once(script,"if(anchor&&anchor!=='guide')document.getElementById(anchor)?.scrollIntoView({block:'start'})",
    `if(anchor&&anchor!=='guide'){
        const page=document.getElementById(anchor)
        const here=new URLSearchParams(location.search)
        const question=main.classList.contains('book-practising')&&anchor==='page-'+here.get('page')&&here.has('practice')
          ?page?.querySelector('.book-think'):null
        question?.focus({preventScroll:true})
        ;(question??page)?.scrollIntoView({block:'start'})
      }`)
  script=once(script,"      return '<div class=\"actions\">'+link(experimentUrl(related)",
    "      return (l.labCues?.[page]?'<p>'+escape(l.labCues[page])+'</p>':'')+'<div class=\"actions\">'+link(experimentUrl(related)")
  script=once(script,'station?.[3]??lab.summary','l.labCues?.[p]??station?.[3]??lab.summary')
  script=once(script,'${inline(c)}</button>', '${inline(c)}${done && (j===correct || j===selected) ? ` <strong class="choice-note">${j===correct ? j===selected ? "答对了" : "正解" : "我的选择"}</strong>` : ""}</button>')
  const css=once(source('course.css'),'#course :is(.actions a,button):hover {',
    '#course :is(.actions a,button):hover:where(:not(:disabled)) {')
  script=once(script,"document.getElementById('next')?.focus({preventScroll:true})",'focusPractice(container,true)')
  script=once(script,'save(key,{answers,complete:false});show()','save(key,{answers,complete:false});show();focusPractice(container)')
  script=once(script,'score,complete:i===3});show()','score,complete:i===3});show();focusPractice(container)')
  let notebook=source('notebook.js')
  notebook=once(notebook,'      <div class="retry-feedback" role="status"></div>\n','')
  notebook=once(notebook,'      <div class="retry-options">',
    '      <div class="retry-feedback" role="status" tabindex="-1"></div>\n      <div class="retry-options">')
  notebook=once(notebook,"      else b.disabled=true", `      else b.disabled=true
      const note=document.createElement('strong')
      note.className='choice-note'
      note.textContent=correct?'答对了':'已选错'
      b.append(' ',note)`)
  notebook=once(notebook,"      main.querySelector('#remaining').textContent=",
    "      card.querySelector('.retry-feedback').focus()\n      main.querySelector('#remaining').textContent=")
  let sampleQuiz=once(source('td-c04-s06/quiz.js'),"topic:'改变热容后的分界点', page:"+(samplePage-1)+",",
    "topic:'改变热容后的分界点', page:"+(sample.review[2].page-1)+",")
  sampleQuiz=once(sampleQuiz,"prompt:'"+sampleQuestion+"'",'prompt:'+JSON.stringify(sample.quiz[2][0]))
  const bookStyle='\n'+file(resolve(dir,'sketch.css'))+'\n'+file(resolve(dir,'book.css'))
  // The dedicated 4-6 reading has its own heatIntervals illustration
  // and table. Preserve that derivation and link the adjustable version.
  const sampleLesson=once(source('td-c04-s06/lesson.js'),'    board.innerHTML=reading()',
    "    board.innerHTML=reading()\n    if(!local)board.querySelector('#lab-passage').after(diagramButton('td-c04-s06/18','三段膨胀过程的能量收支',()=>4))")
  // Keep the numbered question when a reader uses a 3D instrument.
  let apparatus=once(source('../labs/experiment-3d.js'),
    "['返回推导',reading + '#page-'+page]",
    "['返回推导',reading + (/^[0-4]$/.test(query.get('practice')??'')?'&practice='+query.get('practice'):'') + '#page-'+page]")
  const stations=buildSync({
    absWorkingDir:root,entryPoints:[resolve(dir,'book-stations.ts')],format:'esm',
    platform:'browser',target:'es2021',bundle:true,write:false,
  }).outputFiles[0].contents
  apparatus="import { stationFor } from './book-stations.js'\n"+once(apparatus,
    "$('lab-summary').textContent = entry.summary;",
    "$('lab-summary').textContent = stationFor(entry.id)?.summary ?? entry.summary;")
  const instruments="import { withBookStation } from './book-stations.js'\n"+once(source('../labs/td-instruments.js'),
    'export function setup(spec) {', 'export function setup(spec) {\n  spec=withBookStation(spec)')
  const exchange=once(source('../labs/td-exchange.js'),
    "'η / μPa·s','κ / (mW/m·K)'",
    "'η / (μPa·s)','κ / (mW·m⁻¹·K⁻¹)'")
  // The change of gas moves e. On a touch screen the exact former endpoint
  // is hard to reproduce on a 2,000-step slider. Keep both points accessible.
  let piston=once(source('../weblec/td-c04-s06/figure.js'),
    '<input id="volume" type="range" min="1" max="3" step=".001"',
    '<button type="button" id="same-end" hidden>到 2.5 L</button>\n        <input id="volume" type="range" min="1" max="3" step=".001"')
  piston=once(piston,"  byId('record').onclick = () => {",
    "  byId('same-end').onclick = () => { volume = 2.5; update() }\n  byId('record').onclick = () => {")
  piston=once(piston,'    markPoint(points().indexOf(volume))',
    "    markPoint(points().indexOf(volume))\n    byId('same-end').hidden = dof === 3\n    byId('same-end').setAttribute('aria-pressed', volume === 2.5 ? 'true' : 'false')")
  const layers=once(source('../labs/td-layers.js'),
    '接缝处读两次温度，再用温差除以接触热阻。',
    '接触热阻大于零时，用接缝温差除以该热阻。理想接触时，改用任一层的温降除以该层热阻。')
  const shear=once(source('transport-study.js'),
    '上板反向时驱动力反向，功率仍为 0.400 mW。',
    '选“上板反向”后板距恢复 2 mm。与第一组相比，驱动力反向，剪应力大小仍为 0.100 Pa，耗散功率仍为 0.400 mW。')
  // The system contains both the gas and the resistor. Keep the display
  // name and the measurement key used by the notebook in sync.
  const heatKey=text=>once(text,'气体吸热 Q','系统吸热 Q')
  const heater=heatKey(source('../labs/td-calorimeter.js'))
    .replace("'热浴 → 气体'","'热浴 → 系统'").replace("'气体 → 热浴'","'系统 → 热浴'")
    .replace("legend:['气体吸热','焓增量']","legend:['系统吸热','焓增量']")
  const files=[
    [resolve(site,'weblec/td-c04-s06/figure.js'),piston],
    [resolve(site,'labs/book-stations.js'),stations],
    [resolve(site,'labs/td-instruments.js'),instruments],
    [resolve(site,'labs/td-exchange.js'),exchange],
    [resolve(site,'labs/td-calorimeter.js'),heater],
    [resolve(site,'labs/lab-experiments.js'),heatKey(source('../labs/lab-experiments.js'))],
    [resolve(site,'labs/td-layers.js'),layers],
    [target('transport-study.js'),shear],
    [resolve(site,'labs/experiment-3d.js'),apparatus],
    [target('course.json'),JSON.stringify(content)],
    [target('cards.json'),JSON.stringify(cards)],
    [target('course.js'),script],
    [target('notebook.js'),notebook],
    [target('book-practice.js'),file(resolve(dir,'book-practice.js'))],
    [target('book-print.js'),file(resolve(dir,'book-print.js'))],
    [target('book-diagram.js'),bookModule()],
    [target('course.css'),css+bookStyle],
    [target('td-c04-s06/lesson.css'),source('td-c04-s06/lesson.css')+bookStyle],
    [target('td-c04-s06/lesson.js'),"import { enablePrint } from '../book-print.js'\nimport { diagramButton } from '../book-practice.js'\nenablePrint()\n"+sampleLesson],
    [target('td-c04-s06/quiz.js'),sampleQuiz],
    [target('td-c04-s06/slides.js'),sampleSlides],
    ...bindHomework(site),
  ]
  for(const [path,text] of files)writeFileSync(path,text)
  writeFileSync(resolve(evidence,'companion-bindings.json'),JSON.stringify(stats,null,2)+'\n')
  console.log('已核对课本与练习',stats)
}
