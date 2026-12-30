import {coexistence,equilibrium,pressure,trial,pressureCeiling} from '../thermodynamics/coexistence.js'
import {setup,range,row,fallback} from './td-instruments.js'
import {camera,keys,move,tap,base,consoleBox} from './td-first-law-bench.js'
import {marks,gauge,dialKnob} from './td-kinetics.js'
import {particles,randomSequence} from './td-gas-bench.js'
import {lit} from './td-transport-bench.js'
import {skin,linspace,scalar,signed,ratio} from './td-phase-bench.js'

// Share the Maxwell solver with the Week 3 revisit, lesson workbook and p-v-T surface.
const reference=coexistence(.9)
const pt=linspace(57,q=>{const t=.86+.14*q;return [t,t<1?coexistence(t).p:1]})
export function coexistenceState({t=.9,u,gas,probe}){
  const sat=t===.9?reference:coexistence(t)
  const volume=sat&&gas!==undefined?sat.left+gas*(sat.right-sat.left)/100:u
  const eq=equilibrium(t,volume,sat),raw=pressure(t,volume)
  const liquidVolume=eq.liquid===null?null:sat.left*eq.liquid
  const vaporVolume=eq.gas===null?null:sat.right*eq.gas
  const vaporShare=vaporVolume===null?null:vaporVolume/volume
  const test=sat&&probe!==undefined?trial(t,probe,sat):null
  return {sat,volume,t,raw,eq,test,liquidVolume,vaporVolume,vaporShare,ceiling:pressureCeiling(eq.p)}
}

const curve=(a,b,n,f)=>linspace(n,q=>[a+q*(b-a),f(a+q*(b-a))])
const line=(part,x,y)=>part.map(([u,p],i)=>(i?'L':'M')+scalar(x(u),3)+' '+scalar(y(p),3)).join('')
function companion(fig,x){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),pv=fig.querySelector('svg')
  const area=document.createElementNS(ns,'g')
  pv.insertBefore(area,pv.querySelector('.thermo-traveled'))
  svg.setAttribute('viewBox','0 0 278 117')
  svg.setAttribute('role','img');svg.setAttribute('aria-label','从当前平衡点投影到压强温度图')
  let ceiling=1.6
  const tx=t=>33+223*(t-.86)/.24,py=p=>91-65*p/ceiling
  svg.innerHTML=`<g class="thermo-grid"><text x="4" y="13">p / p₍c₎　·　同一平衡状态</text>
    <path class="thermo-axis" d="M33 23V91H256"/>
    ${[0,.8,1.6].map(p=>`<path d="M33 ${py(p)}H256"/><text x="28" y="${py(p)+3}" class="projection-pressure" text-anchor="end">${p}</text>`).join('')}
    ${[.86,.92,1,1.06,1.1].map(t=>`<path d="M${tx(t)} 26V91"/><text x="${tx(t)}" y="105" text-anchor="middle">${t}</text>`).join('')}
    <text x="254" y="14" text-anchor="end">T / Tc</text></g>
    <path class="projection-saturation" d="${line(pt,tx,py)}" fill="none" stroke="#0d927e" stroke-width="2.3"/>
    <circle class="projection-critical" cx="${tx(1)}" cy="${py(1)}" r="3.2" fill="#3776ad"/>
    <path class="thermo-guides"/><circle r="4.6" class="thermo-cursor"/>`
  pv.after(svg)
  return v=>{
    const s=coexistenceState(v)
    if(ceiling!==s.ceiling){
      ceiling=s.ceiling
      svg.querySelectorAll('.projection-pressure').forEach((node,i)=>{node.textContent=i*ceiling/2})
      svg.querySelector('.projection-saturation').setAttribute('d',line(pt,tx,py))
      svg.querySelector('.projection-critical').setAttribute('cy',py(1))
    }
    const dx=tx(s.t),dy=py(s.eq.p)
    svg.querySelector('.thermo-guides').setAttribute('d','M'+dx+' 91V'+dy+'H33')
    const dot=svg.querySelector('.thermo-cursor')
    dot.setAttribute('cx',dx);dot.setAttribute('cy',dy)
    const y=p=>151-130*p/ceiling
    area.replaceChildren()
    if(!s.test)return
    const {left,middle,right}=s.test
    for(const [a,b,color] of [[left,middle,'#4497d0'],[middle,right,'#e8833f']]){
      const patch=document.createElementNS(ns,'path')
      patch.setAttribute('d',line(curve(a,b,81,u=>pressure(s.t,u)),x,y)+'Z')
      patch.setAttribute('fill',color);patch.setAttribute('opacity','.52')
      area.append(patch)
    }
  }
}
const trialText=s=>Math.abs(s.test.difference)<1e-6?'面积相等':s.test.difference>0?'提高试探线':'降低试探线'
const match=()=>({probe:+reference.p.toFixed(7)})
const normal=kind=>kind==='maxwell'?match:kind==='critical'?()=>({t:1,u:1}):()=>({gas:50})
// Representative, noninteracting tracers in a cylinder. A reflection maps the
// current chord to the next one by a fixed angle. The two end caps reflect
// the axial motion independently. None of these paths enter the equation of state.
export function vaporTracer(random){
  const R=.545, r=R*Math.sqrt(random()), a=2*Math.PI*random(), start=random()
  const direction=2*Math.PI*random(),vertical=2*random()-1,flat=Math.sqrt(1-vertical**2)
  const offset=r*Math.cos(a-direction),impact=r*Math.sin(a-direction)
  const half=Math.sqrt(R*R-impact*impact)
  const angle=Math.atan2(-2*half*impact,impact*impact-half*half)
  return (distance,height)=>{
    const u=offset+half+distance*flat,reflections=Math.floor(u/(2*half))
    const phi=direction+angle*reflections,c=Math.cos(phi),s=Math.sin(phi)
    const along=u-2*half*reflections-half
    const span=Math.max(.001,height-.044)
    const q=start+distance*vertical/span
    const y=height/2+span*(.5-Math.abs(q-2*Math.floor(q/2)-1))
    return [along*c-impact*s,y,along*s+impact*c]
  }
}

function bench(b,kind){
  const test=kind==='maxwell',critical=kind==='critical'
  base(b,0,-1.294,.04,4.313,1.653)
  const x=-1.188,y=-.883,r=.608,k=.511
  b.cylinder(.759,.186,x,-1.104,0,b.steel)
  b.cylinder(.712,.156,x,-.958,0,b.enamel)
  const shell=b.mesh(new b.T.CylinderGeometry(r,r,2.436,72,1,true),b.glass,x,.32,0)
  for(const side of [-1,1]){
    b.ring(r+.036,.037,x,side<0?y:1.542,0,b.chrome,'y')
    b.cylinder(.038,2.543,x+side*.689,.254,-.184,b.steel)
    b.cylinder(.069,.117,x+side*.689,1.507,-.184,b.brass,'y',undefined,6)
  }
  const water=b.cylinder(r-.016,1,x,0,0,skin(b,0x048fad,.77))
  const surface=b.cylinder(r-.018,.012,x,0,0,lit(b,0x2df5e3))
  const mist=b.cylinder(r-.019,1,x,0,0,skin(b,0xe7a03a,.21))
  const slider=b.group('活塞与密封圈')
  slider.position.x=x
  b.cylinder(.592,.089,0,.054,0,b.steel,'y',slider)
  b.ring(.579,.023,0,.039,0,b.rubber,'y',slider)
  b.cylinder(.18,.053,0,.127,0,b.brass,'y',slider)
  const handle=b.cylinder(.073,1,x,0,0,b.chrome)
  const gases=particles(b.T,b.body,76,.021,0xf3a02b)
  const rnd=randomSequence(604)
  const tracers=linspace(76,()=>vaporTracer(rnd))
  let distance=0,count=0,offset=0,height=0,speed=0
  function drawGas(){
    for(let i=0;i<count;i++){
      const [dx,dy,dz]=tracers[i](distance,height)
      gases.put(i,x+dx,y+offset+dy,dz)
    }
    gases.finish(count)
  }
  b.scale(-.348,.271,.101,.248,2.311/.892,['0','','1','','2','','3','','4',''],2)
  const caption=b.screen(1.185,.345,x,-1.04,.712)
  const instrument=b.group('等温线观测窗')
  b.box(2.182,2.307,.525,1.035,.201,-.115,b.enamel,instrument)
  b.support(1.035,-.91,-.145,.137)
  for(const a of [-1,1])for(const d of [-1,1])b.bolt(1.035+.992*a,.201+1.053*d,.16)
  const scope=gauge(b,1.037,.545,.256,1.873,1.303)
  const wheel=dialKnob(b,.498,-.519,.172)
  const monitor=b.screen(1.127,.461,1.435,-.493,.173)
  marks(b,test?'试探压强':'恒温槽',.493,-.805,.19,.605,.114)
  const lcd=consoleBox(b,1.014,-1.087,.942,test?['线下 A−','线上 A+']:['液相 / %','气相 / %'])
  function display(s,v){
    scope('P　·　等温线', (c,W,H)=>{
      const X=u=>(u-.5)*W/4,Y=p=>H-p*H/s.ceiling
      c.beginPath();c.rect(0,0,W,H);c.clip()
      function plot(data,color,width,fill=false){
        c.beginPath();data.forEach(([u,p],i)=>c[i?'lineTo':'moveTo'](X(u),Y(p)))
        if(fill){c.closePath();c.fillStyle=color;c.fill()}
        c.strokeStyle=color;c.lineWidth=width;c.stroke()
      }
      for(const u of [1,2,3,4])plot([[u,0],[u,s.ceiling]],'#476566',1)
      for(const p of [.25,.5,.75].map(q=>q*s.ceiling))plot([[.5,p],[4.5,p]],'#476566',1)
      const raw=u=>pressure(s.t,u)
      if(s.test){
        const {left,middle,right}=s.test
        plot(curve(left,middle,87,raw),'#378aca',3,true)
        plot(curve(middle,right,87,raw),'#cc6936',3,true)
        plot([[.5,v.probe],[4.5,v.probe]],'#f7be67',4)
      }
      plot(curve(.5,4.5,252,raw),'#c6f7f0',6)
      if(s.sat){
        plot([[s.sat.left,s.sat.p],[s.sat.right,s.sat.p]],'#42dbc8',5)
        for(const u of [s.sat.a,s.sat.b]){
          c.fillStyle='#b7c9d0';c.beginPath();c.arc(X(u),Y(raw(u)),6,0,Math.PI*2);c.fill()
        }
      }
      c.fillStyle='#ff7753';c.beginPath();c.arc(X(s.volume),Y(s.eq.p),11,0,Math.PI*2);c.fill()
    },s.sat?'t = '+scalar(s.t,3)+'　　u →':'单相　　u →')
  }
  return {connect(api){
    if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)api.setPlaying(false)
    move(api,[slider,handle,shell],critical||test?'u':'gas',critical||test?'平均体积':'气相份额','上下拖动活塞',true)
    move(api,wheel,test?'probe':'t',test?'试探线':'温度比','上拖旋钮增大读数',true)
    tap(api,instrument,'实验定位',test?'点表框归到等面积线':critical?'点表框到临界点':'点表框回到各半',normal(kind))
  },set(v,s){
    const h=k*s.volume,phase=s.eq.phase,mixed=s.vaporShare!==null
    const fraction=mixed?s.vaporShare:phase==='压缩液体'?0:1
    const l=h*(1-fraction),g=h*fraction
    const single=!s.sat
    slider.position.y=y+h
    handle.scale.y=1.667-slider.position.y
    handle.position.y=slider.position.y+handle.scale.y/2
    surface.visible=mixed&&g>1e-7&&l>1e-7
    surface.position.y=y+l
    water.visible=l>1e-7;water.scale.y=l;water.position.y=y+l/2
    mist.visible=g>1e-7;mist.scale.y=g;mist.position.y=y+l+g/2
    mist.material.color.set(single?0x67a6a3:0xf2ae58)
    mist.material.opacity=single?Math.min(.65,.33/s.volume):.16
    count=mixed?Math.round(76*s.eq.gas):g?76:0
    offset=l;height=g;speed=.62*Math.sqrt(s.t)
    drawGas()
    caption('u = '+scalar(s.volume,3),phase)
    monitor(test?'P₀':'P 平衡',scalar(test?v.probe:s.eq.p,4))
    wheel.rotation.z=Math.PI*1.46*(.5-(test?(v.probe-.56)/.16:(s.t-.86)/.24))
    const numbers=s.test?[s.test.below,s.test.above].map(a=>scalar(a,5)):[s.eq.liquid,s.eq.gas].map(n=>n===null?'—':scalar(100*n,1))
    lcd.forEach((print,i)=>print(numbers[i]))
    display(s,v)
  },reset(){distance=0},frame(dt){
    if(!count||!dt)return false
    distance+=speed*dt
    drawGas()
  }}
}

function station(kind){
  const test=kind==='maxwell',critical=kind==='critical'
  const temperature=range('t','温度比 T / Tc',.86,critical?1.1:.995,.005,critical?.99:.9,'',3)
  const volume=range('u','摩尔体积比 v / vc',.5,4.5,.005,test?1.5:1,'',3)
  const volumeLine=range('gas','气相摩尔分数',0,100,1,50,'%',0)
  const level=range('probe','试探压强比 P₀',.56,.72,.0000001,.7,'',7)
  return setup({
    id:'td-coexistence',title:test?'麦克斯韦等面积台':critical?'气液临界点':'气液共存与杠杆法则',camera,
    task:test?'固定 t = 0.900，比较试探线在 0.600 和 0.700 的两块面积，调到相等。再改变气缸体积，观察真正的平衡压强。':
      critical?'固定 u = 1，升温经过临界点。观察两个端点如何靠拢。超过临界温度以后继续移动活塞，还能区分两相吗？':
      '拖动活塞，对比平台中点的气相摩尔分数与体积占比。先到两个端点，再移动到中点，观察压强温度图上的位置。',
    model:'约化范德瓦耳斯模型。t = T/Tc，u = v/vc，P = p/pc。青色为液体，橙色为蒸气，筒内高度按体积，两相区内示踪粒子数表示气相物质量。运动仅作示意，不参与压强计算。超临界为连续单相。两图使用同一平衡点，压强升高时两图和仪表纵轴同步扩展。'+
      (test?'试探线只用于均匀态曲线的有向积分，气缸始终显示平衡解。':'两相区外不显示相分数。临界点处杠杆法分母为零。'),
    controls:test?[level,volume]:critical?[temperature,volume]:[volumeLine,temperature],
    calculate:coexistenceState,legend:keys('液体','蒸气','平衡状态'),
    labels:test?['下方面积','上方面积','上减下']:critical?['温度比','平衡压强比','平台宽度']:['液相 / %','气相 / %','气相体积 / %'],
    equation:test?'A = ∫ (P − P₀) du':critical?'P = 8t/(3u−1) − 3/u²':'x气 = (u − u液) / (u气 − u液)',
    hint:'拖活塞改体积，上拖旋钮调'+(test?'试探线':'温度'),
    presets:test?[...[.6,.65,.7].map(p=>[p.toFixed(3),{probe:p}]),['例题',{u:1.5,probe:.7}]]:
      critical?[.9,.99,1,1.05].map(t=>['t '+t.toFixed(2),{t,u:1}]):
      [['饱和液体',{gas:0}],['四分之一',{gas:25}],['各半',{gas:50}],['饱和蒸气',{gas:100}]],
    action:[test?'等面积线':critical?'临界点':'各半',normal(kind)],
    slider:test?{title:'试探压强',max:.16,step:.0000001,move:q=>({probe:+(.56+q).toFixed(7)})}:
      critical?{title:'温度比',max:.24,step:.005,move:q=>({t:+(.86+q).toFixed(3)})}:{title:'气相摩尔百分数',max:100,step:1,move:gas=>({gas})},
    chart:{title:test?'有向面积与平衡投影':'同一状态的两张图',xLabel:'v / vc',yLabel:'p / pc',xTicks:[.5,1,2,3,4,4.5],yTicks:[0,.4,.8,1.2,1.6],
      legend:['均匀模型',test?'试探线':'平衡等温线'],companion,
      note:test?'蓝区在线下，橙区在线上。下图只投影气缸实际的平衡点，不跟随试探线移动。':'上图的两相线段对应下图共存线上的一个点。移动活塞，再调节温度，比较点的移动。'},
    read:(v,s)=>[
      row(test?'面积差':critical?'相态':'气相摩尔分数',test?signed(s.test.difference,6):critical?s.eq.phase:ratio(s.eq.gas),true),
      ...(test?[row('线下',scalar(s.test.below,6)),row('线上',scalar(s.test.above,6)),row('调节方向',trialText(s)),row('交点', [s.test.left,s.test.middle,s.test.right].map(q=>scalar(q,3)).join(' / '))]:[]),
      row('液相摩尔分数',ratio(s.eq.liquid)),...(test||critical?[row('气相摩尔分数',ratio(s.eq.gas))]:[]),
      row('气相体积占比',ratio(s.vaporShare)),row('体积比 u',scalar(s.volume,4)),row('平衡压强比',scalar(s.eq.p,5)),row('均匀态压强比',scalar(s.raw,5)),
      row('共存端点',s.sat?scalar(s.sat.left,4)+' / '+scalar(s.sat.right,4):'无两相平台'),row('失稳界限',s.sat?scalar(s.sat.a,4)+' / '+scalar(s.sat.b,4):'无回弯')],
    dial:(v,s)=>({
      indicators:test?[scalar(s.test.below,5),scalar(s.test.above,5),signed(s.test.difference,5)]:critical?[scalar(s.t,3),scalar(s.eq.p,4),s.sat?scalar(s.sat.right-s.sat.left,4):'—']:
        [s.eq.liquid,s.eq.gas,s.vaporShare].map(n=>scalar(n*100,1)),
      detail:test?trialText(s):s.eq.phase+' · u '+scalar(s.volume,3),
      position:test?'P₀ '+scalar(v.probe,5):critical?'t '+scalar(s.t,3):'气相 '+v.gas+'%',
      offset:test?v.probe-.56:critical?s.t-.86:v.gas,x:s.volume,cursor:'P '+scalar(s.eq.p,4),
      ceiling:s.ceiling,curves:[x=>pressure(s.t,x),test?()=>v.probe:x=>equilibrium(s.t,x,s.sat).p]}),
    create:b=>bench(b,kind),
  })
}
const rigs={main:station('main'),maxwell:station('maxwell'),critical:station('critical')}
export const arrange=key=>rigs[key]??rigs.main
export const showFallback=(el,key)=>fallback(el,arrange(key))
export default rigs.main
