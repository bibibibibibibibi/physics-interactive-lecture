// Chapter 1.6. Use the dimensional values in the Week 3 calculation.
const RT=25  // L bar per mole
export const week3Example={a:2.25,b:.024,v:.11}
export function gasAt(a,b,v) {
  if(![a,b,v].every(Number.isFinite) || a<0 || b<0 || v<=b)throw RangeError('要求 a ≥ 0、b ≥ 0、Vₘ > b')
  const ideal=RT/v, repulsive=RT/(v-b), attraction=a/(v*v)
  const p=repulsive-attraction
  return {ideal,repulsive,attraction,p,z:p/ideal,slope:2*a/v**3-RT/(v-b)**2,
    t:a>0&&b>0?RT*27*b/(8*a):null, u:b>0?v/(3*b):null}
}
const storageKey='thermodynamics:isotherm:v1'
const valid=({a,b,v}={})=>[a,b,v].every(Number.isFinite)&&a>=0&&a<=2.5&&b>=0&&b<=.06&&v>=.1&&v<=1
export function recall(){
  try {
    const list=JSON.parse(localStorage.getItem(storageKey))
    return Array.isArray(list)?list.filter(sample=>sample&&valid(sample)).slice(-2):[]
  }catch{return []}
}
const fmt=(value,d=2)=>value.toFixed(d).replace('-','−')
function chart({a,b,v},type,caption){
  const x=t=>54+380*(t-.1)/.9
  const data=Array.from({length:361},(_,i)=>{
    const vi=.1+i/400
    return {v:vi,...gasAt(a,b,vi)}
  })
  const state=gasAt(a,b,v)
  const max=type==='p'?Math.ceil(Math.max(...data.map(q=>q.p),250)/100)*100:2.5
  const y=p=>227-195*p/max
  const path=fn=>data.map((q,i)=>(i?'L':'M')+x(q.v).toFixed(2)+','+y(fn(q)).toFixed(2)).join('')
  const actual=path(q=>q[type]),ref=path(q=>type==='p'?q.ideal:1)
  const ticks=[0,.2,.4,.6,.8,1]
  return `<svg width="460" height="280" viewBox="0 0 460 280" role="img" aria-label="${caption}，标记当前摩尔体积 ${v}，读数 ${fmt(state[type])}">
   <g fill="#284465" font-size="14"><text x="10" y="18">${caption}</text>
   ${ticks.map(f=>`<path d="M54 ${y(f*max)}H435" stroke="#d2dce9"/><text x="46" y="${y(f*max)+5}" text-anchor="end">${+(f*max).toFixed(1)}</text>`).join('')}
   ${[.1,.2,.4,.6,.8,1].map(t=>`<text x="${x(t)}" y="247" text-anchor="middle">${t}</text>`).join('')}
   <text x="438" y="271" text-anchor="end">Vₘ / (L·mol⁻¹)</text></g>
   <path d="M54 29V227H438" stroke="#294668" fill="none"/>
   <path d="${ref}" stroke="#1855a0" stroke-width="2.5" stroke-dasharray="7 4" fill="none"/>
   <path d="${actual}" stroke="#00796c" stroke-width="3" fill="none"/>
   <path d="M${x(v)} 31V227" stroke="#a74717" stroke-dasharray="3 3"/>
   <circle cx="${x(v)}" cy="${y(state[type])}" r="5" fill="#b84216" stroke="white" stroke-width="1.4"/></svg>`
}
export function comparisons(list) {
  return list.map(({a,b,v},i)=>{
    const g=gasAt(a,b,v)
    const reduced=g.t==null?'a 或 b 为零，无此临界归一化。':
      `T/Tc = ${fmt(g.t,3)}，Vₘ/Vc = ${fmt(g.u,3)}。${g.t<1?'低于临界温度。':g.t===1?'正好处于临界温度。':'高于临界温度，压缩不会进入气液平台。'}`
    return `<div><strong>${i?'乙':'甲'}　a = ${a}，b = ${b}，Vₘ = ${v} L/mol</strong>
      <p>p = ${fmt(g.p)} bar，理想值 ${fmt(g.ideal)} bar，Z = ${fmt(g.z,3)}。${reduced}</p></div>`
  }).join('')
}
export function mount(root){
  const settings=[['a','吸引参数 a / (bar·L²·mol⁻²)',0,2.5,.01,2],['b','排除体积 b / (L·mol⁻¹)',0,.06,.001,.05],['v','摩尔体积 Vₘ / (L·mol⁻¹)',.1,1,.005,1]]
  root.innerHTML=`<section class="panel">
    <h2>压缩到多小，真实气体的压强才更高？</h2>
    <p>保持 RT = 25 L·bar/mol。先在 1 L/mol 和 0.1 L/mol 各读一次，再只改 a 或 b。比较模型值与理想值。</p>
    <div class="controls">${settings.map(([id,name,min,max,step,value])=>`<label>${name}　<output></output>
      <input id="iso-${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join('')}</div>
    <div class="actions"><button data-state="0">1 L/mol</button><button data-state="1">0.1 L/mol</button>
      <button data-state="2">撤去两项修正</button><button data-state="3">第六章 · 临界温度以下</button></div>
    <p class="conclusion" data-current role="status"></p>
    <div class="gas-charts"></div>
    <small>绿实线为均匀范德瓦耳斯模型，蓝虚线为理想气体，橙点为本次取样。Z = pVₘ/(RT)。</small>
    <p data-state-check></p>
    <details><summary>怎样判断两项修正恰好抵消？</summary>
      <p>从 p = RT/(Vₘ − b) − a/Vₘ² 减去 RT/Vₘ。令二者相等，通分得 RTbVₘ = a(Vₘ − b)。若 a &gt; RTb、b &gt; 0，解为 Vₘ = ab/(a − RTb)。</p>
      <p>初始 a = 2，b = 0.05，交点在 0.1333 L/mol 附近。一点上的 Z 等于一，不能保证相邻体积也符合理想模型。</p>
    </details>
    <div class="actions"><button class="primary" data-save>记录等温线与读数</button><button data-reset>恢复初始条件</button></div>
    <small data-status role="status">在本机浏览器保留最近两次，6-4 的共存实验也可调出。</small>
  </section><section class="panel"><h2>两次读数对照</h2><div data-records></div>
    <a href="?mode=activity&id=td-c06-s04">进入 6-4 · 查看共存平台与相图 →</a></section>`
  const find=s=>root.querySelector(s)
  const inputs=settings.map(([id])=>find('#iso-'+id))
  const records=recall()
  const current=()=>({a:inputs[0].valueAsNumber,b:inputs[1].valueAsNumber,v:inputs[2].valueAsNumber})
  function show(){
    const state=current(),{a,b,v}=state
    const g=gasAt(a,b,v)
    inputs.forEach(el=>el.parentElement.querySelector('output').textContent=el.value)
    find('[data-current]').textContent=`p = ${fmt(g.repulsive)} − ${fmt(g.attraction)} = ${fmt(g.p)} bar，理想值 ${fmt(g.ideal)} bar。压缩因子 Z = ${fmt(g.z,3)}。`
    find('.gas-charts').innerHTML=chart(state,'p','p / bar')+chart(state,'z','Z')
    const validity=g.slope>=0?'此处斜率非负，均匀模型不再给出通常的稳定单相。':
      g.t!=null && g.t<1?'低于临界温度，斜率为负也可能处于亚稳态。请在第六章核对共存区。':'所选点的等温斜率为负。'
    find('[data-state-check]').textContent=`排除体积使压强增加 ${fmt(g.repulsive-g.ideal)} bar，吸引使压强减小 ${fmt(g.attraction)} bar。${validity}`
  }
  function restore(values){values.forEach((v,i)=>{inputs[i].value=String(v)});show()}
  function table(){
    const slot=find('[data-records]')
    slot.innerHTML=comparisons(records)||'先记录一次，再拖动摩尔体积。'
    records.forEach(({a,b,v},i)=>{
      const button=document.createElement('button')
      button.textContent='调出'+(i?'乙':'甲')+'的曲线'
      button.onclick=()=>restore([a,b,v])
      slot.children[i].append(button)
    })
  }
  inputs.forEach(el=>el.oninput=show)
  root.querySelectorAll('[data-state]').forEach((el,i)=>el.onclick=()=>{
    const {a,b,v}=current()
    restore([[a,b,1],[a,b,.1],[0,0,v],[week3Example.a,week3Example.b,week3Example.v]][i])
  })
  find('[data-reset]').onclick=()=>restore([2,.05,1])
  find('[data-save]').onclick=()=>{
    records.push(current());if(records.length>2)records.shift()
    table()
    try{
      localStorage.setItem(storageKey,JSON.stringify(records))
      find('[data-status]').textContent='已保存在本机。可在第六章对照临界温度和共存区。'
    }catch{find('[data-status]').textContent='本机浏览器禁止保存，请抄录下方读数。'}
  }
  show();table()
}
