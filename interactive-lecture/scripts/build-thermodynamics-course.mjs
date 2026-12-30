// Build both projection modes, the course catalogue and the reader from one source.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { reviewFor } from '../../lecture_factory/courses_web/td-course/review.mjs'
import { fixedVisual, applicationLabels } from '../public/thermodynamics/td-c04-s06/graphs.js'
import { coreQuestions } from '../public/thermodynamics/td-c04-s06/quiz.js'
import { tutorialFor } from '../../lecture_factory/courses_web/td-course/tutorial.mjs'
import { derivationsFor } from '../../lecture_factory/courses_web/td-course/derivations.mjs'
import { boardsFor } from '../../lecture_factory/courses_web/td-course/boards.mjs'
import { meetings } from '../../lecture_factory/courses_web/td-course/meetings.mjs'
import katex from 'katex'
import { courseExperiments, experimentUrl } from '../public/labs/lab-experiments.js'
import { root, work, script, positions, metadata, chapterTitle, chapters, readChapter, sample, weeks, courseId } from './thermodynamics-source.mjs'
import { drawFigure, drawingKey } from './thermodynamics-figures.mjs'

const read = path => JSON.parse(readFileSync(resolve(root,path),'utf8'))
const save = (path, data) => writeFileSync(resolve(root,path), JSON.stringify(data) + '\n')
const round = v => Math.round(v*1000)/1000
const ink = '#111111', blue = '#0000CD', green = '#006f66'
const charWidth = ch => ch.charCodeAt(0) < 128 ? .59 : 1
const width = s => Array.from(s).reduce((w,ch)=>w+charWidth(ch),0)
function text(step,x,y,w,h,t,size,color=ink,b=false) {
  const lines = ['']
  for (const ch of t) {
    const line=lines.at(-1)
    if (width(line+ch)*size > w-size && !'。！？，、；）'.includes(ch)) lines.push(ch)
    else lines[lines.length-1]+=ch
  }
  return {type:'text',step,x,y,w,h,...(lines.length>1?{softWrap:true}:{}),paras:lines.map(t=>[{t,size,color,b}])}
}
function card(l) {
  const [[prediction,options,correct,why]]=l.quiz
  return {goal:l.goal,prerequisite:l.prior,page:1,prediction,options,correct,
    feedback:options.map((_,i)=>i===correct ? why : (l.review[0].hints?.[i]??'')+why),
    example:l.boards[0],examples:l.boards}
}
function deck(l, path) {
  // On another machine, recover cue boundaries from the checked-in WebLec.
  // Changed speech still fails the transcript check until its audio is rebuilt.
  const timings=resolve(work,l.id+'.json')
  const previous=existsSync(timings)?null:read(resolve(path,'weblec.json'))
  const timing=previous?previous.slides.map(s=>({
    start:s.t_start,end:s.t_end,segments:previous.subtitles.filter(t=>t.slide===s.id).map((t,step)=>({...t,step}))
  })):read(timings).pages
  assert.deepEqual(timing.map(p=>p.segments.map(s=>s.text)),script(l),'Regenerate narration for '+l.id)
  const oldPages=positions(l)
  const station=courseExperiments.find(a=>a.lesson===l.id)
  const instrument=station??courseExperiments.find(a=>a.also?.includes(l.id)&&l.c===3)
  const labPage=station?.page??(instrument?l.boards[0].page:0)
  const slides=timing.map(({start,end,segments},i)=>{
    const id=i+1, last=i===timing.length-1
    const [heading,lead,rows,conclusion,takeaway]=l.pages[i-1]??[]
    const slide={id,heading:i===0?'封面':last?'定量实验':heading,kind:i===0?'cover':last?'lab':'derivation',
      source:'第'+l.c+'章课件 '+l.range+' 页 · '+l.reference,narration:segments.map(s=>s.text).join(''),
      t_start:start,t_end:end,duration:round(end-start),elements:[],bullets:[],laser:[],stepTimes:{}}
    if (!i) {
      const {prediction:q,options,correct:answer,feedback:feedbackPerOption}=card(l)
      slide.interactions=[{type:'choice',t:round(segments.at(-1).end+.15),q,options,answer,feedbackPerOption}]
      return slide
    }
    const {elements,bullets,laser,stepTimes}=slide
    for(const s of segments.slice(1)) stepTimes[s.step]=s.start
    elements.push({...text(0,170,122,1580,76,slide.heading,55,ink,true),paperHeading:true})
    function note(el,label,q,a,step) {
      const cue=segments[step]
      laser.push({bullet:bullets.length,start:round(cue.start+.32),end:round(Math.min(cue.end-.12,cue.start+3.6))})
      bullets.push({elIdx:elements.indexOf(el),x:el.x+el.w/2,y:el.y+el.h,text:label,
        qa:[{q,a}],hotspot:true,important:step===3})
    }
    if(last){
      elements.push({type:'html',step:0,x:170,y:202,w:1580,h:678,
        src:'../../?thermal-plot='+l.id,label:l.explore.x+' 与 '+l.explore.y})
    }else{
      elements.push(text(0,170,212,1580,75,lead,Math.min(39,Math.floor(1510/width(lead)))))
      const unit=l.c*100+l.u
      const originalPage=oldPages?oldPages.indexOf(id):i
      const fig=drawFigure(unit,originalPage,heading)
      const variant=instrument?.stations?.find(([n])=>n===id)
      const arrangement=variant?.[1]
      if(variant)assert.ok(heading.startsWith('实验　'),l.id+' p.'+id+' moved')
      const live=(id===labPage || variant) && instrument
      let poster
      if(fig){
        const key=drawingKey(unit,originalPage,heading)
        const src='figure-'+(key.startsWith(unit+'.')?Number(key.split('.')[1])+1:'board-'+id)+'.svg'
        writeFileSync(resolve(path,src),fig)
        poster=src
        if(!live)elements.push({type:'img',step:0,x:170,y:306,w:672,h:535,src})
      }
      if(live){
        // Both projection modes reuse the actual instrument and numerical model.
        // Retain the static SVG for print, the textbook and teacher preparation.
        slide.kind='lab'
        elements.push({type:'html',step:0,x:170,y:306,w:672,h:535,poster,
          src:'../../labs/experiment-3d.html?lab='+live.id+'&embed=slide'+(arrangement?'&setup='+arrangement:''),label:'3D 实验 · '+live.title})
      }
      const visual=fig||live
      rows.forEach(([label,tex,why],j)=>{
        const step=j+1,y=304+j*188,x=visual?892:170
        const eq={type:'tex',step,x,y:y+53,w:visual?858:770,h:119,size:42,color:j===2?green:blue,tex}
        elements.push(text(step,x,y,eq.w,52,label,38,ink,true),eq)
        if(!visual) {
          const size=Math.max(29,Math.min(34,Math.floor(770/Math.ceil(width(why)/3+1))))
          elements.push(text(step,986,y+6,764,158,why,size,'#243956'))
        }
        note(eq,label,'怎样理解“'+label+'”？','$'+tex+'$。'+why,step)
      })
    }
    // The optional short line fits the green box. Keep the complete text in audio and reading mode.
    const summary=last?(l.explore.takeaway??l.explore.explain):(takeaway??conclusion)
    const font=Math.min(38,Math.floor(1500/width(summary)))
    const size=font<31?31:font
    const w=Math.min(1580,Math.max(850,Math.ceil(width(summary)*size)+108))
    const box={...text(last?1:4,(1920-w)/2,894,w,102,summary,size,green,true),type:'box',fill:'#CCFFCC',align:'center'}
    elements.push(box)
    if(last)note(box,'读图与检验',l.explore.question,l.explore.explain,1)
    return slide
  })
  const subtitles=timing.flatMap(({segments},i)=>segments.map(({start,end,text})=>({slide:i+1,start,end,text})))
  return {title:l.title,nav:l.title,logoScale:.67,footer:chapterTitle(l.c),theme:'wave',
    character:'aqiang',characters:[{id:'aqiang',name:'阿强'},{id:'professor',name:'博士讲师'},{id:'zhongshan',name:'中山装先生'}],
    duration:slides.at(-1).t_end,slides,subtitles}
}
// Functions in the author source are numeric, including local integration helpers.
function numeric(fn) {
  return fn.toString()
    .replace(/^v\s*=>\s*(?![\s\S]*\bv\b)/, '() => ')
    .replace(/const (\w+) = (?:\((\w+, \w+)\)|(\w+)) =>/g, (_,name,pair,single) =>
      'const '+name+' = ('+(pair || single).split(', ').map(p=>p+': number').join(', ')+') =>')
}
const lessons=[], models=[], cards={}, menu=[]
const dates=readFileSync(resolve(root,'../docs/thermodynamics-course-plan.md'),'utf8').split('\n')
const calendar=weeks.map((group,i)=>{
  const line=dates.find(row=>row.startsWith('| '+String(i+1).padStart(2,'0')+' · '))
  const [,date,topic,task]=line.split('|').map(s=>s.trim())
  const report=dates.find(row=>row.startsWith('| 第 '+(i+1)+' 周 |'))?.split('|').slice(2,4).map(s=>s.trim())
  return {date:date.split(' · ')[1],ids:group.map(courseId),topic:topic.split(' · ')[0].replaceAll('**',''),task,report}
})
for(let c=1;c<=6;c++) {
  const units=await readChapter(c)
  if(c===4){
    const special=read('src/lib/thermodynamics-card.json')
    units.splice(5,0,{...metadata(4,6),title:'第一定律对气体的应用',goal:special.goal,prior:special.prerequisite})
  }
  for(const lesson of units){
    const {id,u,week}=lesson
    const l={...lesson,title:c+'-'+u+' '+lesson.title}
    if(id!==sample){
      l.review=reviewFor(l)
      l.boards=boardsFor(l)
      assert.ok(l.boards.length,l.title)
    }
    const path=resolve(root,'public/weblec',id)
    const d=id===sample?read(resolve(path,'weblec.json')):deck(l,path)
    assert.equal(d.title,l.title)
    if(id!==sample){
      save(resolve(path,'weblec.json'),d)
      copyFileSync(resolve(root,'../lecture_factory/assets/logo_gewu.png'),resolve(path,'logo.png'))
      const {fn,compare,...fields}=l.explore
      delete fields.takeaway
      models.push('  '+JSON.stringify(id)+': { ...'+JSON.stringify(fields)+', fn: '+numeric(fn)+(compare?', compare: '+numeric(compare):'')+' },')
    }else{
      l.quiz=coreQuestions.map(q=>[q.prompt,q.choices,q.key,q.solution])
      l.review=coreQuestions.map(q=>({page:q.page+1,hints:q.feedback.map((h,i)=>i===q.key?null:h)}))
      l.pages=d.slides.slice(1).map(p=>[p.heading,'',p.elements.filter(e=>e.type==='tex').map(e=>[p.heading,e.tex,'']),''])
    }
    const derivations=derivationsFor(l)
    if (derivations.length) {
      l.derivations=derivations
      for (const d of derivations) for (const line of [d.setup,d.problem,...d.steps,d.conclusion,d.check]) checkMath(line)
    }
    const tutorial=tutorialFor(l)
    for(const item of tutorial)checkMath(item.a)
    const entry=id===sample?read('src/lib/thermodynamics-card.json'):card(l)
    cards[id]={...entry,tutorial,derivations:l.derivations}
    l.boards??=boardsFor(l)
    for(const b of l.boards)for(const field of [b.problem,...b.steps,b.conclusion])checkMath(field)
    const attached=courseExperiments.find(a=>a.lesson===id||a.id===id)
    const related=courseExperiments.find(a=>a.also?.includes(id))
    const lab=attached ?? related ??
      courseExperiments.find(a=>a.menu==='thermodynamics' && Number(a.section.split('.')[0])===c)
    const stats={count:d.slides.length,seconds:Math.round(d.duration),lab:lab.id,directLab:!!(attached||related),previous:positions(l),expanded:positions(l,'expanded')}
    const starts=d.slides.map(slide=>Math.round(slide.t_start))
    const figures=d.slides.slice(1).map(p=>{
      const image=p.elements.find(e=>e.type==='img')?.src??p.elements.find(e=>e.poster)?.poster
      if (image || id!==sample) return image??null
      // Week 6 draws its plots in the browser. Reuse the same paths on paper.
      const src=p.elements.find(e=>e.type==='html')?.src
      const kind=src && new URLSearchParams(src.split('?')[1]).get('kind')
      if (kind!=='heat' && !Object.hasOwn(applicationLabels,kind)) return null
      const file='figure-board-'+p.id+'.svg'
      const svg=fixedVisual(kind).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
      writeFileSync(resolve(path,file),svg)
      return file
    })
    lessons.push({...l,...stats,starts,figures})
    menu.push({id,c,u,week,title:l.title,...stats})
  }
}
function checkMath(field) {
  assert.ok(field && field.split('$').length%2===1,field)
  field.split('$').forEach((s,k)=>{if(k%2)katex.renderToString(s,{throwOnError:true,trust:false,strict:'ignore'})})
}
// Pause after the early calorimetry lesson and resume its proof in week 14.
// Optional readings stay in chapter mode. The weekly route follows the teaching calendar.
const extensions={
  207:['第十四周回看　把权重化成平均','第 14 周再看均分的统计证明'],
  403:['选读　两条反应路径的焓差','反应焓的路径独立性供选读'],
  405:['选读　用振动周期测热容比','振动周期、声速和干绝热递减率供选读'],
  407:['对照阅读　奥托循环','奥托与狄塞尔循环供对照阅读'],
  502:['选读　用微小循环求辐射能密度','辐射能密度的推导供选读'],
  604:['消元求出临界体积','临界参数代数推导供选读'],
  605:['复证　沿共存线同时微分','相界的自由能复证与定量应用供选读'],
}
function pacing(seconds,report,recap,unit){
  const explain=Math.ceil(seconds/60)
  const review=recap?Math.ceil(recap.seconds/60):0
  const talk=report?12:0
  // Reserve the lab and an independent check even on the longer derivation days.
  const available=45-explain-review-talk
  const extended=(unit>=401&&unit<=408)||(unit>=501&&unit<=506)||(unit>=601&&unit<=605)
  const board=unit===605 ? 5 : report ? Math.min(9,available-12) : extended ? Math.min(13,available-13) : 13
  const check=unit===605?5:report?7:extended?Math.min(9,available-board-7):9
  const activity=45-explain-review-talk-board-check
  assert.ok(activity>0 && board>0)
  return {explain,board,activity,talk,check,...(review?{review}:{})}
}
function equipartitionProof(){
  const id=courseId(207)
  const early=calendar[3].periods.find(p=>p.id===id)
  const l=lessons.find(s=>s.id===id)
  assert.equal(l.pages[early.last-1][0],extensions[207][0])
  return {id,first:early.last+1,last:l.count,seconds:l.seconds-l.starts[early.last],focus:'回看均分的统计证明'}
}
// Link the report to the comparison it actually uses. In weeks 4 and 11
// that is a different lesson from the one taught during the presentation.
function reportTool(week,n) {
  const slot=week.periods.find(p=>p.pace.talk)
  assert.ok(slot)
  const origin='&route=week&from=meeting&week='+n+'&period='+slot.number
  const activity={4:[106,'稀薄极限与数值比较','对照真实气体等温线'],11:[504,'实验对照　为什么同一个末态有两种总熵变','比较自由膨胀与可逆等温膨胀']}[n]
  if(activity){
    const [unit,title,label]=activity
    const id=courseId(unit),l=lessons.find(a=>a.id===id)
    const page=l.pages.findIndex(p=>p[0]===title)+2
    assert.ok(page>1,title)
    return {id,label,href:'/thermodynamics/index.html?mode=activity&id='+id+'&page='+page+origin}
  }
  const source=n===16?week.periods[0]:slot
  const lab=courseExperiments.find(a=>a.id===source.experiment)
  const station=lab.stations?.find(([,key])=>key===(source.setup??''))
  assert.ok(lab.lesson&&(!lab.stations||station))
  const label='3D 实验 · '+(station?.[2]??lab.title)
  return {label,href:experimentUrl(lab.id)+'&unit='+lab.lesson+'&page='+(station?.[0]??lab.page)+origin+(source.setup?'&setup='+source.setup:'')}
}
assert.equal(calendar.length,meetings.length)
calendar.forEach((week,i)=>{
  const periods=meetings[i]
  assert.equal(periods.length,week.ids.length?3:0)
  assert.deepEqual([...new Set(periods.map(p=>courseId(p[0])))],week.ids)
  week.periods=periods.map(([unit,heading,focus,activity,question,hint,answer],j)=>{
    const id=courseId(unit)
    const l=lessons.find(l=>l.id===id)
    const first=heading?l.pages.findIndex(p=>p[0]===heading)+2:1
    assert.ok(!heading || first>1,heading)
    const next=periods[j+1]
    const extension=extensions[unit] && next?.[0]!==unit ? extensions[unit] : null
    const last=next?.[0]===unit ? l.pages.findIndex(p=>p[0]===next[1])+1
      : extension ? l.pages.findIndex(p=>p[0]===extension[0])+1 : l.count
    assert.ok(first<=last && last<=l.count,focus)
    const seconds=(l.starts[last]??l.seconds)-l.starts[first-1]
    for(const field of [focus,activity,question,hint,answer])checkMath(field)
    const boards=l.boards.filter(b=>b.page>=first && b.page<=last)
    assert.equal(boards.length,1,focus)
    const recap=unit===206&&j===2 ? equipartitionProof() : undefined
    const pace=pacing(seconds,focus.includes('汇报'),recap,unit)
    // The pressure records and beam report are deliberately revisited
    // in different periods from their original lab. Week 14 uses both fields.
    const ownLab = (unit>=401 && unit<=408 && unit!==406) || (unit>=501 && unit<=506) || (unit>=601 && unit<=605)
    const experiment = ownLab ? l.lab : unit===206&&j===2 ? 'td-beam' : unit===205&&j===1 ? 'td-wall-pressure'
      : unit===206 ? 'td-field' : undefined
    const setup = unit===206&&j===1 ? 'rotor' : unit===401&&j===1 ? 'steps'
      : unit===402&&j===0 ? 'load' : unit===407&&j===0 ? 'rectangle'
      : unit===502&&j===2 ? 'pump' : unit===601 ? 'retention'
      : unit===602&&j===1 ? 'sphere' : unit===604 ? 'maxwell' : unit===605 ? 'melt' : undefined
    return {id,number:j+7,first,last,seconds,focus,activity,question,hint,answer,board:boards[0],pace,reportFirst:i===10&&j===0||undefined,experiment,setup,recap,extension:extension?.[1]}
  })
  if(week.report)week.reportTool=reportTool(week,i+1)
})
save('public/thermodynamics/course.json',{chapters,calendar,lessons})
save('public/thermodynamics/cards.json',cards)
const periods=calendar.flatMap((w,i)=>w.periods.map(({id,number,first,last,focus,recap})=>({week:i+1,id,number,first,last,focus,recap})))
save('src/lib/thermodynamics-units.json',{periods,titles:chapters.map((_,i)=>chapterTitle(i+1)),menu,order:weeks.flat().map(courseId),labs:courseExperiments.filter(l=>l.menu==='thermodynamics').map(({id,section,title})=>({id,section,title}))})
writeFileSync(resolve(root,'src/components/lecture/explorations/thermodynamics.ts'),
  "// Generated from lecture_factory/courses_web/td-course by build-thermodynamics-course.mjs.\nimport type { Exploration } from './types'\nexport const thermalCourse: Record<string, Exploration> = {\n"+models.join('\n')+'\n}\n')
console.log(menu.length,'lessons,',menu.reduce((n,r)=>n+r.count,0),'slides,',menu.reduce((n,r)=>n+r.seconds,0),'s')
