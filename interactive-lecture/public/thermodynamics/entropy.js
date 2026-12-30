// The two classroom instruments share one mole of ideal gas and the same
// temperature. Only equilibrium endpoints enter this comparison.
import { expansionState } from '../labs/td-expansion.js'
import { brakeState } from '../labs/td-availability.js'

const paths = {reversible:'可逆等温', loaded:'等温加制动', free:'绝热自由膨胀'}
const regions = {gas:'气体', bath:'热浴与制动器', total:'气体、热浴与制动器'}
const show = (v, digits=2) => (Math.abs(v)<.5*10**(-digits)?0:v).toFixed(digits).replace('-', '−')
const joules = v => show(v)+'\u00a0J'
const perK = v => show(v,3)+'\u00a0J/K'

export function compareEndpoints({ratio, temp, brake, path, boundary}) {
  if (![ratio,temp,brake].every(Number.isFinite) || ratio<1 || temp<=0 ||
      brake<0 || brake>60 || !Object.hasOwn(paths,path) || !Object.hasOwn(regions,boundary))
    throw new RangeError('请核对温度、体积比、制动刻度和系统边界。')
  const free=path==='free'
  const gas=expansionState({path:free?'free':'reversible',ratio,temperature:temp},1)
  const drive=brakeState({path,ratio,temp,brake:path==='loaded'?brake:0})
  // Positive Q enters the selected system. W′ leaves it. Work diverted to
  // the brake enters the surroundings before it thermalizes in the bath.
  const parts={
    gas:   {heat:gas.heat,  work:-gas.work,   change:gas.gas,    generated:free?gas.gas:0},
    bath:  {heat:-gas.heat, work:-drive.back, change:drive.bath, generated:drive.back/temp},
    total: {heat:0,         work:drive.work,  change:drive.total,generated:drive.total},
  }
  const {heat,work,change,generated}=parts[boundary]
  return {path,boundary,ratio,temp,volume:gas.volume,gas:gas.gas,bath:drive.bath,total:drive.total,
    intake:gas.heat,load:drive.work,dissipated:drive.back,lost:drive.lost,
    heat,work,change,generated,transfer:heat/temp,energy:heat-work}
}

function energyDiagram(s) {
  const red='#b74928',blue='#1e5b9b',green='#077361',ink='#1b354e'
  const text=(x,y,t,c=ink,size=15)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle">${t}</text>`
  const box=(x,y,w,c,name,value)=>`<rect x="${x}" y="${y}" width="${w}" height="57" fill="${c}" fill-opacity=".07" stroke="${c}" rx="6"/>`+
    text(x+w/2,y+23,name,c,16)+text(x+w/2,y+45,value)
  const flow=(d,c,value)=>`<path d="${d}" fill="none" stroke="${value>1e-7?c:'#adbac8'}" stroke-width="2.7"
    ${value>1e-7?'marker-end="url(#flow-'+c.slice(1)+')"':'stroke-dasharray="4 4"'}/>`
  const border={
    gas:'M12 34H172V117H12Z',bath:'M12 164H389V246H12Z',
    total:'M12 34H232V122H389V246H12Z',
  }[s.boundary]
  const markers=[red,blue,green].map(c=>`<marker id="flow-${c.slice(1)}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c}"/></marker>`).join('')
  return `<svg viewBox="0 0 401 258" role="img" aria-label="能量流向与所选边界，虚线框内为${regions[s.boundary]}。">
    <defs>${markers}</defs>
    ${text(200,20,'虚线框内　'+regions[s.boundary],green,16)}
    <path d="${border}" stroke="${green}" fill="none" stroke-width="2" stroke-dasharray="6 4" />
    ${box(24,47,136,blue,'气体','12 → '+show(s.volume,1)+' L')}
    ${box(257,47,120,green,'负载得功',joules(s.load))}
    ${box(24,176,136,red,'热浴',s.temp+' K')}
    ${box(257,176,120,blue,'制动回热',joules(s.dissipated))}
    <path d="M160 76H207" fill="none" stroke="${s.intake>0?blue:'#adbac8'}" stroke-width="2.7" ${s.intake>0?'':'stroke-dasharray="4 4"'}/>
    ${flow('M207 76H253',blue,s.load)}
    ${text(207,64,'轴功',blue)}
    ${flow('M207 76V136H316V172',green,s.dissipated)}
    ${flow('M257 205H164',red,s.dissipated)}
    ${text(208,194,'回热',red)}
    ${flow('M47 176V108',red,s.intake)}
    ${text(122,145,'吸热 '+joules(s.intake),red)}
    </svg>`
}

function entropyDiagram(s) {
  const x=n=>212+n*10
  const rows=[['gas','气体','#1e5b9b'],['bath','环境','#b74928'],['total','整体','#077361']]
  return `<svg viewBox="0 0 401 258" role="img" aria-label="熵变对照，气体 ${perK(s.gas)}，环境 ${perK(s.bath)}，整体 ${perK(s.total)}。">
    <text x="200" y="20" text-anchor="middle" font-size="16" fill="#173556">熵变 / (J/K)</text>
    ${rows.map(([id,label,c],i)=>{
      const n=s[id],y=69+i*59
      return (s.boundary===id?`<rect x="6" y="${y-24}" width="389" height="48" rx="5" fill="#ebf5f8"/>`:'')+
        `<text x="18" y="${y+6}" font-size="17" fill="${c}">${label}</text>
        <rect x="${Math.min(212,x(n))}" y="${y-9}" height="18" width="${Math.abs(n)*10}" fill="${c}" rx="2"/>
        <text x="${x(n)+(n<0?-7:7)}" y="${y+5}" text-anchor="${n<0?'end':'start'}" font-size="16" fill="${c}">${show(n,3)}</text>`
    }).join('')}
    <path d="M212 34V221 M112 221H312" fill="none" stroke="#7a8fa4" stroke-width="1.5"/>
    ${[-10,-5,0,5,10].map(n=>`<path d="M${x(n)} 220v5" stroke="#7a8fa4"/><text x="${x(n)}" y="245" font-size="14" fill="#345675" text-anchor="middle">${n}</text>`).join('')}
    </svg>`
}

export function mount(root) {
  if(root.querySelector('[data-endpoints]'))return
  root.innerHTML=`<section class="panel" data-endpoints>
    <h2>同一份气体，同一对平衡态</h2>
    <p>1 mol 理想气体从 12 L 膨胀到指定体积，初末温度均等于热浴温度。先比较三条路径的气体熵变，再移动虚线框，找出熵在哪里产生。</p>
    <div class="actions" role="group" aria-label="选择膨胀路径">
      ${Object.entries(paths).map(([key,label])=>`<button type="button" data-path="${key}">${label}</button>`).join('')}
    </div>
    <div class="controls">
      <label>终态体积比 <output></output><input data-volume type="range" min="1.2" max="3" value="2" step="0.1"></label>
      <label>热浴温度 <output></output><input data-temp type="range" min="250" max="350" value="300" step="5"></label>
      <label>制动刻度 <output></output><input data-brake type="range" min="0" max="60" value="20" step="1"></label>
    </div>
    <label>所选系统　<select data-system>${Object.entries(regions).map(([key,title])=>`<option value="${key}">${title}</option>`).join('')}</select></label>
    <div class="gas-charts" data-plots></div>
    <p class="conclusion" data-explanation aria-live="polite"></p>
    <div class="actions"><button type="button" data-braked>全部制动</button><button type="button" data-reset>重置实验</button></div>
  </section>
  <section class="panel">
    <h2>同样的端点，三种外部效果</h2>
    <p>三列共用同一体积比和温度。前五行只统计所选系统。吸热 Q、对外做功 W′ 为正。制动器将截留的轴功全部变成热，送回同一热浴。</p>
    <div data-table></div>
    <p data-check></p>
    <details><summary>逐步核对能量与熵</summary><ol>
      <li>只看气体。理想气体的初末温度相同，所以 ΔU = 0。等温可逆路径上 Q = W′ = RT ln(V₂/V₁)。</li>
      <li>自由膨胀时气体既不吸热也不做功。借助刚才的可逆参考路径求熵差，仍得 ΔS = R ln(V₂/V₁)。中途没有给气体指定统一的温度和压强。</li>
      <li>有制动时，制动器在气缸外，气体仍按可逆等温方式膨胀。若制动消耗 D，热浴先供出 Q，再收回 D。环境的熵变为 (D − Q)/T，其中 D/T 是环境中的熵产生。</li>
      <li>合并气体、热浴和制动器，边界只通过传给负载的功。比较三列的负载所得功，少得到的功等于热浴温度乘整体的熵产生。</li>
    </ol><p data-micro></p></details>
  </section>`
  const get=q=>root.querySelector(q)
  const ratio=get('[data-volume]'),temp=get('[data-temp]'),brake=get('[data-brake]'),boundary=get('[data-system]')
  const buttons=[...root.querySelectorAll('[data-path]')]
  let path='free'
  const labels=[
    ['吸热','heat',joules],['对外功','work',joules],['熵传递','transfer',perK],['熵产生','generated',perK],['熵变','change',perK],
    ['负载得功','load',joules],['整体熵变','total',perK],
  ]
  const explain=s=>{
    if(s.boundary==='gas')return s.path==='free'?'实际吸热为零。气体的熵增全部来自气体内部的不可逆过程。':
      '气体沿可逆等温路径吸热。气体获得的熵全部由热传递带入。'
    if(s.boundary==='bath')return s.path==='free'?'气体向真空自由膨胀，外部装置没有热量和功的交换。':
      '热浴供出 '+joules(s.intake)+'，制动器送回 '+joules(s.dissipated)+'。热浴供热使环境熵减，制动耗散使环境熵增。'
    return '外边界绝热。穿过它的功不携带熵，整体熵变等于熵产生。负载在虚线框外。'
  }
  const render=()=>{
    const states=Object.keys(paths).map(p=>compareEndpoints({
      ratio:ratio.valueAsNumber,temp:temp.valueAsNumber,brake:brake.valueAsNumber,boundary:boundary.value,path:p,
    }))
    const s=states.find(x=>x.path===path)
    for(const button of buttons){
      const active=button.dataset.path===path
      button.classList.toggle('primary',active)
      button.setAttribute('aria-pressed',String(active))
    }
    ratio.previousElementSibling.value=show(s.ratio,1)
    temp.previousElementSibling.value=s.temp+' K'
    brake.disabled=path!=='loaded'
    brake.previousElementSibling.value=brake.disabled?'未接入':brake.value+' / 60'
    get('[data-plots]').innerHTML=energyDiagram(s)+entropyDiagram(s)
    get('[data-explanation]').textContent=regions[s.boundary]+'的熵变为 '+perK(s.change)+'。'+explain(s)
    const highlight=v=>v.path===path?' class="selected"':''
    get('[data-table]').innerHTML=`<table class="endpoint-table">
      <caption>${regions[s.boundary]}　·　${s.temp} K　·　体积比 ${show(s.ratio,1)}</caption>
      <thead><tr><th scope="col">量测</th>${states.map(v=>`<th scope="col"${highlight(v)}>${v.path==='free'?'绝热<wbr>自由膨胀':paths[v.path]}${v.path==='loaded'?'（'+brake.value+'/60）':''}</th>`).join('')}</tr></thead>
      <tbody>${labels.map(([title,k,format])=>`<tr><th scope="row">${title}<small>${format===joules?'J':'J/K'}</small></th>${states.map(v=>`<td${highlight(v)}>${show(v[k],format===joules?2:3)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`
    get('[data-check]').textContent='所选系统　ΔU = Q − W′ = '+joules(s.energy)+'。ΔS = Q/T + S产生 = '+perK(s.change)+'。相对无制动可逆过程，负载少得到 '+joules(s.lost)+'。'
    get('[data-micro]').textContent='微观核对　温度相同，动量部分抵消。每个粒子可访问的位置体积扩大到 '+show(s.ratio,1)+' 倍。N 个独立粒子的体积因子相乘，取对数得 Nk ln(V₂/V₁) = '+perK(s.gas)+'。'
  }
  buttons.forEach(button=>button.onclick=()=>{path=button.dataset.path;render()})
  for(const item of [ratio,temp,brake,boundary])item.addEventListener('input',render)
  get('[data-braked]').onclick=()=>{path='loaded';brake.value='60';render()}
  get('[data-reset]').onclick=()=>{
    path='free';ratio.value='2';temp.value='300';brake.value='20';boundary.value='gas';render()
  }
  render()
}
