import {
  PI, abs, arrow, blue, cos, curve, dot, guide, hypot, ink, label, line, measure,
  muted, num, path, rect, red, repeat, ring, rule, sin, teal, trace, violet,
} from '../teaching/figures/kit'
import { along } from './graphs'
import type { Sketches } from './sketch'

const tau=2*PI
const atX=(u:number)=>89+544*u
const places=['0','λ/4','λ/2','3λ/4','λ']
const ticks=(y:number)=>repeat(5,i=>label(atX(i/4),y,places[i],muted,23))
const timeControl={input:['时刻 t/T',''] as [string,string],
  range:[0,1,.005] as [number,number,number],marks:[0,.125,.25,.5,.75,1]}

// A fixed point is observed, so no spatial translation is involved.
// The second wave starts π out of phase and has the smaller amplitude.
export function atPoint(t:number,f:number){
  const a=cos(tau*t),b=-.6*cos(tau*f*t)
  const d=tau*(1-f)*t+PI
  return [a,b,a+b,hypot(1+.6*cos(d),.6*sin(d)),d]
}
function coherence(f:number,s:number){
  const X=(t:number)=>91+132*t,Y=(v:number)=>228-94*v
  const z=(t:number)=>atPoint(t,f)
  return <>
    {label(38,43,'y / cm',ink,25,'start')}
    {label(679,43,'同一点　初相差 π　f₁ = 1 Hz',ink,24,'end')}
    {arrow(91,386,91,68,ink,2.5,15)}{arrow(91,228,683,228,ink,2.5,15)}
    {[-1,0,1].map(v=><g key={v}>
      {label(73,Y(v)+7,num(v),muted,23,'end')}
      {v!==0&&line(91,Y(v),619,Y(v),rule,1.4,'6 7')}
    </g>)}
    {repeat(5,i=><>
      {line(X(i),222,X(i),234,ink,2)}
      {label(X(i),423,i,muted,24)}
    </>)}
    {label(695,423,'t / s',ink,23,'end')}
    {curve(t=>[X(t),Y(z(t)[0])],0,4,blue,s<3?4.7:2.8,330)}
    {path(trace(t=>[X(t),Y(z(t)[1])],0,4,340),teal,s<3?4:2.6,'none','8 5')}
    {s>=3&&<>
      {curve(t=>[X(t),Y(z(t)[2])],0,4,red,4.6,360)}
      {[-1,1].map(k=><g key={k}>{path(trace(t=>[X(t),Y(k*z(t)[3])],0,4),muted,2.4,'none','4 6')}</g>)}
    </>}
    {label(35,476,'━ 振幅 1 cm',blue,24,'start')}
    {label(348,476,'┄ 振幅 0.6 cm',teal,24)}
    {s>=3&&label(678,476,'━ 合位移',red,24,'end')}
  </>
}

export function travel(x:number,t:number){
  const a=cos(tau*(t-x)),b=cos(tau*(t+x))
  return [a,b,a+b]
}
function direction(t:number,s:number){
  const X=(x:number)=>359+258*x
  return <>
    {label(35,42,'同一个波峰从原点出发',ink,24,'start')}
    {label(677,42,'红点是弦上的质点',red,23,'end')}
    {guide(359,64,359,399)}
    {repeat(2,i=>{
      const y=i?338:143,k=i?-1:1,c=i?teal:blue
      return <>
        {arrow(73,y,669,y,ink,2.6,14)}
        {label(49,y+8,i?'y₂':'y₁',c,25)}
        {curve(x=>[X(x),y-47*travel(x,t)[i]],-1.09,1.09,c,4.5,250)}
        {dot(X(0),y-47*cos(tau*t),8,red)}
        {ring(X(k*t),y-47,12,c,'none',4.5)}
        {s>i&&t>0&&arrow(X(0),y+73,X(k*t),y+73,c,4,16)}
      </>
    })}
    {[-1,-.5,0,.5,1].map(x=><g key={x}>
      {label(X(x),466,num(x),muted,23)}
    </g>)}
    {label(686,466,'x/λ',ink,23,'end')}
  </>
}

// At fixed x the coefficients of cos ωt and sin ωt are orthogonal.
// Unequal incident amplitudes leave a non-vanishing lower envelope.
export function waveEnvelope(x:number,a:number) {
  return hypot((1+a)*cos(tau*x),(1-a)*sin(tau*x))
}
function pattern(a:number,s:number){
  const Y=(v:number)=>229-70*v
  return <>
    {label(40,42,'位移 / A₁',ink,24,'start')}
    {label(675,42,'等频反向　A₂ / A₁ = '+num(a),ink,24,'end')}
    {arrow(89,387,89,65,ink,2.5,15)}{arrow(89,229,686,229,ink,2.5,15)}
    {[-2,0,2].map(k=><g key={k}>{label(69,Y(k)+8,num(k),muted,23,'end')}</g>)}
    {s>=1&&[-1,1].map(k=><g key={k}>
      {path(trace(x=>[atX(x),Y(k*waveEnvelope(x,a))],0,1,320),muted,3,'none','8 7')}
    </g>)}
    {[0,.125,.25].map((t,i)=><g key={i}>
      {curve(x=>{
        const [one,two]=travel(x,t)
        return [atX(x),Y(one+a*two)]
      },0,1,[rule,blue,teal][i],i===1?5:3.7,320)}
    </g>)}
    {s>=1&&[.25,.75].map(x=><g key={x}>
      {guide(atX(x),91,atX(x),369)}
      {a===1?ring(atX(x),229,9,red,'white',4):a>.88?<>
        {arrow(atX(x),153,atX(x),Y(1-a),red,3,14)}
        {arrow(atX(x),305,atX(x),Y(a-1),red,3,14)}
        {label(atX(x),134,'±'+num(1-a),red,24)}
      </>:<>
        {dot(atX(x),Y(1-a),7,red)}
        {dot(atX(x),Y(a-1),7,red)}
      </>}
    </g>)}
    {ticks(418)}
    {label(31,474,'浅色　0',muted,23,'start')}
    {label(278,474,'━ T/8',blue,23)}
    {label(434,474,'━ T/4',teal,23)}
    {s>=1&&label(682,474,'┄ 包络',muted,23,'end')}
  </>
}

function sumWaves(t:number,s:number){
  const ys=[107,226,373],place=1/6
  return <>
    {label(38,40,'竖直标尺相同',ink,24,'start')}
    {label(677,40,'在 x = λ/6 处读数',ink,24,'end')}
    {guide(atX(place),58,atX(place),457)}
    {repeat(s<1?2:3,i=>{
      const y=ys[i],z=(x:number)=>y-41*travel(x,t)[i]
      const c=[blue,teal,red][i]
      return <>
        {label(47,y+8,['y₁','y₂','和'][i],c,25)}
        {arrow(89,y,679,y,muted,2.2,14)}
        {curve(x=>[atX(x),z(x)],0,1,c,4,220)}
        {dot(atX(place),z(place),8,c)}
      </>
    })}
    {s===0&&label(360,375,'同一位置的两列波，位移相加是多少？',ink,24)}
    {s>=3&&path(trace(x=>[atX(x),ys[2]-82*cos(tau*x)*cos(tau*t)],0,1,220),'#ffe7be',2.1,'none','9 5')}
    {ticks(484)}
  </>
}

export function signedCoefficient(x:number){
  return 2*cos(tau*x)
}
function amplitude(x:number,s:number){
  const Y=(y:number)=>233-71*y,c=signedCoefficient(x)
  return <>
    {label(43,43,'相对于 A 的倍数',ink,25,'start')}
    {label(679,43,'原点取在波腹',muted,24,'end')}
    {arrow(89,398,89,65,ink,2.6,15)}{arrow(89,233,684,233,ink,2.6,15)}
    {[-2,0,2].map(v=><g key={v}>
      {label(68,Y(v)+7,num(v),muted,23,'end')}
      {v!==0&&line(89,Y(v),638,Y(v),rule,1.8,'5 7')}
    </g>)}
    {curve(u=>[atX(u),Y(signedCoefficient(u))],0,1,blue,4.5)}
    {s>=1&&path(trace(u=>[atX(u),Y(abs(signedCoefficient(u)))],0,1,320),teal,5,'none','10 7')}
    {guide(atX(x),75,atX(x),390)}
    {dot(atX(x),Y(c),9,blue)}
    {s>=1&&ring(atX(x),Y(abs(c)),11,teal,'none',4)}
    {s>=2&&[.25,.75].map(u=><g key={u}>{ring(atX(u),233,11,red,'none',4)}</g>)}
    {s>=3&&[0,.5,1].map(u=><g key={u}>{ring(atX(u),Y(2),14,violet,'none',4)}</g>)}
    {ticks(424)}
    {label(28,479,'━ 系数',blue,23,'start')}
    {s>=1&&label(268,479,'┄ 振幅',teal,23)}
    {s>=2&&label(439,479,'○ 波节',red,23)}
    {s>=3&&label(687,479,'○ 波腹',violet,23,'end')}
  </>
}
function spacing(d:number,s:number){
  const X=(x:number)=>82+11.5*x
  return <>
    {label(37,40,'同一列驻波的两个时刻',ink,25,'start')}
    {label(676,40,'波速 6 m/s',muted,24,'end')}
    {arrow(82,238,677,238,ink,2.4,14)}
    {path(trace(x=>[X(x),238+79*cos(PI*x/d)],0,48,340),muted,3.6,'none','8 6')}
    {curve(x=>[X(x),238-79*cos(PI*x/d)],0,48,blue,4.6,340)}
    {repeat(Math.floor(48/d+.5),i=>ring(X((i+.5)*d),238,8,red,'white',3.5))}
    {s>=1&&<>
      {guide(X(.5*d),109,X(.5*d),228)}
      {guide(X(1.5*d),109,X(1.5*d),228)}
      {measure(X(.5*d),X(1.5*d),106,'相邻两节',red)}
    </>}
    {s>=2&&<>
      {guide(X(d),323,X(d),368)}
      {guide(X(1.5*d),248,X(1.5*d),368)}
      {measure(X(d),X(1.5*d),365,'最近节腹',teal)}
    </>}
    {line(82,398,634,398,muted,3)}
    {repeat(25,i=>line(X(i*2),398,X(i*2),i%3?406:415,muted,2))}
    {repeat(9,i=>label(X(6*i),446,i*6,muted,23))}
    {label(682,485,'位置 / cm',ink,23,'end')}
  </>
}

function opposite(t:number,s:number) {
  const Y=(v:number)=>237-108*v
  const y=(u:number)=>Y(cos(tau*u)*cos(tau*t))
  return <>
    {label(38,41,'位移 / (2A)',ink,25,'start')}
    {label(676,41,s===0?'观察两点怎样过零':abs(sin(tau*t))<1e-9?'两点速度为零':abs(sin(tau*t))<.16?'接近极端位置，速度很小':'箭头表示横向速度',muted,24,'end')}
    {arrow(89,237,679,237,ink,2.5,15)}
    {arrow(89,379,89,80,ink,2.5,15)}
    {[-1,1].map(k=><g key={k}>
      {path(trace(x=>[atX(x),Y(k*cos(tau*x))]),rule,2.6,'none','7 7')}
      {label(70,Y(k)+8,num(k),muted,23,'end')}
    </g>)}
    {curve(x=>[atX(x),y(x)],0,1,blue,4.5)}
    {[.25,.75].map(x=><g key={x}>{ring(atX(x),237,9,ink,'white',3.5)}</g>)}
    {[.125,.375].map((x,j)=>{
      const c=j===0?teal:red,point=atX(x),v=-cos(tau*x)*sin(tau*t)
      return <g key={j}>
        {guide(point,102,point,378,rule)}
        {s>j&&arrow(point+14,y(x),point+14,y(x)-122*v,c,6.5,18)}
        {dot(point,y(x),10,c)}
        {label(point,92,j===0?'P':'Q',c,25)}
      </g>
    })}
    {ticks(424)}
    {label(360,476,s<2?'P 和 Q 分居左起第一个波节两侧':'P 的空间系数为正，Q 的为负',ink,24)}
  </>
}

// x ≥ 0. The incident wave travels towards the origin, while the outgoing
// displacement changes sign only at the fixed end.
export function endWaves(x:number,t:number,fixed:boolean){
  const i=cos(tau*(t+x)),r=(fixed?-1:1)*cos(tau*(t-x))
  return [i,r,i+r]
}
function reflection(t:number,s:number){
  const X=(u:number)=>135+503*u
  return <>
    {label(40,40,'入射波向左传播',muted,24,'start')}
    {label(681,40,'边界在 x = 0',ink,24,'end')}
    {repeat(2,j=>{
      const y=147+213*j,known=s>j
      const Y=(u:number,i:number)=>y-42*endWaves(u,t,!j)[i]
      return <>
        {label(72,y+8,j?'自由端':'固定端',ink,24)}
        {line(135,y,668,y,rule,2)}
        {line(135,y-93,135,y+93,ink,j?4:10)}
        {path(trace(u=>[X(u),Y(u,0)]),teal,3.5,'none','9 6')}
        {known?<>
          {path(trace(u=>[X(u),Y(u,1)]),red,3.8,'none','4 6')}
          {curve(u=>[X(u),Y(u,2)],0,1,blue,4.8)}
          {j===1&&<>
            {line(135,Y(0,2),215,Y(0,2),ink,2.3,'7 5')}
            {rect(126,Y(0,2)-12,18,24,'white',ink,6)}
          </>}
          {dot(135,Y(0,2),8,blue)}
        </>:label(583,y-66,'怎样反射？',muted,23)}
      </>
    })}
    {label(36,483,'┄ 入射',teal,24,'start')}
    {s>0&&label(348,483,'··· 反射',red,24)}
    {s>0&&label(680,483,'━ 合位移',blue,24,'end')}
  </>
}
export function modes(n:number,fixed:boolean) {
  const L=.6,v=60
  const quarters=fixed?2*n:2*n-1
  return [quarters,v*quarters/(4*L)]
}
function harmonics(n:number,s:number){
  return <>
    {label(35,42,'L = 0.60 m　v = 60 m/s',ink,25,'start')}
    {label(676,42,'第 '+n+' 阶',blue,25,'end')}
    {repeat(2,i=>{
      const y=i?359:157,show=i===0||s>=3
      const [k,f]=modes(n,i===0)
      return <>
        {label(56,y-68,i?'左端固定，右端自由':'两端固定',ink,24,'start')}
        {line(89,y,633,y,rule,2.4,'5 6')}
        {line(89,y-58,89,y+58,ink,7)}
        {line(633,y-58,633,y+58,ink,i?3:7)}
        {show?<>
          {curve(x=>[atX(x),y-49*sin(x*k*PI/2)],0,1,i?teal:blue,4.7,320)}
          {repeat(Math.floor(k/2)+1,j=>dot(atX(2*j/k),y,7,ink))}
          {i===1&&ring(633,y-49*sin(k*PI/2),9,teal,'white',4)}
          {s>=i+2&&label(667,y-68,'f = '+num(f)+' Hz',i?teal:blue,25,'end')}
        </>:label(363,y-18,'波腹应该落在哪一端？',muted,24)}
      </>
    })}
    {measure(89,633,464,'L',muted)}
  </>
}

// Local kinetic and potential densities divided by 2μA²ω².
// Power is positive in +x and divided by F_T A²kω.
export function stringEnergy(x:number,t:number){
  const u=tau*x,v=tau*t
  return [(cos(u)*sin(v))**2,(sin(u)*cos(v))**2,-sin(2*u)*sin(2*v)]
}
function power(t:number,s:number){
  const a=.125
  const v=stringEnergy(a,t)
  return <>
    {label(30,43,s<1?'瞬时绳形':'密度 / (2μA²ω²)',ink,25,'start')}
    {s>=1&&label(448,43,'━ 动能',blue,24)}
    {s>=1&&label(676,43,'┄ 势能',teal,24,'end')}
    {s<1?<>
      {line(89,213,633,213,rule,2)}
      {curve(x=>[atX(x),213-125*cos(tau*x)*cos(tau*t)],0,1,blue,5)}
      {[.25,.75].map(x=><g key={x}>{ring(atX(x),213,8,red,'white',4)}</g>)}
      {label(360,407,'当弦变直时，能量在哪里？',ink,24)}
    </>:<>
      {arrow(89,191,89,66,ink,2.4,14)}{arrow(89,191,675,191,ink,2.4,14)}
      {label(69,91,'1',muted,23,'end')}{label(69,199,'0',muted,23,'end')}
      {line(89,84,633,84,rule,1.8,'6 6')}
      {curve(x=>[atX(x),191-107*stringEnergy(x,t)[0]],0,1,blue,4.6,300)}
      {path(trace(x=>[atX(x),191-107*stringEnergy(x,t)[1]],0,1,300),teal,4.4,'none','11 6')}
      {s===1?<>
        {label(360,266,'以 2μA²ω² 为能量密度单位',ink,24)}
        {rect(89,315,544,43,teal)}
        {rect(89,315,544*sin(tau*t)**2,43,blue)}
        {label(360,410,'一段完整波长内的能量占比',ink,24)}
      </>:<>
        {label(42,252,<>瞬时功率 / (F<tspan dy="6" fontSize="19">T</tspan><tspan dy="-6"> A²kω)</tspan></>,red,24,'start')}
        {label(675,252,'向右为正',muted,23,'end')}
        {arrow(89,429,89,271,ink,2.4,14)}{arrow(89,356,675,356,ink,2.4,14)}
        {line(89,298,633,298,rule,1.8,'6 6')}
        {line(89,414,633,414,rule,1.8,'6 6')}
        {label(68,306,'1',muted,23,'end')}{label(68,422,'−1',muted,23,'end')}
        {curve(x=>[atX(x),356-58*stringEnergy(x,t)[2]],0,1,red,4.7,285)}
        {guide(atX(a),279,atX(a),425)}
        {dot(atX(a),356-58*v[2],8,red)}
      </>}
    </>}
    {s!==1&&ticks(475)}
    {s===1&&label(360,477,'μ 为线密度，A 为一列行波的振幅',muted,23)}
  </>
}
export function spotSpeed(cm:number){
  return 2*cm/100*2.45e9
}
function hotSpots(d:number,s:number) {
  const X=(x:number)=>82+22.5*x
  const intensity=(x:number)=>cos(PI*x/d)**2
  return <>
    {label(38,39,'一维模型　相对吸收强度',ink,24,'start')}
    {label(680,39,'2.45 GHz',muted,25,'end')}
    {rect(82,87,540,76,'#fff8ef')}
    {repeat(180,i=> <rect x={82+3*i} y={87} width={3.2} height={76} fill="#c74617"
      opacity={.05+.88*intensity((i+.5)*24/180)}/>)}
    {arrow(82,374,682,374,ink,2.5,14)}{arrow(82,374,82,198,ink,2.5,14)}
    {label(66,238,'1',muted,23,'end')}{label(66,382,'0',muted,23,'end')}
    {curve(x=>[X(x),374-146*intensity(x)],0,24,red,4.6,340)}
    {s>=2&&<>
      {[1,2].map(i=><g key={i}>
        {guide(X(i*d),126,X(i*d),374)}
        {dot(X(i*d),228,8,red)}
      </g>)}
      {measure(X(d),X(2*d),198,'相邻热斑',teal)}
    </>}
    {[0,4,8,12,16,20,24].map(t=><g key={t}>
      {line(X(t),374,X(t),381,ink,2)}
      {label(X(t),416,t,muted,23)}
    </g>)}
    {label(689,478,'位置 / cm',ink,24,'end')}
    {label(38,478,s<3?'色深表示相对吸收强度':'假定吸收强度正比于电场平方的时间平均',muted,23,'start')}
  </>
}

export const wavesSketches:Sketches={
  'sp4/4':{
    input:['第二列频率 f₂','Hz'],range:[.75,1.25,.005],start:1.125,at:{1:1,2:1,3:1},marks:[1,1.125,1.25,.75],
    draw:coherence,
    read:(f,s)=>s<1?'比较前后两个周期，两列波始终反相吗？':s<3?
      (f===1?'相位差保持为 π，两个波形始终反相':'φ₁−φ₂ 每秒改变 '+num(2*(1-f),3)+'π rad'):f===1?'一直反相，合振幅仍有 0.4 cm':'频率不同，红线包络随时间起伏',
  },
  'sp4/5':{
    ...timeControl,start:0,at:{1:.25,2:.375,3:.5},
    drag:x=>abs(x-359)/258,draw:direction,
    read:(t,s)=>s===0?'向后推一点时间，比较两个圆圈的位置':
      s===1?'上图波峰 x/λ = '+num(t):'两波峰的 x/λ 分别为 '+num(t)+' 和 '+num(-t),
  },
  'sp4/7':{
    input:['振幅比 A₂/A₁',''],range:[0,1,.01],start:1,marks:[1,.6,0],
    draw:pattern,
    read:(a,s)=>s<1?'哪些位置在三个时刻位移都为零？':
      a===1?'两列等幅，红圈处的位移始终为零':
      '最小振幅为 A₁ 的 '+num(1-a)+' 倍，已没有波节',
  },
  'sp4/8':{
    ...timeControl,start:.125,at:{2:.25,3:.375,4:.5},
    draw:sumWaves,
    read:(t,s)=>{
      const [a,b,y]=travel(1/6,t)
      return s<1?'分位移分别是 A 的 '+num(a,3)+' 和 '+num(b,3)+' 倍':
        s<3?'合位移 / A = '+num(y,3)+'，再用积式验算':
        '2 cos(kx) = 1，合位移 / A = '+num(y,3)
    },
  },
  'sp4/9':{
    input:['位置 x/λ',''],range:[0,1,.005],start:.5,at:{2:.25,3:.5},marks:[0,.125,.25,.375,.5,.75,1],
    drag:along(0,1,89,633),draw:amplitude,
    read:(x,s)=>'空间系数 / A = '+num(signedCoefficient(x),3)+
      (s===0?(x===.25||x===.75?'，该点如何运动？':signedCoefficient(x)<0?'，负号表示什么？':'，移到负值区再比较'):'，振幅 / A = '+num(abs(signedCoefficient(x)),3)),
  },
  'sp4/10':{
    input:['波节间距','cm'],range:[8,16,.1],start:12,marks:[12,8,16],
    draw:spacing,
    read:(_,s)=>s<1?'红圈标出波节，两条线相隔半个周期':
      s<3?'只看蓝实线，比较相邻两节与相邻两峰的间距':'先把题给间距换算成米，再用 v = fλ',
  },
  'sp4/11':{
    ...timeControl,start:.125,at:{1:.25,2:.25,3:.75},
    draw:opposite,
    read:(t,s)=>s<2?'在 T/4 处比较两点的运动方向':
      abs(sin(tau*t))<1e-8?'两点都到达极端位置，瞬时速度为零':'两点反相，过平衡位置时速度方向相反',
  },
  'sp4/13':{
    ...timeControl,start:.125,at:{1:.375,2:.125},
    draw:reflection,
    read:(_,s)=>s===0?'只画入射波，先预测两端的反射位移':
      s===1?'固定端两列波的位移恰好抵消':'自由端的位移相加，端点处切线保持水平',
  },
  'sp4/14':{
    input:['模式序号 n',''],range:[1,5,1],start:1,at:{1:2,2:2,3:1},marks:[1,2,3,4,5],
    draw:harmonics,
    read:(n,s)=>s<2?'先数上图有几个半波长':s===2?'上图容纳 '+n+' 个半波长':
      '下图恰好容纳 '+(2*n-1)+' 个四分之一波长',
  },
  'sp4/16':{
    ...timeControl,start:.125,at:{1:.25,2:.125,3:.375},marks:[0,.125,.25,.375,.5],
    draw:power,
    read:(t,s)=>s===0?'从最大形变到弦变直，比较两个时刻':s===1?
      '全波长内动能占 '+num(100*sin(tau*t)**2,3)+'%，总能量不变':
      'λ/8 处相对功率 '+num(stringEnergy(.125,t)[2],3)+'，周期平均为零',
  },
  'sp4/22':{
    input:['平均热斑间距','cm'],range:[4,8,.1],start:6.1,marks:[6.1,5.8,6.4,8],
    draw:hotSpots,
    read:(d,s)=>s<2?'找到连续的热斑中心，比较相邻间距':
      s===2?'若相邻热斑对应相邻波腹，λ ≈ '+num(2*d)+' cm':
      '估算 v ≈ '+(spotSpeed(d)/1e8).toFixed(1)+' × 10⁸ m/s'+(abs(d-6.1)>.15?'，复查间距和假设':'，限一维近似'),
  },
}
