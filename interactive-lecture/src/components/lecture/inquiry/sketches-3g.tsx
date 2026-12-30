import {
  arrow, blue, dot, guide, ice, ink, label, line, muted, num,
  path, rect, red, rule, teal,
} from '../teaching/figures/kit'
import { series } from './graphs'
import { gasConstant } from './sketches-3d'
import type { Sketches } from './sketch'

const pressures=[100000,10000,1000,100,10,1,.1]
const gap=70 // μm
const length=(j:number)=>7000/pressures[j] // μm, pλ = 7 kPa·μm
const kn=(j:number)=>length(j)/gap
const pText=(j:number)=>pressures[j]>=1000?num(pressures[j]/1000)+' kPa':num(pressures[j])+' Pa'

const kB=1.380649e-23
const hot=303, cold=297, meanT=(hot+cold)/2
const meanSpeed=Math.sqrt(8*gasConstant*meanT/(Math.PI*.004))
const flux=(p:number)=>p*meanSpeed/(4*kB*meanT)
const heat=(p:number)=>flux(p)*2*kB*(hot-cold)

export const vacuum:Sketches={
  'td-c03-s07/8':{
    input:['压强',''],range:[0,6,1],start:0,at:{1:1,2:5,3:6,4:5},marks:[0,1,3,5,6],
    format:pText,drag:x=>(x-78)/94,
    draw(j,step){
      const dense=j<2, rare=j>4
      return <>
        {label(360,44,'70 μm 间隙　示意分子在两壁之间的飞行',ink,24)}
        {rect(82,111,556,130,ice)}
        {line(82,98,82,251,red,10)}{line(638,98,638,251,blue,10)}
        {label(86,86,'热壁',red,23)}{label(636,86,'冷壁',blue,23)}
        {dense ? <>
          {series(3,i=>{
            const x=103+185*i
            return <>
              {path('M'+x+' 195 l18 -29 12 21 29 -8 15 -34 25 30 19 -6 11 -25',teal,3)}
              {dot(x+18,166,5,teal)}{dot(x+77,145,5,teal)}
              {dot(x+102,175,5,teal)}
            </>
          })}
          {label(360,288,step?'多次分子碰撞，局部放大示意':'分子间碰撞频繁',ink,24)}
        </> : rare ? <>
          {arrow(88,150,632,177,red,4)}
          {arrow(632,214,88,187,blue,4)}
          {label(360,288,'大部分分子直接到达对壁',ink,24)}
        </> : <>
          {arrow(89,149,630,169,red,3)}
          {path('M630 217 L434 190 L322 214 L213 185',teal,3)}
          {dot(434,190,6,teal)}{dot(322,214,6,teal)}
          {arrow(213,185,88,215,teal,3)}
          {label(360,288,'过渡示意，热流需另行求解或测量',ink,24)}
        </>}
        {label(360,341,'Kn = '+num(kn(j))+'　平均自由程 '+num(length(j),6)+' μm',ink,25)}
        {line(78,388,642,388,ink,3)}
        {series(7,i=><>
          {line(78+94*i,380,78+94*i,396,muted,2)}
          {label(78+94*i,425,num(kn(i)),i===j?blue:muted,23)}
        </>)}
        {dot(78+94*j,388,10,blue)}
        {label(360,477,'Kn（对数刻度）　向右每格压强降为 1/10',muted,23)}
      </>
    },
    read:(j,step)=>step===0?'固定两壁温差与平均温度，逐级抽气':
      j<2?'连续介质近似，导热功率几乎不变':
      j<5?'过渡区，两端的极限公式都需慎用':
      step<2?'自由程远大于间隙，谁与壁面交换？':
      step===2?'直达对壁的单向数通量近似正比于压强':
      j===5?'取 1 Pa 作参照，再降到 0.1 Pa':'气体热流率约为 1 Pa 时的 1/10',
  },
  'td-c03-s07/11':{
    input:['气压','Pa'],range:[.1,2,.1],start:1,marks:[1,.1,2],
    draw(p,step){
      const rate=num(flux(p)/1e22,3)+' × 10²² m⁻² s⁻¹'
      return <>
        {label(360,42,'单原子气体示例　4 g/mol　充分热适应',ink,24)}
        {rect(91,119,538,274,ice)}
        {line(91,108,91,402,red,10)}{line(629,108,629,402,blue,10)}
        {label(98,91,hot+' K',red,25)}{label(619,91,cold+' K',blue,25)}
        {label(360,91,'λ 远大于间隙',muted,23)}
        {series(2,i=>{
          const c=i?blue:red, y=i?284:177
          return <>
            {arrow(i?614:106,y,i?106:614,y,c,2+3*p,22)}
            {step>0 && label(360,y-19,rate,c,24)}
            {step>=2 && label(360,y+40,'平均出射能量除以 k 为 '+2*(i?cold:hot)+' K',c,23)}
          </>
        })}
        {step>=3 && <>
          {arrow(142,364,142+218*p,364,teal,6,18)}
          {label(360,451,'净热流密度约 '+num(heat(p),3)+' W/m²',teal,25)}
        </>}
        {step<3 && label(360,461,step===0?'两壁都没有积累分子，往返粒子数有何关系？':
          step===1?'稳态时往返数通量相同':'每颗出射分子带走的平均能量相同吗？',ink,24)}
      </>
    },
    read:(_,step)=>step===0?'把平均温度保持在 300 K':step===1?'箭头粗细随气压改变':step===2?'热壁分子平均多带约 1.66×10⁻²² J':
      '与 1 Pa 时的 '+num(heat(1),3)+' W/m² 对照',
  },
  'td-c03-s07/21':{
    input:['一小时温升','K'],range:[0,1,.01],start:.4,marks:[.4,.86,0],
    drag:(x,y,old,step)=>step>=3 && x>407?old:(337-y)/211,
    draw(rise,step){
      // Only two endpoints were supplied. A secant is not a measured
      // intermediate temperature curve or an initial heating rate.
      const end=337-211*rise
      return <>
        {label(360,40,'无相变，忽略功　装置和样品总热容 4200 J/K',ink,23)}
        {label(69,89,'温升 / K',ink,24,'start')}
        {series(3,i=><>
          {line(92,337-105.5*i,337,337-105.5*i,rule,2,'6 7')}
          {label(76,345-105.5*i,num(.5*i),muted,23,'end')}
        </>)}
        {arrow(92,337,365,337,ink,2.4,14)}{arrow(92,337,92,106,ink,2.4,14)}
        {line(92,337,326,end,blue,3.5,'8 6')}
        {dot(92,337,7,blue)}{dot(326,end,8,blue)}
        {label(92,384,'开始',muted,23)}
        {label(326,384,'1 h',muted,23)}
        {step<3 ? <>
          {label(524,160,'温升 '+num(rise)+' K',blue,25)}
          {step>=1 && label(524,226,'净吸热 '+num(4200*rise,5)+' J',teal,25)}
          {step>=2 && label(524,292,'平均功率 '+num(4200*rise/3600,3)+' W',red,24)}
          {label(360,460,'虚线只连接端点，不代表逐时读数',muted,24)}
        </> : <>
          {label(555,89,'另取第 20 页标定',ink,23)}
          {arrow(447,337,693,337,ink,2.4,14)}{arrow(447,337,447,106,ink,2.4,14)}
          {label(447,374,'0',muted,23)}
          {label(660,374,'10 Pa',muted,23)}
          {label(428,134,'1 W',muted,23,'end')}{label(428,261,'0.4',muted,23,'end')}
          {line(447,252.6,468.3,239.94,red,3,'4 4')}
          {line(468.3,239.94,660,126,red,4)}
          {dot(468.3,239.94,6,red)}{dot(660,126,6,red)}
          {guide(447,252.6,654,252.6)}
          {label(360,439,'右图为同温差下的总热流率',ink,24)}
          {label(360,479,'截距包括固体支撑和辐射两项',muted,23)}
        </>}
      </>
    },
    read:(r,step)=>step===0?'用起点和一小时后的温度估算':step===1?'内部温度近似均匀，总热容视为常量':
      step===2?'一小时等于 3600 s':'左图平均功率 '+num(4200*r/3600,3)+' W，不能单独分出气体项',
  },
}
