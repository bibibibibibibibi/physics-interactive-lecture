import { outline, part } from './slides.js'
import { markAttempt, seedAttempts, practiceKey as keyFor } from '../notebook.js'

// 两组题独立计分。网站在本机保存核心自测，选做练习只保留到离开页面。
const bank = [
  {
    topic:'焦耳自由膨胀', page:1, key:1,
    prompt:'绝热刚性容器内，理想气体向真空自由膨胀。初末态都已平衡。下列哪一种推理成立？',
    choices:['体积增大，气体一定对外做正功。','外压为零且无热交换，内能不变，初末温度相同。','没有热交换，故可直接使用可逆绝热方程。'],
    feedback:['对真空膨胀时，外界没有提供阻力。要看外压，不能只看体积变化。','你先判断了边界上的能量传递，再利用理想气体的内能性质。','过程没有经过一系列平衡态。只有绝热条件，无法推出可逆绝热方程。'],
    solution:'气体不对真空做功，W = 0。容器绝热，Q = 0。由 ΔU = Q + W 得 ΔU = 0。对给定量的理想气体，U 只随温度变化，故 ΔT = 0。'
  },
  {
    topic:'迈耶关系', page:4, key:2,
    prompt:'两份各 2 mol 的同种理想气体从同一状态出发，分别定压、定容升温 10 K。仅有准静态体积功。定压过程多吸收多少热量？取 R = 8.31 J/(mol·K)。',
    choices:['0 J','83.1 J','166.2 J'],
    feedback:['内能变化相同，但定压加热时还需要推动活塞。','这是 1 mol 气体升温 10 K 时的热量差。请再看物质的量。','你正确计入了两摩尔气体在定压下对外做的功。'],
    solution:'定压与定容摩尔热容相差 R，故 Qₚ − Qᵥ = νRΔT = 2 × 8.31 × 10 J = 166.2 J。'
  },
  {
    topic:'等温过程与符号', page:6, key:0, core:true,
    prompt:'理想气体等温膨胀，推动活塞对外做功 120 J。按本课约定，外界对气体的功 W 和气体吸收的热量 Q 分别是多少？',
    choices:['W = −120 J，Q = +120 J','W = +120 J，Q = −120 J','W = −120 J，Q = 0 J'],
    feedback:['你区分了两种功的方向，也正确使用了内能不变的条件。','题干给的是气体对外做的功，而本课 W 表示外界对气体的功。','等温意味着理想气体内能不变，气体对外输出的功还需要热量补偿。'],
    solution:'等温时 ΔU = 0。气体对外做正功，故 W = −120 J。于是 Q = ΔU − W = +120 J。'
  },
  {
    topic:'绝热线和等温线', page:8, key:1,
    prompt:'同一理想气体从相同的初态开始，分别做准静态等温膨胀和可逆绝热膨胀。初始点处，哪条 p–V 曲线下降得更陡？',
    choices:['等温线','可逆绝热线','斜率相同'],
    feedback:['等温膨胀时，气体可以从外界吸热来维持温度。绝热膨胀时温度还会降低。','相同的体积增量下，绝热膨胀还伴随降温，因此压强下降更快。','相同的起点给出相同的 p 和 V，过程约束却会改变斜率。'],
    solution:'等温线斜率为 −p/V，可逆绝热线斜率为 −γp/V。热容比 γ 大于 1，所以后者斜率的绝对值更大。'
  },
  {
    topic:'从 h 到 e 的热量', page:17, key:2, core:true,
    prompt:'单原子理想气体沿直线从 (2.0 L, 100 kPa) 准静态膨胀至 (2.5 L, 75 kPa)，仅有体积功。内能减少 18.75 J。气体在这一段吸收多少热量？',
    choices:['−18.75 J','+43.75 J','+25.00 J'],
    feedback:['这是内能变化，还需要考虑气体对外做的功。','这是直线下的梯形面积，给出气体对外做的功。还要加上内能变化。','吸收的热量和内能的减少共同提供了膨胀所需的能量。'],
    solution:'1 kPa·L = 1 J。对外功为 (100 + 75) × 0.5 / 2 J = 43.75 J。故 Q = −18.75 J + 43.75 J = +25.00 J。此时气体一边降温，一边吸热。'
  },
  {
    topic:'改变热容后的分界点', page:14, key:0, core:true,
    prompt:'保持例 3 的直线膨胀路径，改用定容摩尔热容为 5R/2 的理想气体。设 x 为以升计的体积数值，p = (200 − 50x) kPa。在哪个体积由吸热转为放热？',
    choices:['7/3 L，约 2.33 L','2 L','2.5 L'],
    feedback:['你使用了新的定容摩尔热容。气体降温时释放的内能更多，吸热提前结束。','这里是 pV 的最大值，温度一阶变化为零，但气体仍需吸热来做功。','这是单原子气体的分界点。要把内能变化中的系数从 3/2 改为 5/2。'],
    solution:'由 dU = (5/2) d(pV)，得 δQ/dx = [(5/2)(200 − 100x) + 200 − 50x] J = (700 − 300x) J。令它为零得 x = 7/3。最高温点仍在 2 L。'
  }
]

const css = `
.td-quiz{max-width:870px;margin:0 auto 30px;padding:clamp(16px,3.8vw,42px);border:1px solid #dce5f1;border-radius:18px;background:white;color:#122647;line-height:1.75;font-size:16px}
.td-quiz .q-head,.td-quiz .q-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.td-quiz .q-head{font-size:14px;color:#536984}
.td-quiz .q-head strong{color:#2159bf;font-weight:650}
.td-quiz button{color:#2159bf;font:inherit;font-size:15px;line-height:1.6;cursor:pointer;border-radius:10px;padding:9px 16px;border:1px solid #d5e1ee;background:#fff;min-height:43px}
.td-quiz button:focus-visible{outline:3px solid #79a8ee;outline-offset:3px}
.td-quiz button:hover:not(:disabled){background:#f1f6ff;border-color:#86aae0}
.td-quiz button:disabled{cursor:default;opacity:1}
.td-quiz .q-nav{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;margin:17px 0 24px}
.td-quiz .q-nav button{font-weight:600;font-size:14px;padding:5px;white-space:nowrap;background:#f5f8fc;border-color:transparent;color:#45607c}
.td-quiz button.q-good{color:#086454;background:#ebf8f5;border-color:#b0ded3}
.td-quiz button.q-bad{color:#963f17;background:#fff5ec;border-color:#f4ccb6}
.td-quiz .q-nav button[aria-current=step]{border-color:#2159bf;box-shadow:inset 0 0 0 1px #2159bf}
.td-quiz .q-title{font-size:14px;color:#2159bf;font-weight:600}
.td-quiz h2{font:inherit;font-size:clamp(17px,1.6vw,21px);line-height:1.7;margin:5px 0 18px;font-weight:600;color:#122647}
.td-quiz .q-answer{display:flex;justify-content:flex-start;align-items:center;text-align:left;width:100%;gap:12px;margin:10px 0;padding:12px 16px;font-size:16px;color:#233d5f}
.td-quiz .q-answer b{font-size:14px;flex:none}
.td-quiz .q-answer small{margin-left:auto;font-size:13px;white-space:nowrap}
.td-quiz .q-explain{color:#304b6b;background:#f3f7fc;padding:16px 20px;margin-top:20px;border-radius:10px;font-size:15px}
.td-quiz .q-explain p{font:inherit;margin:5px 0 0;color:inherit}
.td-quiz .q-explain strong{color:#163c72}
.td-quiz .q-foot{margin-top:22px}
.td-quiz .q-next{background:#2159bf;color:white;border-color:#2159bf}
.td-quiz .q-next:hover:not(:disabled){background:#154899}
.td-quiz .q-score{font-size:14px;color:#50647c}
.td-quiz .q-switch{padding:8px 0;margin-top:10px;border:none;font-size:14px;color:#50647c}
.td-quiz .q-switch:hover:not(:disabled){background:transparent;text-decoration:underline;color:#2159bf}
@media(max-width:540px){.td-quiz .q-nav{gap:5px}.td-quiz .q-answer{font-size:15px;padding:10px}.td-quiz .q-foot button{font-size:14px;padding:8px 11px}}
`
export const coreQuestions=bank.filter(q=>q.core)
const core = {title:'随堂自测', questions:coreQuestions, current:0, answers:new Map()}
const practiceKey=keyFor('td-c04-s06')
if(typeof location!=='undefined' && location.protocol!=='file:'){
  try {
    seedAttempts('td-c04-s06',core.questions.map(q=>q.key))
    const saved=JSON.parse(localStorage.getItem(practiceKey))
    saved?.answers?.forEach((answer,i)=>{
      if(Number.isInteger(answer)&&core.questions[i]?.choices[answer])core.answers.set(i,answer)
    })
    const next=core.questions.findIndex((_,i)=>!core.answers.has(i))
    if(next>=0)core.current=next
  } catch { /* Offline playback has no dependency on browser storage. */ }
}
const extra = {title:'选做练习', questions:bank.filter(q=>!q.core), current:0, answers:new Map()}
let active = core
const label = i => 'ABC'[i]

// Open the core set from the guide or navigation, even after optional practice.
export function quiz(set=core) {
  active=set
  const {title,questions,current,answers}=active
  const q=questions[current]
  const selected=answers.get(current)
  const done=answers.size===questions.length
  const answered=selected!==undefined
  const score=questions.filter((item,i)=>answers.get(i)===item.key).length
  const review=questions.findIndex((item,i)=>answers.get(i)!==item.key)
  const numbers=questions.map((item,i)=>{
    const mark=answers.has(i) ? (answers.get(i)===item.key ? 'good':'bad') : ''
    const state=mark==='good'?'正确':mark==='bad'?'待复习':'未答'
    return `<button type="button" data-qgo="${i}" class="q-${mark}" ${i===current?'aria-current="step"':''} aria-label="第 ${i+1} 题，${state}">${i+1}${mark==='good'?' ✓':mark?' ×':''}</button>`
  }).join('')
  return `<div class="td-quiz">
    <style>${css}</style>
    <div class="q-head"><strong>${title} · ${questions.length} 道单选题</strong><span>已答 ${answers.size} / ${questions.length}　·　答对 ${score} 题</span></div>
    <div class="q-nav" role="group" aria-label="选择题号">${numbers}</div>
    <div class="q-title">${outline[part(q.page)][1]}　/　${q.topic}</div>
    <h2 tabindex="-1">${q.prompt}</h2>
    ${q.choices.map((text,i)=>{
      const mark=!answered?'':i===q.key?'good':i===selected?'bad':''
      return `<button type="button" class="q-answer q-${mark}" data-qanswer="${i}" ${answered?'disabled':''}><b>${label(i)}</b><span>${text}</span>${mark?`<small>${mark==='good'?'✓ 正解':'× 所选'}</small>`:''}</button>`
    }).join('')}
    ${answered?`<div class="q-explain" tabindex="-1" role="status"><strong>${selected===q.key?'回答正确。':`正确选项为 ${label(q.key)}。`}</strong>${q.feedback[selected]}<p>${q.solution}</p></div>`:''}
    <div class="q-foot">
      <button type="button" data-page="${q.page}">回看课件</button>
      ${done?`<span class="q-score">本次答对 ${score} / ${questions.length} 题</span>
      ${review!==-1&&review!==current?`<button type="button" data-qgo="${review}">查看错题</button>`:''}
      <button type="button" class="q-next" data-qreset>${active===core?'重新自测':'重新练习'}</button>`:answered?'<button type="button" class="q-next" data-qnext>下一题 →</button>':'<span class="q-score">即时解析 · 不计入成绩</span>'}
    </div>
    <button type="button" class="q-switch" data-qswitch>${active===core?'选做练习 →':'← 返回随堂自测'}</button>
  </div>`
}
export function bindQuiz(host) {
  const root=host.querySelector('.td-quiz')
  root.addEventListener('click',event=>{
    const el=event.target.closest('button')
    if(!el || el.disabled || el.hasAttribute('data-page')) return
    if(el.hasAttribute('data-qswitch')) active=active===core?extra:core
    else if(el.hasAttribute('data-qgo')) active.current=Number(el.dataset.qgo)
    else if(el.hasAttribute('data-qanswer')) active.answers.set(active.current, Number(el.dataset.qanswer))
    else if(el.hasAttribute('data-qreset')) { active.answers.clear();active.current=0 }
    else if(el.hasAttribute('data-qnext')) {
      do active.current=(active.current+1)%active.questions.length
      while(active.answers.has(active.current) && active.answers.size<active.questions.length)
    } else return
    if(active===core && location.protocol!=='file:'){
      if(el.hasAttribute('data-qanswer'))markAttempt('td-c04-s06',core.current,core.answers.get(core.current),core.questions[core.current].key)
      const answers=core.questions.map((_,i)=>core.answers.get(i)??null)
      const score=core.questions.filter((q,i)=>answers[i]===q.key).length
      try { localStorage.setItem(practiceKey,JSON.stringify({answers,score,complete:core.answers.size===answers.length})) } catch { /* Optional. */ }
    }
    root.outerHTML=quiz(active)
    bindQuiz(host)
    host.querySelector(active.answers.has(active.current)?'.td-quiz .q-explain':'.td-quiz h2')?.focus({preventScroll:false})
  })
}

