import {
  arrow, blue, curve, dot, guide, ice, ink, label, line, measure, muted, num, rect,
  red, ring, rule, teal, violet,
} from '../teaching/figures/kit'
import { along, series } from './graphs'
import type { Sketches } from './sketch'

const units=['m','cm','mm','μm']
const factors=[1,100,1000,1e6]
function scaled(n:number) {
  if(n>=.001&&n<1e4)return num(n)
  const [v,e]=n.toExponential(4).split('e')
  return num(+v)+'×10'+String(+e).split('').map(d=>d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')
}

// No-slip Stokes flow, in the frame of the sphere. Each meridional
// streamline has the same streamfunction as at upstream distance b.
// Solve y²(1−3a/(2r)+a³/(2r³))=b² for y outside the sphere.
function transverse(x:number,a:number,b:number) {
  let lo=Math.sqrt(Math.max(0,a*a-x*x)), hi=b+2*a
  for(let i=0;i<22;i++){
    const y=(lo+hi)/2, ratio=a/Math.hypot(x,y)
    if(y*y*(1-1.5*ratio+.5*ratio**3)>b*b)hi=y
    else lo=y
  }
  return (lo+hi)/2
}

const trials=[[0,1,1],[1,2,2],[1,2,1],[1,1,1],[2,1,0]]
const powers=(i:number)=>{
  const [a,b,c]=trials[i]
  return [a,-a-c,-a+b+c]
}
const goals=[1,-2,1]

export const dimensions:Sketches={
  'td-c03-s07/23':{
    input:['长度单位',''],range:[0,3,1],start:0,marks:[0,2,3,1],
    format:i=>units[i],
    draw(i,step){
      const f=factors[i],u=units[i]
      return <>
        {label(360,41,'假设同一间隙、同一热流，温差 7 K',ink,24)}
        {rect(105,91,510,119,ice)}
        {line(105,81,105,219,red,8)}{line(615,81,615,219,blue,8)}
        {arrow(190,150,535,150,teal,5,19)}
        {label(360,130,'热流方向',teal,24)}
        {measure(105,615,243,'L = '+scaled(70e-6*f)+' '+u,ink,true)}
        {step===0 && label(360,381,'长度换单位，哪些读数也要换？',ink,25)}
        {step>=1 && label(360,334,'时间用 T 表示　热力学温度用 Θ 表示',muted,24)}
        {step>=2 && <>
          {label(360,396,'热流密度　'+scaled(2000/(f*f))+' W/'+u+'²',blue,25)}
          {label(360,457,'热导率　'+scaled(.025/f)+' W/('+u+'·K)',teal,25)}
        </>}
      </>
    },
    read:(_,step)=>step===0?'切换长度单位，物理间距不变':step===1?'秒是时间单位，开尔文是温度单位':
      step===2?'面积含两个长度因子，热导率单位只含一个':'热流密度与体相预测之比为 0.80',
  },
  'td-c03-s07/24':{
    input:['球半径','mm'],range:[.25,1,.05],start:.5,marks:[.5,1,.25],
    drag:(x,y)=>Math.hypot(x-352,y-245)/94,
    draw(a,step){
      const r=94*a
      return <>
        {label(360,40,'缓流示例　η = 0.10 Pa·s　来流 1 mm/s',ink,25)}
        {step>=3 && series(6,i=>{
          const sign=i<3?1:-1, b=[48,73,99][i%3]
          return curve(x=>[x,245+sign*transverse(x-352,r,b)],44,676,teal,2.6,96)
        })}
        {ring(352,245,r,ink,ice,3)}
        {dot(352,245,5,ink)}
        {line(352,245,352,245-r,ink,3)}
        {dot(352,245-r,7,blue)}
        {arrow(54,245,197,245,blue,5,18)}
        {label(118,226,'来流',blue,23)}
        {step<2
          ? <>{guide(352+r,245,590,245,muted)}{label(583,225,'阻力？',ink,25)}</>
          : <>{arrow(352,245,352+278*a,245,red,6,20)}
            {label(535,226,'阻力',red,23)}</>}
        {label(360,468,step<2?'小球固定，比较不同半径下的阻力':
          step===2?'红箭头表示相对大小，系数还未知':'无界流体，无滑移球面，忽略惯性',ink,24)}
      </>
    },
    read:(a,step)=>step<2?'只改变球半径，保持低雷诺数':step===2?'阻力是半径 1 mm 时的 '+num(a)+' 倍':
      '斯托克斯阻力约 '+num(6*Math.PI*.1*a,3)+' μN',
  },
  'td-c03-s07/25':{
    input:['试配方案',''],range:[0,4,1],start:0,at:{1:1,2:3,3:3,4:3},marks:[0,1,2,3,4],
    format:i=>String(i+1),
    draw(i,step){
      const x=(v:number)=>394+85*v
      return <>
        {label(360,44,'试配指数　按黏度、半径、速度排列',ink,24)}
        {label(360,95,'α = '+trials[i][0]+'　　　 β = '+trials[i][1]+'　　　 γ = '+trials[i][2],blue,27)}
        {series(7,k=><>
          {line(x(k-3),147,x(k-3),395,k===3?muted:rule,2,k===3?undefined:'6 8')}
          {label(x(k-3),135,num(k-3),muted,23)}
        </>)}
        {series(3,j=>{
          const value=powers(i)[j], target=goals[j], y=194+j*84
          const reveal=step>=2 || step===1&&j===0
          const c=value===target?teal:red
          return <>
            {label(112,y+8,['质量 M','时间 T','长度 L'][j],ink,23,'end')}
            {line(139,y,649,y,rule,2)}
            {reveal && <>
              {line(x(0),y,x(value),y,c,6)}
              {dot(x(value),y,7,c)}
            </>}
            {ring(x(target),y,14,blue,'none',3)}
          </>
        })}
        {label(360,451,step===0?'空圈标出力的三个量纲指数':
          '空圈为目标，实点为试配得到的指数',ink,24)}
      </>
    },
    read:(i,step)=>step===0?'哪一个因子能提供质量的量纲？':
      step===1?'质量指数为 '+powers(i)[0]+'，需要等于 1':
      powers(i).every((v,j)=>v===goals[j])?'三个指数均配平，数值系数仍未知':
        '尚未配平的量纲有 '+powers(i).map((v,j)=>v===goals[j]?'':['M','T','L'][j]).filter(Boolean).join('、'),
  },
  'td-c03-s07/26':{
    input:['密度指数 q',''],range:[-1,2,.05],start:0,at:{2:.5,3:1},marks:[0,1,2,-1],
    drag:along(-1,2,98,636),
    draw(q,step){
      const X=(s:number)=>98+538*(s+1)/3, Y=(n:number)=>294-66*n
      return <>
        {label(360,42,'横轴选密度的指数，纵轴读其余三个指数',ink,24)}
        {series(5,k=><>
          {line(98,Y(k-1),636,Y(k-1),rule,1.6,'6 7')}
          {label(70,Y(k-1)+8,num(k-1),muted,23,'end')}
        </>)}
        {arrow(98,361,98,74,ink,2.5,14)}{arrow(98,Y(0),678,Y(0),ink,2.5,14)}
        {series(4,i=><>
          {line(X(i-1),360,X(i-1),367,ink,2)}
          {label(X(i-1),398,num(i-1),muted,23)}
        </>)}
        {label(676,398,'q',ink,25)}
        {guide(X(q),91,X(q),360,violet)}
        {step===0 && <>
          {dot(X(q),Y(0),7,violet)}
          {label(360,191,'给定 q，另外三个指数怎样选？',ink,25)}
          {label(360,465,'黏度指数 α，半径指数 β，速度指数 γ',muted,23)}
        </>}
        {step>0 && <>
          {line(X(-1),Y(2),X(2),Y(-1),blue,4)}
          {dot(X(q),Y(1-q),8,blue)}
          {label(161,461,'α = '+num(1-q),blue,25)}
        </>}
        {step>=2 && <>
          {line(X(-1),Y(0),X(2),Y(3),teal,4,'10 7')}
          {ring(X(q),Y(1+q),10,teal,'none',3)}
          {label(493,461,'β = γ = '+num(1+q),teal,25)}
        </>}
      </>
    },
    read:(q,step)=>step===0?'改变 q，仍要保留力的量纲':step===1?'由质量量纲，q 加 α 必须等于 1':
      q===0?'q 为零，回到黏性力的标度':q===1?'q 为一，得到惯性力的标度':
      '量纲允许这种幂次，是否适用还要看流场',
  },
}
