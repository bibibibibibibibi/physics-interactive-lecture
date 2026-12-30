import type { Sketches } from './sketch'
import {
  arrow, blue, curve, dot, guide, ice, ink, label, line, mint, muted, num,
  path, poly, rect, red, repeat, ring, rule, teal, type Point,
} from '../teaching/figures/kit'
import { along } from './graphs'
import { axes, kB, scatter, signed } from './sketches-1-common'

// A possible refinement of the two given endpoints, not reconstructed data.
// The x and y magnifications must be identical for lengths to be comparable.
const sample:Point[]=[
  [0,0],[.11,.13],[.18,.08],[.23,.23],[.17,.31],[.08,.23],[.13,.39],[.27,.42],
  [.41,.36],[.49,.49],[.44,.6],[.51,.66],[.62,.57],[.72,.63],[.69,.75],[.52,.72],[.6,.8],
]
const frames=(level:number)=>sample.filter((_,i)=>i%(16/2**level)===0)
const chordSum=(p:Point[])=>p.slice(1).reduce((z,[x,y],i)=>z+Math.hypot(x-p[i][0],y-p[i][1]),0)
const stepTime=1
const stepLength=2
const diffusivity=stepLength**2/(2*stepTime)
const msd=(t:number)=>2*diffusivity*t

// Rewinding a path or changing the step count always reproduces its history.
// Four independent example sequences are kept distinct from the analytic MSD.
const directions='---+--+--+-+-+--+++----+++-++-++-+-+-+++++-+++-+++--++-++---+--+---++-++-+-------+--+--+-+++-+-+---+'
function trajectory(sequence:string, length:number) {
  const result=[0]
  for(const sign of sequence) result.push(result.at(-1)!+(sign==='+'?length:-length))
  return result
}
const walk=trajectory(directions,1)
const paths=[
  directions,
  '--+-++++--+-++++--+-+++-++++++++--++++--+--++-+--+-+-----+--++-+--+---+-+++++-----+--+-++--+--+---++',
  '++++++++-++-------++--+--+---+------+-+++++--+++-++---++-++--+-----+--++---+-+-++-+-+---++-+-+--+++-',
  '+-+-+++++++++++--++++--++---+++-+++-+++-++-++--+-+-+-------++-+-++++-+---++-+---++-++++-++-+----++-+',
].map(sequence=>trajectory(sequence,stepLength))

// Binomial point probabilities for the symmetric 100-impact model.
const chances=[2**-100]
for(let j=1;j<=100;j++)chances.push(chances[j-1]*(101-j)/j)

export const diffusion: Sketches = {
  'td-c01-s04/4':{
    input:['相机帧率','帧/s'],range:[0,4,1],start:0,at:{3:2,4:4},marks:[0,2,4],
    format:x=>num(10*2**x)+' 帧/s',
    draw(x,s){
      const data=frames(x)
      const pt=([u,v]:Point):Point=>[112+360*u,397-360*v]
      return <>
        {label(360,44,'同一段 0.1 s 内的像面位置',ink,26)}
        {arrow(112,397,425,397,ink,2.7,15)}
        {arrow(112,397,112,71,ink,2.7,15)}
        {repeat(5,i=><>
          {line(112+72*i,397,112+72*i,406,ink,2)}
          {line(103,397-72*i,112,397-72*i,ink,2)}
          {label(112+72*i,436,num(i*.2),muted,23)}
          {i>0&&label(93,405-72*i,num(i*.2),muted,23,'end')}
        </>)}
        {label(51,59,'y / μm',muted,23,'start')}
        {label(408,479,'x / μm',muted,23,'end')}
        {guide(...pt([.6,.8]),...pt([.6,0]))}{guide(...pt([.6,.8]),...pt([0,.8]))}
        {path(data.map((p,i)=>(i?'L':'M')+pt(p).join(' ')).join(' '),teal,3.6)}
        {data.map((p,i)=><g key={i}>{dot(...pt(p),6.5,teal)}</g>)}
        {arrow(...pt([0,0]),...pt([.6,.8]),blue,4.4,16)}
        {ring(...pt([0,0]),9,blue,'white')}{dot(...pt([.6,.8]),9,blue)}
        {label(550,125,'横移 0.6 μm',ink,24)}
        {label(550,174,'纵移 0.8 μm',ink,24)}
        {label(550,239,s?'弦长 1 μm':'弦长 ？',blue,26)}
        {label(550,312,x?'假设的加拍点':'只拍两帧',teal,24)}
        {label(550,364,'共 '+data.length+' 帧',teal,24)}
        {s>=3&&label(556,430,'折线长 '+num(chordSum(data),3)+' μm',teal,23)}
      </>
    },
    read:(_,s)=>s<1?'看两端坐标，先求投影位移大小':s===1?'只取首末两帧，时间间隔 0.1 s':
      s===2?'全段投影平均速度大小为 10 μm/s':'折线给出路程下限，中间点仅作示例',
  },
  'td-c01-s04/5':{
    input:['向右次数','次'],range:[30,70,1],start:54,marks:[46,50,54],
    drag:(x,y,_old,s)=>y<218?(x<360?100-(356-x)/3.8:(x-364)/3.8):
      s>=2?30+(x-105)/13.25:20*Math.round((y-258)/32)+1+(x-110)/26,
    draw(n,s){
      const X=(j:number)=>105+13.25*(j-30)
      return <>
        {label(360,46,'共 100 次，每次冲量大小相同',ink)}
        {arrow(356,119,356-3.8*(100-n),119,teal)}
        {arrow(364,119,364+3.8*n,119,blue)}
        {label(185,91,'向左 '+(100-n)+' 次',teal,24)}
        {label(535,91,'向右 '+n+' 次',blue,24)}
        {guide(360,104,360,204)}
        {s>=1&&<>
          {arrow(360,178,360+3.8*(2*n-100),178,red)}
          {dot(360,178,5,ink)}
          {label(80,188,'净冲量',red,23)}
        </>}
        {s>=2?<>
          {label(105,235,'概率（局部）',ink,24,'start')}
          {line(105,264,635,264,rule,1.5,'6 6')}
          {label(91,272,'8%',muted,23,'end')}
          {repeat(41,i=>{
            const j=i+30,h=chances[j]*1600
            return rect(X(j)-5,392-h,10,h,j===n?red:blue)
          })}
          {guide(X(n),259,X(n),392,red)}
          {line(91,392,649,392,ink,2)}
          {repeat(5,i=>label(X(30+10*i),428,30+10*i,muted,23))}
          {label(664,474,'向右次数',ink,24,'end')}
          {label(89,474,'各次独立，左右等可能',muted,23,'start')}
        </>:<>
          {repeat(100,i=>{
            const j=i%20, k=Math.floor(i/20)
            return dot(110+26*j,258+32*k,8,i<n?blue:teal)
          })}
          {label(360,454,'按方向归类，每个点代表一次撞击',muted,24)}
        </>}
      </>
    },
    read:(n,s)=>s<1?'向右取正，比较两组的次数':
      '本次净冲量 '+signed(2*n-100)+' I₀'+(s>=3?'，均方根为 10 I₀':''),
  },
  'td-c01-s04/6':{
    input:['左侧粒子数','个'],range:[0,40,4],start:28,at:{3:20,4:20},marks:[28,20,12],
    draw(n,s){
      const l=n/4, r=(40-n)/4
      return <>
        {label(360,45,'相邻等体积小区，共 40 个染料粒子',ink,25)}
        {label(193,102,'左区 '+n+' 个',blue,26)}
        {label(527,102,'右区 '+(40-n)+' 个',teal,26)}
        {rect(56,134,608,215,'#eef5ff',ink,5)}
        {guide(360,134,360,349,muted)}
        {repeat(2,i=>repeat(i?40-n:n,j=>{
          const y=scatter(j+i*5,3)
          const a=72+304*i+272*scatter(j+i*5,2)
          return dot(a,150+y*146+(y>.5?39:0),7,i?teal:blue)
        }))}
        {s>=1&&<>
          {arrow(360-l*10,232,360+l*10,232,blue,5)}
          {arrow(360+r*10,249,360-r*10,249,teal,5)}
          {label(185,403,'向右 '+l+' 个',blue,25)}
          {label(535,403,'向左 '+r+' 个',teal,25)}
        </>}
        {label(360,468,s<1?'水无整体流动，观察中间截面':s===1?'一种可能的穿越记录':'同一时间窗内，每个粒子跨线概率均取 ¼',muted,23)}
      </>
    },
    read:(n,s)=>s<1?'哪边穿过中线的粒子可能更多？':
      (s===1?'这次':'平均')+'净穿越 '+signed((2*n-40)/4)+' 个，向右为正',
  },
  'td-c01-s04/10':{
    input:['独立步数','步'],range:[0,100,1],start:8,at:{1:1,2:25,3:100,4:100},
    marks:[1,25,100],drag:along(0,100,108,648),
    draw(n,s){
      const {pt,base}=axes('步数',[0,25,50,75,100],'位移 / 步长',[-10,-5,0,5,10],'一条示例轨迹',356)
      return <>
        {base}
        {s>=3&&<>
          {poly([...walk.map((_,i)=>pt(i,Math.sqrt(i))),...walk.map((_,i)=>pt(100-i,-Math.sqrt(100-i)))],ice)}
          {repeat(2,j=>curve(z=>pt(z*z,(2*j-1)*z),0,10,teal,2.8))}
        </>}
        {line(...pt(0,0),...pt(100,0),muted,1.7,'6 7')}
        {path(walk.map((q,i)=>(i?'L':'M')+pt(i,q).join(' ')).join(' '),rule,2.3)}
        {path(walk.slice(0,n+1).map((q,i)=>(i?'L':'M')+pt(i,q).join(' ')).join(' '),blue,3.2)}
        {guide(...pt(n,walk[n]),...pt(n,-10))}
        {dot(...pt(n,walk[n]),8,blue)}
        {label(93,447,'本次位移 '+signed(walk[n])+' 个步长',blue,24,'start')}
        {s>=3&&label(93,486,'绿线为正、负一个均方根位移',teal,23,'start')}
      </>
    },
    read:(n,s)=>s<1?'观察折返，路程和位移有何不同？':s<3?'已走 '+n+' 个步长':
      '路程 '+n+'，均方根位移 '+num(Math.sqrt(n),3)+'（步长）',
  },
  'td-c01-s04/11':{
    input:['经过时间','s'],range:[0,100,1],start:25,at:{1:50,2:25,3:100,4:100},marks:[1,25,100],
    drag:along(0,100,108,648),
    draw(t,s){
      const show=s>=2
      const {pt,base}=axes('时间 / s',[0,25,50,75,100],show?'均方位移 / μm²':'位移 / μm',
        show?[0,100,200,300,400]:[-40,-20,0,20,40],show?'理论平均值':'四条示例轨迹，步长 2 μm')
      const sampleMSD=paths.reduce((sum,p)=>sum+p[t]**2,0)/paths.length
      return <>
        {base}
        {show?<>
          {line(...pt(0,0),...pt(100,msd(100)),blue,4.5)}
          {guide(...pt(0,msd(t)),...pt(t,msd(t)),teal)}
          {guide(...pt(t,msd(t)),...pt(t,0),teal)}
          {dot(...pt(t,msd(t)),9,teal)}
        </>:<>
          {guide(...pt(0,0),...pt(100,0))}
          {paths.map((p,j)=><g key={j}>{path(p.map((x,i)=>(i?'L':'M')+pt(i,x).join(' ')).join(' '),rule,1.8)}</g>)}
          {paths.map((p,j)=>{
            const c=[blue,teal,red,muted][j]
            return <g key={j}>
              {path(p.slice(0,t+1).map((x,i)=>(i?'L':'M')+pt(i,x).join(' ')).join(' '),c,2.5)}
              {dot(...pt(t,p[t]),7,c)}
            </g>
          })}
        </>}
        {label(78,473,show?'理论值取自全部可能轨迹':s===1?'这四条的均方位移为 '+sampleMSD+' μm²':
          '各自位移 '+paths.map(p=>signed(p[t])).join('、')+' μm',ink,23,'start')}
      </>
    },
    read:(t,s)=>s<1?'每秒独立走一步，位移先平方再平均':s===1?'示例扩散系数为 2 μm²/s':
      s===2?'均方位移 '+msd(t)+' μm²':'均方根位移 '+num(Math.sqrt(msd(t)),3)+' μm',
  },
  'td-c01-s04/14':{
    input:['温度','K'],range:[100,600,5],start:300,at:{3:150},marks:[300,150,600],
    drag:(_,y)=>(382-y)/(32*kB*1e21),
    draw(t,s){
      const scale=thermalScale(t)
      return <>
        {label(360,49,s<1?'升温、降温，比较两种能量尺度':'能量尺度，单位 10⁻²¹ J',ink,26)}
        {line(81,382,649,382,ink,3)}
        {s>=2&&guide(75,382-32*epsilon,645,382-32*epsilon,teal)}
        {repeat(2,i=>{
          const x=i?508:209, value=i?epsilon:scale, c=i?teal:blue
          return <>
            {rect(x-60,382-value*32,120,value*32,i?mint:ice,c,3)}
            {label(x,421,i?'势阱深度 ε':'热运动尺度 kT',c,25)}
            {label(x,365-value*32,s>=1?num(value,3):i?'固定':'？',c,28)}
          </>
        })}
        {label(360,476,'势阱深度取假设值，保持不变',muted,24)}
      </>
    },
    read:(t,s)=>s<1?'看哪一个能量尺度会随温度改变':
      s===1?'特征能量不等于每个自由度的动能':
      '势阱深度与热运动尺度之比约 '+num(epsilon/thermalScale(t),3),
  },
}

const epsilon=3 // example well depth in units of 10⁻²¹ J
const thermalScale=(t:number)=>kB*t*1e21
