import {
  arrow, blue, curve, dot, guide, ice, ink, label, line, measure, mint, muted, num,
  rect, red, rule, teal,
} from '../teaching/figures/kit'
import { series } from './graphs'
import type { Sketches } from './sketch'

function readings(i:number) {
  const a=i===1 ? .75 : i===3 ? .1 : .25, b=1-a
  const T=(x:number)=>i===2?20+40*x:60-40*x
  const gradient=(T(b)-T(a))/(b-a)
  return {a,b,T,gradient,power:-400*1e-4*gradient}
}

// Solve the local wall balance from the outer temperature inwards. The two
// surfaces are distinct, and the air and radiative surroundings are at 20 °C.
function cup(t:number) {
  const area=.02, eps=.9, h=10, env=293.15
  const convection=h*area*(t-20)
  const radiation=eps*5.670374419e-8*area*((t+273.15)**4-env**4)
  const wall=convection+radiation
  const inner=t+.5*wall
  return {convection,radiation,wall,inner,water:inner+wall}
}

export const conduction:Sketches={
  'td-c03-s03/3':{
    input:['测量条件',''],range:[0,3,1],start:0,at:{1:1,3:3},marks:[0,1,2,3],
    format:i=>['原位置','互换探头','对调热源','另取两点'][i],
    draw(i,step){
      const {a,b,T,power}=readings(i)
      const X=(x:number)=>81+556*x, Y=(t:number)=>353-5.2*(t-20)
      const first=a<b?'A':'B', second=a<b?'B':'A'
      return <>
        {label(360,40,'上棒示例　κ = 400 W/(m·K)　截面 1 cm²',ink,24)}
        {rect(81,93,556,23,ice,muted,3,2)}
        {line(81,93,81,116,T(0)>40?red:blue,8)}
        {line(637,93,637,116,T(1)>40?red:blue,8)}
        {step>=2 && arrow(power>0?313:407,104,power>0?407:313,104,teal,5,17)}
        {step>=1 && <>
          {arrow(X(a),Y(T(a)),X(b),Y(T(a)),teal,3,15)}
          {arrow(X(b),Y(T(a)),X(b),Y(T(b)),teal,3,15)}
        </>}
        {line(81,Y(T(0)),637,Y(T(1)),blue,4)}
        {[0,1].map(j=>{
          const x=j?Math.max(a,b):Math.min(a,b), c=(j?second:first)==='A'?blue:teal
          return <g key={j}>
            {guide(X(x),111,X(x),369,c)}
            {dot(X(x),104,9,c)}
            {dot(X(x),Y(T(x)),8,c)}
            {label(X(x),81,(j?second:first)+'　'+num(T(x))+' °C',c,24)}
            {label(X(x),410,num(x),c,24)}
          </g>
        })}
        {arrow(81,371,680,371,ink,2.5,15)}
        {label(677,410,'x / m',ink,24,'end')}
        {label(40,Y(60)+8,'60 °C',muted,23)}{label(40,Y(20)+8,'20 °C',muted,23)}
        {label(361,step===0?463:467,step===0?'沿棒读出两处的温度和位置':
          'B 减 A　ΔT = '+num(T(b)-T(a))+' K　Δx = '+num(b-a)+' m',ink,24)}
      </>
    },
    read:(i,step)=>step===0?'交换字母前后，热端的位置变了吗？':step===1?'温度梯度 '+num(readings(i).gradient)+' K/m':
      '热流率 '+num(readings(i).power)+' W，向右为正',
  },
  'td-c03-s03/8':{
    input:['板厚 L','cm'],range:[1,4,.1],start:2,marks:[2,4,1],
    drag:x=>(x-117)/131,
    draw(d,step){
      const x=117+131*d, m=(117+x)/2
      return <>
        {label(360,42,'示例　κ = 1 W/(m·K)　截面积 0.10 m²',ink,24)}
        {rect(117,101,x-117,96,ice)}
        {rect(m-10,101,20,96,mint,teal,0,2)}
        {line(117,101,x,101,ink,4)}{line(117,197,x,197,ink,4)}
        {line(117,101,117,197,red,7)}{line(x,101,x,197,blue,7)}
        {label(117,84,'80 °C',red,24)}{label(x,84,'20 °C',blue,24)}
        {step>0 && <>
          {arrow(m-10-52/d,149,m-10,149,red,5,16)}
          {arrow(m+10,149,m+10+52/d,149,red,5,16)}
        </>}
        {step<2 && <>
          {measure(117,x,245,num(d)+' cm',ink,true)}
          {label(360,362,step?'热量从两面连续通过，中间不积热':'在板内取一薄层，先比较两面的热流',ink,25)}
        </>}
        {step>=2 && <>
          {guide(117,197,117,415,muted)}{guide(x,197,x,415,muted)}
          {line(117,251,641,251,rule,2,'6 6')}{line(117,395,641,395,rule,2,'6 6')}
          {arrow(117,415,678,415,ink,2.4,14)}
          {label(43,260,'80 °C',red,23,'start')}
          {label(43,403,'20 °C',blue,23,'start')}
          {line(117,251,x,395,teal,5)}
          {dot(117,251,7,red)}{dot(x,395,7,blue)}
          {series(5,j=><>{line(117+131*j,415,117+131*j,422,ink,2)}{label(117+131*j,451,j,muted,23)}</>)}
          {label(360,487,'距热端的距离 / cm',muted,23)}
        </>}
      </>
    },
    read:(d,step)=>step===0?'板厚改变后，比较新的稳态':step===1?'无热源且侧面绝热，流入与流出相等':
      step===2?'温度梯度 '+num(-60/d,3)+' K/cm':'热阻 '+num(d/10)+' K/W，热流率 '+num(600/d,3)+' W',
  },
  'td-c03-s03/24':{
    input:['外壁温度','°C'],range:[24,45,1],start:35,marks:[35,45,24],
    draw(t,step){
      const {water,inner,wall,convection,radiation}=cup(t)
      return <>
        {label(360,39,'示例　薄壁局部放大，忽略壁内蓄热',ink,25)}
        {label(360,80,'水侧热阻 1 K/W　壁热阻 0.5 K/W',muted,23)}
        {rect(38,121,192,251,ice)}
        {rect(230,121,140,251,'#faecd9',ink,0,2)}
        {line(230,121,230,372,red,5)}{line(370,121,370,372,blue,5)}
        {label(131,176,'水体',ink,26)}
        {label(131,215,num(water,5)+' °C',ink,25)}
        {label(300,175,'杯壁',ink,26)}
        {label(535,128,'空气与周围　20 °C',muted,24)}
        {curve(a=>[128+42*Math.cos(a),288+41*Math.sin(a)],.38,5.75,blue,3)}
        {arrow(157,259,166,274,blue,4,13)}
        {step>0 && <>
          {arrow(216,244,380,244,red,5)}
          {label(300,220,'导热',red,24)}
          {label(300,289,num(wall,3)+' W',red,24)}
          {label(212,413,'内壁 '+num(inner,5)+' °C',red,24,'end')}
          {label(254,413,'外壁 '+t+' °C',blue,24,'start')}
        </>}
        {step>=2 && <>
          {arrow(380,244,507,190,teal,5)}
          {label(526,196,'对流 '+num(convection,3)+' W',teal,24,'start')}
        </>}
        {step>=3 && <>
          {curve(x=>[382+117*x,246+78*x+6*Math.sin(8*Math.PI*x)],0,1,red,3.5)}
          {arrow(491,315,508,329,red,4,15)}
          {label(526,338,'辐射 '+num(radiation,3)+' W',red,24,'start')}
        </>}
        {label(360,478,step===0?'计算穿过杯壁的热流率，该测哪两个温度？':
          step===1?'只用杯壁两个表面的温度差':'面积 0.02 m²　h = 10 W/(m²·K)'+(step>=3?'　ε = 0.9':''),ink,23)}
      </>
    },
    read:(t,step)=>step===0?'水体和空气都与壁面有温差':step===1?'壁面温差约 '+num(cup(t).inner-t,4)+' K':
      step===2?'还有一部分能量传到了哪里？':'对流与辐射合计约 '+num(cup(t).wall,3)+' W',
  },
}
