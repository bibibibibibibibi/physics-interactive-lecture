import { applications, pages } from './slides.js'
// 《热学》教学日历 · 2024 年 4 月 3 日 · 第四章第 23–44 页
// A single reading shared by the website and offline lesson.
const readingStyle = `
.td-reading{--body:#273b55;--ink:#122647;--blue:#2159bf;--rule:#dce5f1;background:white;color:var(--body);margin:0 auto 36px;border:1px solid var(--rule);border-radius:19px;line-height:1.9;font-size:16px;padding:clamp(18px,4vw,54px);letter-spacing:.01em;min-width:0}
.td-reading .td-page{max-width:820px;margin:auto;min-width:0}
.td-reading p{margin:10px 0;font-size:inherit;line-height:1.9;color:inherit}
.td-reading strong,.td-reading h2{color:var(--ink);font-weight:650}
.td-reading h2{font-size:clamp(19px,2vw,24px);line-height:1.45;letter-spacing:.01em;margin:0 0 14px;display:flex;align-items:center;gap:12px}
.td-reading h2 span{color:var(--blue);font:600 .71em ui-monospace,monospace}
.td-reading section{margin-top:30px;padding-top:30px;border-top:1px solid var(--rule);min-width:0;scroll-margin-top:100px}
.td-reading .td-source{font-size:13px;color:#5c6f87;letter-spacing:.03em}
.td-reading .td-lead{font-size:clamp(18px,1.8vw,22px);color:var(--ink);line-height:1.7;margin-top:10px;font-weight:560}
.td-reading .extra-steps{scroll-margin-top:100px}
.td-reading .extra-steps ol{padding-left:1.45em}
.td-reading .extra-steps li{margin:12px 0}
.td-reading .extra-steps .katex{display:inline-block;max-width:100%;overflow:auto hidden;vertical-align:middle}
.td-reading .extra-steps a{color:var(--blue);display:inline-block;margin:8px 22px 8px 0}
@media(max-width:610px){.td-reading details .extra-steps{padding-inline:0;margin-inline:0}}
.td-reading .td-eq,.td-reading .td-table{overflow-x:auto;max-width:100%;margin:16px 0}
.td-reading .td-eq{display:flex;align-items:center;justify-content:safe center;flex-wrap:wrap;gap:.6em 1.5em;padding:15px;background:#f3f7fe;color:#153d79;border-radius:10px;font-size:1.04em}
.td-reading .katex-display{margin:0;min-width:max-content}
.td-reading .katex{font-size:1.1em}
.td-reading .td-table{border:1px solid var(--rule);border-radius:10px}
.td-reading table{width:100%;font-size:.92em;border-collapse:collapse;white-space:nowrap;text-align:center;line-height:1.5;color:var(--body);font-variant-numeric:tabular-nums}
.td-reading th,.td-reading td{padding:12px 13px;border:none;text-align:inherit}
.td-reading th{background:#f1f5fb;color:#415b7a;font-weight:600}
.td-reading tr+tr td,.td-reading tbody tr:first-child td{border-top:1px solid var(--rule)}
.td-reading td:first-child,.td-reading th:first-child{text-align:left}
.td-reading .td-heat{background:#fff5e6;color:#8a4907;font-weight:600}
.td-reading details{border-top:1px solid var(--rule);padding:0 3px}
.td-reading details:last-of-type{border-bottom:1px solid var(--rule)}
.td-reading summary{font-weight:600;cursor:pointer;padding:14px 0;color:var(--blue);line-height:1.7;display:list-item}
.td-reading details[open]{padding-bottom:12px}
.td-reading details[open]>summary{padding-bottom:2px}
.td-reading .td-note{margin:18px 0;padding:3px 0 3px 18px;border-left:3px solid #4990d8;color:#234771}
.td-reading .td-lab{background:var(--blue);color:white;border:0;font:inherit;line-height:1.4;border-radius:9px;padding:12px 19px;cursor:pointer;display:inline-flex;gap:22px;align-items:center;margin:8px 0 14px}
.td-reading .td-lab:hover{background:#174897}
.td-reading .td-slices{display:block;width:100%;max-width:630px;margin:16px auto}
@media(max-width:610px){.td-reading{font-size:15px;line-height:1.75;padding:17px}.td-reading .td-eq{padding:12px;font-size:.92em}.td-reading section{padding-top:20px;margin-top:20px}.td-reading th,.td-reading td{padding:10px}}
@media(max-width:370px){.td-reading{padding-inline:10px}.td-reading .td-eq{padding-inline:5px}.td-reading details{padding-inline:0}}
@media print{.td-reading{padding:0;border:none}.td-reading .td-lab{display:none}.td-reading .td-eq,.td-reading .td-table{overflow:visible;break-inside:avoid}}
`

function heatIntervals() {
  return `<svg class="td-slices" viewBox="0 0 490 132" role="img" aria-label="体积由一升增至二升时升温，此后降温。吸热一直持续至二点五升，之后放热。">
    <g font-size="14" fill="#516782" text-anchor="middle">
      <rect x="265" y="7" width="100" height="99" rx="6" fill="#fdf0d8"/>
      <path d="M65 44H265 M65 84H365" fill="none" stroke="#cf6b26" stroke-width="4" stroke-linecap="round"/>
      <path d="M265 44H465 M365 84H465" fill="none" stroke="#2263ad" stroke-width="4" stroke-linecap="round"/>
      <path d="M65 40V108 M265 11V108 M365 11V108 M465 40V108" fill="none" stroke="#8194aa" stroke-dasharray="3 3"/>
      <text x="28" y="41">温度</text><text x="28" y="81">传热</text><text x="28" y="125">V/L</text>
      <g fill="#a84904"><text x="165" y="32">升温</text><text x="215" y="72">吸热</text></g>
      <g fill="#2159a3"><text x="365" y="32">降温</text><text x="415" y="72">放热</text></g>
      <text x="65" y="125">1</text><text x="265" y="125">2</text><text x="365" y="125">2.5</text><text x="465" y="125">3</text>
      <circle cx="265" cy="44" r="5" fill="#253956"/><circle cx="365" cy="84" r="5" fill="#253956"/>
    </g></svg>`
}

// Use the instrument's displayed values, including the selected energy reference.
// Leave the lab's history, selected reference and optional photographs untouched.
function labNotes(host) {
  const noteKey='gewu:lab-explanation:v1:td-c04-s06'
  const fields=['气体模型','起点体积','气体体积','压强','温度','吸收热量 Q','外界做功 W','内能变化 ΔU']
  function readRecords(retained) {
    try {
      const data=JSON.parse(retained ?
        localStorage.getItem('thermodynamics:measurements:v1:td-c04-s06') :
        sessionStorage.getItem('gewu:lab-observations:v1:td-c04-s06'))
      if(!Array.isArray(data?.records))return []
      return data.records.slice(-6)
      .filter(r=>Number.isSafeInteger(r?.number)&&r.number>0&&Array.isArray(r.rows))
      .map(r=>{
        const values=new Map(r.rows.filter(row=>typeof row?.value==='string').map(row=>[row.key,row.value]))
        const reading=Object.fromEntries(fields.map(field=>[field,values.get(field==='气体模型'?'setting:gas':'reading:'+field)]))
        return {number:r.number, reading}
      }).filter(r=>Object.values(r.reading).some(Boolean))
    } catch {return []}
  }
  const current=readRecords(false)
  const records=current.length?current:readRecords(true)
  host.hidden=!records.length
  if(!records.length)return
  host.innerHTML=`<style>
    #lab-study .td-records{margin-top:18px;border-top:1px solid var(--line);padding-top:14px}
    #lab-study table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px;overflow-wrap:anywhere;text-align:right}
    #lab-study caption{text-align:left;font-size:16px;font-weight:600;color:var(--ink)}
    #lab-study th,#lab-study td{border-bottom:1px solid var(--line);padding:6px 4px}
    #lab-study th:first-child{text-align:left}
    #lab-study select,#lab-study textarea{font:inherit;color:inherit;background:white;border:1px solid #c5d3e6;border-radius:8px;padding:6px;max-width:100%}
    #lab-study select{min-height:44px}
    #lab-study textarea{width:100%;display:block;margin-top:5px;resize:vertical;line-height:1.6;min-height:88px}
    #lab-study :is(select,textarea):focus-visible{outline:3px solid #50adf4;outline-offset:2px}
    #lab-study .td-records p{font-size:15px;color:#12675f;margin:10px 0}
    #lab-study .td-records small{font-size:13px;color:var(--muted)}
  </style>
  <table><caption>${current.length?'我的实验记录':'本机保存的实验对照'}</caption><thead><tr><th scope="col">观测量</th></tr></thead><tbody></tbody></table>
  <p role="status"></p>
  <label>我的解释（选填）<textarea rows="3" maxlength="1200" aria-describedby="td-note-status" placeholder="结合热量和功，说明内能的变化。"></textarea></label>
  <small id="td-note-status">只保留在本标签页，不计成绩。</small>`
  const pair=records.slice(-2)
  const selectors=[]
  const explanation=host.querySelector('textarea')
  const status=host.querySelector('small')
  try { explanation.value=sessionStorage.getItem(noteKey)??'' } catch { /* No saved draft. */ }
  explanation.oninput=()=>{
    try { sessionStorage.setItem(noteKey,explanation.value) }
    catch { status.textContent='浏览器无法保存笔记，离开前请自行复制。' }
  }
  pair.forEach((record,i)=>{
    const heading=document.createElement('th')
    heading.scope='col'
    if(records.length>2){
      const picker=document.createElement('select')
      picker.setAttribute('aria-label',i?'第二条对照记录':'第一条对照记录')
      records.forEach(r=>picker.add(new Option('第 '+r.number+' 次')))
      picker.selectedIndex=records.indexOf(record)
      picker.onchange=()=>{pair[i]=records[picker.selectedIndex];compare()}
      selectors.push(picker)
      heading.append(picker)
    } else heading.textContent='第 '+record.number+' 次'
    host.querySelector('thead tr').append(heading)
  })
  function compare(){
    selectors.forEach((picker,i)=>Array.from(picker.options).forEach((option,j)=>{
      option.disabled=records[j]===pair[1-i]
    }))
    const body=host.querySelector('tbody')
    body.replaceChildren()
    fields.forEach(field=>{
      if(!pair.some(r=>r.reading[field]))return
      const row=body.insertRow()
      const heading=document.createElement('th')
      heading.scope='row'
      heading.textContent=field
      row.append(heading)
      pair.forEach(r=>{row.insertCell().textContent=r.reading[field]??'—'})
    })
    const [first,last]=pair.map(r=>r.reading)
    const hint=host.querySelector('[role=status]')
    if(!last)hint.textContent='再记录一次，即可在这里对照两组读数。'
    else if(!first['气体模型']||first['气体模型']!==last['气体模型'])hint.textContent='请用同一气体模型的两次记录计算区间热量。'
    else if(!first['起点体积']||first['起点体积']!==last['起点体积'])hint.textContent='两次记录的起点不同，不能直接相减。'
    else {
      const heat=reading=>Number(reading['吸收热量 Q']?.replace('−','-').replace(/ J$/,''))
      const delta=heat(last)-heat(first)
      hint.textContent=Number.isFinite(delta)
        ? `第 ${pair[0].number} 次到第 ${pair[1].number} 次，按读数相减得到 Q ≈ ${delta.toFixed(2).replace('-','−')} J。` : ''
    }
  }
  compare()
}

// The prediction stays in this page session, independently of graded work.
let prediction
export function studyGuide(host) {
  const answers = [
    ['立即放热。温度一降低，热量就从气体流出。', '温度降低说明理想气体的内能减少。还要看它对外做了多少功，才能判断热量的方向。'],
    ['仍在吸热。对外做的功可以超过内能的减少量。', '判断正确。在最高温点，内能随体积的一阶变化为零，气体还在推动活塞。沿这条光滑路径继续膨胀一小段，气体仍会吸热。'],
    ['没有热交换。膨胀所需的功都来自内能。', '若这段过程绝热，内能的减少量应恰好等于气体对外做的功。用实验中的两次读数检验这个条件。'],
  ]
  host.innerHTML = `<article id="guide" class="td-guide">
    <header><div class="kicker">第 6 周　/　本节导学</div><h1>第一定律对气体的应用</h1></header>
    <aside class="panel">
      <h2>学习资料</h2>
      <button class="primary" data-mode="lesson">交互课堂</button>
      <button class="outlinebtn" data-mode="read">课本内容</button>
      <button class="outlinebtn" data-mode="slides">授课幻灯片</button>
    </aside>
    <div class="td-guide-steps">
      <section class="panel td-guide-goal">
        <div class="kicker">学完这一节，你能</div>
        <h2>从同一条膨胀曲线上找出温度最高点和吸热结束点，解释它们为什么分开。</h2>
        <p>先修　理想气体状态方程、压强与体积图中的功、热力学第一定律。</p>
        <p>本课约定吸热为正，外界对气体做功为正，ΔU = Q + W。</p>
      </section>
      <section class="panel">
        <h2>先做预测</h2>
        <p>一摩尔单原子理想气体沿直线从 (1 L, 150 kPa) 准静态膨胀至 (3 L, 50 kPa)，只做体积功。刚过温度最高点，气体开始降温。这时热量向哪里传递？</p>
        <div class="td-predict" role="group" aria-label="预测热量的方向">
          ${answers.map(([answer],i)=>`<button data-predict="${i}" aria-pressed="false"><b>${'ABC'[i]}</b>${answer}</button>`).join('')}
        </div>
        <p role="status" class="td-response"></p>
      </section>
      <section class="panel" id="lab-study">
        <h2>实验探究</h2>
        <p>选单原子气体，在温度最高点 h 记录一次。保持起点不变，上拉活塞，在吸放热分界点 e 再记一次。两次累计热量之差就是这段过程的吸热量。</p>
        <button class="primary" data-mode="lab">打开 3D 活塞实验 →</button>
        <div class="td-records" hidden></div>
        <details><summary>用第一定律核对两次读数</summary>
          <p>从 h 到 e，体积由 2 L 增至 2.5 L，压强从 100 kPa 降到 75 kPa。直线下的梯形面积给出对外功 43.75 J，因此 W = −43.75 J。</p>
          <p>由 ΔU = 3Δ(pV)/2 得内能减少 18.75 J。代入 Q = ΔU − W 得 Q = +25 J。气体吸收的热量和减少的内能一起提供了对外做功所需的能量。</p>
          <button class="pale" data-page="14">回看第 15 页的推导 →</button>
        </details>
      </section>
      <section class="panel">
        <h2>独立自测</h2>
        <p>用三道题核对功的正负、从 h 到 e 的吸热量，以及换成刚性双原子理想气体后的吸放热分界点。</p>
        <button class="outlinebtn" data-mode="quiz">随堂自测 · 3 题</button>
      </section>
    </div>
  </article>`
  labNotes(host.querySelector('#lab-study .td-records'))
  const choices = host.querySelectorAll('[data-predict]')
  const response = host.querySelector('.td-response')
  function choose(i) {
    prediction=i
    choices.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
    response.textContent=answers[i][1]
    response.classList.toggle('try',i!==1)
  }
  choices.forEach((button,i)=>button.addEventListener('click',()=>choose(i)))
  if(prediction!=null)choose(prediction)
}

// Use the same authored conditions, steps and independent check in all views.
let sharedCards
export async function attachCalculations(board, offline) {
  const id='td-c04-s06'
  const article=board.querySelector('.td-reading')
  const key=location.hash
  const route=!offline && new URLSearchParams(location.search).get('route')==='week' ? '&route=week' : ''
  const card=window.__WEBLEC_LESSON__?.card ?? await (sharedCards ??= fetch('/thermodynamics/cards.json')
    .then(response=>response.json()).then(cards=>cards[id]).catch(()=>null))
  if(!card?.derivations || !article?.isConnected)return
  const math=line=>line.split('$').map((part,i)=>i%2?
    window.katex.renderToString(part,{throwOnError:true,strict:'ignore'}):
    part.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')).join('')
  for(const d of card.derivations){
    const target=article.querySelector(`[data-reading~="${d.page}"]`)
    if(!target)continue
    const details=document.createElement('details')
    details.id='proof-'+d.page
    details.className='extra-steps'
    const link=offline?'?course='+id+'&present=1&page=':'/slides.html?course='+id+'&page='
    details.innerHTML=`<summary>逐步推导　${math(d.problem)}</summary>
      <p>${math(d.setup)}</p><ol>${d.steps.map(line=>'<li>'+math(line)+'</li>').join('')}</ol>
      <p>${math(d.conclusion)}</p><details class="proof-check"><summary>核对结果</summary><p>${math(d.check)}</p></details>
      ${offline?'':'<a href="/thermodynamics/index.html?mode=worksheets&chapter=4&view=derivations&unit=6#work-6-'+d.page+'">打印推导</a>'}
      <a href="${link+d.page+route}">放映第 ${d.page} 页 →</a>`
    target.append(details)
    if(key==='#'+details.id){
      target.open=true
      details.open=true
      document.fonts.ready.then(()=>details.scrollIntoView({block:'start'}))
    }
  }
}

export function reading(katex=window.katex) {
  const render = (tex, displayMode) => katex.renderToString(tex, { displayMode, output: 'htmlAndMathml', throwOnError: true })
  // The raw template strings preserve TeX backslashes.
  const i = strings => render(strings.raw[0], false)
  const equation = tex => '<div class="td-eq">'+tex.split(/,\s*\\q{1,2}uad\s*/)
    .map(part=>render(part,true)).join('')+'</div>'
  const d = strings => equation(strings.raw[0])
  return `<article class="td-reading"><style>${readingStyle}</style><div class="td-page">
    <p class="td-source">第 6 周　·　第一定律对气体的应用　·　第四章课件 23–44 页</p>
    <p class="td-lead">气体膨胀时，怎样知道它是吸热还是放热？先用初末温度算出内能变化，再沿实际路径计算功。</p>
    <p data-reading="3">取物质的量为 ${i`\nu`} 的封闭气体，只考虑体积功。规定<strong>吸热为正，外界对气体做功为正</strong>。记外界压强为 ${i`p_{\mathrm{ext}}`}，气体对外做功为 ${i`W'=-W`}。</p>
    ${d`\Delta U=Q+W,\qquad W=-\int_{V_1}^{V_2}p_{\mathrm{ext}}\,dV`}
    <section>
      <h2><span>01</span>从焦耳实验到迈耶关系</h2>
      <p data-reading="2">把充气容器和抽成真空的容器放在同一水浴中，打开连通阀。焦耳发现水温没有可测的变化。若将这次自由膨胀理想化为绝热过程，就有 ${i`Q=0`}。气体向真空膨胀，没有外压阻力，故 ${i`W=0`}，内能不变。</p>
      <p>对理想气体，分子间相互作用势能忽略不计，给定组成和物质的量后，内能只依赖温度。于是自由膨胀的初末温度相同。对真实气体，单凭内能不变还不能得出这个结论。</p>
      <p data-reading="4">在定容过程中测得的摩尔热容 ${i`C_{V,m}`} 给出内能对温度的变化率。由于 ${i`U=U(T)`}，它也能计算其他路径的内能变化。</p>
      ${d`\Delta U=\nu\int_{T_1}^{T_2} C_{V,m}(T)\,dT`}
      <p data-reading="5">同理，理想气体的焓 ${i`H=U+pV=U+\nu RT`} 也只依赖温度。对温度求导，两边除以物质的量，得到<strong>迈耶关系</strong>。</p>
      ${d`C_{p,m}=C_{V,m}+R`}
      <p class="td-note">一摩尔理想气体升高一开尔文，定压加热比定容加热多吸收约 8.31 J。这部分能量用于膨胀做功。</p>
    </section>
    <section>
      <h2><span>02</span>同一起点，路径决定功和热</h2>
      <p data-reading="6 7 11">下表取热容近似不变，机械准静态且无摩擦，以气体压强代替外压。各行均有 ${i`\Delta U=\nu C_{V,m}\Delta T`}，由 ${i`Q=\Delta U-W`} 补齐热量。</p>
      <div class="td-table"><table><thead><tr><th>过程</th><th>条件</th><th>外界做功 ${i`W`}</th><th>吸热 ${i`Q`}</th></tr></thead><tbody>
        <tr><td>等容</td><td>${i`V`} 恒定</td><td>0</td><td>${i`\Delta U`}</td></tr>
        <tr><td>等压</td><td>${i`p`} 恒定</td><td>${i`-p\Delta V`}</td><td>${i`\nu C_{p,m}\Delta T`}</td></tr>
        <tr><td>等温</td><td>${i`pV`} 恒定</td><td>${i`-\nu RT\ln(V_2/V_1)`}</td><td>${i`-W`}</td></tr>
        <tr><td>可逆绝热</td><td>${i`pV^\gamma`} 恒定</td><td>${i`\Delta U`}</td><td>0</td></tr>
      </tbody></table></div>
      <details data-reading="8 9"><summary>绝热线为什么比等温线更陡？</summary>
        <p>可逆绝热时 ${i`\nu C_{V,m}\,dT=-p\,dV`}。代入理想气体方程，利用 ${i`\gamma=C_{p,m}/C_{V,m}`} 和迈耶关系，得到</p>
        ${d`\frac{dT}{T}=-(\gamma-1)\frac{dV}{V}`}
        <p>积分后 ${i`TV^{\gamma-1}`} 为常量，也即 ${i`pV^\gamma`} 为常量。经过同一点时，绝热线斜率为 ${i`-\gamma p/V`}，等温线斜率为 ${i`-p/V`}。因为 ${i`\gamma>1`}，绝热膨胀时压强下降更快。</p>
        <p>焦耳自由膨胀虽然也满足 ${i`Q=0`}，却没有经过一系列平衡态，不能使用上述可逆绝热方程。</p>
      </details>
      <details data-reading="10"><summary>多方过程如何统一这些结果？</summary>
        <p>沿 ${i`pV^n=\mathrm{const}`} 的准静态路径，将 ${i`p=p_1(V_1/V)^n`} 代入功的积分。对 ${i`n\ne1`}，有</p>
        ${d`W=\frac{\nu R\Delta T}{n-1},\qquad C_{n,m}=C_{V,m}+\frac{R}{1-n}`}
        <p>取 ${i`n=0`} 为等压，取 ${i`n=\gamma`} 为可逆绝热。固定有限的初末压强比，让 ${i`n\to\infty`}，体积比趋于 1。等温情形 ${i`n=1`} 要单独积分，此时温度不变，不能用有限的过程热容表示热量。</p>
      </details>
    </section>
    <section>
      <h2><span>03</span>三条路径，三种解法</h2>
      <details data-reading="12"><summary>例 1　过原点的直线，已知两个端点的温度</summary>
        <p>一摩尔刚性双原子理想气体，沿 ${i`p=kV`} 从 A 到 B。用梯形面积算气体对外做功，再把两端的 ${i`pV`} 换成温度。</p>
        ${d`W'=\tfrac12(p_2V_2-p_1V_1)=\tfrac12\nu R(T_2-T_1)`}
        <p>忽略振动且转动充分激发，${i`C_{V,m}=5R/2`}，故 ${i`Q=\Delta U+W'=3\nu R(T_2-T_1)`}。另取多方指数 ${i`n=-1`}，也得到 ${i`C_{n,m}=3R`}。</p>
      </details>
      <details data-reading="13"><summary>例 2　氧气压强指数下降，体积加倍</summary>
        <p>设氧气近似为理想气体，沿 ${i`p=p_0e^{-KV}`} 膨胀，${i`K>0`}。从 ${i`V_1`} 积到 ${i`2V_1`}，气体对外做功为</p>
        ${d`W'=\frac{p_0}{K}(e^{-KV_1}-e^{-2KV_1})`}
        <p>对 ${i`\nu RT=pV`} 沿路径微分，得 ${i`\nu R\,dT=p(1-KV)\,dV`}。代入 ${i`\delta Q=dU+p\,dV`}，可求过程热容。</p>
        ${d`C=\frac{\delta Q}{dT}=\nu\left(C_{V,m}+\frac{R}{1-KV}\right)`}
        <p>当 ${i`KV=1`} 时温度对体积的导数为零，过程热容发散。此时可直接从 ${i`\delta Q/dV`} 判断热流方向。</p>
      </details>
      <details open data-reading="14"><summary>例 3　沿直线膨胀，何时由吸热转为放热？</summary>
        <p>一摩尔单原子理想气体沿直线从 ${i`a(1,15)`} 膨胀至 ${i`b(3,5)`}。图中取 ${i`x=V/(1\,\mathrm L)`}、${i`y=p/(10^4\,\mathrm{Pa})`}，于是 ${i`y=20-5x`}。两个坐标单位相乘为 10 J。换用实验台的单位，压强从 150 kPa 减至 50 kPa。</p>
        <p><strong>先找最高温点。</strong> 由 ${i`\nu RT=pV=(10\,\mathrm J)(20x-5x^2)`}，可知温度在 ${i`x=2`} 处达到最大值。</p>
        <p data-reading="15"><strong>再找热量方向改变的位置。</strong> 每一步都要把内能变化和气体对外做功相加。</p>
        ${d`\begin{aligned}\frac{\delta Q}{dx}&=\frac32\frac{d(pV)}{dx}+p\frac{dV}{dx}\\
          &=(10\,\mathrm J)\big[\tfrac32(20-10x)+20-5x\big]\\
          &=(10\,\mathrm J)(50-20x).\end{aligned}`}
        <p data-reading="17">当 ${i`x=2.5`} 时，上式才变为零。此处可逆绝热线的斜率 ${i`-\gamma y/x=-5`}，恰好与给定直线相切。这个条件只在切点成立。</p>
        ${heatIntervals()}
        <p id="lab-passage" data-reading="16 18"><strong>图中着色区间</strong>从 2 L 到 2.5 L，气体对外做功 43.75 J，内能减少 18.75 J，仍需从外界吸收 25 J 才能满足能量守恒。</p>
        <div class="td-table"><table><thead><tr><th>体积区间 / L</th><th>ΔU / J</th><th>W / J</th><th>Q / J</th></tr></thead><tbody>
          <tr><td>1 → 2</td><td>+75</td><td>−125</td><td>+200</td></tr>
          <tr class="td-heat"><td>2 → 2.5</td><td>−18.75</td><td>−43.75</td><td>+25</td></tr>
          <tr><td>2.5 → 3</td><td>−56.25</td><td>−31.25</td><td>−25</td></tr>
          <tr><td>全程</td><td>0</td><td>−200</td><td>+200</td></tr>
        </tbody></table></div>
        <p>逐行用 ${i`\Delta U=Q+W`} 检查。最后一段在放热，而从起点算起的累计吸热量仍为正。请在实验中分别读取这两个量。</p>
        <button class="td-lab" type="button" data-mode="lab">进入活塞量热台 <span aria-hidden="true">→</span></button>
      </details>
    </section>
    <section>
      <h2><span>04</span>再从三条路径核算功和热量</h2>
      <p>先在纸上标出端点和运动方向。展开每一项，检查积分上下限、热容假设和结果的正负。</p>
      ${applications.map(p => `<details data-reading="${pages.indexOf(p) + 1}">
        <summary>${p.title}</summary><p>${p.lead}</p>
        ${p.rows.map(([math, why], j) => `<p><strong>${p.questions[j][0]}</strong>　${why}</p>
          ${equation(math)}`).join('')}
        <p><strong>${p.conclusion}</strong></p>
      </details>`).join('')}
    </section>
    <p class="td-source">配套阅读　《热学》第四版 §4.5，第 194–210 页。多方过程及指数路径例题可参阅第 206–209 页。</p>
  </div></article>`
}

