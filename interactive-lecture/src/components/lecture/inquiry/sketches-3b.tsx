import {
  arrow, blue, curve, dot, guide, ice, ink, label, line, measure, mint, muted, num, path,
  rect, red, rule, teal, trace,
} from '../teaching/figures/kit'
import { series } from './graphs'
import type { Sketches } from './sketch'

const phi=(z:number)=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)
// z=x/σ. These are dimensionless integrands at one instant, not a time
// derivative taken at fixed z. Integration by parts drops the boundary
// terms only as the chosen window tends to the whole real axis.
const functionsOfZ=[
  [(z:number)=>phi(z),'φ(z)'],
  [(z:number)=>z*z*(z*z-1)*phi(z),'z² φ″(z)'],
  [(z:number)=>2*z*z*phi(z),'−2z φ′(z)'],
  [(z:number)=>2*phi(z),'2φ(z)'],
] as const

function gaussianMass(b:number) {
  const h=b/100
  let sum=phi(0)+phi(b)
  for(let i=1;i<100;i++)sum+=(i%2?4:2)*phi(i*h)
  return 2*h*sum/3
}

const paths=[[-1,-1],[-1,1],[1,-1],[1,1]]
const direction=(s:number)=>s<0?'左':'右'

export const diffusion:Sketches={
  'td-c03-s02/4':{
    input:['左侧标记数','颗'],range:[0,12,1],start:12,marks:[12,9,6,0],
    at:{1:9,2:8,3:8,4:6},
    draw(left,step){
      const right=12-left
      return <>
        {label(360,43,'等体积取样，只画出带标记的粒子',ink,25)}
        {rect(55,121,610,198,ice,ink,4)}
        {guide(360,101,360,327,ink)}
        {label(360,91,'截面',muted,24)}
        {series(2,i=>{
          const n=i?right:left, cx=i?515:205
          return <>
            {label(cx,95,n+' 颗',blue,25)}
            {series(n,j=>{
              const k=(7*j+3*i)%12
              return dot(cx-98+62*(k%4)+14*Math.sin(k),159+58*Math.floor(k/4)+9*Math.cos(k),11,blue)
            })}
          </>
        })}
        {step===0 && label(360,402,'热运动相同，两边会有多少标记粒子穿过？',ink,25)}
        {step>0 && <>
          {line(360,345,360,439,rule,2)}
          {arrow(360-12*left,369,360+12*left,369,blue,6)}
          {arrow(360+12*right,417,360-12*right,417,teal,6)}
          {label(189,377,'向右',blue,24,'end')}{label(531,425,'向左',teal,24,'start')}
          {left===0 && label(360,377,'0',blue,24)}{right===0 && label(360,425,'0',teal,24)}
          {label(360,479,'箭长表示同一时间内预计穿过的标记数',muted,23)}
        </>}
      </>
    },
    read:(left,step)=>step===0?'同温同密度，液体无整体流动':step===1?'只改变标签分布，比较双向穿越数':
      left===6?'净通量为零，两边仍有粒子穿过':'标记粒子净流向'+(left>6?'右':'左')+'，指向标记较少的一侧',
  },
  'td-c03-s02/8':{
    input:['右面通量','mm⁻²s⁻¹'],range:[-6,6,1],start:2,marks:[2,-2,-6],
    // The lower right endpoint is n(1) = 21−j/2, plotted at y = 382+9.5j.
    drag:(x,y,_,step)=>step>=3 && y>295?(y-382)/9.5:(x-491)/27,
    draw(j,step){
      // A = 1 mm², Δx = 1 mm. J(0)=−2, J(1)=j. In this instantaneous
      // quadratic profile D=1 mm²/s, so −Dn′ agrees with both arrows.
      const n=(x:number)=>20+2*x-(j+2)*x*x/2
      const X=(x:number)=>229+262*x, Y=(v:number)=>439-19*(v-18)
      return <>
        {label(360,42,'示例　截面积 1 mm²　通量单位 mm⁻² s⁻¹',ink,24)}
        {rect(63,109,594,100,ice)}
        {rect(229,109,262,100,mint,teal,0,2)}
        {line(63,109,657,109,ink,4)}{line(63,209,657,209,ink,4)}
        {label(229,88,'−2',blue,25)}{label(491,88,num(j),blue,25)}
        {arrow(229,159,229-54,159,blue,6)}
        {arrow(491,159,491+27*j,159,blue,6)}
        {dot(491,159,6,blue)}
        {measure(229,491,239,'1 mm',muted,true)}
        {arrow(536,250,648,250,ink,2.5,14)}{label(668,258,'x',ink,24)}
        {step<3 ? <>
          {label(360,357,step===0?'左端的负号表示流入还是流出？':step===1?'流入减去流出，得到粒子数的变化率':'再除以体积，得到平均数密度的变化率',ink,25)}
          {step>0 && label(360,425,j===-2?'流入与流出相等':'每秒净流'+(j<-2?'入 ':'出 ')+Math.abs(j+2)+' 颗',teal,26)}
        </> : <>
          {label(50,344,'瞬时数密度',ink,24,'start')}{label(50,380,'n / mm⁻³',ink,23,'start')}
          {label(539,345,'D = 1',teal,24,'start')}{label(539,381,'mm²/s',teal,24,'start')}
          {guide(229,301,229,445)}{guide(491,301,491,445)}
          {line(229,Y(20),491,Y(20),rule,2,'6 6')}
          {curve(x=>[X(x),Y(n(x))],0,1,blue,4)}
          {dot(229,Y(20),6,blue)}{dot(491,Y(n(1)),6,blue)}
          {label(229,480,'20',ink,23)}{label(491,480,num(n(1)),ink,23)}
        </>}
      </>
    },
    read:(j,step)=>step===0?'取向右为正，先看两处箭头':step===1?'这一层粒子数的变化率为 '+num(-2-j)+' s⁻¹':
      '平均数密度变化率 '+num(-2-j)+' mm⁻³ s⁻¹',
  },
  'td-c03-s02/17':{
    input:['两步方向',''],range:[0,3,1],start:2,marks:[2,3,0,1],
    drag:(_,y)=>(y-134)/84,
    format:i=>paths[i].map(direction).join('、'),
    draw(i,step){
      return <>
        {label(241,43,'每一步长 a，四种走法等可能',ink,25)}
        {step>0 && label(504,49,'两步乘积',teal,23)}
        {step>=3 && label(639,49,'位移平方',ink,23)}
        {series(5,k=>{
          const x=233+80*(k-2)
          return <>
            {line(x,102,x,417,k===2?muted:rule,2,'5 8')}
            {label(x,88,['−2a','−a','0','a','2a'][k],muted,23)}
          </>
        })}
        {series(4,k=>{
          const [p,q]=paths[k], y=134+84*k, x=233+80*p, active=k===i
          return <>
            {active && rect(33,y-35,654,70,'none',teal,10,2.5)}
            {dot(233,y-12,6,ink)}
            {arrow(233,y-12,x,y-12,blue,4,14)}
            {line(x,y-12,x,y+12,muted,2)}
            {arrow(x,y+12,x+80*q,y+12,red,4,14)}
            {step>0 && (active||step>=2) && label(504,y+8,p===q?'+a²':'−a²',p===q?teal:red,26)}
            {step>=3 && label(639,y+8,p===q?'4a²':'0',ink,26)}
          </>
        })}
        {label(197,471,'蓝箭头走第一步',blue,23)}
        {label(515,471,'红箭头走第二步',red,23)}
      </>
    },
    read:(i,step)=>step===0?'从原点出发，先选一条轨迹':step===1?'选中轨迹的交叉项为 '+(i===0||i===3?'+2a²':'−2a²'):
      step===2?'四条轨迹等权，乘积的平均值为零':'位移平方的平均值为 2a²',
  },
  'td-c03-s02/19':{
    input:['半窗宽 b',''],range:[.5,5,.1],start:2,at:{3:4,4:5},marks:[2,4,5,.5],
    drag:x=>Math.abs(x-360)/58,
    draw(b,step){
      const [f,name]=functionsOfZ[Math.min(step,3)]
      const X=(z:number)=>360+58*z, Y=(v:number)=>331-264*v
      return <>
        {label(360,41,'高斯分布示例　z = x/σ，φ 为 z 的概率密度',ink,24)}
        {label(61,89,'被积函数　'+name,blue,25,'start')}
        {label(657,89,'积分区间 [−b, b]',teal,24,'end')}
        {path(trace(z=>[X(z),Y(f(z))],-b,b,200)+' L'+X(b)+' 331 L'+X(-b)+' 331 Z','none',0,mint)}
        {guide(X(-b),112,X(-b),374,teal)}{guide(X(b),112,X(b),374,teal)}
        {arrow(53,331,684,331,ink,2.4,15)}{arrow(360,371,360,98,ink,2.4,15)}
        {label(674,368,'z',ink,25)}
        {curve(z=>[X(z),Y(f(z))],-5.3,5.3,blue,4,256)}
        {[-4,-2,0,2,4].map(z=><g key={z}>
          {line(X(z),331,X(z),338,muted,2)}{label(X(z),409,num(z),muted,23)}
        </g>)}
        {dot(X(-b),Y(f(-b)),7,teal)}{dot(X(b),Y(f(b)),7,teal)}
        {label(360,472,step===0?'把边界向远处移，看两端怎样变化':
          step===1?'第一次分部积分的边界项为 −2b³φ(b)':
          step===2?'第二次分部积分的边界项为 −4bφ(b)':'把积分范围扩展到实轴，面积趋近 2',ink,24)}
      </>
    },
    read:(b,step)=>step===0?'窗内概率约 '+num(100*gaussianMass(b),7)+'%':
      step<3?'边界项约为 '+num(-(step===1?2*b**3:4*b)*phi(b),3):
      '窗内积分约 '+num(2*gaussianMass(b),7)+'，全轴积分为 2',
  },
  'td-c03-s02/21':{
    input:['时间 t','s'],range:[1,5,.1],start:1,marks:[1,4,5],at:{2:4,3:4,4:4},
    drag:(x,y,_,step)=>step>=2 && y>298?(x-289)/66:(x-214)/46,
    draw(t,step){
      const m=2*t, sigma=Math.sqrt(2*t)
      const X=(x:number)=>76+23*(x+6), Y=(p:number)=>249-567*p
      return <>
        {label(360,41,'示例　水流向右 2 μm/s，粒子从原点出发',ink,24)}
        {label(51,88,'概率密度 / μm⁻¹',muted,23,'start')}
        {arrow(72,249,682,249,ink,2.6,14)}
        {arrow(76,249,76,101,ink,2.4,14)}
        {[-4,0,4,8,12,16].map(x=><g key={x}>
          {line(X(x),248,X(x),257,muted,2)}
          {label(X(x),285,num(x),muted,23)}
        </g>)}
        {label(695,285,'x / μm',ink,23,'end')}
        {guide(X(0),105,X(0),249,muted)}
        {curve(x=>[X(x),Y(phi((x-m)/sigma)/sigma)],-6,19,blue,4.5,200)}
        {step>0 && <>
          {guide(X(m),79,X(m),249,teal)}
          {dot(X(m),Y(phi(0)/sigma),8,teal)}
          {measure(X(m-sigma),X(m+sigma),230,'2σ',teal)}
        </>}
        {step<2
          ? <>{label(360,367,'平均位置　'+num(m)+' μm',teal,26)}
            {label(360,435,step===0?'从原点量，还是从分布中心量？':'左右各取一个标准差 σ',ink,25)}</>
          : <>
            {label(55,359,'方差 / μm²',ink,24,'start')}
            {label(55,409,'斜率 2 μm²/s',teal,24,'start')}
            {arrow(289,437,669,437,ink,2.4,13)}{arrow(289,437,289,303,ink,2.4,13)}
            {line(289,437,619,327,teal,4)}
            {[1,4].map(s=><g key={s}>
              {guide(289+66*s,437-22*s,289+66*s,437)}{guide(289,437-22*s,289+66*s,437-22*s)}
              {label(269,445-22*s,2*s,muted,23)}{label(289+66*s,473,s,muted,23)}
            </g>)}
            {dot(289+66*t,437-22*t,8,blue)}
            {label(680,473,'t / s',ink,23,'end')}
          </>}
      </>
    },
    read:(t,step)=>step===0?'移动时间，分别观察峰的位置和宽度':step===1?'以 '+num(2*t)+' μm 为中心，扣除整体漂移':
      step===4?'相对原点的二阶矩 '+num(2*t+4*t*t,5)+' μm²':'方差 '+num(2*t)+' μm²，D = 1 μm²/s',
  },
}
