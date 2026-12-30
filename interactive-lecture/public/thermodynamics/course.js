import { courseExperiments, experimentUrl } from '../labs/lab-experiments.js'
import { pageTerms, reading } from './study-tools.js'
import { notebook, chessQuestions, forecastText, dewReport, measurementRows, practiceKey, periodKey, read, save, download, readPractice, markAttempt, seedAttempts } from './notebook.js'
import { studyFor, studyLink, studyKey, transportGroups } from './transport-study.js'
import { worksheet, proofSheet, paceText, keepUnits } from './worksheets.js'

const params = new URLSearchParams(location.search)
const main = document.getElementById('course')
const sample = 'td-c04-s06'
const route = params.get('route')==='week' && params.get('mode')!=='study' && !params.get('id')?.startsWith('td-c03-') ? '&route=week' : ''
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const formula = (tex, displayMode=false) => window.katex.renderToString(tex, {displayMode,trust:false,throwOnError:true,strict:'ignore'})
const inline = s => s.split('$').map((part,i)=>i%2 ? formula(part) : escape(keepUnits(part))).join('')
function pageFor(l) {
  const pos=read('physics-lecture-position:'+l.id)
  const mapping=[l.expanded,l.previous].find(p=>p&&p.length===pos?.total)
  const page=mapping ? mapping[pos.page-1] : pos?.page
  return Number.isInteger(page)&&page>0&&page<=l.count?page:1
}
const link = (url,name,cls='')=>`<a class="${cls}" href="${escape(url)}">${escape(name)}</a>`
const section = (content,id='')=>`<section class="panel" id="${id}">${content}</section>`
const tools = () => `<div class="actions">
  ${link('/learn/formulas.html?menu=thermodynamics','公式速查')}
  ${link('/learn/knowledge-map.html?menu=thermodynamics','知识图谱')}
  ${link('/labs/index.html?menu=thermodynamics','3D 实验')}</div>`
const lecture=(l,p,r=route)=>'/?course='+l.id+'&derive='+p+r
const slides=(l,p,r=route)=>'/slides.html?course='+l.id+'&page='+p+r
const guide=(l,r=route)=>reading(l.id,pageFor(l))+r+'#guide'
const quiz=(l,p)=>reading(l.id,p).replace('mode=read','mode=quiz')+route
const resume=(l,p,r=route)=>link(lecture(l,p,r),p>1?'继续第 '+p+' 页':'交互课堂','primary')
const weekLink = (week,period)=>'?mode=meeting&week='+week+'&route=week'+(period?'#period-'+period:'')
const minutes = sec=>Math.floor(sec/60)+' 分 '+String(sec%60).padStart(2,'0')+' 秒'
const labFor=l=>courseExperiments.find(a=>a.id===l.lab)
const labPreview=(lab,setup)=>'/labs/previews/'+lab.id+(setup?'-'+setup:'')+'.webp'
const storedRecords=(id,retained=false)=>{
  try {
    const saved=retained ? read('thermodynamics:measurements:v1:'+id) : JSON.parse(sessionStorage.getItem('gewu:lab-observations:v1:'+id))
    if(!Array.isArray(saved?.records))return []
    return saved.records.filter(r=>Number.isInteger(r?.number)&&Array.isArray(r?.rows)&&
      r.rows.every(m=>typeof m?.label==='string'&&typeof m.value==='string')).slice(-6)
  } catch {return []}
}
function sheets({calendar,lessons},week,chapter) {
  if(chapter===3)return studySheets(lessons.filter(l=>l.c===3))
  const pages=calendar.flatMap((w,i)=>week && week!==i+1 ? [] :
    w.periods.flatMap(p=>{
      const l=lessons.find(s=>s.id===p.id)
      return chapter && l.c!==chapter ? [] : [worksheet(i+1,p,l,inline)]
    }))
  return '<div class="sheet-set">'+pages.join('')+'</div>'
}
function boardExercise(l,p) {
  const r=l.c===3?'':'&route=week'
  const {page,problem,steps,conclusion}=p.board
  return `<div class="board-exercise"><div class="row"><h3>板书推演</h3>
    ${link(slides(l,page,r),'放映第 '+page+' 页 →')}</div><p>${inline(problem)}</p>
    <details><summary>逐步核对</summary><ol>${steps.map(s=>'<li>'+inline(s)+'</li>').join('')}</ol><p>${inline(conclusion)}</p>
    ${link(reading(l.id,page)+r+'#page-'+page,'看对应推导 →')}</details></div>`
}
function meeting(data,n){
  const w=data.calendar[n-1]
  if(!w?.periods.length)return plan(data)
  const notes=w.periods.map(({number})=>read(periodKey(n,number),{}))
  const rowFor=r=>measurementRows([r]).map(o=>o.label+' '+o.values[0]).join('　')
  const wallReview=i=>{
    const lab=courseExperiments.find(a=>a.id==='td-wall-pressure')
    const saved=records(lab,true)
    return saved?`${saved}<button data-insert="${i}" data-lab="${lab.id}" data-retained="yes">抄录第 3 周的两次读数</button>`:
      `<p class="info">在测压盒记录两个方向模型后，选“保留这组对照到第 13 周”。也可以${link(weekLink(3,7),'回看第 3 周笔记')}。</p>`
  }
  const heatReview=i=>{
    const lab=courseExperiments.find(a=>a.id==='td-equipartition')
    const saved=records(lab,true)
    const open=experimentUrl(lab.id)+'&unit='+lab.lesson+'&from=meeting&week=14&period=9&page='+lab.page+'&route=week'
    return `<h3>第 4 周量热记录</h3><p>从电热输入中扣除空容器吸热，求出每个分子的有效二次项数。回到统计证明，说明为什么两个转动项会使摩尔热容多出一个 R。</p>
      ${saved?saved+'<button data-insert="'+i+'" data-lab="'+lab.id+'" data-retained="yes">抄录第 4 周量热数据</button>':'<p class="info">记录两次测量后，选“保留这组量热数据到第 14 周”。</p>'}
      <div class="actions">${link(open,'重做量热实验')}${link(weekLink(4,7),'回看第 4 周笔记')}</div>`
  }
  const dewPair=n===16?dewReport(storedRecords('td-dew',true)):null
  function dewReview(i,l) {
    const lab=courseExperiments.find(a=>a.id==='td-dew')
    const open=experimentUrl(lab.id)+'&unit='+lab.lesson+'&from=meeting&week=16&period=9&page='+lab.page+'&route=week'
    const plate=({t,delta,verdict})=>`<td>${t} ℃<br>${delta} K<br>${verdict}</td>`
    const show=location.hash==='#dew-report'||(dewPair&&location.hash==='#period-9')
    return `<details class="lesson-part" id="dew-report"${show?' open':''}>
      <summary>第五次小组汇报 · 双板凝露对照</summary>
      <p>在第 7 节的双板实验中选「汇报示例」，记录一次。点「交换板温」再记录一次，选「保存这两次读数到第六章讲义」。</p>
      <div class="actions">${link(open,'打开双板实验')}${link(slides(l,21,'&route=week'),'放映汇报页')}</div>
      ${dewPair?`<div class="records"><table>
        <caption>模拟读数 · 温差取板温减露点</caption>
        <thead><tr><th>次数</th><th>露点</th><th>甲板</th><th>乙板</th></tr></thead>
        <tbody>${dewPair.rounds.map(r=>`<tr><th scope="row">${r.number}</th><td>${r.dew} ℃</td>${plate(r.a)}${plate(r.b)}</tr>`).join('')}</tbody>
      </table></div>
      <p>${keepUnits('按示例取板温和露点的误差上界为 0.3 K 和 0.5 K。温差的绝对值不超过 0.8 K 时，区间包含零，需复测。')}</p>
      <p class="conclusion">${dewPair.swapped?'露点相同，两块板的温度已对调。比较两次判断，凝露条件是否跟着低温一侧移动？':'这两次读数未构成交换对照。保持露点不变，选两个不同的板温，再把它们对调。'}</p>
      <button data-insert="${i}" data-dew>抄录模拟读数与温差</button>`:'<p class="info">保存后，两次模拟读数和温差会显示在这里。</p>'}
      <p class="info">模拟只判断凝露条件。实测时请另记气温、露点、两处表温、首次可见水迹的时间与质量变化，注明数据来源。</p>
    </details>`
  }
  const chessForecast=forecast=>`<details class="lesson-part" id="forecast"><summary>四枚棋子 · 留下两次猜想</summary>
    <p>按编号依次抛四次公平硬币，各次相互独立。每次决定一枚棋子放在左边还是右边。比较下列两组情况。</p>
    ${chessQuestions.map(([label,a,b],j)=>`<label class="chess-pair">${label}<select data-guess="${j}">
      ${[['','先想一想'],['a',a+'更常见'],['b',b+'更常见'],['equal','两者一样常见']].map(([k,v])=>`<option value="${k}" ${forecast?.[j]===k?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}
    <small role="status" id="forecast-status">${forecastText(forecast)?'已在本机保存':'第 11 周再用枚举和抽样检验。'}</small></details>`
  const compareForecast=()=>{
    const text=forecastText(read(periodKey(9,9))?.forecast)
    return `<p class="info">${link(weekLink(9,9),'回看第 9 周的四枚棋子')}　学完本周的涨落和概率后，再用抽样检验枚举结果。</p>
      ${text?`<p class="saved-note"><b>第 9 周的猜想</b>\n${escape(text)}</p>`:''}`
  }
  const card=(period,i)=>{
    const {id,number,first,last,seconds,focus,activity,question,hint,answer}=period
    const l=data.lessons.find(item=>item.id===id)
    const lab=period.experiment ? courseExperiments.find(a=>a.id===period.experiment) : labFor(l)
    const attached = (lab.lesson??lab.id)===id && lab.page>=first && lab.page<=last || lab.also?.includes(id)
    const showLab=attached || period.experiment
    const suggested=n===14&&number!==9 || n===11&&number===7 || n===13&&number===8 ? null : relatedActivity(l)
    const res=notes[i]
    const readingUrl=reading(id,first)+'&route=week'
    const labUnit=period.experiment?lab.lesson??lab.id:id
    const selected=lab.stations?.find(([,key])=>key===(period.setup??''))
    const labPage=selected?.[0]??lab.page
    const labHref=experimentUrl(lab.id)+'&unit='+labUnit+'&from=meeting&week='+n+'&period='+number+'&page='+labPage+'&route=week'+(period.setup?'&setup='+period.setup:'')
    const revisit=n===13 && number===8

    const recap=period.recap
    const revisitLesson=recap && data.lessons.find(k=>k.id===recap.id)
    const earlier=revisitLesson?link(reading(recap.id,recap.first)+'&route=week','回看均分证明')+
      link(slides(revisitLesson,recap.first,'&route=week'),'放映均分证明')+
      link(lecture(revisitLesson,recap.first,'&route=week'),'听均分推导'):''
    const lastPage=n===6&&id===sample?'（前 11 页可复习）':''
    const staged=l.c>=4
    const available=staged?[]:storedRecords(lab.id)
    const retained=!staged&&!revisit&&storedRecords(lab.id,true).length
    const otherViews=lab.sharedReadings?lab.stations.filter(([p])=>p!==labPage&&p>=first&&p<=last).map(([p,k,title])=>
      link(experimentUrl(lab.id)+'&unit='+id+'&from=meeting&week='+n+'&period='+number+'&page='+p+'&route=week&setup='+(k||'main'),title+' · 第 '+p+' 页')).join(''):''
    const activities=staged?(lab.stations??[[lab.page,'','区间量热']]).filter(([p])=>p>=first&&p<=last):[]
    const experiments=activities.map(([p,setup,name])=>{
      const key=lab.id+(setup?':'+setup:'')
      const url=experimentUrl(lab.id)+'&unit='+id+'&from=meeting&week='+n+'&period='+number+'&page='+p+'&route=week'+(setup?'&setup='+setup:'')
      const current=storedRecords(key).length,kept=storedRecords(key,true).length
      return '<div class="actions">'+link(url,name+' · 第 '+p+' 页')+
        (current?'<button data-insert="'+i+'" data-station="'+name+'" data-lab="'+key+'">抄录最近 '+Math.min(2,current)+' 次读数</button>':'')+
        (kept?'<button data-insert="'+i+'" data-station="'+name+'" data-lab="'+key+'" data-retained="yes">抄录已存对照</button>':'')+'</div>'
    }).join('')
    function proofList(unit,start,end,caption='') {
      const proofs=unit.derivations?.filter(d=>d.page>=start&&d.page<=end)??[]
      if(!proofs.length)return ''
      return `<details class="lesson-part"><summary>${caption}逐步推导与验算 · ${proofs.length} 项</summary>
        <ol>${proofs.map(d=>'<li>'+link(reading(unit.id,d.page)+'&route=week#proof-'+d.page,d.problem)+'</li>').join('')}</ol>
        ${link(proofUrl(unit.u,null,unit.c),'本讲推导讲义 →')}</details>`
    }
    return `<section class="period panel" id="period-${number}">
      <div class="period-top"><span>第 ${number} 节</span><small>${escape(l.title)}　·　第 ${first}–${last} 页${lastPage}　·　讲解 ${minutes(seconds)}${recap?'　·　§2.7 第 '+recap.first+'–'+recap.last+' 页　'+minutes(recap.seconds):''}</small></div>
      <h2>${escape(focus)}</h2><p class="info timing">${paceText(period.pace,period.reportFirst)}</p><p>${inline(activity)}</p>
      <div class="actions">${link(lecture(l,first,'&route=week'),'交互课堂','primary')}${link(slides(l,first,'&route=week'),'分步放映')}${link(readingUrl,'课本')}
      ${showLab?link(labHref,revisit?'回看测压盒':'3D 实验'):''}${otherViews}${earlier}
      ${suggested?link('?mode=activity&id='+l.id+'&page='+first+'&route=week&from=meeting&period='+number,suggested[1]):''}</div>
      ${showLab?`<div class="lab-strip"><a href="${escape(labHref)}"><img src="${labPreview(lab,period.setup)}" alt="${escape(selected?.[2]??lab.title)}" loading="lazy"></a><div><b>${escape(selected?.[2]??lab.title)}</b>
        <p>${escape(selected?.[3]??lab.summary)}</p>${available.length?`<button data-insert="${i}" data-lab="${lab.id}">抄录最近 ${Math.min(2,available.length)} 次读数</button>`:''}
        ${retained?`<button data-insert="${i}" data-lab="${lab.id}" data-retained="yes">抄录已存对照</button>`:''}</div></div>`:''}
      ${n===13&&number===9?'<p class="info">'+link('?mode=study','从过面通量进入第三章自学 →')+'　自学另记，不占本周课时。</p>':''}
      ${revisit?wallReview(i):''}
      ${revisitLesson?heatReview(i):''}
      ${n===4&&id==='td-c02-s07'?'<p class="info">先记录氦气，再记录刚性氮分子。点击“保留这组量热数据到第 14 周”，推导均分公式时可调出这两次读数。</p>':''}
      ${period.extension?'<p class="info">'+link(reading(id,last+1)+'&route=week',period.extension+' →')+'</p>':''}
      ${id==='td-c05-s05'?'<p class="info">课末只留分组问题。'+link(reading(id,29)+'&route=week','四枚棋子的课前记录')+'　'+link(weekLink(11,9),'第 11 周再看 →')+'</p>'+chessForecast(res?.forecast):''}
      ${id==='td-c05-s06'?compareForecast():''}
      ${id==='td-c06-s05'?dewReview(i,l):''}
      ${experiments}
      ${proofList(l,first,last)}
      ${revisitLesson?proofList(revisitLesson,recap.first,recap.last,'均分证明 · '):''}
      ${boardExercise(l,period)}
      <div class="exercise"><h3>独立练习</h3><p>${inline(question)}</p>
      <label for="answer-${number}">我的推导和记录</label>
      <textarea id="answer-${number}" rows="4" data-index="${i}" placeholder="写下条件、列式、计算和判断依据。">${escape(res?.text??'')}</textarea>
      <div class="row"><small role="status" id="status-${number}">${res?.text?'已在本机保存':''}</small>
        <label><input type="checkbox" data-finish="${i}" ${res?.done?'checked':''}> 已核对本节</label></div>
      <details><summary>需要提示</summary><p>${inline(hint)}</p></details>
      <details class="solution"><summary>查看解题过程</summary><p>${inline(answer)}</p>
      ${link(quiz(l,first),'再做独立自测 →')}</details></div></section>`
  }
  const other=[...data.calendar.keys()].map(i=>i+1).filter(i=>data.calendar[i-1].periods.length)
  const pos=other.indexOf(n),prev=other[pos-1],next=other[pos+1]
  document.title='第 '+n+' 周课堂讲义 · 热力学'
  main.innerHTML=`<header class="unit-banner"><div class="ub-kicker">热力学　/　参考周历　/　周三第 7–9 节</div>
    <h1>第 ${n} 周课堂讲义</h1><div>${escape(w.topic)}</div><p>${inline(w.task)}</p></header>
    <div class="actions handout-nav">${link('?mode=plan#week-'+n,'← 学习计划')}${w.periods.map(p=>link('#period-'+p.number,'第 '+p.number+' 节')).join('')}<button id="print-work">打印讲义</button><button id="export-work">导出笔记</button></div>
    <p class="info handout-note">每节按 45 分钟示例分配，可按课堂情况调整。讲解时长另列音轨实长。笔记只保存在本机浏览器，换设备前请导出。</p>
    ${w.report?`<aside class="panel" id="group-report"><h2>${w.periods.some(p=>p.reportFirst)?'开场汇报':'小组汇报'}　${escape(w.report[0])}</h2>${escape(w.report[1])}
      <div class="actions">${link(w.reportTool.href,w.reportTool.label)}${link(n===16?'#dew-report':'#answer-'+w.periods.find(p=>p.pace.talk).number,'汇报记录 →')}</div></aside>`:''}
    ${w.periods.map(card).join('')}
    ${sheets(data,n)}
    <nav class="unit-nav">${prev?link(weekLink(prev),'← 第 '+prev+' 周'):''}${link('?mode=plan#week-'+n,'学习计划')}${next?link(weekLink(next),'第 '+next+' 周 →'):''}</nav>`
  main.classList.add('has-sheets')
  main.querySelector('#group-report a[href="#dew-report"]')?.addEventListener('click',()=>{
    main.querySelector('#dew-report').open=true
  })
  const fields=[...main.querySelectorAll('[data-index]')]
  const guesses=[...main.querySelectorAll('[data-guess]')]
  const predictionFor=p=>p.id==='td-c05-s05'?forecastText(guesses.map(el=>el.value)):
    p.id==='td-c05-s06'?forecastText(read(periodKey(9,9))?.forecast):''
  function sync(i,change) {
    const no=i+7, field=fields[i]
    const entry={text:field.value,done:main.querySelector('[data-finish="'+i+'"]').checked}
    const ink=main.querySelector('[data-sheet="'+no+'"]')
    const period=w.periods[i]
    if(period.id==='td-c05-s05')entry.forecast=guesses.map(el=>el.value)
    const prediction=predictionFor(period)
    ink.textContent=[entry.text,prediction&&'第 9 周猜想　'+prediction].filter(Boolean).join('\n')
    ink.classList.toggle('filled',!!ink.textContent)
    if(change){
      notes[i]=entry
      const ok=save(periodKey(n,no),entry)
      const message=ok?'已在本机保存':'浏览器禁止保存，请导出笔记'
      document.getElementById('status-'+no).textContent=message
      if(entry.forecast)document.getElementById('forecast-status').textContent=message
    }
  }
  fields.forEach((el,i)=>{
    sync(i,false)
    el.oninput=()=>sync(i,true)
    main.querySelector('[data-finish="'+i+'"]').onchange=()=>sync(i,true)
  })
  guesses.forEach(el=>el.onchange=()=>sync(w.periods.findIndex(p=>p.id==='td-c05-s05'),true))
  main.querySelectorAll('[data-insert]').forEach(button=>button.onclick=()=>{
    const i=Number(button.dataset.insert),field=fields[i]
    const lines=button.hasAttribute('data-dew')?dewPair.lines:
      storedRecords(button.dataset.lab,button.dataset.retained==='yes').slice(-2).map(r=>
        (button.dataset.station?button.dataset.station+'　':'')+'第 '+r.number+' 次　'+rowFor(r))
    const entries=lines.filter(t=>!field.value.includes(t))
    if(entries.length)field.value+=(field.value?'\n':'')+entries.join('\n')
    field.focus();field.selectionStart=field.selectionEnd=field.value.length;sync(i,true)
  })
  document.getElementById('print-work').onclick=printSheets
  document.getElementById('export-work').onclick=()=>{
    const content=['热力学　第 '+n+' 周课堂笔记',w.task,...w.periods.flatMap((p,i)=>[
      '第 '+p.number+' 节　'+p.focus,p.activity,...(predictionFor(p)?['第 9 周猜想',predictionFor(p)]:[]),'板书推演　'+p.board.problem,'独立练习　'+p.question,fields[i].value||'（未填写）',notes[i]?.done?'已核对':'待核对'])].join('\n\n')
    download('thermodynamics-week-'+String(n).padStart(2,'0')+'.txt',content)
  }
}


async function printSheets() {
  await Promise.all([...main.querySelectorAll('.work-sheet img')].map(img=>img.decode().catch(()=>{})))
  await document.fonts.ready
  window.print()
}
// The three optional groups do not write the attendance or scheduled-work keys.
function studySheets(items) {
  const pages=items.map(l=>{
    const task=studyFor(l)
    return worksheet(null,{...task,focus:l.title+'　'+labFor(l).title},l,inline,true)
  })
  return '<div class="sheet-set">'+pages.join('')+'</div>'
}

function studyReadings(l,task){
  const kept=storedRecords(l.lab,true), recent=storedRecords(l.lab)
  // Keep the same reference and last reading as the comparison panel.
  let reference
  if(!kept.length && recent.length>2){
    try { reference=JSON.parse(sessionStorage.getItem('gewu:lab-observations:v1:'+l.lab))?.reference } catch {}
  }
  const older=recent.slice(0,-1)
  const pair=kept.length?kept.slice(-2):older.length?
    [older.find(r=>r.number===reference)??older[0],recent.at(-1)]:recent
  const value=(r,key)=>r.rows.find(row=>row.label===key)?.value??'—'
  const selected=task.keys.map(key=>[key,pair.map(record=>value(record,key))])
    .filter(([,v])=>v.some(x=>x!=='—'))
  if(!pair.length || !selected.length)return {
    markup:'<p class="info">在实验台点击“记录读数与画面”。记录两次后可选择保存到第三章自学，本机只保存对照数值。</p>', lines:[], cells:[],
  }
  const render=rows=>rows.map(([key,values])=>'<tr><th>'+escape(key)+'</th>'+values.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')
  const table=`<div class="records"><table><caption>${kept.length?'本机保存的对照':'本次实验记录'}</caption>
    <thead><tr><th>测量量</th>${pair.map(a=>'<th>第 '+a.number+' 次</th>').join('')}</tr></thead><tbody>${render(selected)}</tbody></table></div>`
  return {markup:table+'<button type="button" data-copy="'+l.u+'">把读数写入笔记</button>',
    cells:pair.map(r=>task.measures.map((keys,col)=>(col===0?'第 '+r.number+' 次 · ':'')+keys.map(k=>value(r,k)).join('，'))),
    lines:pair.map((a,i)=>'第 '+a.number+' 次　'+selected.map(([key,values])=>key+' '+values[i]).join('　'))}
}

const proofUrl=(unit,page,chapter)=>'?mode=worksheets'+(chapter?'&chapter='+chapter:'')+'&view=derivations'+(unit?'&unit='+unit:'')+
  (unit&&page?'#work-'+unit+'-'+page:'')

const proofText=s=>s.normalize('NFKC').toLowerCase().replace(/[−–]/g,'-').replace(/[\s_{}^\u2061-\u2064]/g,'')
function proofHandout(data) {
  const requested=Number(params.get('chapter'))
  const chapter=data.chapters[requested-1]?requested:0
  const chapterName=c=>'第'+'一二三四五六'[c-1]+'章'
  const name=chapter?chapterName(chapter):'全课'
  const all=data.lessons.filter(l=>(!chapter||l.c===chapter) && l.derivations?.length)
  const unit=chapter && all.find(l=>l.u===Number(params.get('unit')))
  const lessons=unit?[unit]:all
  // Keep existing per-unit anchors. The combined handout includes identical
  // unit and page numbers in different chapters, so qualify those anchors.
  const items=lessons.flatMap(l=>l.derivations.map(d=>({
    l,d,anchor:'work-'+(chapter?'':l.c+'-')+l.u+'-'+d.page,
    search:[l.title,l.pages[d.page-2][0],pageTerms(l.pages[d.page-2][0]),d.problem,d.setup,...d.steps,d.conclusion,d.check].map(proofText).join(' '),
  })))
  const chapters=data.chapters.map((title,i)=>`<option value="${i+1}">${chapterName(i+1)}　${escape(title)}</option>`)
  const options=all.map(l=>`<option value="${l.u}">${escape(l.title)}　·　${l.derivations.length} 张</option>`)
  document.title='热力学 · '+(unit?unit.title:name)+' · 推导讲义'
  main.classList.add('has-sheets','show-sheets')
  main.innerHTML=`<div class="actions">
      ${!chapter?link('?mode=plan','← 学习计划'):unit && chapter===3?link(studyLink(unit.u),'← 分组自学'):link('/?menu=thermodynamics&chapter='+chapter,'← '+name+'目录')}
      <select id="sheet-chapter" aria-label="推导章节"><option value="0">全课六章</option>${chapters.join('')}</select>
      ${chapter?'<select id="sheet-unit" aria-label="推导范围"><option value="0">'+name+'全部推导</option>'+options.join('')+'</select>':''}
      ${link('?mode=worksheets'+(chapter?'&chapter='+chapter:''),'实验记录讲义')}
    </div>
    <div class="actions proof-filter">
      <input type="search" id="proof-keyword" aria-label="搜索推导" placeholder="搜索推导、公式或讲次">
      <button class="primary" id="print-work"></button>
    </div>
    <p class="info" role="status" id="proof-count"></p>
    <nav class="proof-pages" aria-label="讲义目录"></nav>
    <div class="sheet-set">${items.map(({l,d,anchor},i)=>proofSheet(l,d,i,items.length,{inline,link,slides,reading,anchor})).join('')}</div>`
  const search=document.getElementById('proof-keyword')
  search.value=params.get('q')??''
  const query=()=>search.value.trim()?'&q='+encodeURIComponent(search.value.trim()):''
  const range=document.getElementById('sheet-chapter')
  range.value=String(chapter)
  range.onchange=()=>{location.href=proofUrl(null,null,Number(range.value))+query()}
  const select=document.getElementById('sheet-unit')
  if(select){
    select.value=String(unit?.u||0)
    select.onchange=()=>{location.href=proofUrl(Number(select.value),null,chapter)+query()}
  }
  const print=document.getElementById('print-work')
  const pages=[...main.querySelectorAll('.proof-sheet')]
  // Index the typeset symbols as well as TeX so a student can enter ΔU or λ.
  pages.forEach((page,i)=>{
    const math=[...page.querySelectorAll('.katex-mathml semantics > :first-child')]
    items[i].search+=' '+math.map(el=>proofText(el.textContent)).join(' ')
  })
  function filter(){
    const words=search.value.trim().split(/\s+/).map(proofText)
    const section=words.find(w=>/^\u00a7?[1-6][.-][1-8]$/.test(w))
    const code=section?.slice(-3).replace('-','.')
    const terms=words.filter(w=>w!==section)
    const shown=[],groups=new Map()
    items.forEach(({l,anchor,search},i)=>{
      const keep=(!code||code===l.c+'.'+l.u) && terms.every(w=>search.includes(w))
      const page=pages[i]
      page.hidden=!keep
      if(!keep)return
      shown.push(page)
      const label=chapter?l.title:chapterName(l.c)
      if(!groups.has(label))groups.set(label,link('#'+anchor,label))
    })
    shown.forEach((page,i)=>{page.querySelector('.sheet-top span:last-child').textContent=(i+1)+' / '+shown.length})
    main.querySelector('.proof-pages').innerHTML=[...groups.values()].join('')
    document.getElementById('proof-count').textContent=shown.length?
      '显示 '+shown.length+' / '+items.length+' 项。每项一张 A4，只打印当前结果。页码对应本讲课件。':'没有找到对应推导。可清空关键词或扩大章节范围。'
    print.disabled=!shown.length
    print.textContent='打印 '+shown.length+' 张推导讲义'
  }
  search.oninput=()=>{
    filter()
    history.replaceState(null,'',proofUrl(unit?.u,null,chapter)+query())
  }
  filter()
  print.onclick=printSheets
  if(location.hash)document.fonts.ready.then(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())
}

function derivationLinks(l) {
  if(!l.derivations?.length)return ''
  const pages=l.derivations.map(({page})=>link(reading(l.id,page)+route+'#proof-'+page,'第 '+page+' 页'))
  return '<div class="proof-pages">逐步推导'+pages.join('')+link(proofUrl(l.u,null,l.c),'本讲推导讲义')+'</div>'
}

function study({lessons},number) {
  const all=lessons.filter(l=>l.c===3)
  const group=transportGroups.find(g=>g.number===number)??transportGroups[0]
  const items=all.filter(l=>group.units.includes(l.u))
  const next=transportGroups[group.number]
  const notes=Object.fromEntries(all.map(l=>[l.u,read(studyKey(l.id),{})]))
  const readings={}
  function card(l) {
    const t=studyFor(l), lab=labFor(l),page=pageFor(l),note=notes[l.u]
    const url=experimentUrl(l.lab)+'&unit='+l.id+'&page='+lab.page+'&from=study'
    const samples=studyReadings(l,t)
    readings[l.u]=samples
    return `<section id="study-${l.u}" class="period panel">
      <div class="period-top"><span>${escape(l.title)}</span><small>${l.count} 页　·　讲解 ${minutes(l.seconds)}</small></div>
      <h2>${inline(t.prediction)}</h2>
      <div class="actions">${resume(l,page,'')}${link(slides(l,1,''),'分步放映') }${link(reading(l.id,2),'课本推导') }${link(guide(l,''),'导学')}</div>
      <details class="lesson-part"><summary>推导目录</summary><ol>${t.parts.map(p=>'<li>'+link(reading(l.id,p.start)+'#page-'+p.start,p.label+'　'+p.start+'–'+p.end+' 页')+'</li>').join('')}</ol>${derivationLinks(l)}</details>
      <div class="lab-strip"><a href="${escape(url)}"><img loading="lazy" src="/labs/previews/${l.lab}.webp" alt="${escape(lab.title)}"></a>
      <div><b>3D 实验　${escape(lab.title)}</b><p>${inline(t.activity)}</p><div class="links">${link(url,'打开实验台 →') }${l.u===7?link(url+'&setup=leak','从 10 Pa 开始 →'):''}</div></div></div>
      ${samples.markup}
      <details class="study-check"><summary>核对实验读数</summary><p>${inline(t.check)}</p></details>
      ${boardExercise(l,t)}
      <div class="exercise"><h3>独立练习</h3><p>${inline(t.question)}</p>
        <label for="answer-${l.u}">我的预测、读数与推导</label>
        <textarea rows="4" id="answer-${l.u}" placeholder="记下改变的参数、没有改变的条件和对应的观测值。">${escape(note.text??'')}</textarea>
        <div class="row"><small role="status" id="save-${l.u}">${note.text?'笔记已保存在本机':''}</small>
        <label><input type="checkbox" data-completed="${l.u}" ${note.done?'checked':''}> 已核对本单元</label></div>
        <details><summary>需要提示</summary><p>${inline(t.hint)}</p></details>
        <details class="solution"><summary>查看解题过程</summary><p>${inline(t.answer)}</p>${link(quiz(l,lab.page),'独立自测 →')}</details>
      </div>
    </section>`
  }
  document.title='第三章 · '+group.title+' · 热力学'
  main.classList.add('has-sheets','transport-study')
  main.innerHTML=`<header class="unit-banner"><div class="ub-kicker">热力学　/　第三章分组自学　/　第 ${group.number} 组</div>
    <h1>${group.title}</h1><div>${group.goal}</div></header>
    <nav class="actions handout-nav" aria-label="自学分组">${transportGroups.map(g=>link('?mode=study&group='+g.number,g.number+'　'+g.title,g===group?'primary':'')).join('')}</nav>
    <div class="progress-row"><span id="study-total"></span><progress max="7" aria-label="第三章自学进度"></progress>${link('/?menu=thermodynamics&chapter=3','第三章目录') }${link('?mode=plan#elective','学习计划')}</div>
    <p class="info handout-note">学完 2-5 后可开始。自学记录单列，不计入周课时或成绩。笔记保存在当前浏览器，换设备前请先导出。</p>
    <div class="actions handout-nav">${items.map(l=>link('#study-'+l.u,l.title)).join('')}
      <button id="print-work">打印本组讲义</button><button id="export-work">导出本组笔记</button>
      ${link('?mode=worksheets&chapter=3','全章空白讲义')}</div>
    ${items.map(card).join('')}
    <section class="panel"><h2>本组小结</h2><p>${group.conclusion}</p>
    <div class="actions">${next?link('?mode=study&group='+next.number,'下一组　'+next.title+' →','primary'):link('/?menu=thermodynamics&chapter=4','进入第四章 →','primary')}
      ${link(reading('td-c02-s05',1)+'#guide','回看 2-5') }${link('?mode=plan#week-13','回到第 13 周')}</div></section>
    ${studySheets(items)}`
  function progress(){
    const total=all.filter(l=>notes[l.u].done).length
    main.querySelector('progress').value=total
    document.getElementById('study-total').textContent='已核对 '+total+' / 7 个自学单元'
  }
  for(const l of items) {
    const field=document.getElementById('answer-'+l.u)
    const done=main.querySelector('[data-completed="'+l.u+'"]')
    const ink=main.querySelector('[data-sheet="'+l.id+'"]')
    const rows=ink.closest('.work-sheet').querySelectorAll('tbody tr')
    readings[l.u].cells.forEach((row,i)=>row.forEach((value,j)=>{rows[i].cells[j].textContent=value}))
    const sync=(changed=true)=>{
      const note=notes[l.u]={text:field.value,done:done.checked}
      if(changed)document.getElementById('save-'+l.u).textContent=save(studyKey(l.id),note)?'已保存在本机':'本机无法保存，请导出笔记'
      ink.textContent=note.text
      ink.classList.toggle('filled',!!note.text)
      progress()
    }
    field.oninput=done.onchange=()=>sync()
    const copy=main.querySelector('[data-copy="'+l.u+'"]')
    if(copy)copy.onclick=()=>{
      const additions=readings[l.u].lines.filter(line=>!field.value.includes(line))
      if(additions.length)field.value+=(field.value?'\n':'')+additions.join('\n')
      field.focus()
      sync()
    }
    sync(false)
  }
  document.getElementById('print-work').onclick=printSheets
  document.getElementById('export-work').onclick=()=>{
    const content=[group.title+' · 第三章自学第 '+group.number+' 组',group.goal,...items.flatMap(l=>{
      const t=studyFor(l)
      return [l.title+(notes[l.u].done?'　已核对':''),t.prediction,t.activity,...readings[l.u].lines.filter(s=>!notes[l.u].text.includes(s)),
        '板书推演　'+t.board.problem,'独立练习　'+t.question,notes[l.u].text||'（尚未填写）']
    }),group.conclusion]
    download('thermodynamics-chapter-03-group-'+group.number+'.txt',content.join('\n\n'))
  }
  if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'}))
}


// Return to the assigned section even if chapter study has reached an
// optional proof, another week, or the introductory review in section 4.6.
function assignedPage(l,slots) {
  const saved=pageFor(l)
  if(!slots.length || slots.some(t=>saved>=t.first && saved<=t.last))return saved
  return slots[0].first
}
function plan({calendar,lessons}) {
  const progress=calendar.map((w,i)=>w.periods.filter(p=>read(periodKey(i+1,p.number))?.done).length)
  const total=progress.reduce((n,finished)=>n+finished,0)
  const next=calendar.findIndex((w,i)=>w.periods.length>progress[i])
  const todo=calendar[next]?.periods.find(p=>!read(periodKey(next+1,p.number))?.done)
  document.title='学习计划 · 热力学'
  const offline=document.documentElement.hasAttribute('data-thermal-slides')
    ? '<a href="./thermodynamics-slides.html" download="thermodynamics-slides.html" title="单文件，含全课幻灯片和 3D 实验，无需启动服务">下载离线放映</a>' : ''
  function row(l,week,review) {
    const slots=review?[review.recap]:week?week.filter(s=>s.id===l.id):[]
    const first=slots[0]?.first??1
    const r=week?'&route=week':''
    const p=assignedPage(l,slots)
    const result=readPractice(l.id)
    const label=review?'第 '+review.number+' 节内回看　':slots.length?'第 '+slots.map(t=>t.number).join('、')+' 节　':''
    const range=slots.length&&(first>1||slots.at(-1).last<l.count)?'第 '+first+'–'+slots.at(-1).last+' 页　':''
    const name=review?l.c+'–'+l.u+' '+review.recap.focus:l.title
    const goal=review?'调出第 4 周的量热记录，核对均分成立的条件。':l.goal
    return `<li><div class="row">${link(reading(l.id,p)+r+'#guide',name)}
      <div class="links">${link(lecture(l,p,r),p!==first?'继续第 '+p+' 页':'交互课堂')}${link(slides(l,p,r),'放映')}${link(reading(l.id,p)+r,'课本')}</div></div>
      <small>${label}${range}${escape(goal)}${result?.complete?'　·　最近自测 '+result.score+' / 3':''}</small></li>`
  }
  function reportCard({periods,report,reportTool},start) {
    if(!report||periods.some(p=>p.reportFirst)!==start)return ''
    return `<details class="preview-card"><summary>${start?'开场汇报':'小组汇报'}　${escape(report[0])}</summary><div class="pc-body">${escape(report[1])}<div class="actions">${link(reportTool.href,reportTool.label)}</div></div></details>`
  }
  main.innerHTML=`<header class="unit-banner"><div class="ub-kicker">热力学　/　按周上课</div><h1>学习计划</h1>
    <div>2024 年春季参考周历　·　16 周，15 次课　·　日期仅供备课参考</div></header>
    <div class="progress-row"><span>已核对 ${total} / 45 节</span><progress max="45" value="${total}" aria-label="已核对的课节"></progress>
      ${todo?link(weekLink(next+1,todo.number),'第 '+(next+1)+' 周 · '+todo.focus+' →'):link(weekLink(1),'从第 1 周回顾')}</div>
    <nav class="week-picker" aria-label="选择教学周">${calendar.map((_,i)=>link('#week-'+(i+1),String(i+1))).join('')}</nav>
    <nav class="week-picker week-resources" aria-label="学习资料">${link('#elective','第三章自学')}${link('?mode=worksheets','课堂讲义')}${link(proofUrl(),'推导讲义')}${link('?mode=notebook','我的复习本')}${offline}</nav>
    ${calendar.map(({ids,date,task,periods},i)=>`<section class="panel week ${ids.length?'':'holiday'}" id="week-${i+1}">
      <div><h2>第 ${i+1} 周</h2><small>${date}</small>${ids.length?`<a class="worksheet" href="${weekLink(i+1)}">课堂讲义 →</a><small>${progress[i]} / 3 已核对</small>`:''}</div>
      <div><p>${ids.length?'':'五一假期　'}${inline(task)}</p>
      ${reportCard(calendar[i],true)}
      <ol>${ids.map(id=>row(lessons.find(l=>l.id===id),periods)).join('')}
        ${periods.filter(t=>t.recap).map(t=>row(lessons.find(l=>l.id===t.recap.id),periods,t)).join('')}</ol>
      ${reportCard(calendar[i],false)}</div>
    </section>`).join('')}
    <section class="panel week" id="elective"><div><h2>第三章自学</h2><small>不计入周课时</small></div>
    <div><p>学完 2-5 后可开始。${lessons.filter(l=>l.c===3&&read(studyKey(l.id))?.done).length} / 7 个单元已核对，单独记录。</p>
    <div class="actions">${link('?mode=study','开始分组自学','primary')}${link('?mode=worksheets&chapter=3','第三章讲义')}</div>
    ${transportGroups.map(g=>`<h3>${link('?mode=study&group='+g.number,'第 '+g.number+' 组　'+g.title+' →')}</h3><ol>${lessons.filter(l=>l.c===3&&g.units.includes(l.u)).map(l=>row(l,false)).join('')}</ol>`).join('')}</div></section>${tools()}`
}

function records(lab,retained=false) {
  const rows=storedRecords(lab.id,retained)
  if(!rows.length)return ''
  const readings=measurementRows(rows)
  return `<div class="records"><table><caption>${retained?(lab.id==='td-wall-pressure'?'第 3 周 · 测压盒保存的读数':'本机保存的两次读数'):'本次实验记录'}</caption><thead><tr><th>量测</th>
    ${rows.map(r=>'<th>第 '+escape(r.number)+' 次</th>').join('')}</tr></thead>
    <tbody>${readings.map(({label,values})=>`<tr><th scope="row">${escape(label)}</th>${values.map(v=>'<td>'+escape(v)+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`
}
function relatedActivity(l) {
  const n=l.c*100+l.u
  if([201,202,203,204,205,206].includes(n))return ['distribution','速率区间与直方图']
  if(n>=302&&n<=307)return ['transport','输运与平均自由程']
  if([407,408,502].includes(n))return ['cycle','卡诺循环与制冷']
  if(n>=503&&n<=506)return ['entropy','同端点的熵变']
  if(n===106)return ['isotherm','真实气体等温线']
  if([604,605].includes(n))return ['coexistence','气液共存与相图']
}
function labPanel(l,p,isGuide) {
  const lab=labFor(l)
  const extra=relatedActivity(l)
  const href=experimentUrl(lab.id)+'&unit='+l.id+'&from='+(isGuide?'guide':'read')+'&page='+p+route
  // Readings from different setups have different units and controls.
  // Group them with their own launch link, as on the weekly handout.
  const stations=lab.stations?.length?lab.stations.map(([page,setup,name])=>{
    const key=lab.id+(setup?':'+setup:'')
    const latest=lab.sharedReadings?'':records({id:key}),kept=lab.sharedReadings?'':records({id:key},true)
    const saved=(title,table)=>table?`<details class="lesson-part"><summary>${escape(name)} · ${title}</summary>${table}</details>`:''
    return `<div class="actions">${link(href+'&setup='+(setup||'main'),name,'primary')}
      ${link(lecture(l,page),'课堂第 '+page+' 页')}</div>
      ${saved('本次实验记录',latest)}${saved('已存对照',kept)}`
  }).join(''):`<div class="actions">${link(href,'打开实验台','primary')}${link(lecture(l,lab.page),'课堂第 '+lab.page+' 页')}</div>`
  const kept=(!lab.stations||lab.sharedReadings)&&records(lab,true)
  return section(`<h2>定量实验</h2>
    <p>${escape(l.explore.question)}</p>${l.id==='td-c02-s05'?records(courseExperiments.find(a=>a.id==='td-wall-pressure'),true):''}
    <iframe src="/?thermal-plot=${l.id}" title="${escape(l.explore.model)}" loading="lazy"></iframe>
    ${extra?'<div class="actions">'+link('?mode=activity&id='+l.id+'&page='+p+route+(isGuide?'&from=guide':''),'跨章实验 · '+extra[1]+' →')+'</div>':''}
    <h3>${l.directLab?'本节':'本章'} 3D 实验　${escape(lab.title)}</h3>
    ${stations}
    ${!lab.stations||lab.sharedReadings?records(lab):''}
    ${kept?'<details class="lesson-part"><summary>'+escape(lab.title)+' · 已存对照</summary>'+kept+'</details>':''}`,
    isGuide?'lab-study':'lab-passage')
}
function apparatus(l,p,from) {
  const lab=labFor(l)
  if(!l.directLab)return ''
  const station=lab.stations?.find(([n])=>n===p)
  const variant=station?.[1]
  const title=station?.[2]??lab.title
  const url=experimentUrl(lab.id)+'&unit='+l.id+'&from='+from+'&page='+p+route+(variant?'&setup='+variant:'')
  return `<div class="lab-strip apparatus"><a href="${escape(url)}"><img src="${labPreview(lab,variant)}" alt="${escape(title)}"></a>
      <div><b>3D 实验　${escape(title)}</b><p>${escape(station?.[3]??lab.summary)}</p><div class="actions">${link(url,'打开实验台 →','primary')}</div></div></div>`
}
function pageExperiment(l,page,heading) {
  const lab=labFor(l)
  const first=lab.also?.includes(l.id)?l.boards[0].page:lab.page
  if(first===page || lab.stations?.some(([n])=>n===page))return apparatus(l,page,'page')
  if(l.c===3) {
    if(l.u===3&&heading.startsWith('复用第一章') || l.u===2&&heading.startsWith('从显微轨迹')) {
      const related=l.u===3?'td-rod':'td-brownian'
      return '<div class="actions">'+link(experimentUrl(related)+'&unit='+l.id+'&from=page&page='+page,'回看第一章 · '+(l.u===3?'双棒导热':'布朗运动')+' →')+'</div>'
    }
    if(/^实验/.test(heading))return apparatus(l,page,'page')
  }
  if(l.id==='td-c02-s03'&&heading.startsWith('实验　升温')){
    const url='?mode=activity&id='+l.id+'&page='+page+route+'&from=page'
    return '<div class="actions">'+link(url,'调温并记录区间概率 →','primary')+'</div>'
  }
  return ''
}
function derivation(l,page){
  const d=l.derivations?.find(item=>item.page===page)
  if(!d)return ''
  const open=location.hash==='#proof-'+page?' open':''
  return `<details id="proof-${page}" class="extra-steps"${open}>
    <summary>逐步推导　${escape(d.problem)}</summary>
    <p>${inline(d.setup)}</p>
    <ol>${d.steps.map(s=>'<li>'+inline(s)+'</li>').join('')}</ol>
    <p>${inline(d.conclusion)}</p>
    <details class="proof-check"><summary>核对结果</summary><p>${inline(d.check)}</p></details>
    <div class="row">${link(proofUrl(l.u,page,l.c),'打印推导')}
      ${link(slides(l,page),'放映第 '+page+' 页 →')}</div></details>`
}
function textbook(l) {
  return l.pages.map(([heading,lead,steps,conclusion],i)=>{
    const img=l.figures[i]
    return section(`<div class="row"><h2>${i+2}　${escape(heading)}</h2>${link(lecture(l,i+2),'播放本页讲解 →')}</div>
      <p class="lead">${inline(lead)}</p>${img?`<img src="/weblec/${l.id}/${img}" alt="${escape(heading)}示意图">`:''}
      ${steps.map(([title,tex,why])=>`<h3>${escape(title)}</h3><p>${inline(why)}</p><div class="math">${formula(tex,true)}</div>`).join('')}
      <p class="conclusion">${inline(conclusion)}</p>${derivation(l,i+2)}${pageExperiment(l,i+2,heading)}`,'page-'+(i+2))
  }).join('')
}
function practice(l,p,preview=false) {
  const reviewLink=j=>{
    const {page}=l.review[j]
    const title=l.pages[page-2][0]
    return link(reading(l.id,page)+route+'#page-'+page,'第 '+page+' 页 · '+title+' →')
  }
  const explanation=(i,choice)=>inline((l.review[i].hints?.[choice]??'')+l.quiz[i][3])
  const container=document.getElementById('practice')
  const key=practiceKey(l.id)
  if(!preview)seedAttempts(l.id,l.quiz.map(q=>q[2]))
  const old=readPractice(l.id)
  let answers=preview ? [] : old.answers
  // Returning from a derivation keeps the current feedback visible until Next.
  let i=preview?0:old.at
  let retry=false
  function show(){
    const score=answers.filter((v,j)=>v===l.quiz[j][2]).length
    if(i===3){
      container.innerHTML=`<h2>自测结果　${score} / 3</h2>
        ${l.quiz.map(([q,options,correct],j)=>`<details class="preview-card" ${answers[j]===correct?'':'open'}>
          <summary>${answers[j]===correct?'答对':'再看一步'}　${inline(q)}</summary>
          <div class="pc-body">我的选择　${inline(options[answers[j]])}<br>正确选项　${inline(options[correct])}<p>${explanation(j,answers[j])}</p>${reviewLink(j)}</div></details>`).join('')}
        <div class="actions"><button class="primary" id="retry">重新自测</button>${link('?mode=notebook','我的复习本')}${score<3?reviewLink(answers.findIndex((v,j)=>v!==l.quiz[j][2])):''}${resume(l,p)}</div>`
      document.getElementById('retry').onclick=()=>{i=0;answers=[];retry=true;save(key,{answers,complete:false});show()}
      return
    }
    const [question,choices,correct]=l.quiz[i]
    const selected=answers[i]
    const done=selected!==undefined
    container.innerHTML=`<h2>${preview?'课前预测':(retry?'复测':'随堂自测')+'　'+(i+1)+' / 3'}</h2>
      <p class="lead">${inline(question)}</p>
      ${choices.map((c,j)=>`<button class="choice ${done?j===correct?'correct':selected===j?'wrong':'':''}" data-choice="${j}" ${done?'disabled':''}>
        ${'ABC'[j]}　${inline(c)}</button>`).join('')}
      ${done?`<p role="status" class="conclusion">${selected===correct?'判断正确。':'正确选项是 '+ 'ABC'[correct]+'。'}${explanation(i,selected)}</p>
        <div class="actions">${preview?resume(l,p):'<button id="next" class="primary">'+(i===2?'查看结果':'下一题')+'</button>'}
        ${reviewLink(i)}</div>`:''}`
    container.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>{
      answers[i]=Number(button.dataset.choice)
      if(!preview){
        markAttempt(l.id,i,answers[i],correct)
        save(key,{answers,at:i,complete:false,score:answers.filter((v,j)=>v===l.quiz[j][2]).length})
      }
      show()
      document.getElementById('next')?.focus({preventScroll:true})
    })
    const next=document.getElementById('next')
    if(next)next.onclick=()=>{i++;save(key,{answers,at:i,score,complete:i===3});show()}
  }
  show()
}
function lesson({lessons,chapters,calendar},l) {
  // Page jumps update the URL in place. A subsequent #guide navigation can
  // reuse the document, so read the current page at render time.
  const p=Number(new URLSearchParams(location.search).get('page'))
  const periods=calendar[l.week-1]?.periods.filter(period=>period.id===l.id)??[]
  const page=Number.isInteger(p)&&p>0&&p<=l.count?p:route?assignedPage(l,periods):pageFor(l)
  const isQuiz=params.get('mode')==='quiz'
  const isGuide=!isQuiz && ['#guide','#lab-study'].includes(location.hash)
  main.classList.toggle('with-jump',!isQuiz&&!isGuide)
  const title=isQuiz?'随堂自测':isGuide?'导学':'课本内容'
  document.title=l.title+' · '+title+' · 热力学'
  const order=route?calendar.flatMap(w=>w.ids.map(id=>({id,slots:w.periods.filter(t=>t.id===id)}))
    .concat(w.periods.filter(t=>t.recap).map(t=>({id:t.recap.id,slots:[t.recap]})))):lessons.map(s=>({id:s.id,slots:[]}))
  function position(p){
    const idx=order.findIndex(t=>t.id===l.id && (!route||t.slots[0].first<=p&&p<=t.slots.at(-1).last))
    return idx<0?order.findIndex(t=>t.id===l.id):idx
  }
  function neighbor(i,forward){
    const entry=order[i]
    if(!entry)return ''
    const item=lessons.find(s=>s.id===entry.id)
    const where=assignedPage(item,entry.slots)
    const label=entry.slots[0]?.first>1?entry.slots[0].focus:item.title
    return link(reading(item.id,where)+route+'#guide',forward?label+' →':'← '+label,
      forward?'ch-nav-link next':'ch-nav-link')
  }
  const book=reading(l.id,page)+route
  const unitLinks=p=>[[reading(l.id,p)+route+'#guide','导学'],[lecture(l,p),'交互课堂'],[slides(l,p),'授课幻灯片'],[reading(l.id,p)+route,'课本内容'],[quiz(l,p),'随堂自测']]
  const later=calendar.findIndex(w=>w.periods.some(p=>p.recap?.id===l.id))+1
  const followUp=later && calendar[later-1].periods.find(p=>p.recap?.id===l.id)
  const inRecap=p=>followUp&&p>=followUp.recap.first&&p<=followUp.recap.last
  const planAt=p=>'?mode=plan#'+(l.week?'week-'+(inRecap(p)?later:l.week):'elective')
  const start=route?(inRecap(page)?followUp.recap.first:periods.find(t=>t.first<=page&&page<=t.last)?.first??1):1
  const head=`<header class="unit-banner"><div class="ub-kicker">热力学　/　第 ${l.c} 章　${escape(chapters[l.c-1])}　·　${l.week?'第 '+l.week+(later?'、'+later:'')+' 周':'按章自学'}</div>
    <h1>${escape(l.title)}</h1><div>${inline(l.goal)}</div></header>
    <nav class="unit-rail" aria-label="本节资料">${unitLinks(page).map(([href,name])=>link(href,name,name===title?'on':'')).join('')}</nav>`
  const stepList=(start,end)=>`<ol class="steps" start="${start}">${l.pages.slice(start-2,end-1).map(([h],i)=>'<li>'+link(reading(l.id,i+start)+route+'#page-'+(i+start),h)+'</li>').join('')}</ol>`
  const parts=l.c===3?studyFor(l).parts:periods.length>1 ? periods.map(t=>({label:'第 '+t.number+' 节　'+t.focus,start:Math.max(2,t.first),end:Math.min(l.count-1,t.last)}))
    : [{label:'本节推导',start:2,end:Math.min(l.count-1,periods[0]?.last??l.count-1)}]
  if(parts.at(-1).end<l.count-1)parts.push({label:later?'第 '+later+' 周 · 均分的统计证明':'延伸阅读',start:parts.at(-1).end+1,end:l.count-1})
  const outline=parts.map(t=>`<details class="lesson-part"><summary>${escape(t.label)}　·　第 ${t.start}–${t.end} 页</summary>${stepList(t.start,t.end)}</details>`).join('')
  const jump=`<div class="page-jump"><select aria-label="跳到本节任一推导" id="jump">
    ${l.pages.map(([h],i)=>`<option value="${i+2}" ${i+2===page?'selected':''}>${i+2}　${escape(h)}</option>`).join('')}</select>
    ${link(lecture(l,page),'讲解','jump-class')}${link(slides(l,page),'放映','jump-slides')}${link(quiz(l,page),'自测','jump-quiz')}</div>`
  const meetingNav=l.c===3?`<div class="period-links">${link(studyLink(l.u),'自学第 '+studyFor(l).group.number+' 组 · 实验记录与板演 →')}${link('?mode=worksheets&chapter=3','本章讲义')}</div>`:
    periods.length?`<div class="period-links">${periods.map(period=>link(weekLink(l.week,period.number),'第 '+period.number+' 节 · '+period.focus+' →')).join('')}${followUp?link(weekLink(later,followUp.number),'第 '+later+' 周 · 均分证明与量热记录 →'):''}${l.id==='td-c02-s05'?link('?mode=study','第三章分组自学 →'):''}</div>`:''
  const source=`<details class="panel"><summary>备课与阅读出处</summary><p>第 ${l.c} 章课件第 ${escape(l.range)} 页。网站课件共 ${l.count} 页。</p>
     <p>${escape(l.reference)}</p>${l.id==='td-c01-s02'?'<p><a href="https://www.nist.gov/si-redefinition/kelvin/kelvin-present-realization" target="_blank" rel="noopener noreferrer">温标补充　NIST · 开尔文的定义和实现</a></p>':''}<small>中　《热学》第四版，高等教育出版社，2018 年。<br>S　Daniel V. Schroeder, An Introduction to Thermal Physics, 2021.</small>
     <h3>课后讨论</h3><p>${inline(l.task)}</p></details>`
  const navigation=p=>neighbor(position(p)-1,false)+link(planAt(p),'学习计划','back-to-plan')+neighbor(position(p)+1,true)
  const footer=`<nav class="unit-nav">${navigation(page)}</nav>`
  const guideTop=section(`<h2>先修知识</h2><p>${inline(l.prior)}</p>${meetingNav}<div class="actions">${resume(l,page)}
    ${page!==start?link(lecture(l,start),start===1?'从头开始':'从第 '+start+' 页开始'):''}${link(book+'#lab-study','实验探究')}${link(quiz(l,page),'独立自测')}</div>${apparatus(l,page,'guide')}`)
  const trial='<section class="panel" id="practice"></section>'
  const review=section(`<h2>分步推导</h2>${outline}${derivationLinks(l)}<div class="actions">${link(quiz(l,page),'随堂自测','primary')}${link('/learn/knowledge-map.html?menu=thermodynamics#concept-'+l.id,'查看知识联系')}</div>`)
  main.innerHTML=head+(isQuiz?meetingNav+trial+'<small>本机练习。作答仅保存在当前浏览器，不计课程成绩。</small>':
    isGuide?guideTop+trial+labPanel(l,page,true)+review+source:
    meetingNav+jump+textbook(l)+labPanel(l,page,false)+
      section(`<h2>本节小结</h2><p>${inline(l.goal)}</p><div class="actions">${link(quiz(l,page),'随堂自测','primary')}${resume(l,page)}</div>`)+source)+footer
  if(isQuiz||isGuide)practice(l,page,isGuide)
  else{
    const select=main.querySelector('#jump')
    const rail=main.querySelectorAll('.unit-rail a')
    const update=p=>{
      select.value=String(p)
      unitLinks(p).forEach(([url],i)=>{rail[i].href=url})
      main.querySelector('.jump-quiz').href=quiz(l,p)
      if(followUp&&main.querySelector('.back-to-plan').getAttribute('href')!==planAt(p)){
        main.querySelector('.unit-nav').innerHTML=navigation(p)
      }
      main.querySelector('.jump-class').href=lecture(l,p)
      main.querySelector('.jump-slides').href=slides(l,p)
    }
    select.onchange=()=>{
      const p=Number(select.value)
      history.replaceState(null,'',reading(l.id,p)+route+'#page-'+p)
      document.getElementById('page-'+p).scrollIntoView({block:'start'})
      update(p)
    }
    const observer=new IntersectionObserver(entries=>{
      const entry=entries.find(e=>e.isIntersecting)
      if(entry)update(Number(entry.target.id.slice(5)))
    },{rootMargin:'-'+Math.round(innerHeight*.29)+'px 0px -'+Math.round(innerHeight*.50)+'px 0px'})
    main.querySelectorAll('[id^=page-]').forEach(el=>observer.observe(el))
    window.addEventListener('hashchange',()=>observer.disconnect(),{once:true})
  }
  if(!isQuiz&&!isGuide&&!location.hash&&page>1)return page===l.count?'lab-passage':'page-'+page
}

async function start(){
  const response=await fetch('./course.json')
  if(!response.ok)throw Error('课程资料暂时无法读取')
  const data=await response.json()
  const l=data.lessons.find(s=>s.id===params.get('id'))
  const chapter=l?.c??(params.get('mode')==='study'?3:Number(params.get('chapter')))
  if(Number.isInteger(chapter)&&chapter>=1&&chapter<=6){
    document.querySelector('.site-nav a[href*="?menu=thermodynamics#catalog"]').href='/?menu=thermodynamics&chapter='+chapter+'#catalog'
    document.querySelector('.site-nav a[href^="/labs/"]').href='/labs/index.html?menu=thermodynamics&chapter='+chapter
  }
  if(params.get('mode')==='notebook'){
    notebook(data,main,{inline,escape,link,reading,weekLink})
    return
  }
  if(params.get('mode')==='study'){
    study(data,Number(params.get('group')))
    return
  }
  if(params.get('mode')==='worksheets'){
    if(params.get('view')==='derivations')return proofHandout(data)
    // Group by the scheduled unit, preserving the original weeks and period numbers.
    const scheduled=new Set(data.calendar.flatMap(w=>w.periods.map(p=>p.id)))
    const chapters=[...new Set(data.lessons.filter(l=>scheduled.has(l.id)||l.c===3).map(l=>l.c))]
    const requested=Number(params.get('chapter'))
    const chapter=chapters.includes(requested)?requested:0
    const options=chapters.map(c=>'<option value="'+c+'">第 '+c+' 章　'+escape(data.chapters[c-1])+(c===3?'（自学）':'')+'</option>')
    document.title='热力学 · '+(chapter?data.chapters[chapter-1]:'全学期')+(chapter===3?'自学讲义':'课堂讲义')
    main.classList.add('has-sheets','show-sheets')
    main.innerHTML=`<div class="actions">${chapter?link('/?menu=thermodynamics&chapter='+chapter,'← 本章目录'):link('?mode=plan','← 学习计划')}
      <select id="sheet-chapter" aria-label="讲义范围"><option value="0">全学期</option>${options.join('')}</select>
      <button class="primary" id="print-work">打印讲义</button>${link(proofUrl(null,null,chapter),'逐步推导讲义')}</div>
      <p class="info">${chapter===3?'自学讲义每单元一张 A4，单独打印。打印含笔记的讲义可进入'+link('?mode=study','分组自学')+'。':'按教学周排列，每节一张 A4。第三章自学讲义单列。打印含笔记的讲义，请到'+link('?mode=plan','学习计划')+'选择相应周次。'}</p>${sheets(data,null,chapter)}`
    const range=document.getElementById('sheet-chapter')
    range.value=String(chapter)
    range.onchange=()=>{location.href='?mode=worksheets'+(range.value==='0'?'':'&chapter='+range.value)}
    const printButton=document.getElementById('print-work')
    printButton.textContent='打印 '+main.querySelectorAll('.work-sheet').length+(chapter===3?' 张自学讲义':' 节空白讲义')
    printButton.onclick=printSheets
    return
  }
  if(params.get('mode')==='meeting'){
    meeting(data,Number(params.get('week')))
    if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'}))
    return
  }
  function render(){
    const target=l&&l.id!==sample?lesson(data,l):plan(data)
    const anchor=location.hash.slice(1)||target
    requestAnimationFrame(()=>{
      if(anchor&&anchor!=='guide')document.getElementById(anchor)?.scrollIntoView({block:'start'})
      else window.scrollTo(0,0)
    })
  }
  if(l&&params.get('mode')==='activity'&&relatedActivity(l)) {
    const [name,title]=relatedActivity(l)
    const p=Number(params.get('page'))||pageFor(l)
    const back=params.get('from')==='guide'?'#lab-study':params.get('from')==='page'?'#page-'+p:'#lab-passage'
    const week=Number(params.get('week')),period=Number(params.get('period'))
    const source=data.calendar[week-1]
    const report=source?.reportTool?.id===l.id&&source.periods.some(q=>q.number===period&&q.pace.talk)
    const returnUrl=params.get('from')==='meeting' ? weekLink(report?week:l.week,period) : reading(l.id,p)+route+back
    document.title=title+' · 热力学'
    main.innerHTML=`<header class="unit-banner"><div class="ub-kicker">热力学　/　跨章实验</div><h1>${title}</h1></header>
      <div class="actions">${link(returnUrl,params.get('from')==='meeting'?'← 返回课堂讲义':'← '+l.title)}${resume(l,p)}</div><div id="activity"></div>`
    const module=await import('./'+name+'.js')
    module.mount(document.getElementById('activity'))
    return
  }
  if(l?.id===sample){
    const p=Number(params.get('page'))
    const page=Number.isInteger(p)&&p>=1&&p<=l.count?p:route?assignedPage(l,data.calendar[5].periods.filter(t=>t.id===l.id)):pageFor(l)
    const url=params.get('mode')==='quiz'?quiz(l,page):reading(l.id,page)+route
    location.replace(url+(location.hash||(params.get('mode')==='guide'?'#guide':'')))
    return
  }
  window.addEventListener('hashchange',render)
  render()
}
start().catch(error=>{
  console.error(error)
  main.innerHTML='<p>课程资料暂时无法读取，请刷新页面。</p><a href="/?menu=thermodynamics">返回热力学目录</a>'
})
