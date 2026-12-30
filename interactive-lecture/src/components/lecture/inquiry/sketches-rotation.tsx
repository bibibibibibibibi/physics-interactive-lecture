import {
  PI, abs, arc, arrow, atan2, blue, cos, curve, dot, guide, ice, ink, label,
  line, measure, muted, num, rect, red, ring, rule, sin, teal,
} from '../teaching/figures/kit'
import { along, degree } from './graphs'
import { rotor } from './special-models'
import type { Sketches } from './sketch'

// Two 1 kg point masses held by a light rod. A different radius means
// a different preparation, at the same instantaneous v or ω.
function twoRods(r:number,s:number){
  const d=155*r
  return <>
    {line(360,25,360,475,rule,1.8)}
    {label(180,48,'平动',blue)}
    {label(540,48,'绕中心轴转动',teal)}
    {label(180,88,s<5?'v = 2 m/s':'F = 3 N',s<5?blue:red,24)}
    {label(540,88,s<5?'ω = 2 rad/s':'F = 3 N',s<5?teal:red,24)}
    {ring(540,237,d,rule,'none',2.5)}
    {[180,540].map(x=><g key={x}>
      {line(x-d,237,x+d,237,ink,8)}
      {[-1,1].map(k=><g key={k}>
        {s<5&&arrow(x+k*d,237,x+k*d,237-115*(x===180?1:k*r),x===180?blue:teal,6)}
        {dot(x+k*d,237,16,x===180?blue:teal)}
      </g>)}
      {s===5&&arrow(x+(x===180?0:d),237,x+(x===180?0:d),113,red,6)}
    </g>)}
    {dot(540,237,9,ink)}
    {label(528,209,'O',ink,24)}
    {guide(540,250,540,383)}
    {guide(540+d,s===5?107:255,540+d,383,s===5?red:muted)}
    {measure(540,540+d,378,s===5?'d':'r',ink)}
    {label(180,372,'轻杆两端各 1 kg',muted,24)}
    {label(180,443,s===5?'合力通过质心':s===4?'p = 4 kg·m/s':'m = 2 kg',blue,25)}
    {label(540,443,s<2?'m = 2 kg':s===2?'I = '+num(2*r*r)+' kg·m²':
      s===3?'v = '+num(2*r)+' m/s':s===4?'L = '+num(4*r*r)+' kg·m²/s':'M = '+num(3*r)+' N·m',s===5?red:teal,25)}
  </>
}
function forceRate(f:number,s:number){
  const h=31*f
  return <>
    {label(178,44,'合外力沿 y 轴',ink,25)}
    {label(536,44,'力作用在轮缘',ink,25)}
    {line(357,25,357,477,rule,2)}
    {arrow(50,330,50,123,muted,3,15)}
    {label(50,105,'y',muted,24)}
    {rect(85,204,199,68,ice,blue,9,4)}
    {dot(185,238,8,blue)}
    {ring(518,238,111,teal,'#edf9f7',5)}
    {line(518,238,629,238,ink,4)}
    {dot(518,238,10,ink)}{label(496,220,'O',ink,23)}
    {label(570,277,'0.30 m',ink,23)}
    {dot(629,238,10,red)}
    {[185,629].map(x=><g key={x}>
      {f!==0&&arrow(x,238,x,238-h,red,7,19)}
      {label(x+24,246-h,f===0?'0':'F',red,25,'start')}
    </g>)}
    {s>=1&&label(178,406,<>dp<tspan dy="5" fontSize="19">y</tspan><tspan dy="-5">/dt = {num(f)} N</tspan></>,blue,25)}
    {s>=2&&label(536,406,<>dL<tspan dy="5" fontSize="19">z</tspan><tspan dy="-5">/dt = {num(.3*f)} N·m</tspan></>,teal,25)}
    {label(180,467,'y 轴正向朝上',muted,23)}
    {label(540,467,'逆时针为正',muted,23)}
  </>
}

export function wheelMoment(angle:number){
  const arm=.2*abs(sin(angle*degree))
  return [arm,4*sin(angle*degree)]
}
function steeringWheel(angle:number,s:number){
  const u=cos(angle*degree),v=sin(angle*degree),r=137
  return <>
    {label(360,43,'半径 0.20 m　两只手各用力 10 N',ink,26)}
    {ring(360,244,r,'#69849e','#f4f8fc',16)}
    {line(223,244,497,244,'#69849e',11)}
    {line(360,244,360,381,'#69849e',11)}
    {ring(360,244,32,'#69849e',ice,7)}
    {[-1,1].map(k=>{
      const x=360+k*r
      // Perpendicular foot from the hub onto the current line of action.
      const px=360+k*r*v*v,py=244+k*r*v*u
      return <g key={k}>
        {guide(x-167*k*u,244+167*k*v,x+167*k*u,244-167*k*v,red)}
        {s>=1&&line(360,244,px,py,teal,5)}
        {s>=1&&abs(v)>.12&&dot(px,py,6,teal)}
        {arrow(x,244,x+129*k*u,244-129*k*v,red,7,22)}
        {dot(x,244,11,ink)}
      </g>
    })}
    {dot(360,244,8,ink)}
    {label(360,426,s<1?'转动两支红箭头，合力会改变吗？':'绿线为力臂　d = '+num(wheelMoment(angle)[0],3)+' m',s<1?ink:teal,24)}
    {label(360,473,s<2?'从右侧水平向外起算，逆时针为正':'合力为零　轴向合力矩 '+num(wheelMoment(angle)[1],3)+' N·m',s<2?muted:red,24)}
  </>
}
function angleFromHandle(x:number,y:number,previous:number){
  const sign=x<360?-1:1
  const dx=(x-360)*sign-137,dy=(244-y)*sign
  return Math.hypot(dx,dy)<4?previous:atan2(dy,Math.max(0,dx))/degree
}

const initial=rotor.measure(0)
function spinPlot(r:number,s:number) {
  const X=(u:number)=>100+1000*(u-.25),Y=(v:number)=>388-v*106
  const ratio=(x:number,i:number)=>rotor.measure(.8-x)[i]/initial[i]
  const vals=rotor.measure(.8-r)
  return <>
    {label(56,44,'当前值 / 初值',ink,24,'start')}
    {label(649,78,'I₀ = 1 kg·m²，哑铃各 1.5 kg',muted,23,'end')}
    {label(669,44,'初始 r = 0.80 m',muted,24,'end')}
    {[0,1,2].map(y=><g key={y}>
      {line(100,Y(y),650,Y(y),rule,2,'6 6')}
      {label(81,Y(y)+7,y,muted,24,'end')}
    </g>)}
    {arrow(100,388,690,388,ink,3,16)}{arrow(100,388,100,83,ink,3,16)}
    {[.25,.4,.6,.8].map(x=><g key={x}>
      {line(X(x),388,X(x),397,ink,2.5)}
      {label(X(x),428,num(x),muted,23)}
    </g>)}
    {label(680,477,'r / m',ink,24,'end')}
    {guide(X(r),97,X(r),388)}
    {line(100,Y(1),650,Y(1),teal,4)}
    {dot(X(r),Y(1),8,teal)}
    {label(65,477,'━ L',teal,24,'start')}
    {s>=2&&<>
      {curve(u=>[X(u),Y(ratio(u,2))],.25,.8,blue,5)}
      {dot(X(r),Y(ratio(r,2)),9,blue)}
      {label(361,477,s<4?'━ K':'━ K 与 ω 重合',blue,24)}
    </>}
    {s>=3&&<>
      {curve(u=>[X(u),Y(ratio(u,0))],.25,.8,red,5)}
      {dot(X(r),Y(ratio(r,0)),8,red)}
      {label(194,477,'━ I',red,24)}
    </>}
    {label(649,114,s<2?'L = 11.68 kg·m²/s':s===2?'K = '+num(vals[2])+' J':
      s===3?'I = '+num(vals[0])+' kg·m²':'ω = '+num(vals[1])+' rad/s',s===3?red:s>=2?blue:teal,24,'end')}
  </>
}

// In the inertial frame the body initially has zero angular momentum.
// A fixed-magnitude rotor is tilted by θ away from its initial direction.
// The closing side of the triangle is L_body = H_initial − H_now.
export function gimbalTransfer(angle:number) {
  return 20*sin(degree*angle/2)
}
function gimbal(angle:number,s:number){
  const a=degree*angle,x=319+145*sin(a),y=266-145*cos(a)
  return <>
    {label(360,45,'陀螺角动量大小为 10 N·m·s',ink,25)}
    {arc(319,266,145,-PI/3,PI/2,rule,2.5)}
    {line(319,266,319,134,teal,6,'7 8')}
    {arrow(319,149,319,121,teal,5,18)}
    {arrow(319,266,x,y,blue,6)}
    {s>=4&&arrow(x,y,319,121,red,5)}
    {dot(319,266,7,ink)}
    {dot(319,121,6,teal)}
    {label(299,107,s<3?'初始方向':'总角动量',teal,24,'end')}
    {label(306,302,'O',muted,24,'end')}
    {label(36,450,'蓝　陀螺',blue,24,'start')}
    {s>=4&&label(684,450,'红　舱体',red,24,'end')}
    {label(360,450,s<3?'舱体初始静止':'舱体初始静止，外力矩为零',muted,24)}
    {label(360,490,'在惯性系中比较两个时刻',muted,23)}
  </>
}

export const rotationSketches:Sketches={
  'sp1/5':{
    input:['离轴距离 r','m'],range:[.2,.75,.01],start:.5,marks:[.5,.25,.75],
    drag:x=>abs(x-(x<360?180:540))/155,
    draw:twoRods,
    read:(r,s)=>s<2?'把两个质点向外移，哪边的惯性改变？':
      s===2?'质量不变，I = 2 × 1 × '+num(r)+'² kg·m²':
      s===3?'转动时两端速率相等，速度方向相反':
      s===4?'同样的角速度，离轴越远，L 越大':'右图力臂 d = '+num(r)+' m，力与杆垂直',
  },
  'sp1/7':{
    input:['力的 y 分量','N'],range:[-4,4,.1],start:3,at:{3:0},marks:[3,0,-3],
    drag:(_,y)=>(238-y)/31,draw:forceRate,
    read:(f,s)=>s<2?(f===0?'两处力都为零，预测两个变化率':'两图红箭头等长，力的作用点在哪里？'):
      f===0?'此刻变化率为零，动量本身可以不为零':
      '力向'+(f>0?'上':'下')+'，轴向角动量的变化率为'+(f>0?'正':'负'),
  },
  'sp1/8':{
    input:['右手力方向','°'],range:[-90,90,1],start:90,marks:[90,30,0,-90],
    drag:angleFromHandle,draw:steeringWheel,
    read:(a,s)=>s<2?'拖动箭头，让两条作用线都穿过轮心':
      a===0?'两条作用线重合，都通过轴心':
      '两力各贡献 '+num(wheelMoment(a)[1]/2,3)+' N·m，力矩同号',
  },
  'sp1/10':{
    input:['离轴距离 r','m'],range:[.25,.8,.01],start:.8,at:{2:.5,3:.5,4:.25,5:.5},marks:[.8,.5,.25],
    drag:along(.25,.8,100,650),draw:spinPlot,
    read:(r,s)=>s<2?'从右向左收臂，预测动能的变化':
      s<4?'只算转动动能，现为初值的 '+num(rotor.measure(.8-r)[2]/initial[2])+' 倍':
      '固定 L 时，K 与 ω 的比值始终是 L/2',
  },
  'sp1/16':{
    input:['陀螺偏转角','°'],range:[0,150,1],start:60,at:{2:0,3:30,5:90},marks:[0,60,90,150],
    drag:(x,y,prev)=>Math.hypot(x-319,y-266)<5?prev:atan2(Math.max(x-319,0),266-y)/degree,
    draw:gimbal,
    read:(a,s)=>s<4?'陀螺改变方向，舱体要怎样响应？':
      '舱体角动量大小 '+num(gimbalTransfer(a))+' N·m·s',
  },
}
