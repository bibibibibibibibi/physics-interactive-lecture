// Run in the source tree. INQUIRY_VERIFY_PREVIEW=1 also verifies compiled
// figure paths, recorded speech and the pairings in the isolated HTTP build.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import katex from 'katex'
import { api } from './inquiry-data.mjs'
import {
  lessons, practice, prepare, snap, readings, setting, words, frameAt, get, previewData, previewRoot,
  introductions, specialPrompts, specialFeedback, reflections, thermalGuides, thermalCorrections,
  thermalQuestions, qualifications, additionalLineNotes, clarify, recordedLine, fullTopic,
  beforeCheck, checkOpenings, readingHints, studyAt, availableStudy, spokenCheck,
} from './inquiry-test-kit.mjs'

const site=process.env.INQUIRY_VERIFY_PREVIEW==='1'
const ids=Object.keys(lessons).sort()
const expected=[...[6,7,7,8,6,5].flatMap((n,i)=>Array.from({length:n},(_,j)=>'td-c0'+(i+1)+'-s0'+(j+1))),
  ...Array.from({length:8},(_,i)=>'sp'+(i+1))].sort()
const tx=new Set()
function formula(s){
  if(tx.has(s))return
  assert.ok(s.trim())
  katex.renderToString(s,{strict:'ignore',throwOnError:true})
  tx.add(s)
}
function inspect(s){
  assert.ok(typeof s==='string' && s.trim() && !/NaN|Infinity|undefined|\uFFFD/.test(s),s)
  const tokens=s.split('$')
  assert.equal(tokens.length%2,1,'不成对的数学标记 '+s)
  for(let i=1;i<tokens.length;i+=2) formula(tokens[i])
}
function quiz(item){
  inspect(item.q)
  assert.ok(Number.isInteger(item.answer)&&item.answer>=0&&item.answer<item.options.length)
  assert.equal(new Set(item.options).size,item.options.length)
  item.options.forEach(inspect)
  if(item.feedbackPerOption){
    assert.equal(item.options.length,item.feedbackPerOption.length)
    item.feedbackPerOption.forEach(inspect)
  }else inspect(item.explain)
}
const plans=JSON.parse(readFileSync(new URL('inquiry-figures.json',import.meta.url)))
test('only the specified 39 sections and 8 specials have inquiry material',()=>{
  assert.deepEqual(ids,expected)
  assert.deepEqual(Object.keys(introductions).sort(),ids)
  assert.equal(Object.keys(specialPrompts).length,168)
  assert.deepEqual(Object.keys(reflections).sort(),Object.keys(specialPrompts).sort())
  assert.equal(Object.keys(specialFeedback).length,35)
  assert.deepEqual(Object.keys(beforeCheck).sort(),Object.keys(specialFeedback).sort())
  assert.deepEqual(Object.keys(checkOpenings).sort(),Object.keys(specialFeedback).sort())
  assert.equal(new Set(Object.values(beforeCheck)).size,35)
  assert.equal(Object.keys(readingHints).length,67)
  assert.equal(Object.values(specialFeedback).flat().length,108)
  assert.equal(Object.keys(thermalGuides).length,68)
  assert.equal(Object.keys(thermalCorrections).length,7)
  for (const key of Object.keys(thermalCorrections))assert.ok(thermalGuides[key])
  assert.equal(Object.keys(plans).length,755)
  assert.ok(Object.values(plans).every(p=>/^[0-4]+$/.test(p)))
})

test('热学每个旧提问均按原步骤配对，保留答案，讲者提前一步得到下一问',()=>{
  const replaced=[]
  let count=0
  for(const id of ids.filter(id=>id.startsWith('td-'))){
    const source=site?previewData(id):get(id)
    const course=prepare(id,source)
    for(const [i,p] of source.slides.entries()){
      const key=id+'/'+p.id
      const old=p.bullets.filter(b=>b.qa[0]?.q.startsWith('怎样理解“'))
      const page=course.pages[i], next=course.recording.slides[i]
      assert.ok(next.bullets.every(b=>b.qa.every(v=>!v.q.startsWith('怎样理解“'))),key)
      if(!old.length)continue
      const row=thermalQuestions[key]
      assert.ok(row,key)
      assert.equal(new Set(row).size,4,key)
      row.forEach(inspect)
      assert.ok(row.slice(1).every(q=>q.endsWith('？')),key)
      assert.deepEqual(old.map(b=>p.elements[b.elIdx].step),[1,2,3],key)
      assert.deepEqual(next.studyPrompts.map(q=>q.question),row.slice(1),key)
      assert.equal(next.studyPrompts[0].start,p.t_start,key)
      assert.equal(next.studyPrompts[0].hint,row[0],key)
      assert.equal(page.prompt,row[1],key)
      assert.deepEqual(next.studyPrompts.map(q=>q.answer),old.map(b=>qualifications[key]?.revise(b.qa[0].a)??b.qa[0].a),key)
      for(const q of next.studyPrompts)inspect(q.answer)
      const topic=fullTopic(course,page,i)
      assert.deepEqual(topic.builds.slice(1,4).map(b=>b.slice(1)),next.studyPrompts.map(q=>[q.question,q.answer]),key)
      assert.ok(topic.builds.every(([,cue,point])=>cue!==point),key)
      assert.equal(topic.watch,row[0],key)
      count+=old.length
      replaced.push(key)
    }
  }
  assert.equal(count,2916)
  assert.equal(replaced.length,972)
  assert.deepEqual(replaced.sort(),Object.keys(thermalQuestions).sort())
})

test('补充条件随所选录音的对应句出现，原稿另存，时点不变',()=>{
  for(const key of new Set([...Object.keys(qualifications),...Object.keys(additionalLineNotes)])){
    const [id,n]=key.split('/')
    const raw=site?previewData(id):get(id)
    const source=raw.slides[Number(n)-1]
    const lines=prepare(id,raw).recording.subtitles.filter(s=>s.slide===source.id)
    if(qualifications[key])assert.notDeepEqual(clarify(id,source),source,key)
    const notes=new Map()
    for(const q of [qualifications[key],additionalLineNotes[key]].filter(Boolean)){
      const marked=lines.filter(s=>s.text.includes(q.match))
      assert.equal(marked.length,1,key)
      assert.ok(!notes.has(marked[0]))
      notes.set(marked[0],q.note)
      assert.equal(recordedLine(id,source.id+1,marked[0].text),marked[0].text,key)
    }
    for(const s of lines)assert.equal(recordedLine(id,s.slide,s.text), (notes.get(s)??'')+s.text,key)
  }
})

test('学生和投影的可见段落按整句校订，旧课件的软换行不截断改写',()=>{
  let lines=0
  for(const [key,rule] of Object.entries(qualifications)){
    const [id,n]=key.split('/')
    const raw=site?previewData(id):get(id)
    const source=raw.slides[Number(n)-1]
    const course=prepare(id,raw)
    const actual=course.pages[Number(n)-1].source
    const student=course.recording.slides[Number(n)-1]
    for(const [i,e] of source.elements.entries()){
      const expected=rule.revise(words(e))
      if(expected===words(e))continue
      inspect(expected)
      assert.equal(words(actual.elements[i]),expected,key+' 课堂元素 '+i)
      assert.equal(words(student.elements[i]),expected,key+' 学生端 '+i)
      if(e.softWrap && e.paras?.length>1)lines++
    }
  }
  assert.ok(lines>=19)
})

test('在随堂题前查字幕、提问或回看，不提供待答题解和后续步骤',()=>{
  let stops=0, count=0
  for(const id of ids){
    const data=prepare(id,site?previewData(id):get(id)).recording
    for(const p of data.slides){
      const prompts=p.studyPrompts
      if(p.id>1)count+=prompts.length
      for(const [j,hint] of p.checkHints.entries()){
        inspect(hint)
        const {t}=p.interactions[j]
        const at=t-.08
        const {items,waiting}=studyAt(p,at,{})
        assert.equal(items.length,1)
        if(!prompts[0].followUp){
          assert.ok(waiting)
          assert.equal(items[0].answer,hint)
          assert.ok(!prompts.some(q=>q.answer===hint))
        }
        const result=availableStudy(data,at,{})
        assert.ok(result.rows.every(v=>v.page<=p.id))
        assert.ok(result.lecture.slides.every(s=>!s.bullets.length))
        assert.deepEqual(result.rows.filter(v=>v.page===p.id).map(v=>v.a),[items[0].hint])
        const done=Object.fromEntries(p.interactions.map(q=>[p.id+':'+q.t,true]))
        const after=studyAt(p,p.t_end-.001,done)
        assert.equal(after.waiting,false)
        assert.deepEqual(after.items,prompts)
        stops++
      }
    }
  }
  assert.equal(stops,75)
  assert.equal(count,3463)
})

test('专题设问逐句配对，作答后重听同一句应切换到该题的解释',{skip:!site},()=>{
  let cues=0
  for (const id of ids.filter(k=>k.startsWith('sp'))){
    const data=prepare(id,previewData(id)).recording
    for(const p of data.slides)for(const [i,start] of p.checkStarts.entries()){
      const q=p.interactions[i]
      assert.ok(start<q.t,id+'/'+p.id)
      const marked=data.subtitles.filter(s=>s.slide===p.id&&s.start>=start&&s.start<q.t)
      assert.ok(marked.length>0)
      for(const {start:t} of marked){
        const done={[p.id+':'+q.t]:true}
        assert.deepEqual(spokenCheck(p,t,{}),{question:q.q,reply:p.checkHints[i],done:false})
        assert.deepEqual(spokenCheck(p,t,done),{question:q.q,reply:q.explain,done:true})
        cues++
      }
    }
  }
  assert.equal(cues,76)
})

test('自主探究的检验题与课末迁移题分别作答，每种选择都有明确反馈',()=>{
  assert.deepEqual(Object.keys(practice).sort(),ids)
  const unique=new Set()
  for(const id of ids){
    const {setup,question,answer,options,reasons}=practice[id]
    const {predict,transfer}=lessons[id]
    inspect(setup)
    quiz({q:question,answer,options,feedbackPerOption:reasons})
    assert.ok(setup.endsWith('。')&&question.endsWith('？'),id)
    assert.equal(new Set([predict.question,transfer.question,question]).size,3,id)
    assert.notDeepEqual(options,transfer.options,id)
    assert.equal(new Set(reasons).size,3,id)
    for(const reason of reasons){
      assert.ok(!unique.has(reason),id+' '+reason)
      unique.add(reason)
    }
  }
  assert.equal(unique.size,141)
})

test('跨步讲解保留原时码，专题教师提纲逐步给出追问',async()=>{
  const {api}=await import('./inquiry-data.mjs')
  const seen=[]
  for(const id of ids.filter(k=>k.startsWith('sp'))){
    const c=prepare(id,site?previewData(id):get(id))
    for(const p of c.pages.slice(1)){
      const topic=fullTopic(c,p,p.source.id-1)
      const cues=c.recording.subtitles.filter(s=>s.slide===p.source.id)
      for(const [i,step] of p.steps.entries()){
        const [,cue,note]=topic.builds[i]
        assert.doesNotMatch(cue,/^0\d$/)
        if(p.steps.length<=1||cues.some(s=>s.start>=step.start-.02&&s.start<(p.steps[i+1]?.start??p.source.t_end)-.02))continue
        const key=p.key+'/'+step.id
        seen.push(key)
        assert.notEqual(note,p.teacher,key)
        assert.equal(note,api.oralChecks[key],key)
        assert.ok(note.length>18 && note.length<140,key)
      }
    }
  }
  assert.deepEqual(seen.sort(),Object.keys(api.oralChecks).sort())
})
test('教师短课回顾保留条件，两张变式页和片尾题使用同一个题干', async()=>{
  const {api}=await import('./inquiry-data.mjs')
  assert.deepEqual(Object.keys(api.recall).sort(),ids)
  for(const id of ids){
    const lesson=lessons[id]
    const course={id,lesson}
    inspect(api.recall[id])
    const [ask,explain]=[4,5].map(phase=>api.teachingCase(course,phase)[1][0][0])
    assert.equal(ask,explain,id)
    assert.equal(ask,api.focusTopic(course,{steps:[0]},4).checks[0].q,id)
    assert.ok(ask.endsWith(lesson.transfer.question))
    const [cue,note]=api.teachingCase(course,3)[1][0]
    assert.equal(cue,lesson.predict.question)
    assert.ok(note.includes(api.recall[id]))
  }
})

test('每个变式在学生端和备课端共用本题的第一步提示，作答前不给答案', async()=>{
  const {api}=await import('./inquiry-data.mjs')
  assert.deepEqual(Object.keys(api.exitHints).sort(),ids)
  assert.deepEqual(Object.keys(api.referenceCaption).sort(),ids)
  assert.equal(new Set(Object.values(api.exitHints)).size,ids.length)
  for(const id of ids){
    const hint=api.exitHints[id]
    inspect(api.referenceCaption[id])
    inspect(hint)
    assert.doesNotMatch(hint,/答案|正确选项|选[ ABCD]项|[✓✗$]/)
    const lesson=lessons[id]
    const course={id,lesson}
    const slides=prepare(id,site?previewData(id):get(id)).recording.slides
    const questions=slides.flatMap(s=>s.interactions)
    assert.deepEqual(questions.filter(q=>q.inquiryHint),[questions.at(-1)],id)
    const transfer=questions.at(-1)
    assert.equal(transfer.inquiryHint,hint,id)
    assert.equal(transfer.q,api.exitQuestion(id,lesson.transfer.question))
    assert.ok(![...transfer.options,...transfer.feedbackPerOption].includes(hint),id)
    const [quiz]=api.focusTopic(course,{steps:[0]},4).checks
    assert.equal(quiz.inquiryHint,hint,id)
    assert.ok(api.teachingCase(course,4)[1][0][1].includes(hint),id)
  }
})

const checks={pages:0,subs:0,steps:0,source:0,transfer:0,lab:0,figures:0,stages:0,options:0}
for (const id of ids) test(id+' • 检查仪表、讲稿、字幕、推导、图示与停顿',()=>{
  const {lab,predict,transfer,proof,...lesson}=lessons[id]
  assert.equal(lesson.pages[0],1)
  assert.equal(new Set(lesson.pages).size,6)
  for(const part of [lesson.topic,lesson.given,lesson.action,lesson.watch,lesson.fallback,lesson.revisit,...introductions[id]])inspect(part)
  assert.ok(predict.question!==transfer.question)
  for (const q of [predict,transfer]){
    quiz({q:q.question,answer:q.answer,options:q.options,feedbackPerOption:q.reasons})
    assert.equal(new Set(q.reasons).size,3)
  }
  assert.equal(proof.length,3)
  proof.forEach(([title,math,reason])=>{inspect(title);formula(math);inspect(reason)})
  const [lo,hi,step]=lab.range
  assert.ok(lo<hi&&step>0)
  assert.equal(new Set(lab.stops).size,3)
  assert.equal(new Set(lab.stops.map(x=>setting(lab,x))).size,3)
  for(const x of lab.stops){
    assert.ok(x>=lo&&x<=hi && Math.abs(snap(lab,x)-x)<1e-8)
    assert.equal(readings(lab,x).length,lab.outputs.length)
    readings(lab,x).forEach(inspect)
    formula(lab.check(x))
  }
  const raw=get(id), data=site?previewData(id):raw
  const original=JSON.stringify(data)
  const c=prepare(id,data)
  assert.equal(JSON.stringify(data),original,'源稿不得被原地修改')
  assert.equal(c.pages.length,raw.slides.length)
  assert.equal(c.recording.showTeacher,false)
  assert.deepEqual(data.subtitles.map(s=>[s.slide,s.text]),raw.subtitles.map(s=>[s.slide,s.text]))
  const expectedLines={}
  if(site){
    const manifest=JSON.parse(readFileSync(new URL('./inquiry-pronunciation.json',import.meta.url)))
    for(const {cue,replace} of manifest[id]?.fixes??[]){
      if(!replace)continue
      const t=expectedLines[cue]??raw.subtitles[cue-1].text
      assert.equal(t.split(replace[0]).length,2)
      expectedLines[cue]=t.replace(...replace)
    }
  }
  assert.deepEqual(data.inquiryLines??{},expectedLines)
  assert.deepEqual(c.recording.subtitles,data.subtitles.map((s,i)=>({...s,text:expectedLines[i+1]??s.text})))
  checks.subs+=data.subtitles.length
  checks.pages+=c.pages.length
  const base=resolve(previewRoot,'weblec',id)
  if(site){
    const edits=JSON.parse(readFileSync(resolve(previewRoot,'../evidence/pronunciation.json')))[id]
    const planned=JSON.parse(readFileSync(new URL('./inquiry-pronunciation.json',import.meta.url)))[id]
    assert.deepEqual(edits?.fixes,planned?.fixes,id)
    assert.equal(data.inquiryTake,edits?.pcm,id)
    if(edits){
      const file=resolve(previewRoot,'weblec',edits.file)
      if(edits.flac){
        assert.match(id,/^sp[2-6]$/)
        const asset=ext=>readFileSync(new URL('../series-media/'+id+ext,import.meta.url))
        const clock=JSON.parse(asset('.json'))
        assert.equal(createHash('sha256').update(asset('.flac')).digest('hex'),clock.flac)
        assert.equal(edits.flac,clock.flac)
        assert.equal(edits.pcm,clock.pcm)
        assert.deepEqual(data.subtitles.map(s=>[s.start,s.end]),clock.subtitles)
      }else{
        const source=resolve(base,/^sp[2-6]$/.test(id)?'inquiry/audio.wav':'audio.mp3')
        assert.equal(createHash('sha256').update(readFileSync(source)).digest('hex'),edits.recording)
        assert.ok(edits.changed_samples>0)
      }
      const wav=readFileSync(file)
      assert.equal(wav.toString('ascii',0,4),'RIFF')
      assert.equal(wav.readUInt32LE(24),24000)
      assert.equal(wav.readUInt16LE(22),1)
      assert.equal(wav.readUInt16LE(34),16)
      assert.equal((wav.length-44)/2,edits.samples)
      assert.ok(Math.abs(edits.samples/24000-data.duration)<.1)
      assert.equal(createHash('sha256').update(wav.subarray(44)).digest('hex'),data.inquiryTake)
      assert.ok(edits.fixes.length>0)
      let start=0
      for(const {cue,page,target:[lo,hi]} of edits.fixes){
        const line=data.subtitles[cue-1]
        assert.equal(line.slide,page)
        assert.ok(lo>=line.start && lo>=start && lo<hi && hi<=line.end)
        start=hi
      }
    }
  }
  if (site && /^sp[2-6]$/.test(id)){
    const manifest=JSON.parse(readFileSync(resolve(previewRoot,'../evidence/recordings.json')))[id]
    const wav=readFileSync(resolve(base,manifest.flac?'inquiry/pronunciation.wav':'inquiry/audio.wav'))
    assert.equal(wav.toString('ascii',0,4),'RIFF')
    assert.equal(wav.readUInt32LE(24),24000)
    assert.equal(wav.readUInt16LE(22),1)
    assert.equal(wav.readUInt16LE(34),16)
    assert.equal((wav.length-44)/48000,data.duration)
    assert.equal(createHash('sha256').update(wav.subarray(44)).digest('hex'),manifest.pcm)
  }
  for (const [i,page] of c.pages.entries()){
    const p=page.source,src=raw.slides[i],key=id+'/'+(i+1)
    assert.equal(p.id,i+1)
    assert.equal(page.key,key)
    assert.ok(p.t_start>=0 && p.t_end>p.t_start && p.t_end<=data.duration+.01)
    if(i)assert.ok(p.t_start>=c.pages[i-1].source.t_end-.003)
    const captions=data.subtitles.filter(s=>s.slide===p.id)
    assert.ok(captions.length,key)
    for (const [j,line] of captions.entries()){
      assert.ok(line.start>=p.t_start-.011&&line.end<=p.t_end+.011&&line.end>line.start,key)
      if(j)assert.ok(line.start>=captions[j-1].end-.011,key)
      assert.ok(line.text.trim())
    }
    const study=c.recording.slides[i].studyPrompts
    assert.ok(study.length,key)
    inspect(study[0].hint)
    if(i)assert.equal(study[0].start,p.t_start,key)
    study.forEach((entry,j)=>{
      assert.ok(entry.start>=p.t_start&&entry.start<p.t_end,key)
      if(j)assert.ok(entry.start>=study[j-1].start,key)
    })
    if (i && id.startsWith('sp')) {
      assert.equal(page.prompt,specialPrompts[key])
      assert.ok(/[？?]$/.test(page.prompt))
      inspect(page.prompt)
      const first=study[0]
      assert.equal(first.start,p.t_start)
      if(study[1])assert.ok(study[1].start>p.t_start+.1,key)
      assert.equal(first.question,page.prompt)
      assert.deepEqual([first.hint,first.answer],reflections[key])
      inspect(first.hint)
      inspect(first.answer)
      assert.notEqual(first.hint,first.answer)
      if(['sp1/12','sp1/17','sp2/19','sp2/21','sp3/25','sp4/23','sp5/22','sp5/23','sp6/22','sp7/23','sp8/22'].includes(key)){
        assert.equal(study.length,1,key)
        assert.equal(first.followUp,true)
        const task=page.lines.map(words).join(' ')
        if(key==='sp1/17')assert.match(task,/先写清系统、守恒条件和能量来源。.*相对地面的瞬时速度/)
        if(key==='sp7/23')assert.match(task,/砖面温度与空气露点.*第 8 页.*第 10、15 页.*共存平台和两段亚稳分支/)
        assert.ok(c.recording.slides[i].bullets.every(b=>!b.qa.length))
        assert.ok(c.recording.slides[i].elements.every(e=>!e.qa?.length))
        assert.ok(page.source.bullets.every(b=>!b.qa.length&&!b.hotspot))
        assert.ok(page.source.elements.every(e=>!e.qa?.length&&!e.hotspot))
        assert.ok(!page.lines.some(e=>/将3轮对话记录|交讨论记录|与AI助教完成不少于3轮/.test(words(e))),key)
      }else assert.ok(!first.followUp)
    }
    assert.equal(page.steps[0].start,p.t_start)
    checks.steps+=page.steps.length
    for (const [j,step] of page.steps.entries()){
      assert.equal(frameAt(page,step.start),j,key)
      if(j)assert.ok(step.start>page.steps[j-1].start&&step.id>page.steps[j-1].id)
      assert.ok(step.start<p.t_end)
      assert.ok(step.label.trim()&&!/答案|正确/.test(step.label))
    }
    const originalMath=src.elements.filter(e=>e.tex).map(e=>e.tex)
    const shownMath=page.lines.filter(e=>e.tex).map(e=>e.tex)
    if(key==='td-c06-s01/26'){
      // Include both temperatures in the comparison, with the same SI units.
      assert.equal(shownMath.length,3)
      assert.equal(shownMath[0],originalMath[0])
      assert.equal(shownMath[2],originalMath[2])
      for(const [i,ps] of [8,2].entries()){
        // 300 pm squared per ps. Scale before rounding the exact 1.875.
        const value=(300**2/(6*ps*1000)).toFixed(2)
        const row=shownMath[1].split('\\\\')[i]
        assert.ok(row.includes(ps+'\\,\\mathrm{ps}')&&row.includes('D_'+(i+1)))
        assert.ok(row.includes(value+'\\times10^{-9}\\,\\mathrm{m^2/s}'))
      }
    }else assert.deepEqual(shownMath,originalMath)
    for (const e of page.lines){
      if(e.tex)formula(e.tex)
      if(words(e))inspect(words(e))
      for(const r of e.rows??[])for(const value of r)if(value.trim())inspect(value)
    }
    const labFrame = page.media.find(e=>e.src?.includes('experiment-3d.html')||e.src==='figure.html?kind=lab')
    if(labFrame){
      assert.equal(thermalGuides[key]?.length,3,key)
      thermalGuides[key].forEach(inspect)
      checks.lab++
    }
    assert.equal(page.media.length,src.elements.filter(e=>['html','img','video'].includes(e.type)).length)
    for (const media of page.media){
      const local=media.src.split('?')[0]
      if(site&&local)assert.ok(existsSync(resolve(base,local)),key+' '+local)
      if (!i||!local.endsWith('.svg')) continue
      checks.figures++
      for(const step of page.steps){
        checks.stages++
        if(site)assert.ok(existsSync(resolve(base,'inquiry',`p${p.id}-${step.id}-${local}`)),key+' step '+step.id)
      }
    }
    const q=c.recording.slides[i].interactions, old=src.interactions??[]
    const isLast=i===c.pages.length-1
    assert.equal(q.length,old.length+Number(isLast),key)
    checks.source+=old.length
    checks.transfer+=Number(isLast)
    q.forEach((item,j)=>{
      quiz(item)
      checks.options+=item.options.length
      assert.ok(item.t>p.t_start && item.t<p.t_end,key)
      if(j)assert.ok(item.t>q[j-1].t)
      assert.equal(new Set(item.feedbackPerOption).size,item.options.length,key)
      if(item.explain)inspect(item.explain)
      if(j<old.length && id.startsWith('sp')){
        const original=old[j]
        const term=key+(j?'/'+(j+1):'')
        assert.deepEqual(item.feedbackPerOption,specialFeedback[term])
        assert.deepEqual(item.options,original.options,key)
        assert.equal(item.answer,original.answer,key)
        if(key==='sp8/17')assert.match(item.q,/120°/)
        else if(key==='sp8/20'){
          assert.match(item.q,/非零调制/)
          assert.match(item.explain,/光子的波长位移/)
        }else assert.equal(item.q,original.q,key)
        if(key!=='sp8/20')assert.equal(item.explain,original.explain,key)
      }
      else if(key==='td-c04-s04/1'&&j===0){
        assert.match(item.q,/取全部气体为系统.*气体与器壁不传热.*忽略开阀功/)
        assert.deepEqual({...item,q:old[j].q},old[j])
      }
      else if (j<old.length)assert.deepEqual({...item,t:0},{...old[j],t:0},key)
      else{
        assert.ok(item.t>captions.at(-1).end,key)
        assert.equal(item.answer,transfer.answer)
        assert.ok(item.q.endsWith(transfer.question))
        assert.deepEqual(item.feedbackPerOption,transfer.reasons)
      }
    })
  }
})
test('coverage across both menus',()=>{
  assert.deepEqual(checks,{pages:1254,subs:6712,steps:site?5842:5838,source:74,transfer:47,lab:68,
    figures:778,stages:3868,options:366})
})

test('九个课本延伸实验只调整对应页的装置，原实验设置和预设不变',async()=>{
  const {bookStations,stationFor,withBookStation}=api
  assert.equal(Object.keys(bookStations).length,9)
  const content=site?JSON.parse(readFileSync(resolve(previewRoot,'thermodynamics/course.json'))):null
  for(const [key,plan] of Object.entries(bookStations)){
    const [id,page]=key.split('/')
    assert.ok(thermalQuestions[key]&&!thermalGuides[key],key)
    inspect(plan.summary)
    inspect(plan.task)
    const query=new URLSearchParams({from:'page',unit:id,page,lab:plan.lab})
    const current=await import('../public/labs/'+plan.lab+'.js')
    const rig=current.default
    const before=rig.controls.map(c=>c.value)
    const values=x=>Object.fromEntries(x.controls.map(c=>[c.key,c.value]))
    const trial=withBookStation(rig,query.toString())
    assert.deepEqual(values(trial),{...values(rig),...plan.values},key)
    assert.deepEqual(rig.controls.map(c=>c.value),before)
    assert.equal(trial.task,plan.task)
    assert.equal(trial.numericTask,plan.task)
    assert.equal(trial.presets,rig.presets)
    for(const c of trial.controls){
      if(c.options)assert.ok(c.options.some(o=>o.value===c.value),key+' '+c.key)
      else {
        assert.ok(c.min<=c.value&&c.value<=c.max,key+' '+c.key)
        const steps=(c.value-c.min)/c.step
        assert.ok(Math.abs(steps-Math.round(steps))<1e-8,key+' '+c.key)
      }
    }
    for(const update of [{from:'read'},{from:'class'},{from:'slides'},{from:'catalog'},{lab:'td-other'},{page:'999'},{unit:'td-c01-s01'}]){
      const changed=new URLSearchParams({...Object.fromEntries(query),...update})
      assert.equal(stationFor(rig.id,changed.toString()),undefined,key)
      assert.equal(withBookStation(rig,changed.toString()),rig,key)
    }
    if(content)assert.equal(content.lessons.find(l=>l.id===id).labCues[page],plan.task,key)
  }
})
