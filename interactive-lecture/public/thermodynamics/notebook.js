// Retests are separate from classroom votes and do not award course credit.
export const practiceKey=id=>'thermodynamics:practice:v1:'+id
export const periodKey=(week,number)=>'thermodynamics:work:v1:'+week+':'+number
// Week 9 poses two different questions about the same four pieces.
// Keep the student's initial guesses with the notes, apart from graded work.
export const chessQuestions=[
  ['按编号比较「左右左右」与「左左左左」','左右左右','左左左左'],
  ['只数左侧棋子，比较两枚与四枚','任意两枚在左','四枚都在左']
]
export function forecastText(guess){
  return chessQuestions.flatMap(([label,a,b],i)=>{
    const value=guess?.[i]
    const description=value==='a'?a+'更常见':value==='b'?b+'更常见':value==='equal'?'两者一样常见':''
    return description?[label+'　'+description]:[]
  }).join('\n')
}
// A setting and a calculated result can share a title (e.g. vapor fraction).
// Match the same quantity by its instrument key, including in earlier records.
export function measurementRows(records) {
  const key=m=>typeof m.key==='string'&&m.key?m.key:'label:'+m.label
  const titles=new Map(records.flatMap(r=>r.rows.map(m=>[key(m),m.label])))
  const columns=records.map(r=>new Map(r.rows.map(m=>[key(m),m.value])))
  return [...titles].map(([id,label])=>{
    const ambiguous=[...titles].some(([k,t])=>k!==id&&t===label)
    const prefix=ambiguous?(id.startsWith('setting:')?'设定 · ':id.startsWith('reading:')?'读数 · ':''):''
    return {label:prefix+label,values:columns.map(c=>c.get(id)??'—')}
  })
}

// Week 16 reuses a selected pair of simulated readings from the two-plate
// experiment. Compare tenths of a kelvin so a bound of ±0.8 K includes zero.
export function dewReport(records) {
  if(!Array.isArray(records)||records.length!==2)return null
  const plate=(t,dew)=>{
    const d=t-dew
    const delta=(d>0?'+':d<0?'−':'')+(Math.abs(d)/10).toFixed(1)
    return {t:t/10,delta,verdict:d< -8?'利于凝露':d>8?'未饱和':'需复测'}
  }
  const rounds=[]
  for(const r of records){
    if(!Number.isSafeInteger(r?.number)||r.number<1||!Array.isArray(r.rows))return null
    const [a,b,dew]=['a','b','dew'].map(key=>{
      const row=r.rows.find(m=>m?.key==='setting:'+key)
      const match=/^(\d{2}(?:\.\d)?)\s*℃$/.exec(row?.value)
      return match?Math.round(Number(match[1])*10):NaN
    })
    if(!(a>=100&&a<=260&&b>=100&&b<=260&&dew>=120&&dew<=240))return null
    rounds.push({number:r.number,dew:dew/10,a:plate(a,dew),b:plate(b,dew)})
  }
  const [first,last]=rounds
  const swapped=first.dew===last.dew && first.a.t!==first.b.t &&
    first.a.t===last.b.t && first.b.t===last.a.t
  const lines=rounds.map(({number,dew,a,b})=>
    `双板模拟 #${number}　露点 ${dew} ℃，甲 ${a.t} ℃（${a.delta} K），乙 ${b.t} ℃（${b.delta} K）`)
  return {rounds,swapped,lines}
}

const retryKey=id=>'thermodynamics:retry:v1:'+id
const correctionKey=(id,i)=>'thermodynamics:correction:v1:'+id+':'+i
export function read(key,fallback=null) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
export function save(key,value) {
  try { localStorage.setItem(key,JSON.stringify(value));return true } catch { return false }
}
export function download(name,text) {
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
const choice=i=>Number.isInteger(i)&&i>=0&&i<3
export function readPractice(id) {
  const saved=read(practiceKey(id))
  const answers=[]
  if(Array.isArray(saved?.answers))for(const a of saved.answers.slice(0,3)){
    if(!choice(a))break
    answers.push(a)
  }
  const complete=answers.length===3&&saved?.complete===true
  const at=complete?3:Math.min(Number.isInteger(saved?.at)&&saved.at>=0?saved.at:answers.length,answers.length,2)
  return {answers,complete,at,score:complete&&Number.isInteger(saved?.score)?saved.score:0}
}
function wrong(id) {
  const entries=read(retryKey(id),[])
  return Array.from({length:3},(_,i)=>choice(entries?.[i])?entries[i]:null)
}
// Older self-checks only stored the last answers. Seed all three before
// a reset or first correction so that it cannot hide the other mistakes.
export function seedAttempts(id,keys) {
  const last=read(practiceKey(id))?.answers
  if(!Array.isArray(last)||read(retryKey(id))!==null)return
  save(retryKey(id),keys.map((key,i)=>choice(last[i])&&last[i]!==key?last[i]:null))
}
export function markAttempt(id,i,selected,correct) {
  if(!choice(i)||!choice(selected))return
  const list=wrong(id)
  list[i]=selected===correct?null:selected
  return save(retryKey(id),list)
}
export function recallQuestions(lessons) {
  return lessons.flatMap(l=>{
    seedAttempts(l.id,l.quiz.map(q=>q[2]))
    const errors=wrong(l.id)
    return l.quiz.flatMap(([q,opts,key,why],i)=>{
      const value=errors[i]
      const note=read(correctionKey(l.id,i))
      if((value===null||value===key)&&!note)return []
      return [{l,i,q,opts,key,why,missed:value!==null&&value!==key,value,note:typeof note==='string'?note:''}]
    })
  })
}
export function notebook({calendar,lessons},main,{inline,escape,link,reading,weekLink}) {
  const corrections=recallQuestions(lessons)
  const remaining=corrections.filter(item=>item.missed)
  const notes=calendar.flatMap((w,i)=>w.periods.flatMap(p=>{
    const t=read(periodKey(i+1,p.number))
    const prediction=p.id==='td-c05-s05'?forecastText(t?.forecast):''
    const text=[typeof t?.text==='string'?t.text:'',prediction].filter(Boolean).join('\n')
    return text.trim()?[{week:i+1,...p,text}]:[]
  }))
  const done=lessons.filter(l=>readPractice(l.id).complete).length
  document.title='我的复习本 · 热力学'
  const remedial=({l,i,q,opts,key,why,value,note,missed},index)=>{
    const r=l.review[i]
    return `<section class="panel retry-question" data-entry="${index}">
      <div class="row"><small>${escape(l.title)}　/　第 ${i+1} 题</small><a href="${reading(l.id,r.page)}">第 ${r.page} 页推导 →</a></div>
      <p class="lead">${inline(q)}</p>
      <div class="retry-options">${missed?opts.map((o,j)=>`<button class="choice" data-answer="${j}">${'ABC'[j]}　${inline(o)}</button>`).join(''):'<p class="conclusion">已完成订正</p>'}</div>
      <div class="retry-feedback" role="status"></div>
      <details><summary>上次选择与解题依据</summary><p>${missed?'上次选择　'+inline(opts[value])+'<br>'+inline(r.hints[value]??''):''}
        正确选项　${inline(opts[key])}</p><p>${inline(why)}</p></details>
      <label>我的订正<textarea rows="2" placeholder="写下漏掉的条件、符号或单位。">${escape(note)}</textarea></label>
      <small class="write-status" role="status"></small></section>`
  }
  main.innerHTML=`<header class="unit-banner"><div class="ub-kicker">热力学　/　自主学习</div>
    <h1>我的复习本</h1><div>完成自测 ${done} / ${lessons.length} 讲　·　<span id="remaining">待复习 ${remaining.length} 题</span>　·　课堂笔记 ${notes.length} 节</div></header>
    <div class="actions">${link('?mode=plan','← 学习计划')}${link('#notes','课堂笔记')}<button id="save-book">导出复习本</button></div>
    <p class="info">仅记录本机的独立自测与课堂笔记。复测答对后从待复习中移出，保留文字订正和原自测分数。</p>
    <div id="retry-list">${remaining.length?remaining.map(remedial).join(''):'<div class="panel">目前没有待复习题。'+link('/?menu=thermodynamics&chapter=1','返回课程目录 →')+'</div>'}</div>
    <div id="reviewed">${corrections.filter(c=>!c.missed).map((c,i)=>remedial(c,i+remaining.length)).join('')}</div>
    <section class="panel" id="notes"><h2>课堂笔记</h2>
    ${notes.length?notes.map(p=>`<details class="note-entry"><summary>第 ${p.week} 周　第 ${p.number} 节　${escape(p.focus)}</summary><p class="saved-note">${escape(p.text)}</p>${link(weekLink(p.week,p.number),'返回讲义编辑 →')}</details>`).join(''):link(weekLink(1,7),'从第一周开始做记录 →')}</section>`
  const order=[...remaining,...corrections.filter(c=>!c.missed)]
  main.querySelectorAll('[data-entry]').forEach(card=>{
    const v=order[Number(card.dataset.entry)]
    const {l,i,key}=v
    card.querySelector('textarea').oninput=e=>{
      v.note=e.target.value
      const ok=save(correctionKey(l.id,i),v.note)
      card.querySelector('.write-status').textContent=ok?'已在本机保存':'无法保存，请导出复习本'
    }
    card.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
      const j=Number(b.dataset.answer)
      const ok=markAttempt(l.id,i,j,key)
      const correct=j===key
      v.missed=!correct
      b.classList.add(correct?'correct':'wrong')
      if(correct)card.querySelectorAll('[data-answer]').forEach(btn=>btn.disabled=true)
      else b.disabled=true
      card.querySelector('.retry-feedback').innerHTML=`<p class="conclusion">${inline(correct?'订正正确。'+v.why:l.review[i].hints[j])}${ok?'':'（未能在本机保存）'}</p>`
      main.querySelector('#remaining').textContent='待复习 '+order.filter(c=>c.missed).length+' 题'
    })
  })
  main.querySelector('#save-book').onclick=()=>{
    const lines=['热力学　我的复习本','已完成自测 '+done+' / '+lessons.length+' 讲','课堂笔记',
      ...notes.flatMap(p=>['第 '+p.week+' 周　第 '+p.number+' 节　'+p.focus,p.activity,p.board.problem,p.question,p.text]),
      '独立自测订正',...order.flatMap(v=>[v.l.title+'　'+(v.missed?'待复习':'已订正'),v.q,'解题依据　'+v.why,'我的订正　'+v.note])]
    download('thermodynamics-notes.txt',lines.join('\n\n'))
  }
}
