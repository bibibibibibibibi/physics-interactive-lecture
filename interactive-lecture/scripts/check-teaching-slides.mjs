// Validate each projector plan against the actual shared equation and diagram
// bank. Run from interactive-lecture with node scripts/check-teaching-slides.mjs.
// Supplying course IDs limits this check during authoring.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
import katex from 'katex'
import { build } from 'vite'
import { projectLecture } from './lecture-layouts.mjs'

const root = fileURLToPath(new URL('../',import.meta.url))
const src = path.join(root,'src/components/lecture')
const study=JSON.parse(fs.readFileSync(path.join(root,'public/learn/study-plan.json'))).lessons
function material(id) {
  const live=study[id]?.edition==='live' && !['kin5-3','shm'].includes(id)
  const data=JSON.parse(fs.readFileSync(path.join(root,'public/weblec',id,live?'live/':'','weblec.json'),'utf8'))
  return live ? data : projectLecture(id,data)
}
const cards=JSON.parse(fs.readFileSync(path.join(root,'public/learn/lesson-cards.json')))
const all = Object.keys(JSON.parse(fs.readFileSync(path.join(root,'src/lib/textbook-map.json')))).filter(id=>id!=='kin5-3')
const entry = path.join(root,'scripts/teaching-plan-check.entry.js')
const [bundle] = await build({
  configFile:false,publicDir:false,logLevel:'error',
  resolve:{alias:{'@':root+'src'}},esbuild:{jsx:'automatic'},
  define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{
    name:'teaching-plan-check',
    resolveId(id){ if (id===entry) return '\0'+entry },
    load(id){if (id==='\0'+entry) return [
      'export {topics as gauss, lecture as reference} from "' + src + '/gauss/teaching/lesson.ts"',
      'export {motionFor} from "' + src + '/gauss/teaching/motion.ts"',
      'export {prepare} from "' + src + '/teaching/plan.ts"',
      'export {modelFor} from "' + src + '/teaching/figures/models.ts"',
      'export {default as svg} from "' + src + '/diagrams.tsx"',
      'export {ANIMATED_DIAGRAMS as animated} from "' + src + '/animatedDiagrams.ts"',
    ].join('\n')},
  }],
  build:{write:false,minify:true,target:'esnext',lib:{entry,formats:['es']}},
})
const { prepare, modelFor, svg, animated, gauss, reference, motionFor } = await import('data:text/javascript;base64,'+
  Buffer.from(bundle.output[0].code).toString('base64'))
// In 10-3 the ordinate of the SVG grows downward. Check the actual line
// against the plotted polyline so a sign change in either drawing fails.
function checkWaveTangent(){
  const d=modelFor('kin10-3','lab')
  for(let phase=d.min;phase<=d.max;phase+=d.step){
    const children=d.draw(phase,d,3).props.children
    const points=children.find(item=>item?.type==='path').props.d.slice(1).split('L')
      .map(pair=>pair.trim().split(/[\s,]+/).map(Number))
    const {x1,y1,x2,y2}=children.find(item=>item?.type==='line' && item.props.strokeWidth===4).props
    const i=points.findIndex(([x])=>Math.abs(x-(x1+x2)/2)<1e-6)
    assert(i>0 && i<points.length-1)
    const slope=(points[i+1][1]-points[i-1][1])/(points[i+1][0]-points[i-1][0])
    assert(Math.abs((y1+y2)/2-points[i][1])<.001,'10-3 tangent misses the wave')
    assert(Math.abs((y2-y1)/(x2-x1)-slope)<.001,'10-3 incorrect slope at '+phase+'°')
    assert(Math.abs(d.compare(phase)+d.fn(phase)**2-1)<1e-9,'10-3 energy normalization')
  }
}
checkWaveTangent()
const dir = path.join(src,'teaching/lessons')
const plans = new Map()
for(const file of fs.readdirSync(dir).filter(f=>f.endsWith('.board'))){
  for(const plan of fs.readFileSync(path.join(dir,file),'utf8').trim().split(/\n(?=# )/)){
    const key=plan.split(/\s+/,2)[1]
    assert(all.includes(key) && !plans.has(key),'Unknown or duplicate lecture '+key)
    plans.set(key,plan)
  }
}
const options=process.argv.slice(2)
const focus=options.filter(a=>!a.startsWith('-'))
const ids=focus.length ? focus.filter(id=>id!=='kin5-3' || !options.includes('--guide')) :
  options.includes('--draft') ? [...plans.keys()] : all
if (!focus.length && !options.includes('--draft')) assert.equal(plans.size,127)
for(const id of ['kin1-1','kin1-2','kin1-3','kin2-1','kin2-2','kin2-3','kin2-4','kin2-5','kin3-1','kin3-10','kin3-2','kin3-4','kin3-5','kin3-6','kin3-7','kin3-9','kin5-1','kin5-2','kin5-4','kin5-5','kin5-6','kin5-7','kin5-8','kin6-1','kin6-2','kin6-3','kin6-4','kin6-5','kin6-6','kin6-7','pre_vector', 'kin4-1', 'kin4-2', 'kin4-3', 'kin4-4', 'kin4-5', 'kin4-6', 'kin4-7', 'kin4-8', 'kin4-9', 'kin16-1', 'kin16-2', 'kin16-3','kin13-1', 'kin13-2', 'kin13-3', 'kin13-4', 'kin13-5', 'kin13-6', 'kin13-7', 'kin13-8', 'kin13-9', 'kin14-1', 'kin14-2', 'kin14-3', 'kin14-4', 'kin14-5', 'kin14-6', 'kin14-7', 'kin14-8', 'kin15-1', 'kin15-2', 'kin15-3', 'kin15-4', 'kin15-5', 'kin15-6', 'kin15-7', 'kin15-8', 'kin15-9', 'kin15-10', 'kin15-11', 'kin15-12', 'kin15-13', 'kin15-14', 'kin15-15','kin10-1', 'kin10-2', 'kin10-3', 'kin10-4', 'kin10-5', 'kin10-6', 'opt11-1', 'opt11-2', 'opt11-3', 'opt11-4', 'opt11-5', 'opt11-6', 'opt11-7', 'opt11-8', 'opt11-9', 'opt11-10', 'opt11-11', 'opt11-12', 'opt11-13', 'opt11-14', 'kin12-1', 'kin12-2', 'kin12-3', 'kin12-4', 'kin12-5', 'kin12-6', 'kin12-7', 'kin12-8', 'kin12-9', 'kin12-10','kin7-1', 'kin7-2', 'kin7-3', 'kin7-4', 'kin7-5', 'kin7-6', 'kin7-7', 'kin7-8', 'kin7-9', 'kin8-1', 'kin8-2', 'kin8-3', 'kin8-4', 'kin8-5', 'rotvec', 'pendulum', 'energy', 'compose', 'damping', 'emosc', 'nonlinear','shm']) assert.ok(plans.has(id), 'Missing teaching plan '+id)
const summary=[], failures=[], books={}, guides={}
const final=!options.includes('--draft')
let current=''
function math(s) {
  katex.renderToString(s,{throwOnError:true,trust:false,strict:'ignore'})
}
function checkText(s){
  assert(!(s.match(/\$/g)?.length%2),'Unpaired math delimiter '+s)
  for(const match of s.matchAll(/\$([^$]+)\$/g)) math(match[1])
  assert(!/\\[a-zA-Z]+/.test(s.replace(/\$[^$]*\$/g,'')), 'Unrendered math '+s)
}
for(const course of ids) {
  try {
    current=course
    const book=plans.get(course)
    assert(book,'Missing lecture '+course)
    const lesson=prepare(course,book,material(course),modelFor(course,'lab'),cards[course])
    const content=books[course]=[]
    const prompts=guides[course]=[]
    const summaryRow={course,title:lesson.lecture.title,pages:lesson.topics.length,
      route:lesson.shortOrder.map(x=>x+1),steps:0,figures:0,adjustable:0,quiz:0,equations:0,guide:0,moves:0,quizPages:[],routeChecks:0}
    assert.equal(lesson.lecture.subtitles.length,0)
    for(const [i,topic] of lesson.topics.entries()) {
      current=course+' p.'+(i+1)
      const page=lesson.lecture.slides[i]
      assert(!page.narration && !page.elements.length)
      assert(topic.title && topic.watch && topic.stages.length>=2,'Expected two or more stages, title and watch point')
      summaryRow.steps+=topic.stages.length
      if(page.interactions?.length){
        summaryRow.quiz+=page.interactions.length
        summaryRow.quizPages.push(i+1)
        if(topic.period)summaryRow.routeChecks+=page.interactions.length
      }
      summaryRow.guide+=page.studyPrompts?.length || 0
      summaryRow.moves+=Object.keys(topic.moves).length
      const item={id:i+1,reason:topic.watch,title:topic.title,slot:topic.period,
        text:topic.stages.map(s=>s.map(l=>l.rows?l.rows.map(r=>r.join(' ')).join(','):l.text).join(' ')),
        questions:page.interactions, checks:page.studyPrompts, figure:topic.figure, swap:topic.replacement, moves:topic.moves}
      content.push(item)
      if (options.includes('--guide')) prompts.push(topic.builds.map(([,q])=>q))
      if(final) {
        assert(i===0||page.studyPrompts?.length,'Missing thinking question')
        assert(!topic.moves[1])
      }
      for(const q of page.interactions ?? []) {
        assert.equal(q.t,0)
        assert(q.options?.length>1)
        for (const idx of [q.answer].flat()) assert(q.options[idx])
        assert(q.explain || q.feedbackPerOption?.length===q.options.length)
        ;[q.q,...q.options,q.explain,...(q.feedbackPerOption ?? [])].filter(Boolean).forEach(checkText)
      }
      for(const q of page.studyPrompts ?? []) {
        assert(q.question && q.hint && q.answer)
        ;[q.question,q.hint,q.answer].forEach(checkText)
      }
      checkText(topic.watch)
      if(final||page.studyPrompts?.length) {
        for (const [,q,point] of topic.builds) {
          assert(q && point)
          checkText(q); checkText(point)
        }
      }
      if(Object.keys(topic.moves).length)assert(topic.figure && !topic.replacement,'Moves require a single figure')
      assert(!/[@$\\]/.test(topic.title),'Plain text heading expected')
      for (const line of topic.stages.flat()) {
        if(line.kind==='table') line.rows.flat().forEach(checkText)
        else if(line.kind==='formula'){summaryRow.equations++;math(line.text)}
        else {
          assert(line.text && !/^:[qaim]$/.test(line.text),'Empty text')
          checkText(line.text)
        }
      }
      if (!topic.figure) continue
      summaryRow.figures++
      for (const fig of [topic.figure,topic.replacement].filter(Boolean)){
        if (fig.startsWith('svg:')) {
          assert(svg[fig.slice(4)],'Unregistered diagram '+fig)
          if (animated.has(fig.slice(4))) {
            item.axis=['时刻',0,12,0,.02,[]]
            summaryRow.adjustable++
          }
          if (Object.keys(topic.moves).length) {
            assert(item.axis)
            for(const arr of Object.values(topic.moves)) {
              assert(arr.length>=2 && arr.every(x=>x>=0 && x<=12 && Math.abs(x*50-Math.round(x*50))<1e-6))
            }
          }
          continue
        }
        summaryRow.adjustable++
        const d=modelFor(course,fig)
        item.axis=[d.x,d.min,d.max,d.start,d.step,d.stops??d.marks??[],d.model,d.presets??[],d.atBuild??{}]
        for (const [build,values] of Object.entries(topic.moves)) {
          assert(+build>=Math.max(2,d.controlsFrom??0) && +build<=topic.builds.length)
          assert(values.length>=2 && values.some(x=>x!==values[0]))
        }
        assert(d.draw || fig==='plot','Missing scene for '+fig)
        const ticks=(d.max-d.min)/d.step
        assert(d.start>=d.min && d.start<=d.max && ticks>0 && Math.abs(ticks-Math.round(ticks))<1e-6)
        assert(d.x && d.model && (d.sceneOnly || d.y),'Missing label or axis')
        for (const x of [...(d.stops||[]),d.start,d.min,d.max,...Object.values(topic.moves).flat(),
          ...(d.pauseAt ?? []),...(d.presets ?? []).map(([v])=>v),...Object.values(d.atBuild ?? {})]) {
          assert(x>=d.min && x<=d.max && Math.abs((x-d.min)/d.step-Math.round((x-d.min)/d.step))<1e-5,
            'Inaccessible pause at '+x)
          for(let s=1;s<=topic.stages.length;s++)if(d.draw) assert(d.draw(x,d,s),'Empty scene for '+fig)
        }
        if (d.reading) for(const n of [d.min,d.start,d.max]) for(let s=1;s<=topic.builds.length;s++)checkText(d.reading(n,s))
        const points=d.discrete?ticks:Math.max(560,ticks)
        for(let j=0;j<=points;j++) {
          const x=+(d.min+(d.max-d.min)*j/points).toPrecision(12)
          for(const f of [d.fn,d.compare].filter(Boolean)) assert(Number.isFinite(f(x)),'Invalid graph value at '+x)
        }
      }
    }
    assert(summaryRow.adjustable>0)
    if(final){
      assert(summaryRow.routeChecks>0,'No question on the short route')
      assert(summaryRow.moves>0,'No stepped demonstration')
    }
    summary.push(summaryRow)
  } catch(error){failures.push(current+': '+String(error).slice(0,390))}
}
for(const f of failures) console.error(f)
if(failures.length) process.exitCode=1
if(options.includes('--catalog')) {
  // Index what is actually on the projector. Never insert the private
  // speaking notes, the answer key or the student transcript into search.
  const catalog=Object.fromEntries(summary.map(({course,title,route})=>[course,{
    title,route,topics:books[course].map(p=>[p.title,p.text.join(' ')]),
  }]))
  catalog['kin5-3']={title:reference.title,route:gauss.flatMap((p,i)=>p.period?[i+1]:[]),
    topics:gauss.map(p=>[p.title,''])}
  console.log(JSON.stringify(catalog))
}
else if(options.includes('--guide')) {
  // Instructor preparation index, separate from the student-facing directory.
  // Include prompts, timings and figure stops, without answer keys.
  const pageList=Object.fromEntries(summary.map(({course,title})=>[course,{
    title,pages:books[course].map((p,i)=>({
      title:p.title,slot:p.slot,cues:guides[course][i],moves:p.moves,axis:p.axis?.[0],
      quiz:p.questions?.length || 0,figure:!!p.figure,
    })),
  }]))
  if(!focus.length||focus.includes('kin5-3')) {
    pageList['kin5-3']={title:reference.title,pages:gauss.map((p,i)=>{
      const moves={}
      for(const [k] of p.builds.entries()) {
        const {enter}=motionFor(i+1,k+1)
        if(enter) moves[k+1]=enter
      }
      return {title:p.title,slot:p.period,cues:p.builds.map(([,q])=>q),moves,
        axis:motionFor(i+1,1).label,quiz:0,figure:true}
    })}
  }
  console.log(JSON.stringify(pageList))
}
else if(options.includes('--book')) console.log(JSON.stringify(books))
else if(options.includes('--json')) console.log(JSON.stringify(summary,null,2))
else {
  const total=k=>summary.reduce((s,d)=>s+d[k],0)
  console.log(summary.length+' lectures checked · '+total('pages')+' pages · '+total('steps')+' steps · '+
    total('figures')+' illustrated pages · '+total('adjustable')+' adjustable views · '+total('equations')+' display formulas · '+total('guide')+' guided prompts · '+total('moves')+' demonstrations · '+total('quiz')+' checks')
}
