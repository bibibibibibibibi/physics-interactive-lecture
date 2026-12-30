import { applicationLabels } from './graphs.js'
import { pages, outline, part } from './slides.js'
import { createPiston } from './scene.js'
import { curves, joule, fixedVisual, pv } from './graphs.js'
import { pathState, processState, between } from './physics.js'
import { reading, studyGuide, attachCalculations } from './reading.js'
import { quiz, bindQuiz } from './quiz.js'
const $ = s=>document.querySelector(s)
const icons={
 play:'M6 4v16l14-8z',lab:'M12 2 2 7.5v9L12 22l10-5.5v-9zM2 7.5 12 13l10-5.5M12 22v-9M7 5l10 5.5',read:'M12 5Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1v15',quiz:'M9 4H4v17h16V4h-5M9 2h6v5H9zM8 13l3 3 5-6',slides:'M3 4h18v12H3zM12 16v5M7 21l5-5 5 5',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',list:'M4 6h1M9 6h12M4 12h1m4 0h12M4 18h1m4 0h12',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',close:'M5 5l14 14M5 19 19 5',dial:'M4 17a10 10 0 1 1 16 0M12 14l5-6M12 14h.1',pause:'M8 5v14M16 5v14',add:'M12 4v16M4 12h16'
}
const icon=k=>`<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const math=s=>window.katex.renderToString(s,{throwOnError:true,displayMode:true,strict:'ignore'})
const num=(a,n=2)=>Math.abs(a)<1e-7?'0':Number(a.toFixed(n)).toString().replace('-','−')
const sign=a=>(a>1e-7?'+':'')+num(a)
const qs=new URLSearchParams(location.search)
// The original standalone lesson owns its player. The site and new single-file
// classroom use this module only for the guide, reading and self-check.
const nativeOffline=document.documentElement.hasAttribute('data-native-offline')
const local=!nativeOffline && (location.protocol==='file:' || document.documentElement.hasAttribute('data-offline'))
const weekRoute=qs.get('route')==='week'?'&route=week':''
const labUrl=(nativeOffline?'':'/labs/experiment-3d.html')+'?lab=td-c04-s06'+weekRoute
const menuUrl=(nativeOffline?'?menu=thermodynamics':'/?menu=thermodynamics')+'&chapter=4#catalog'
function playerUrl(view,index){
  const n=index+1
  if(view==='slides')return nativeOffline?`?course=td-c04-s06&present=1&page=${n}`:`/slides.html?course=td-c04-s06&page=${n}${weekRoute}`
  return `${nativeOffline?'':'/'}?course=td-c04-s06&derive=${n}${weekRoute}`
}
const modes={lesson:['交互课堂','play'],...(!local&&{guide:['导学','list']}),lab:['3D 实验','lab'],read:['课本内容','read'],quiz:['随堂自测','quiz']}
let mode=[...Object.keys(modes),'slides'].includes(qs.get('mode'))?qs.get('mode'):'lesson'
const inGuide=()=>location.hash==='#guide'||location.hash==='#lab-study'
if(!local&&mode==='read'&&inGuide())mode='guide'
let page=Math.max(0,Math.min(pages.length-1,(parseInt(qs.get('page'),10)||(weekRoute?12:1))-1))
const key='thermodynamics:td-c04-s06:page'
let saved=0
try{saved=Number(localStorage.getItem(key))||0}catch{}
let scene=null, x=2.25,f=3, records=[],loop=0, timer=0, inLecture=false
let compar=1.3, progress=1, compareMode=4, valve=false
const labels={
  ...applicationLabels,
  work:['膨胀功的几何意义','曲线下的面积是气体对外做的功。外界对气体做功取相反数。'],
  state:['内能与温度','以一摩尔单原子理想气体为例，直线的斜率为 3R/2。'],
  mayer:['同样的温升','蓝色部分为内能增量，绿色部分为气体对外做功。'],
  const:['两条不同的路径','初态为 10 L、150 kPa。绿色等容线的末压为 166.63 kPa，蓝色等压线的末体积约为 11.11 L。'],
  iso:['等温膨胀','体积加倍时压强减半。图中阴影面积对应对外做功。'],
  ad:['等温线与可逆绝热线','蓝色为等温线，绿色为可逆绝热线。两者从同一状态出发。'],
  poly:['多方指数 n = 1.3','橙线位于等温线与可逆绝热线之间。换一个指数，热量的方向也可能改变。'],
  up:['沿正斜率直线膨胀','阴影面积给出从 A 到 B 气体对外做的功。'],
  exp:['沿指数曲线做功','示意取 K = 1 L⁻¹、V₁ = 1 L，初态压强为 150 kPa。'],
  temp:['过 h 点的等温线','绿色虚线为等温线。直线与它相切时，pV 取得极大值。'],
  heat:['h 到 e 发生了什么？','橙色区间内温度降低、气体吸热。再向右越过 e 点，气体开始放热。'],
  touch:['相切与重合','绿色虚线是通过 e 点的可逆绝热线。它与蓝色路径只在切点处有相同斜率。']
}
function piston(cover=false){
  return `<div class="instrument${cover?' hero':''}">
  <div class="scene-top"><span>${icon('lab')} 活塞量热台</span><button id="resetView" title="还原视角" aria-label="还原视角">${icon('reset')}</button></div>
  <div class="scene" id="scene" aria-label="气缸与可移动的活塞，可拖动旋转"></div>
  <div class="gesture" id="gesture">拖动装置旋转视角</div>
  <div class="slider"><button id="play" aria-label="播放膨胀过程" title="播放膨胀过程">${icon('play')}</button>
  <input id="volume" aria-label="气体体积，升" type="range" min="1" max="3" step="0.001" value="${x}">
  <output id="volumeText" for="volume"></output></div></div>`
}
function cover(){
  return `<section class="panel cover">${piston(true)}
   <div class="intro"><div class="kicker">第四章　热力学第一定律</div>
   <h1>第一定律对气体的应用</h1><p>同样是气体膨胀，为什么有时温度不变，有时一边降温还一边吸热？</p>
   <div class="outline">${outline.map(([p,k,t,sub])=>`<button data-page="${p}"><b>${k}</b><span>${t}<small>${sub}</small>${icon('right')}</button>`).join('')}</div>
   <div class="actions"><button class="primary" data-page="1">开始上课 ${icon('right')}</button>${saved>0&&saved<pages.length?`<button class="pale" data-page="${saved}">继续第 ${saved+1} 页</button>`:`<button class="pale" data-mode="lab">${icon('lab')} 进入实验</button>`}</div>
   </div></section>`
}
function bodyRows(rows){
  return rows.map(([eq,why],i)=>`<div class="derive"><span class="count">${i+1}</span><div><div class="eq">${math(eq)}</div><p>${why}</p></div></div>`).join('')
}
function energyTable(items){
  return `<div class="scroll"><table class="energy"><thead><tr><th>区间 / L</th><th>ΔU / J</th><th>W / J</th><th>Q / J</th></tr></thead><tbody>${items.map(([a,b,d],idx)=>{const z=between(a,b,d);return `<tr class="${idx===1?'em':''}"><td>${num(a,3)} → ${num(b,3)}</td><td>${sign(z.u)}</td><td>${sign(z.w)}</td><td>${sign(z.q)}</td></tr>`}).join('')}</tbody></table></div>`
}
function picture(kind){
  if(kind==='summary')return `<h3>分段核算 · 单原子理想气体</h3>${energyTable([[1,2,3],[2,2.5,3],[2.5,3,3],[1,3,3]])}<p>分段相加时，后两段的热量抵消。全程内能不变，气体净吸热 200 J。</p><button class="pale" data-mode="quiz">${icon('quiz')} 试一道变式</button>`
  if(kind==='joule')return `<h3>自由膨胀 · 初末态</h3>${joule(valve)}<button class="pale" id="valve">${valve?'回到初态':'打开阀门'}</button><p>${valve?'相同大小的两容器达到平衡后，理想气体体积加倍，压强减半。':'先预测打开阀门后，水浴温度和气体压强分别怎样变化。'}</p>`
  const [head,note]=labels[kind]
  return `<h3>${head}</h3>${fixedVisual(kind)}<p>${note}</p>${['temp','heat','touch'].includes(kind)?`<button class="pale" data-mode="lab">${icon('lab')} 打开 3D 实验</button>`:''}`
}
function heading(p){
  return `<div class="kicker">${outline[part(page)][1]}　/　${outline[part(page)][2]}</div><h1>${p.title}</h1><p class="lead">${p.lead}</p>`
}
function slide(p){
  return `<section class="panel paper">${heading(p)}<div class="columns"><div class="steps">${bodyRows(p.rows)}</div><aside class="figure" id="figure">${picture(p.kind)}</aside></div><div class="takeaway"><b>要点</b><span>${p.conclusion}</span></div></section>`
}
function comparison(p){
  const types=['等容','等压','等温','可逆绝热','多方']
  const explanations=['等容加热，活塞固定。全部热量转化为内能。','保持压强不变。部分热量转化为气体对外做的功。','温度不变，吸热量与气体对外做功相等。','没有热交换，对外做功的能量来自内能减少。','调节指数，让橙色路径在不同曲线之间移动。']
  return `<section class="panel paper">${heading(p)}
   <div class="choices">${types.map((item,i)=>`<button data-type="${i}" aria-pressed="${compareMode===i}">${item}</button>`).join('')}</div>
   <div class="columns compare"><div class="figure"><div id="plot"></div><p>橙色为所选路径，蓝色为等温线，绿色为可逆绝热线。起点为 1 L、150 kPa。</p></div>
   <div><h3>${explanations[compareMode]}</h3>
   ${compareMode===4?`<label class="control">多方指数 n <input id="exponent" type="range" min="0" max="2" step=".05" value="${compar}"><b id="n"></b></label>`:''}
   <label class="control">过程进度 <input id="fraction" type="range" min="0" max="1" step=".01" value="${progress}"><b id="pct"></b></label>
   <div id="compareValues"></div></div></div>
   <div class="takeaway"><b>自检</b><span>${p.conclusion}</span></div></section>`
}
function displayCompare(){
  const n=[Infinity,0,1,5/3,compar][compareMode], p=processState(n,progress)
  $('#plot').innerHTML=curves('compare',n,progress)
  if($('#n'))$('#n').textContent=num(n)
  $('#pct').textContent=Math.round(progress*100)+'%'
  $('#compareValues').innerHTML=`<p>当前体积 ${num(p.v)} L　压强 ${num(p.p)} kPa</p>${values(p)}<p>与初态相比，温度${Math.abs(p.u)<1e-8?'不变':p.u>0?'升高':'降低'}，${Math.abs(p.q)<1e-8?'净热量为零':p.q>0?'气体吸热':'气体放热'}。</p>`
}
function values(s){
  return `<div class="metrics">${[['内能变化 ΔU',s.u],['外界做功 W',s.w],['吸收热量 Q',s.q]].map(([name,v])=>`<div>${name}<strong>${sign(v)} <small>J</small></strong></div>`).join('')}</div>`
}
function lab(){
  return `<section class="panel lab"><div class="labtitle"><div><div class="kicker">第 9 节　/　例 3　·　3D 实验</div><h1>降温时，气体还能吸热吗？</h1></div>
   <div class="choices"><button data-dof="3" aria-pressed="${f===3}">单原子</button><button data-dof="5" aria-pressed="${f===5}">刚性双原子</button></div></div>
   <div class="labcols">${piston()}<div class="rightlab">
   <div class="live"><div>压强 <strong id="press"></strong> kPa</div><div>温度 <strong id="temp"></strong> K</div></div>
   <div id="chart"></div><div class="stops" id="stops"></div>
   <p id="insight"></p></div></div>
   <div class="labfoot"><div class="measure"><span>从 1 L 到当前状态的累计量</span><button class="outlinebtn" id="save">${icon('add')} 记录读数</button></div><div id="energy"></div></div>
  </section>`
}
function showReadings(){
  $('#after').innerHTML=`<section class="panel notes"><div class="measure"><h2>实验记录　<small>${records.length} / 6</small></h2>${records.length?'<button class="outlinebtn" id="clear">清空记录</button>':''}</div>
  ${records.length?`<div class="scroll"><table class="energy"><thead><tr><th>气体</th><th>V / L</th><th>p / kPa</th><th>T / K</th><th>ΔU / J</th><th>W / J</th><th>Q / J</th></tr></thead><tbody>${records.map(({x:v,f:d})=>{const s=pathState(v,d);return `<tr><td>${d===3?'单原子':'双原子'}</td>${[v,s.p,s.T,s.u,s.w,s.q].map((val,i)=>`<td>${num(val,i===0?3:2)}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>`:'<p>依次选取 h 点和 e 点，各记录一次。对照两次读数，算出这一段的内能变化、功和热量。</p>'}
  <div id="diff"></div><p>沿直线准静态膨胀，横坐标以 L 为单位，压强满足 p / kPa = 200 − 50(V / L)。取一摩尔理想气体与恒定热容，仅有体积功。切换气体时使用相同路径，比较两种理想模型。粒子大小和运动速度为示意。</p>
  <div class="actions"><button class="pale" data-page="14">回看热量推导</button><button class="pale" data-page="16">用切线复核</button></div></section>`
  if(records.length>1){
    const [a,b]=records.slice(-2),s=between(a.x,b.x,b.f)
    $('#diff').textContent=a.f!==b.f?'最近两组记录使用不同气体，请用同一气体比较能量。':`最近两点 ${num(a.x,3)} → ${num(b.x,3)} L　　ΔU = ${sign(s.u)} J　　W = ${sign(s.w)} J　　Q = ${sign(s.q)} J`
  }
}
function updatePiston(){
  scene?.update(x,f)
  $('#volume').value=x
  $('#volumeText').textContent=num(x,3)+' L'
  $('#volume').style.setProperty('--fill',(x-1)*50+'%')
  if(!$('#chart'))return
  const s=pathState(x,f)
  $('#chart').innerHTML=pv(x,f)
  $('#temp').textContent=s.T.toFixed(2)
  $('#press').textContent=num(s.p,2)
  $('#energy').innerHTML=values(s)
  const heat=Math.abs(s.dq)<1e-6?'吸放热分界':s.dq>0?'吸热':'放热'
  const temp=Math.abs(x-2)<1e-7?'温度最高':x<2?'升温':'降温'
  $('#insight').innerHTML=`<strong>${temp} · ${heat}</strong>沿膨胀方向，δQ/dV = ${sign(s.dq)} J/L。`
  if(Math.abs(x-3)<1e-7)$('#insight').innerHTML=`<strong>到达终点 b</strong>初末温度相同，全程净吸热 200 J。末段仍在放热。`
  document.querySelectorAll('[data-stop]').forEach(b=>b.setAttribute('aria-pressed',Math.abs(Number(b.dataset.stop)-x)<1e-6))
}
function initPiston(){
  scene=createPiston($('#scene'))
  if($('#scene svg'))$('#gesture').textContent='装置示意 · 拖动查看'
  if($('#stops')){
    const e=pathState(x,f).turn
    $('#stops').innerHTML=[[1,'a 起点'],[2,'h 最高温'],[e,'e 分界点'],[3,'b 终点']].map(([v,l])=>`<button data-stop="${v}">${l}</button>`).join('')
    showReadings()
  }
  updatePiston()
}
function stop(){
  cancelAnimationFrame(loop);loop=0
  if($('#play')){$('#play').innerHTML=icon('play');$('#play').title='播放膨胀过程';$('#play').setAttribute('aria-label','播放膨胀过程')}
}
function animate(){
  if(loop){stop();return}
  if(x>=2.999)x=1
  const begin=x,start=performance.now()
  $('#play').innerHTML=icon('pause');$('#play').title='暂停';$('#play').setAttribute('aria-label','暂停')
  function next(t){
    x=Math.min(3,begin+Math.max(0,t-start)/5200)
    if(t-timer>40||x===3){updatePiston();timer=t}
    if(x<3)loop=requestAnimationFrame(next);else stop()
  }
  loop=requestAnimationFrame(next)
}


function controls(p){
  return `<div class="toolbar">
   <div class="lefttools"><button id="menu">${icon('list')} 目录</button>
   ${mode==='slides'?'':`<button id="listen">${icon('sound')} <span>听讲解</span></button>`}
   <button class="full" id="fullscreen" title="全屏" aria-label="切换全屏">${icon('full')}</button></div>
   <div class="centertools"><button data-page="${page-1}" ${page===0?'disabled':''} title="上一页" aria-label="上一页">${icon('left')}</button><b>${page+1} <span>/ ${pages.length}</span></b><button data-page="${page+1}" ${page===pages.length-1?'disabled':''} title="下一页" aria-label="下一页">${icon('right')}</button></div>
   <div class="endtools"><span>课件原页 ${p.source}</span>
   ${page<pages.length-1?`<button class="primary" data-page="${page+1}">下一页 ${icon('right')}</button>`:'<button class="primary" data-mode="quiz">随堂自测</button>'}</div>
  </div><div class="rail" aria-label="放映进度">${pages.map((slide,i)=>`<button data-page="${i}" title="${i+1}. ${slide.title}" aria-label="第${i+1}页 ${slide.title}" class="${i<page?'done':i===page?'now':''}"></button>`).join('')}</div>`
}
function speak(){
  if(inLecture){silence();return}
  const box=$('#transcript'),aside=pages[page].voice
  box.hidden=false
  box.textContent=aside
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){box.textContent='讲解文字　'+aside;return}
  const msg=new SpeechSynthesisUtterance(aside)
  msg.lang='zh-CN';msg.rate=.95
  const voices=speechSynthesis.getVoices().filter(v=>/^zh[-_]CN/i.test(v.lang)&&v.localService)
  if(voices.length)msg.voice=voices.find(v=>/Tingting/i.test(v.name))??voices[0]
  msg.onend=()=>{if(inLecture===msg)silence(false)}
  msg.onerror=()=>{if(inLecture===msg){silence(false);box.textContent='语音暂不可用，讲解文字　'+aside}}
  inLecture=msg
  $('#listen').innerHTML=icon('pause')+' 停止'
  speechSynthesis.speak(msg)
}
function silence(hide=true){
  if(inLecture){inLecture=false;window.speechSynthesis?.cancel()}
  if(hide)$('#transcript').hidden=true
  if($('#listen'))$('#listen').innerHTML=icon('sound')+' 听讲解'
}
function render(scroll=true){
  silence();stop();scene?.destroy();scene=null
  if($('#contents').open)$('#contents').close()
  $('#after').innerHTML=''
  const p=pages[page],show=mode==='slides'||mode==='lesson'
  document.body.classList.toggle('presenting',mode==='slides')
  document.title=`${show?p.title:modes[mode][0]} · 第 6 周 · 热力学`
  $('#modes').innerHTML=Object.entries(modes).map(([k,[name,ic]])=>`<button data-mode="${k}" aria-pressed="${k===mode}">${icon(ic)} ${name}</button>`).join('')
  $('#present').innerHTML=mode==='slides'?`${icon('close')} 退出放映`:`${icon('slides')} 教师放映`
  $('#present').dataset.mode=mode==='slides'?'lesson':'slides'
  $('#crumb').innerHTML=`${local?'<button data-page="0">热力学</button>':`<a href="${menuUrl}">热力学</a>`}${icon('right')} <button ${local?'data-page="0"':'data-mode="lesson"'}>第四章　热力学第一定律</button>${page&&show||!show?`${icon('right')}<span>第一定律对气体的应用</span>`:''}`
  $('#context').innerHTML=`<b>第 6 周</b><span>2024 年 4 月 3 日</span>第 7–9 节`
  const board=$('#board')
  if(mode==='guide')studyGuide(board)
  else if(mode==='read'){
    board.innerHTML=reading()
    if(!local)attachCalculations(board,nativeOffline)
  }
  else if(mode==='quiz'){board.innerHTML=quiz();bindQuiz(board)}
  else if(mode==='lab'||p.kind==='lab')board.innerHTML=lab()
  else if(!page)board.innerHTML=cover()
  else if(p.kind==='compare'){board.innerHTML=comparison(p);displayCompare()}
  else board.innerHTML=slide(p)
  if($('#scene'))initPiston()
  $('#transport').innerHTML=show?controls(p):`<div class="back"><button class="outlinebtn" data-mode="lesson">${icon('left')} 返回课堂 · 第 ${page+1} 页</button>${mode==='lab'?'<button data-page="16" class="primary">接着推导 →</button>':''}</div>`
  if(mode==='lesson'&&page>0){saved=page;try{localStorage.setItem(key,page)}catch{}}
  if(!local&&!nativeOffline&&!show){
    const section=id=>'/thermodynamics/index.html?mode=read&id=td-c04-s0'+id+weekRoute+'#guide'
    $('#after').innerHTML=`<nav class="unit-links" aria-label="课程导航">
      <a href="${section(5)}">← 4-5 过程方程对照</a>
      <a href="/thermodynamics/index.html?mode=meeting&week=6&route=week#period-9">第 6 周讲义</a>
      <a href="/thermodynamics/index.html?mode=notebook">我的复习本</a>
      <a href="${section(7)}">4-7 热机与循环 →</a>
    </nav>`
  }
  if(!local&&['#lab-study','#lab-passage'].includes(location.hash)){
    requestAnimationFrame(()=>$(location.hash)?.scrollIntoView({block:'start'}))
  }else if(!local&&mode==='read'&&page>0&&!location.hash.startsWith('#proof-')){
    const point=board.querySelector(`[data-reading~="${page+1}"]`)
    const note=point?.closest('details')
    if(note)note.open=true
    requestAnimationFrame(()=>point?.scrollIntoView({block:'start'}))
  }else if(scroll)window.scrollTo(0,0)
}
function navigate(m,p=page){
  if(![...Object.keys(modes),'slides'].includes(m)||p<0||p>=pages.length)return
  if(!local&&m==='lab')return location.assign(labUrl+'&from='+mode+'&page='+(p+1))
  if(!local&&(m==='slides'||m==='lesson'))return location.assign(playerUrl(m,p))
  if(m!==mode&&mode==='slides'&&m==='lesson'&&document.fullscreenElement)document.exitFullscreen?.()
  mode=m;page=p
  const url=new URL(location.href)
  url.searchParams.set('page',page+1);url.searchParams.set('mode',mode==='guide'?'read':mode)
  if(!local)url.hash=mode==='guide'?'guide':''
  try{history.replaceState(null,'',url)}catch{}
  render()
}
function turn(p){navigate(mode==='slides'?'slides':'lesson',p)}
if(local){$('#brand').href='#';$('#brand').title='回到本课首页';$('#brand').onclick=e=>{e.preventDefault();navigate('lesson',0)}}
else $('#brand').href=menuUrl
$('#contents').innerHTML=`<div class="measure"><h2 id="toc-title">本课目录</h2><button id="close" aria-label="关闭目录">${icon('close')}</button></div>${pages.map((p,i)=>`${outline.find(o=>o[0]===i)?`<h3>${outline[part(i)][1]}　${outline[part(i)][2]}</h3>`:''}<button class="tocitem" data-page="${i}"><span>${String(i+1).padStart(2,'0')}</span>${p.title}</button>`).join('')}`
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const d=b.dataset
  if(d.mode)return navigate(d.mode)
  if(d.page!=null)return turn(Number(d.page))
  if(d.stop!=null){stop();x=Number(d.stop);updatePiston();return}
  if(d.dof){stop();f=Number(d.dof);render(false);return}
  if(d.type!=null){compareMode=Number(d.type);render(false);return}
  switch(b.id){
    case 'listen':speak();break
    case 'resetView':scene?.reset();break
    case 'play':animate();break
    case 'save':
      stop();records.push({x,f});records=records.slice(-6);showReadings()
      b.textContent='已记录 · '+records.length
      setTimeout(()=>{b.innerHTML=icon('add')+' 记录读数'},900);break
    case 'clear':records=[];showReadings();break
    case 'valve':valve=!valve;$('#figure').innerHTML=picture('joule');break
    case 'menu':{
      const dlg=$('#contents')
      dlg.querySelectorAll('button[data-page]').forEach(item=>item.setAttribute('aria-current',Number(item.dataset.page)===page?'page':'false'))
      dlg.showModal();dlg.querySelector('[aria-current="page"]').scrollIntoView({block:'nearest'});break
    }
    case 'close':$('#contents').close();break
    case 'fullscreen':
      if(document.fullscreenElement)document.exitFullscreen()
      else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>document.body.classList.toggle('focus'))
      else document.body.classList.toggle('focus')
  }
})
document.addEventListener('input',e=>{
  if(e.target.id==='volume'){stop();x=+e.target.value;updatePiston()}
  if(e.target.id==='exponent'){compar=+e.target.value;displayCompare()}
  if(e.target.id==='fraction'){progress=+e.target.value;displayCompare()}
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){document.body.classList.remove('focus');if(!document.fullscreenElement&&mode==='slides'&&!$('#contents').open)navigate('lesson');return}
  if(e.target.matches('input,select,textarea')||e.altKey||e.metaKey||e.ctrlKey||$('#contents').open||!['slides','lesson'].includes(mode))return
  if(['ArrowRight','PageDown','ArrowLeft','PageUp','Home','End'].includes(e.key)){
    e.preventDefault()
    turn(e.key==='Home'?0:e.key==='End'?pages.length-1:page+(['ArrowRight','PageDown'].includes(e.key)?1:-1))
  }
  if(e.key.toLowerCase()==='f')$('#fullscreen')?.click()
})
window.addEventListener('pagehide',()=>{stop();silence()})
window.addEventListener('pageshow',event=>{
  if(event.persisted&&mode==='guide')render(false)
})
window.addEventListener('hashchange',()=>{
  if(!local&&(mode==='read'||mode==='guide')){
    mode=inGuide()?'guide':'read'
    render()
  }
})
if(!local&&mode==='lab')location.replace(labUrl)
else if(!local&&(mode==='lesson'||mode==='slides'))location.replace(playerUrl(mode,page))
else render(false)

