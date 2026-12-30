import { R, speedBand, speedDensities } from '../labs/td-speed-distribution.js'

// The seed is deliberately shared when a control changes. Rebinning does not
// resample the gas. Temperatures and masses act on the same reduced speeds.
export function speedSample(seed,n){
  let state=seed>>>0
  const uniform=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)+.5)/4294967296
  const normal=()=>Math.sqrt(-Math.log(uniform()))*Math.cos(2*Math.PI*uniform())
  return Float64Array.from({length:n},()=>Math.hypot(normal(),normal(),normal()))
}
const f=(x,d=1)=>x.toFixed(d)
const percent=x=>x<.0001?(x*100).toExponential(2)+'%':f(x*100,2)+'%'
export function distribution({m,t,lo,hi,scaled,bin,n},sample){
  const peak=Math.sqrt(2*R*t/(m/1000)),avg=2*peak/Math.sqrt(Math.PI),rms=Math.sqrt(1.5)*peak
  const low=scaled ? .8*peak:lo,high=scaled?1.2*peak:hi
  const {gasBand,beamBand,moment,conditional}=speedBand(peak,low,high)
  const bins=[]
  let hits=0,sum=0
  for(let i=0;i<n;i++){
    const v=sample[i]*peak, j=Math.floor(v/bin)
    bins[j]=(bins[j]??0)+1
    if(v>=low&&v<high){hits++;sum+=v}
  }
  return {m,t,n,bin,bins,peak,avg,rms,low,high,gasBand,beamBand,moment,conditional,hits,observed:hits?sum/hits:null}
}

function plot(s,withBeam){
  const {peak,avg,rms,bins,bin,n,low,high}=s
  const maxX=Math.ceil(Math.max(high,peak*3,bins.length*bin)/500)*500
  const maxY=Math.ceil(1.1*Math.max(1/peak,...bins.filter(Boolean).map(k=>k/n/bin))*10000)/10000
  const x=v=>69+592*v/maxX,y=density=>278-218*density/maxY
  const line=(a,b,field)=>Array.from({length:301},(_,i)=>{
    const v=a+(b-a)*i/300
    return (i?'L':'M')+f(x(v))+','+f(y(speedDensities(v,peak)[field]))
  }).join('')
  const lines=[[peak,'#0b4a91'],[avg,'#027767'],[rms,'#8b3b84']]
  const columns=bins.map((k,i)=>`<rect x="${x(bin*i)}" y="${y(k/n/bin)}" width="${Math.max(.1,x(bin)-x(0)-.5)}" height="${278-y(k/n/bin)}" fill="#c2d3ec" stroke="white" stroke-width=".6"><title>${i*bin}–${(i+1)*bin} m/s · ${k} 个，柱高 ${(k/n/bin).toPrecision(4)} s/m</title></rect>`).join('')
  return `<svg viewBox="0 0 685 342" width="730" role="img" aria-label="归一化速率分布。阴影区间从 ${f(low)} 到 ${f(high)} 米每秒，体内占 ${percent(s.gasBand)}。" style="margin:auto">
    <g font-size="16" fill="#314d70"><text x="666" y="24" text-anchor="end">概率密度 / (10⁻³ s/m)</text>
    <text x="657" y="333" text-anchor="end">速率 / (m/s)</text>
    ${[0,.25,.5,.75,1].map(z=>`<text text-anchor="end" x="57" y="${y(z*maxY)+6}">${f(z*maxY*1000,2)}</text>
       <path stroke="#d1deeb" d="M69 ${y(z*maxY)}H661"/><text text-anchor="middle" x="${x(z*maxX)}" y="303">${z*maxX}</text>`).join('')}</g>
    ${columns}
    <path fill="#63cabe" opacity=".64" d="${line(low,high,'gas')} L${x(high)} 278 H${x(low)}Z"/>
    <path stroke="#163558" fill="none" d="M69 50V278H665"/>
    <path d="${line(0,maxX,'gas')}" stroke="#1e58a1" fill="none" stroke-width="3.5"/>
    ${withBeam?`<path d="${line(0,maxX,'beam')}" stroke="#c65a25" stroke-dasharray="8 4" fill="none" stroke-width="3"/>`:''}
    ${lines.map(([v,c],i)=>`<path stroke="${c}" d="M${x(v)} ${22+i*19}V278" stroke-dasharray="4 4" stroke-width="2"/>
       <circle cx="${x(v)}" cy="${16+i*19}" r="9" fill="${c}"/><text text-anchor="middle" x="${x(v)}" y="${21+i*19}" font-size="13" fill="white">${i+1}</text>`).join('')}
    ${[low,high].map(v=>`<path stroke="#008570" d="M${x(v)} 278V${y(speedDensities(v,peak).gas)}" stroke-width="2.5"/>`).join('')}
  </svg>`
}
function summary(s){
  return `${s.t} K，${s.m} g/mol。${f(s.low)}–${f(s.high)} m/s 内，理论占 ${percent(s.gasBand)}，条件平均 ${f(s.conditional,2)} m/s。模拟抽样 ${s.hits}/${s.n}，箱宽 ${s.bin} m/s。`
}
export function mount(root) {
  const unit=new URLSearchParams(location.search).get('id')
  const beam=['td-c02-s05','td-c02-s06'].includes(unit)
  const select=(id,name,items)=>`<label>${name}　<select id="speed-${id}">${items.map(([value,text])=>`<option value="${value}">${text}</option>`).join('')}</select></label>`
  const range=(id,name,min,max,value,step)=>`<label>${name}　<output></output><input id="speed-${id}" type="range" min="${min}" max="${max}" value="${value}" step="${step}"></label>`
  root.innerHTML=`<section class="panel"><h2>同一批粒子，换一种取样方式</h2>
    <p>浅蓝柱表示模拟样本，蓝线是体内速率密度，绿色阴影表示所选概率。改变箱宽，先看柱高，再看选中的粒子数。</p>
    <div class="controls">
      ${select('m','气体',[[28,'氮 · 28 g/mol'],[32,'氧 · 32 g/mol'],[4,'氦 · 4 g/mol']])}
      ${select('n','样本数',[[2000,2000],[100,100],[500,500],[10000,10000]])}
      ${select('bin','箱宽',[[50,'50 m/s'],[25,'25 m/s'],[100,'100 m/s'],[200,'200 m/s']])}
      ${range('t','温度 / K',200,800,300,10)}
      ${range('lo','下限 / (m/s)',0,3600,300,5)}
      ${range('hi','上限 / (m/s)',5,3800,500,5)}
    </div>
    <div class="row"><label><input type="checkbox" id="speed-scaled"> 按峰位缩放（0.8–1.2 倍）</label>
      <label><input type="checkbox" id="speed-beam" ${beam?'checked':''}> 叠加小孔束流（橙色虚线）</label></div>
    <div class="actions"><button data-cold>300 K</button><button data-hot>600 K</button>
      <button data-narrow>300–350 m/s</button><button data-reseed>重新抽样</button></div>
    <div data-distribution></div><div class="row speed-ticks"></div>
    <p class="conclusion" data-current aria-live="polite"></p><p data-formula></p>
    <details><summary>用直方图检查计算</summary>
      <p>每个柱高是箱内计数除以总数，再除以箱宽。每一列乘回箱宽相加应得 1。取样区间左闭右开，直接从原始速率计数，区间边界可以在箱内。</p>
      <p>三个速度分量独立，均为均值为零、方差为 RT/M 的高斯变量。改变温度或质量只改变同一组约化样本的速率尺度，点击“重新抽样”才会更换样本。</p>
      <div data-table></div></details>
    <div class="actions"><button data-record class="primary">记录读数</button><button data-reset>复原条件</button></div>
    </section><section class="panel"><h2>两次读数对照</h2><div data-compare>保持箱宽和速率范围不变，比较两种温度。再勾选按峰位缩放。</div></section>`
  const el=s=>root.querySelector(s),field=k=>el('#speed-'+k)
  const list=[]
  let seed=2024,sample=speedSample(seed,10000),state
  function render(){
    const [m,n,bin,t,lo,hi]=['m','n','bin','t','lo','hi'].map(k=>Number(field(k).value))
    const scaled=field('scaled').checked,compare=field('beam').checked
    state=distribution({m,t,lo,hi,scaled,bin,n},sample)
    for(const [key,value] of [['t',t],['lo',f(state.low)],['hi',f(state.high)]]){
      const c=field(key)
      c.parentElement.querySelector('output').textContent=value
      if(key!=='t')c.disabled=scaled
    }
    el('[data-distribution]').innerHTML=plot(state,compare)
    const {peak,avg,rms,bins,gasBand,beamBand,conditional,hits,observed,moment}=state
    el('.speed-ticks').innerHTML=`<b style="color:#0b4a91">① 最概然 ${f(peak)}</b><b style="color:#027767">② 平均 ${f(avg)}</b><b style="color:#8b3b84">③ 方均根 ${f(rms)} m/s</b>`
    el('[data-current]').textContent=summary(state)+(compare?'同区间小孔束流占 '+percent(beamBand)+'。':'')
    el('[data-formula]').textContent=`区间一阶矩 ${moment.toPrecision(5)} m/s，除以概率 ${gasBand.toPrecision(5)}，得到 ${f(conditional,2)} m/s。${hits?'样本中入选者的平均速率为 '+f(observed,2)+' m/s。':'没有样本入选，无法由这个样本估计条件平均。'}`
    el('[data-table]').innerHTML=`<table><thead><tr><th>速率区间 / (m/s)</th><th>计数</th><th>比例</th><th>密度 / (s/m)</th></tr></thead><tbody>${Array.from({length:bins.length},(_,j)=>{
      const k=bins[j]??0
      return `<tr><td>${j*bin}–${(j+1)*bin}</td><td>${k}</td><td>${f(k/n*100,2)}%</td><td>${(k/n/bin).toPrecision(4)}</td></tr>`
    }).join('')}</tbody></table>`
  }
  root.querySelectorAll('input,select').forEach(c=>c.oninput=()=>{
    if(+field('lo').value>=+field('hi').value){
      if(c===field('lo'))field('hi').value=+c.value+5
      else field('lo').value=+field('hi').value-5
    }
    render()
  })
  el('[data-cold]').onclick=()=>{field('t').value=300;render()}
  el('[data-hot]').onclick=()=>{field('t').value=600;render()}
  el('[data-narrow]').onclick=()=>{field('scaled').checked=false;field('lo').value=300;field('hi').value=350;render()}
  el('[data-reseed]').onclick=()=>{sample=speedSample(++seed,10000);render()}
  el('[data-reset]').onclick=()=>mount(root)
  el('[data-record]').onclick=()=>{
    list.push(summary(state))
    if(list.length>2)list.shift()
    el('[data-compare]').replaceChildren(...list.map((r,i)=>{const p=document.createElement('p');p.textContent=(i?'乙　':'甲　')+r;return p}))
  }
  render()
}
