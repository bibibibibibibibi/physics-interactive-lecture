// Private local preparation notes. Only the public lesson materials are placed in dist.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import katex from 'katex'
import { paceText, keepUnits } from '../public/thermodynamics/worksheets.js'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { studyFor, studyLink, transportGroups } from '../public/thermodynamics/transport-study.js'
import { reading } from '../public/thermodynamics/study-tools.js'
import { handbookStyles } from '../public/learn/js/handbook.js'
import { root, sample } from './thermodynamics-source.mjs'
const {lessons,calendar}=JSON.parse(readFileSync(resolve(root,'public/thermodynamics/course.json')))
const notes=[
  ['系统边界与热平衡','从第 1 周讲义示范导学、分步放映、实验记录和自测。让每人写一条能用第二个测点检验的预测。','给铜棒两端标上 60 ℃ 和 20 ℃，再画一根两端均为 40 ℃ 的棒。两支中点温度计都读 40 ℃。','把截面画在中点。请学生分别标出流入和流出，再标净积累。','一根棒内有恒定热流，另一根没有。稳态只要求局部无积累。重力场中平衡也允许密度随高度改变。'],
  ['温标、状态方程与微观证据','准备两张校准表，固定点相同，一张线性，另一张为平方响应。','在 50 ℃ 比较两表的线性刻度读数。再从可动活塞切换到定容气室。','从 dV/V = βₚ dT − κₜ dp 出发，定容时令左边为零。最后用理想气体检验三个系数的量纲。','定容给出 βₚ = pκₜαᵥ。温度计固定点相同不能保证区间内响应相同。轨迹上的可见小粒子也要与撞击它的分子区分。'],
  ['碰壁测压与真实气体','打开测压盒。固定粒子数密度和速率，先选六向模型。','选中一次正碰，再切换到 60° 入射。把六向模型的通量与压强记在纸上，留到第 13 周。','沿壁面法向分解速度。一次冲量取 2m|vₓ|，再乘单位时间、单位面积上的到达数。','六向通量为 n⟨v⟩/6，压强为 nm⟨v²⟩/3。势能的负斜率给出力，不能只看势能的正负。'],
  ['能量均分与可逆性的条件','提前进入 §2.7，设量热计升温 10 K。打开活塞实验，先分级卸载，再比较摩擦回线。','扣除容器吸热，记录氦与氮气的定容热容，留到第 14 周复核。再让活塞缓慢往返，在同一体积比较压强。','每个经典二次项贡献 kT/2。把谐振动的动能和势能分开计数，概率证明留到第 14 周。','准静态只约束偏离平衡的程度。摩擦使往返曲线之间仍有面积，环境也必须恢复才算可逆。'],
  ['第一定律、热容和焓','画同一对端点的两条折线路径，取外界对系统做功为正。','分别在 100 和 200 kPa 下膨胀 1 L，补上定容段，再填 W、Q 与 ΔU。','先按 ΔU = Q + W 记账，再从 H = U + pV 推到只有体积功时的定压关系。','外压较高的膨胀多输出 100 J。两条路径内能变化相同，因此也多吸收 100 J。'],
  ['沿膨胀路径辨别热量符号','第 7 节先开双室阀门，第 8 节比较五种气体过程。第 9 节从 4-6 第 12 页进入路径例题。','在 h 点记录 2 L，再到 e 点 2.5 L。让学生在看到热量读数前先判断正负。','沿给定路径对 pV 求导，再算 δQ = dU + p dV。用绝热线切向条件交叉核对。','从 h 到 e，外界功 −43.75 J，内能变化 −18.75 J，吸热 25 J。降温与放热的分界各有一个判据。'],
  ['循环、制冷与节流','准备 600 K、300 K 两个热源。用矩形循环比较热容，再让卡诺飞轮正反转动。','先顺行再逆行。给每支箭头标能量，指出制冷和供暖各自关心哪个端口。','由两段等温热量和两段绝热关系消去体积比。另画两条控制面，包含流动功后比较焓。','热机效率 0.5，制冷系数 1，供热系数 2。稳流绝热节流在无轴功、动能和势能变化可忽略时比焓守恒。'],
  ['第二定律与卡诺上限','用联动台与温标实验。热泵汇报备好 270 K、300 K 两室，供暖 3 kW。','配平轴功，再配平冷源。对 600 K、300 K 两热源，把假想效率从 45% 调到 55%。','将假想的超卡诺热机和可逆冰箱组合，逐端列出热源净变化、功和被恢复的状态。','可逆效率为 50%。热泵输入 0.6 kW 时两系数为 4 和 5，低于 0.3 kW 的申报值不可能。'],
  ['可逆参考路径与总熵变','备好双图活塞与双室气筒。选熵宽 2 J/K，双室气筒取 300 K 和两倍体积。','同一角点切换两张图。比较两种膨胀，改变金属块边界与电阻外套，再读制动功。课末只摆四枚棋子。','气体熵变用可逆参考路径计算。环境熵变必须按各自实际过程另算。','两次气体熵变均为 R ln 2。自由膨胀时总熵增加 R ln 2，可逆等温时总熵不变。'],
  null,
  ['统计描述、概率与多重度','先安排第三次小组汇报，再准备 64 颗粒子的气箱和八排高尔顿板，调出第 9 周棋盘预测。','先比较独立粒子与镜像配对的半箱涨落。再将投球数从 64 增至 1024，估计四号槽频率的标准误。','用柱面积读出分箱概率。将四枚棋子的 16 种配置按左侧枚数分类。独立系统的配置数相乘，取对数后相加。','五类计数为 1、4、6、4、1。换成十六枚相同棋子，移出两枚要把 120 种内区选法与 59340 种外区选法相乘。'],
  ['麦克斯韦速率分布','将双盘选择器调至 50 Hz，查验 360 至 450 m/s 透射窗。准备氮气 300 K、600 K 的速率密度。','先标峰值，再画速率区间并比较面积。请学生把峰值高度与落入区间的概率分开说。','令导数为零找最概然速率，按 v 和 v² 加权求两个矩。条件平均还要除以区间概率。','三种特征速率均正比于 √(T/M)。最概然速率小于平均速率，平均速率小于方均根速率。'],
  ['从速度空间到分子束','打开速度空间的薄片与球壳，调出第 3 周保留的测压盒数据。','先比较同宽薄片和球壳，再复核两种方向模型的通量，最后比较小孔和气室在同一速率窗内的占比。','写出半球方向权重与法向投影的乘积。再乘每次法向冲量，重新核对压强。','连续各向同性给出 n⟨v⟩/4。压强仍取决于二阶矩。逸出束按速率加权，因此快分子占比更高。'],
  ['外场分布与温度反推','画一层厚度 dz 的空气，标记重力、上下表面压力。','测 0、4、8 km 处的密度，反求标高。换用转筒，查验对数密度与半径平方的关系。调出第 4 周量热数据。','由 dp/dz = −ρg 和 p = nkT 求对数密度的斜率。回到第 4 周讨论经典二次项。','等温且重力加速度近似恒定时，斜率为 −mg/(kT)。若取能级总概率，还要计入简并度。'],
  ['物态、界面与毛细现象','在点阵中圈出第一层近邻。备好液滴、肥皂泡截面和内径 1 mm 的开口管。','先改观察时长读留存率。比较 60°、90° 和 120° 时的毛细高度，再判断水柱下端形状。','用虚位移比较压力功和表面自由能变化，再把竖直张力与净液柱重力平衡。','单界面压差为 2σ/r，双界面薄膜近似为 4σ/r。接触角过 90°，高度差改变符号。'],
  ['气液相变、临界点与相图','保存双板交换温度的两次模拟读数，备好第 3 周的等温线。','温度比取 0.9，调压强到面积差过零，再升温跟踪端点。最后留 12 分钟汇报，区分模拟与实测。','用杠杆法则读两相分数，把平台映到相图的一点。由微小卡诺循环推相界斜率，课后用两相摩尔吉布斯自由能相等复证。','模型共存压强约为临界压强的 0.647 倍。到临界点两端合并，杠杆法则失效。普通冰熔化体积减小，熔化线斜率为负。'],
]
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const math=s=>s.split('$').map((t,i)=>i%2?katex.renderToString(t,{throwOnError:true,trust:false,strict:'ignore'}):escape(keepUnits(t))).join('')
const p=(label,text)=>'<p><b>'+label+'</b>　'+math(text)+'</p>'
const item=(label,text)=>'<li><strong>'+escape(label)+'</strong><span>'+math(text)+'</span></li>'
const location=l=>p(l.title,'原课件 '+(l.id===sample?'23–44':l.range)+' 页。'+l.reference)
const base='http://127.0.0.1:8788'
const link=(href,label)=>`<a href="${escape(base+href)}" target="_blank" rel="noopener">${escape(label)}</a>`
const tools=(l,first,board,week,number)=>{
  const route=week?'&route=week':''
  const session=calendar[week-1]?.periods?.find(p=>p.number===number)
  const lesson=l.id,lab=courseExperiments.find(e=>e.id===(session?.experiment??l.lab))
  const linkUnit=lab.lesson??lab.id
  const recap=session?.recap
  const report=session?.pace.talk&&calendar[week-1].reportTool
  const scheduled=!session||session.experiment||lab.page>=first&&lab.page<=session.last
  const href='/labs/experiment-3d.html?lab='+lab.id+'&unit='+linkUnit+'&page='+(lab.stations?.find(([,key])=>key===session?.setup)?.[0]??lab.page)+route+(session?.setup?'&setup='+session.setup:'')
  const activities = session && lesson===linkUnit && (lab.stations || l.c>=4) ? (lab.stations??[[lab.page,'','区间量热']])
    .filter(([page])=>page>=first && page<=session.last)
    .map(([page,setup,name])=>link('/labs/experiment-3d.html?lab='+lab.id+'&unit='+lesson+'&page='+page+
      route+'&from=meeting&week='+week+'&period='+number+(setup?'&setup='+setup:''),'3D · '+name)).join('') : ''
  return '<div class="shortcuts lesson-links">'+[
    link('/?course='+lesson+'&derive='+first+route,'交互课堂'),
    link('/slides.html?course='+lesson+'&page='+first+route,'从课首放映'),
    link('/slides.html?course='+lesson+'&page='+board.page+route,'板书第 '+board.page+' 页'),
    link(reading(lesson,board.page)+route,'课本推导'),
    l.derivations?.length ? link('/thermodynamics/index.html?mode=worksheets&chapter='+l.c+'&view=derivations&unit='+l.u,'逐步推导讲义'):'',
    activities || (l.directLab?scheduled?link(href+(week?'&from=meeting&week='+week+'&period='+number:'&from=slides'),'3D · '+lab.title):'':link('/?course='+lesson+'&derive='+l.count+route,'定量实验')),
    report?.id?link(report.href,report.label):'',
    recap?link('/slides.html?course='+recap.id+'&page='+recap.first+route,'放映均分证明'):'',
    recap?link(reading(recap.id,recap.first)+route,'均分推导'):'',
    recap?link('/thermodynamics/index.html?mode=meeting&week='+week+route+'#period-'+number,'调出量热记录'):'',
    week===12||week===11&&number===8?link('/thermodynamics/index.html?mode=activity&id='+l.id+'&page='+first+route+'&from=meeting&period='+number,'速率区间与直方图'):'',
    week===16&&number===8?link('/thermodynamics/index.html?mode=activity&id='+lesson+'&page='+first+route+'&from=meeting&period=8','第 3 周等温线对照'):'',
    week===16&&number===9?link('/thermodynamics/index.html?mode=meeting&week=16&route=week#dew-report','双板模拟读数')+
      link('/slides.html?course='+lesson+'&page='+session.last+route,'第五次小组汇报'):'',
    week&&!recap?link('/thermodynamics/index.html?mode=meeting&week='+week+route+'#period-'+number,'学生讲义'):'',
  ].join('')+'</div>'
}
function worked(board, title='板书推演') {
  return `<h3>${title}　·　第 ${board.page} 页</h3>
    <p>${math(board.problem)}</p><ol>${board.steps.map((s,i)=>item('第 '+(i+1)+' 步',s)).join('')}</ol>
    ${p('物理判断',board.conclusion)}`
}
function prepare(week,t) {
  const l=lessons.find(s=>s.id===t.id)
  const heading=l.pages[t.board.page-2][0]
  const report=t.pace.talk?calendar[week-1].report:null
  return `<section class="teacher-period" id="lesson-${week}-${t.number}">
    <header><a href="#week-${week}">本周总览 ↑</a>热力学　/　第 ${week} 周　第 ${t.number} 节　/　${escape(l.title)}</header>
    <h2>${escape(t.focus)}</h2>
    <small>第 ${t.first}–${t.last} 页　·　讲解音轨 ${Math.floor(t.seconds/60)} 分 ${t.seconds%60} 秒　·　${escape(heading)}</small>
    ${tools(l,t.first,t.board,week,t.number)}
    <aside><b>建议用时</b>　${paceText(t.pace,t.reportFirst)}${p('课堂操作',t.activity)}
    ${t.extension?p('后续',t.extension+'。可先停在第 '+t.last+' 页。'):''}
    ${report?p(t.reportFirst?'开场汇报':'小组汇报',report[0]+report[1]+'。'):''}
    ${t.recap?p('回看推导','§2.7 第 '+t.recap.first+'–'+t.recap.last+' 页，音轨 '+Math.floor(t.recap.seconds/60)+' 分 '+t.recap.seconds%60+' 秒。用分部积分消去系数，再检查有限行程如何改变边界项。'):''}</aside>
    ${worked(t.board)}
    <h3>独立练习</h3><p>${math(t.question)}</p>${p('追问',t.hint)}
    <aside>${p('核对',t.answer)}</aside>
    <small>备课定位　第 ${l.c} 章课件第 ${escape(l.range)} 页　·　${escape(l.reference)}</small>
    </section>`
}
const pages=calendar.map(({ids,date,task,report,periods},i)=>{
  if(!ids.length)return ''
  const [title,prep,experiment,board,check]=notes[i]
  const group=ids.map(id=>lessons.find(l=>l.id===id))
  const last=group.at(-1)
  const start=group[0].quiz[0]
  const [retest,options,correct,basis]=group[0].quiz[1]
  const end=last.id===sample?['单原子理想气体换成定容摩尔热容为 5R/2 的气体，转折点移到哪里？',[],0,'由 δQ/dx = 700 − 300x 得 x = 7/3，体积约为 2.33 L。']:last.quiz[2]
  return `<article id="week-${i+1}"><header><a href="#directory">返回课表 ↑</a>第 ${i+1} 周　/　2024 年 ${date}</header><h2>${title}</h2>
    <small>${group.map(l=>escape(l.title)).join('　·　')}</small>
    <div class="shortcuts">${periods.map(t=>`<a href="#lesson-${i+1}-${t.number}">第 ${t.number} 节　${escape(t.focus)}</a>`).join('')}</div>
    <aside>${p('本课目标',task)}${p('准备',prep)}</aside>
    ${report?p('小组汇报',report.join('　')):''}
    <ol>${item('课前预测',start[0]+'　'+start[1].join(' ／ '))}${item('板书推演',board)}${item('对照实验',experiment)}</ol>
    ${p('核对要点',check)}${p('无设备时',group[0].explore.explain+'　把两组条件写在黑板上，先遮住结果，让学生独立估算后再核对。')}
    <aside>${p('离堂问题',end[0])}${end[1].length?p('选项',end[1].map((s,j)=>'ABC'[j]+'　'+s).join('　')):''}
    ${p('核对依据',(end[1].length?'ABC'[end[2]]+'。':'')+end[3])}</aside>
    ${p('复测',retest+'　'+options.join(' ／ '))}
    ${p('核对',options[correct]+'。'+basis)}
    <section><h3>备课定位</h3>${group.map(location).join('')}</section>${periods.map(t=>prepare(i+1,t)).join('')}</article>`
}).join('')
const index=calendar.map(({ids},i)=>ids.length?`<a href="#week-${i+1}">第 ${i+1} 周　${notes[i][0]}</a>`:'<span>第 10 周　五一假期</span>').join('')
const study=lessons.filter(l=>l.c===3).map(l=>{
  const t=studyFor(l),lab=courseExperiments.find(e=>e.id===l.lab)
  const span=Math.floor(l.seconds/60)+' 分 '+String(l.seconds%60).padStart(2,'0')+' 秒'
  return `<section class="study-entry" id="study-${l.u}">
  <header><a href="#study">自学目录 ↑</a>第三章　/　自学第 ${t.group.number} 组　/　${t.group.title}</header><h2>${escape(l.title)}</h2>
  ${tools(l,1,t.board)}
  <div class="shortcuts">${link('/thermodynamics/index.html'+studyLink(l.u),'分组自学讲义与实验记录') }
    ${link('/thermodynamics/index.html?mode=worksheets&chapter=3','空白讲义')}
    ${l.derivations.map(d=>link(reading(l.id,d.page)+'#proof-'+d.page,'第 '+d.page+' 页逐步推导')).join('')}</div>
  ${p('讲解 '+span,l.goal)}
  ${p('推导顺序',t.parts.map(k=>k.label+' '+k.start+'–'+k.end).join('　'))}
  <aside>${p('先预测',t.prediction)}${p('3D 实验 · 第 '+lab.page+' 页',t.activity)}${p('读数核对',t.check)}</aside>
  ${worked(t.board)}
  <h3>独立练习</h3>${p('问题',t.question)}${p('提示',t.hint)}${p('核对',t.answer)}
  ${worked(l.boards[0],'补充板演')}
  <details class="extra-board"><summary>自测解析</summary>
    ${p('自测',l.quiz[2][0])}${p('选项',l.quiz[2][1].join(' ／ '))}${p('解答',l.quiz[2][1][l.quiz[2][2]]+'。'+l.quiz[2][3])}</details>
  ${location(l)}</section>`
}).join('')
// Keep classroom answers readable with the server stopped and no font download.
const fontDir=resolve(root,'public/learn/vendor/katex')
const mathCSS=readFileSync(resolve(fontDir,'katex.min.css'),'utf8')
  .replace(/src:url\((fonts\/[\w-]+\.woff2)\)[^}]+/g,(_,file)=>
    'src:url(data:font/woff2;base64,'+readFileSync(resolve(fontDir,file)).toString('base64')+') format("woff2")')
const style=`<style>${mathCSS}
.katex{font-size:1.06em}
.teacher-period,.study-entry{padding-top:24px;margin-top:32px}
.shortcuts {display:flex;flex-wrap:wrap;gap:6px 12px;margin:16px 0}
.shortcuts a{font-size:.92em;border:1px solid #c0d4eb;padding:5px 9px;border-radius:6px;background:#f5f9ff}
h3 {margin-top:20px}
p,li,span{min-width:0}
p,li>span {overflow-x:auto}
nav{align-content:start}
@media print{
  body{font:10.8pt/1.58 system-ui,'PingFang SC',sans-serif;print-color-adjust:exact}
  .shortcuts,.extra-board{display:none}
  .study-entry{font-size:10.2pt;line-height:1.46}
  .study-entry aside{margin-block:8pt;padding:5pt 8pt}
  .study-entry li{padding-block:2pt}
  .study-entry ol{margin-block:3pt}
  .study-entry h3{margin:8pt 0 4pt}
  .study-entry p{margin:4pt 0}
  .teacher-period,.study-entry{break-inside:auto;break-before:page;border:none;padding:0;margin:0}
  h1{font-size:36pt}h2{font-size:19pt}h3{margin-top:14pt}
  aside{margin-block:12pt;padding:6pt 10pt}
  nav{display:grid;grid-template-columns:1fr;gap:11pt;font-size:12pt}
  .cover{padding-top:24mm}
  p,li>span{overflow:visible}
}
</style>`
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; font-src data:; style-src 'unsafe-inline'; base-uri 'none'">
<title>热力学 · 教师手册 | 物含妙理</title>${handbookStyles}${style}</head><body><main>
<div class="cover"><header>物含妙理　/　备课用书　/　本地试讲稿</header><h1>热力学<br>教师手册</h1>
<p>按 2024 年春季参考周历组织 15 次课、45 节课堂活动。每周先列预习与复测，再分别给出三节课的时间建议、板演过程和独立练习解答。第三章单列自学。</p>
<aside><b>第一讲</b><p>把两支温度计放在两根棒的中点。读数都为 40 ℃，其中一根棒却在持续传热。先收学生的判断，再画边界，最后对照两根棒的温度剖面。</p></aside>
<p>每节暂按 45 分钟安排，音轨时长单独标明。参考日历没有说明标称 60 学时中的其余学时如何分配。课时、学期日期与考核由任课教师确认。</p>
<p>约定外界对系统做功为正，${math(String.raw`$\Delta U=Q+W$`)}。热机效率使用净输出功的大小。每次列式先圈出系统，给边界上的箭头标明方向。</p>
<p>中　高等教育出版社《热学》第四版，2018 年。S　Daniel V. Schroeder, An Introduction to Thermal Physics, 2021。教材页码均为印刷页。</p>
<p>本手册可离线阅读。上课前启动本机 8788 端口的课程网站，即可用各节链接打开课件、放映与实验。投影时请切到学生讲义，手册内含答案。</p>
<p><a href="#directory">查看周历 ↓</a>　<a href="#study">第三章自学指导</a>　<a href="#lesson-1-7">第一节课</a></p></div>
<nav id="directory"><h2>备课周历</h2>${index}<a href="#study">第三章自学指导</a></nav>${pages}
<article id="study"><header><a href="#directory">返回课表 ↑</a>第三章　/　自学指导</header><h2>从通量到输运系数</h2>
<p>学完 2-5 后可从第 13 周讲义进入。三组共七个单元，独立记录，不计入 45 节周课时和成绩。每单元保留预测、两次实验读数及解释，换设备前导出笔记。</p>
${transportGroups.map(g=>`<h3>第 ${g.number} 组　${g.title}</h3><p>${g.goal}${g.conclusion}</p>`).join('')}
<h3>怎样核对学生的记录</h3>
${p('看斜率','给两组相同的中层流速，请学生补画板间距。再给两组相同热流率，请学生用材料次序解释接缝温度。')}
${p('看抽样','先让同一批示踪粒子随水流平移，比较质心与方差。再换另一束粒子，区分自由程的理论分布和有限计数的偏差。')}
${p('看适用条件','学生说“抽气不能隔热”时，先估算平均自由程与夹层宽度之比。再分辨无气体时仍留下哪几条传热通道。')}
<h3>备课时核对两处记号</h3>
${p('课件第 37 页','异种硬球相遇时应相加双方半径。依《热学》第四版第 141–143 页和相对运动几何，采用 $\\sigma_{AB}=\\pi(d_A+d_B)^2/4$，修正原课件直径下标重复。')}
${p('相对速率','已用平均相对速率时，单个甲遇到乙的频率为 $Z_{AB}=n_B\\sigma_{AB}\\bar g_{AB}$。同温同质量时才把平均相对速率改写为单分子平均速率的根号二倍。')}
<p>第 1 单元将伯努利、马格努斯和混沌列为选读。课件的隐藏页分别用于选读和推导补充。实验中所有数值均来自给定模型或模拟取样。</p>
<div class="shortcuts">${lessons.filter(l=>l.c===3).map(l=>`<a href="#study-${l.u}">${escape(l.title)}</a>`).join('')}</div>${study}</article></main></body></html>`
writeFileSync(resolve(root,'../outputs/thermodynamics-teaching-handbook.html'),html)
