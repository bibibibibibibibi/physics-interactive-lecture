import type { Sketches } from './sketch'
import {
  arrow, blue, clamp, dot, gold, guide, ice, ink, label, line, mint, muted,
  num, path, rect, red, repeat, ring, rule, teal,
} from '../teaching/figures/kit'
import { along } from './graphs'
import { signed } from './sketches-1-common'

const conductor=['先隔开','接通丙','充分等待','接通甲乙']
const referenceT=300
const referenceP=120
const exterior=100
const roomTemperature=20
const hand=32

// Liquid thermometers have a bulb, a uniform bore and an independent
// temperature scale. A concealed column keeps the second reading unknown.
function thermometer(x:number,name:string,t:number|null,c:string,sub:string) {
  const y=(v:number)=>356-v*2.42
  return <>
    {label(x,54,name,c,25)}
    {ring(x,402,27,ink,'white')}
    {rect(x-12,86,24,309,'white',ink,11,2.6)}
    {t!==null&&<>
      {dot(x,402,20,c,c,0)}
      {rect(x-7,y(t),14,402-y(t),c,'none',5)}
      {line(x-29,y(t),x+25,y(t),c,3)}
    </>}
    {repeat(11,i=><>
      {line(x+14,y(i*10),x+(i%5===0?35:25),y(i*10),ink,2)}
      {i%5===0&&label(x+41,y(i*10)+8,i*10,muted,23,'start')}
    </>)}
    {label(x,477,sub,c,25)}
  </>
}

function ruler(y:number,title:string,lo:string,hi:string,f:number,c:string,readout:string){
  const x=130+460*f
  return <>
    {label(64,y+9,title,ink,25)}
    {line(130,y,590,y,ink,2.6)}
    {repeat(21,i=>line(130+23*i,y,130+23*i,y+(i%5===0?15:8),ink,2))}
    {label(130,y+43,lo,muted,23)}{label(590,y+43,hi,muted,23)}
    {readout&&<>
      {line(130,y,Math.max(130,x),y,c,5)}
      {dot(x,y,8,c)}
      {label(clamp(x,154,562),y-24,readout,c,26)}
    </>}
  </>
}

const resistanceT = (r:number)=>(r-100)/.38
const fahrenheit = (c:number)=>1.8*c+32
const kelvin = (c:number)=>c+273.15

export const temperature: Sketches = {
  'td-c01-s02/2':{
    input:['示例室温','°C'],range:[10,40,1],start:roomTemperature,marks:[20,32,40],
    draw(t,s){
      const delta=hand-t
      return <>
        {label(360,47,'室温 '+t+' °C，放置一夜，排除局部加热',ink,26)}
        {repeat(2,i=>{
          const x=198+324*i,c=i?gold:blue, flux=delta*(i?1.8:3.6)
          return <>
            {rect(x-126,261,252,104,i?'#ffebce':ice,c,7)}
            {i?repeat(4,j=>path(`M${x-104} ${279+22*j} q54 -9 107 0 t97 0`,gold,1.5)):
              repeat(7,j=>line(x-114+33*j,325,x-95+33*j,347,muted,1.7))}
            <g transform={`translate(${x} ${s>=2?261:209})`}>
              {path('M-48 -84 V-26 Q-47 0 -18 0 H18 Q47 0 48 -26 V-84','#b56341',3,'#ffdcc5')}
              {rect(-27,-83,54,49,'#ffefe1','#d68d68',16,2)}
            </g>
            {s>=2&&delta!==0&&arrow(x,261-flux,x,261+flux,red,6,16)}
            {label(x,411,i?'木桌':'金属扶手',c)}
            {label(x,465,s?'接触前 '+t+' °C':'接触前 ？ °C',muted,24)}
          </>
        })}
        {label(360,102,s>=2?'假设两根手指起初都是 32 °C':'两根手指的初温相同',muted,24)}
        {s>=2&&label(360,151,t===hand?'无初始温差':'初始热流示意',red,24)}
      </>
    },
    read:(t,s)=>s<1?'先预测两支温度计会读到什么':s<2?'接触前，两支温度计读数相同':
      t===hand?'手和物体同温，初始净热流为零':(t<hand?'手向物体传热':'物体向手传热')+'，箭头长度仅为示意',
  },
  'td-c01-s02/4':{
    input:['接触次序',''],range:[1,4,1],start:1,at:{1:3,2:4,3:4,4:1},marks:[1,2,3,4],
    format:x=>conductor[x-1],
    draw(x,s){
      const toC=x===2||x===3, pair=x===4
      const wait=x>=3, test=wait&&s<1||pair&&s<2
      const temp = (i:number)=>wait?30:[40,20,30][i]
      return <>
        {label(360,47,'三者热容相同且恒定，对外绝热',ink,26)}
        {repeat(3,i=>{
          const X=[128,592,360][i],Y=i===2?140:342
          return <>
            {rect(X-77,Y-61,154,122,i===2?mint:ice,ink,8)}
            {label(X,Y-8,['甲','乙','丙'][i],ink,28)}
            {label(X,Y+36,test&&i!==2?'？':temp(i)+' °C',i===2?teal:blue,25)}
          </>
        })}
        {repeat(2,i=>{
          const side=i?-1:1,a=360-side*76,b=360-side*232
          return <>
            {path(`M${a} 140 H${b} V281`,toC?teal:muted,6,'none',toC?undefined:'8 11')}
            {x===2&&<>{i?arrow(b,178,b,245,red):arrow(b,245,b,178,red)}</>}
            {!toC&&line(b-24,201,b+24,201,muted,6)}
          </>
        })}
        {line(205,342,515,342,pair?teal:muted,6,pair?undefined:'8 11')}
        {!pair&&line(360,317,360,367,muted,6)}
        {label(360,266,pair?'只让甲乙导热':toC?'甲乙分别与丙导热':'三者互相隔热',toC||pair?teal:muted,24)}
        {label(360,466,'实线导热　虚线隔热',muted,24)}
      </>
    },
    read:(x,s)=>x===1?'互相隔热时，能凭没有热流判断同温吗？':
      x===2?'示例初温下，观察两处热流方向':x===3?s<1?'丙的读数不变，甲乙就一定同温吗？':'等到丙和两侧分别没有净热流':
        s<2?'隔开丙后，甲乙会交换热量吗？':'甲乙直接接触，读数保持不变',
  },
  'td-c01-s02/5':{
    input:['参照温度','°C'],range:[0,100,1],start:50,at:{1:0,2:100},marks:[0,50,100],
    drag:(x,y,_old,s)=>x>450&&s>=3?10*Math.sqrt(Math.max(0,(356-y)/2.42)):(356-y)/2.42,
    draw(t,s){
      const second=t*t/100
      const reveal=s>=3||t===0||t===100
      return <>
        {guide(74,114,635,114)}{guide(74,356,635,356)}
        {thermometer(121,'参照表',t,ink,t+' °C')}
        {thermometer(341,'甲表',s>=2||reveal?t:null,teal,s>=2||reveal?t+' °C':'？')}
        {thermometer(561,s>=3?'乙表 · 平方响应':'乙表',reveal?second:null,blue,reveal?num(second)+' °C':'？')}
      </>
    },
    read:(t,s)=>s<1?'先在 0 和 100 °C 对照两端':s<2?'观察两个固定点对应的液柱高度':
      s<3?'甲表按液柱高度等分，乙表会怎样？':'乙表示值减参照值为 '+signed(t*t/100-t)+' °C',
  },
  'td-c01-s02/6':{
    input:['实测电阻','Ω'],range:[100,138,.1],start:114.2,marks:[100,114.2,138],
    drag:along(100,138,130,590),
    draw(r,s){
      const t=resistanceT(r), p=130+460*t/100
      return <>
        {label(360,45,'电阻量程 100 至 138 Ω，按直线定标',ink,25)}
        {guide(p,136,p,281,teal)}
        {ruler(136,'Ω','100','138',t/100,blue,num(r)+' Ω')}
        {ruler(281,'°C','0','100',t/100,teal,s>=2?t.toFixed(2)+' °C':'')}
        {s>=3?<>
          {label(360,380,'局部放大 · 只考虑电阻读数的不确定度',muted,23)}
          {line(186,423,534,423,blue,5)}
          {repeat(3,i=><>
            {line(186+174*i,411,186+174*i,435,blue)}
            {label(186+174*i,471,['−0.5 K','中心值','+0.5 K'][i],i===1?ink:blue,24)}
          </>)}
          {dot(360,423,9,teal)}
        </>:s===1?<>
          {label(360,401,'38 Ω 分成 100 份',blue,26)}
          {label(360,459,'每份 0.38 Ω',teal,26)}
        </>:label(360,435,s===0?'先找出电阻增加了多少':'电阻比起点增加 '+num(r-100)+' Ω',muted,25)}
      </>
    },
    read:(r,s)=>s<1?'测温时该扣掉哪一个起点？':s<2?'电阻增加 '+num(r-100)+' Ω':
      s<3?'沿虚线对照电阻和温度':r<100.19||r>137.81?'误差范围可能越过定标区间':
        '示值约 '+resistanceT(r).toFixed(1)+' °C，电阻不确定度 0.19 Ω',
  },
  'td-c01-s02/8':{
    input:['末温','°C'],range:[0,100,1],start:40,marks:[20,40,100],
    drag:along(0,100,130,590),
    draw(t,s){
      const p=130+460*t/100
      return <>
        {label(360,42,'初温 20 °C，竖虚线标出同一末态',ink,25)}
        {guide(p,104,p,397,red)}
        {ruler(109,'°C','0','100',t/100,blue,t+' °C')}
        {ruler(248,'°F',s?'32':'？',s?'212':'？',t/100,teal,s>=2?num(fahrenheit(t))+' °F':'')}
        {ruler(387,'K',s>=3?'273.15':'？',s>=3?'373.15':'？',t/100,red,s>=3?kelvin(t).toFixed(2)+' K':'')}
        {repeat(s<2?1:s===2?2:3,i=>line(222,109+139*i,222,131+139*i,ink,5))}
        {label(360,478,s>=2?'黑色长刻度标出初态':'只改变末温，比较三种刻度',muted,23)}
      </>
    },
    read:(t,s)=>s<1?'哪一把尺可直接用来求温度比？':s===1?'比较两把尺起点与跨度':
      s===2?'温差 '+signed(t-20)+' °C，合 '+signed(1.8*(t-20))+' °F':
        '定容理想气体压强比约 '+num(kelvin(t)/kelvin(20)),
  },
  'td-c01-s02/10':{
    input:['右柱与左柱之比',''],range:[.8,1.3,.01],start:1.1,marks:[.8,1,1.1,1.3],
    drag:(_,y)=>(385-y)/1.8/referenceP,
    draw(q,s){
      const Y=(p:number)=>385-p*1.8
      return <>
        {label(360,46,'同一次充气，刚性容器，外压 100 kPa',ink,25)}
        {label(80,92,'压强 / kPa',muted,23,'start')}
        {line(90,385,640,385,ink,2.5)}
        {guide(90,Y(exterior),650,Y(exterior),red)}
        {label(73,393,'0',muted,23,'end')}
        {label(73,Y(exterior)+8,'100',red,23,'end')}
        {repeat(2,i=>{
          const x=213+293*i, p=referenceP*(i?q:1), c=i?teal:blue
          return <>
            {rect(x-45,Y(p),90,385-Y(p),i?mint:ice,c,3)}
            {line(x-45,Y(p),x+45,Y(p),c,5)}
            {label(x,Y(p)-15,num(p),c,25)}
            {line(x+62,Y(exterior),x+62,Y(p),red,5)}
            {label(x,329,'表压',red,23)}
            {label(x,365,signed(p-exterior),red,24)}
            {label(x,432,i?'待测状态':'参照状态',c,25)}
            {label(x,475,i?(s>=4?num(q*referenceT)+' K':'？ K'):referenceT+' K',ink,25)}
          </>
        })}
      </>
    },
    read:(q,s)=>s<1?'红线标出外压，哪种压强能取比？':s===1?'理想气体定容，比较柱子全高':
      s===2?'同一次充气，绝对压强比 '+num(q):
        s===3?'真实气体需多次减量，向低密度外推':'理想极限下待测温度 '+num(q*referenceT)+' K',
  },
  'td-c01-s02/12':{
    // This explicit linear example demonstrates the intercept; no fitted
    // or experimental values are implied. Pressure is inside the gas bulb.
    input:['参照气压','kPa'],range:[10,100,5],start:100,at:{2:20,3:10,4:10},marks:[100,50,10],
    drag:along(0,100,375,645),
    draw(p,s){
      const X=(x:number)=>375+2.7*x, Y=(x:number)=>343-1.8*x
      return <>
        {label(163,45,'三相点容器示意',ink,25)}
        {path('M103 94 H62 Q47 94 47 114 V371 Q47 392 65 392 H257 Q274 392 274 371 V114 Q274 94 253 94 H217',ink,4)}
        {rect(51,220,219,165,ice,'none',7)}
        {path('M85 219 L99 302 L137 346 L190 346 L231 290 L237 219 Z',muted,2.4,'#fafcff')}
        {path('M104 89 V287 Q104 321 158 321 Q216 321 216 287 V89',ink,3.5,'white')}
        {rect(143,64,31,206,mint,teal,12)}
        {ring(158,259,38,teal,mint)}
        {repeat(p/5,i=>dot(158+29*Math.cos(i*2.4)*Math.sqrt(i*5/p),259+29*Math.sin(i*2.4)*Math.sqrt(i*5/p),3.8,teal))}
        {label(158,144,'测温气体',teal,23)}
        {label(76,182,'汽',muted,23)}{label(84,360,'水',blue,23)}
        {label(162,344,'冰',muted,23)}
        {label(162,441,s>=1?'约 273.16 K':'三相共存',ink,25)}
        {label(516,45,'定容气体温度计',ink,25)}
        {s>=2?<>
          {label(516,100,'压强比 · 假设线性变化',muted,23)}
          {arrow(375,380,375,126,ink,2.5,13)}{arrow(375,380,682,380,ink,2.5,13)}
          {repeat(3,i=><>
            {label(X(50*i),416,i*50,muted,23)}
            {line(X(50*i),380,X(50*i),388,ink,2)}
            {line(375,Y(50*i),647,Y(50*i),rule,1.4,'7 6')}
            {label(362,Y(50*i)+7,(1.10+i*.01).toFixed(2),muted,23,'end')}
          </>)}
          {line(X(0),Y(0),X(10),Y(10),teal,3.5,'5 5')}
          {line(X(10),Y(10),X(100),Y(100),teal,4)}
          {guide(X(p),Y(p),X(p),380,blue)}
          {dot(X(p),Y(p),9,blue)}
          {ring(X(0),Y(0),6,teal,'white')}
          {label(519,466,'参照气压 / kPa',ink,24)}
        </>:<>
          {rect(375,213,270,38,ice,ink,3)}
          {rect(375,213,2.7*p,38,mint,teal,3)}
          {line(375+2.7*p,198,375+2.7*p,251,teal,5)}
          {repeat(11,i=>line(375+i*27,252,375+i*27,i%5===0?270:261,ink,2))}
          {repeat(3,i=>label(375+i*135,303,i*50,muted,23))}
          {label(510,150,'气体在参照状态',muted,24)}
          {label(510,350,'绝对压强 '+p+' kPa',teal,25)}
          {label(510,414,'调整充气量',ink,24)}
        </>}
      </>
    },
    read:(p,s)=>s<1?'冰点和三相点的条件有何不同？':
      s===1?'调的是测温气体的压强，三相点不动':
        s===2?'示例压强比 '+num(1.10+.0002*p)+'，向零压外推':
          s===3?'现行开尔文定义固定玻尔兹曼常量':'示例外推截距为 1.10',
  },
}
