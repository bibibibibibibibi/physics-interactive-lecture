import type { Sketches } from './sketch'
import {
  PI, arrow, blue, clamp, cos, curve, dot, guide, ice, ink, label, line, measure,
  mint, muted, num, path, poly, rect, red, repeat, ring, rule, sin, spring, teal,
} from '../teaching/figures/kit'
import { along, degree } from './graphs'
import { axes, nA, scatter, signed } from './sketches-1-common'

const drops = (n:number)=>num(n*.05,2)
function count(value:number) {
  const [coefficient,exponent]=value.toExponential(1).split('e+')
  return coefficient+' × 10'+[...exponent].map(n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(n)]).join('')
}
const bottle = ['倒水时','密闭一天','数分钟']
const impulses = [
  [.2,2],[.8,1],[1.5,2],[1.72,3],[2.1,1],[2.6,2],[3.8,1],[4.21,3],
  [4.87,1],[5.14,2],[5.52,3],[6.9,2],[7.19,1],[7.54,2],[7.89,3],[8.64,1],[9.2,2],[9.76,3],
]
const cases = ['导热棒','等温气柱','均匀气体']

// Neumann ends after the baths have been removed. For the initial straight
// line 60 − 40u the cosine coefficients are 160/(nπ)², n odd. The first
// non-zero time is 0.005 diffusion times, so n > 35 is negligible.
function rodTemperature(u:number,tau:number) {
  if(!tau) return 60-40*u
  let value=40
  for(let n=1;n<=35;n+=2) {
    const a=n*PI
    value+=160/(a*a)*Math.exp(-a*a*tau)*cos(a*u)
  }
  return value
}
function centrePower(tau:number) {
  if(!tau) return 1.6
  let power=0
  for(let n=1;n<=35;n+=2) {
    const a=n*PI
    power+=6.4/a*Math.exp(-a*a*tau)*sin(a/2)
  }
  return power
}
function paintRod(x:number,y:number,w:number,h:number,temperature:(u:number)=>number) {
  return <>
    {repeat(60,i=>{
      const z=clamp((temperature((i+.5)/60)-20)/40,0,1)
      const rgb=[124+125*z,178-32*z,248-137*z]
      return rect(x+w*i/60,y,w/60+.35,h,'rgb('+rgb.map(Math.round).join(',')+')')
    })}
    {rect(x,y,w,h,'none',ink,0,2.5)}
  </>
}

const difference = (u:number)=>Math.abs(40*u-20)
const gasHeight = (h:number)=>360-11*h
const flow = (m:number)=>m/60/(1000*1e-4)
const speedLength = (m:number)=>300*flow(m)

// One representative water molecule. The enlargement does not set the
// molecular length scale or the number of molecules in a drop.
function water(x:number,y:number,scale=1) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {ring(0,0,25,blue,ice)}
    {repeat(2,j=>ring((2*j-1)*23,18,13,teal,mint))}
  </g>
}

export const systems: Sketches = {
  'td-c01-s01/5':{
    input:['水滴数','滴'], range:[1,20,1],start:1,marks:[1,10,20],
    drag:(_,y)=>(398-y)/15,
    draw(n,s){
      const y=398-15*n
      return <>
        {label(181,49,'每滴 0.05 mL',ink,26)}
        {rect(117,y,120,398-y,'#9dc8ff')}
        {line(117,y,237,y,blue,3)}
        {path('M117 79 V398 H237 V79 L251 70',ink,4)}
        {repeat(21,i=><>
          {line(117,398-15*i,i%5?129:142,398-15*i,ink,2)}
          {i%5===0&&label(102,406-15*i,num(i/20),muted,23,'end')}
        </>)}
        {label(179,449,drops(n)+' mL',blue,29)}
        {path('M273 122 C264 148 235 167 253 188 C265 204 293 199 298 181 Q300 169 273 122Z',blue,3,ice)}
        {guide(292,160,414,114)}{guide(292,189,409,245)}
        {ring(479,184,91,muted,'white')}
        {water(465,146,.68)}{water(519,185,.73)}{water(443,211,.78)}{water(499,237,.56)}
        {label(479,82,'局部放大示意',muted,23)}
        {label(479,329,s>=1?'水的质量约 '+drops(n)+' g':'水的密度约 1 g/mL',ink)}
        {s>=2&&label(479,387,'约 '+num(n*.05/18*1e3,2)+' mmol',teal)}
        {s>=3&&label(479,449,'约 '+count(n*.05/18*nA)+' 个分子',blue)}
      </>
    },
    read:(n,s)=>s<1?'从量筒读体积，再估质量':s<2?'体积和质量的单位各是什么？':s<3?'每摩尔水约 18 g':s<4?'每个分子要记几项数据？':
      '逐个记录约需 '+count(6*n*.05/18*nA)+' 个数',
  },
  'td-c01-s01/7':{
    input:['振动相位','°'],range:[0,360,5],start:30,marks:[0,90,180,270],
    draw(a,s){
      const phase=a*degree, x=360+157*cos(phase)
      const v=-sin(phase), kinetic=v*v
      return <>
        {label(360,47,'一个原子沿 x 方向振动',ink)}
        {guide(360,71,360,227)}{label(360,254,'平衡位置',muted,23)}
        {rect(73,117,20,92,rule,muted,4)}{spring(93,x-25,163,8,blue,21)}
        {line(93,192,612,192,muted)}
        {dot(x,163,26,blue)}
        {s>=1&&<>
          {arrow(x,113,x+88*v,113,teal,5,16)}
          {label(clamp(x+44*v,120,597),92,Math.abs(v)<1e-8?'速度为零':'速度',teal,23)}
          {label(52,328,'此刻',ink,24,'start')}
          {rect(132,300,465,34,ice,blue,3)}
          {rect(132,300,465*kinetic,34,teal)}
          {label(232,286,'动能',teal,24)}{label(501,286,'弹性势能',blue,24)}
          {label(623,327,'总能',ink,23,'start')}
        </>}
        {s>=2&&<>
          {label(52,405,'平均',ink,24,'start')}
          {rect(132,377,465,34,ice,blue,3)}
          {rect(132,377,232.5,34,teal)}
          {label(248,449,'½ kT',teal)}{label(481,449,'½ kT',blue)}
          {label(623,404,'kT',ink,25,'start')}
        </>}
        {s===0&&measure(203,517,343,'振动范围',muted,true)}
      </>
    },
    read:(_,s)=>s<1?'观察原子通过平衡位置':s===1?'一周内，两种能量怎样转换？':s===2?'示例取总能为 kT，比较经典平均':'经典近似下，三个方向平均共 3kT',
  },
  'td-c01-s01/11':{
    input:['观察时段',''],range:[1,3,1],start:1,at:{2:2,3:3,4:3},marks:[1,2,3],
    format:x=>bottle[x-1],
    draw(x,s){
      const seal=x>=2
      return <>
        {label(360,47,['倒入热水','盖紧后放置一天','保温良好，只观察几分钟'][x-1],ink)}
        {path('M228 139 V185 Q228 200 190 222 V399 Q190 425 217 425 H403 Q430 425 430 399 V222 Q392 200 392 185 V139',ink,12)}
        {rect(200,seal?244:305,220,106+(seal?61:0),ice,'none',9)}
        {line(200,seal?244:305,420,seal?244:305,blue)}
        {seal?rect(219,109,182,40,muted,ink,6):<>
          {path('M143 83 Q308 73 310 179 V294',blue,16)}
          {arrow(310,177,310,263,'white',3,11)}
        </>}
        {path('M240 154 H380 V187 Q380 204 417 228 V396 Q417 412 402 412 H218 Q203 412 203 396 V228 Q240 204 240 187Z',teal,3,'none','9 8')}
        {label(310,362,'热水',blue,27)}
        {line(416,234,487,173,teal,2)}
        {label(496,172,'系统边界',teal,24,'start')}
        {x===1&&s>=1&&label(112,131,'质量流入',blue,25)}
        {x===2&&s>=2&&<>
          {arrow(395,298,563,298,red)}
          {label(559,258,'向冷环境传热',red,24)}
        </>}
        {x===3&&s>=3&&<>
          {repeat(10,i=>line(439,221+i*19,455,206+i*19,muted,2))}
          {label(560,303,'刚性瓶壁',ink,25)}{label(560,347,'传热可忽略',teal,24)}
        </>}
        {label(310,474,'无导线或搅拌轴',muted,23)}
      </>
    },
    read:(x,s)=>s<x?'检查有什么能跨过边界':['倒水时，质量和能量一起进入','密闭后仍可散热','短时间内近似孤立'][x-1],
  },
  'td-c01-s01/12':{
    input:['膜片面积','cm²'],range:[1,4,.5],start:2,marks:[1,2,4],drag:along(1,4,127,313),
    draw(a,s){
      const w=62*a, f=10*a
      return <>
        {label(196,48,'膜片正面',ink)}{label(514,48,'从侧面看',ink)}
        {rect(65,192,w,62,ice,blue)}
        {repeat(Math.floor(a),j=>j>0&&line(65+62*j,192,65+62*j,254,blue,2,'4 4'))}
        {measure(65,65+w,149,num(a)+' cm',ink)}
        {line(41,192,41,254,muted,2)}
        {repeat(2,i=>line(34,192+62*i,48,192+62*i,muted,2))}
        {label(110,300,'高 1 cm',muted,24)}
        {label(175,376,s>=1?num(a)+' × 10⁻⁴ m²':num(a)+' cm²',blue,28)}
        {rect(505,93,18,269,ice,ink,3)}
        {arrow(505-3.35*f,226,505,226,blue)}
        {label(432,189,f+' N',blue,25)}
        {s>=3&&<>
          {arrow(523+3.35*f,226,523,226,teal)}
          {label(596,189,f+' N',teal,25)}
          {label(609,300,'100 kPa',teal,23)}
        </>}
        {s>=2&&<>
          {label(421,300,'100 kPa',blue,23)}
          {s===2&&label(607,233,'真空',muted,24)}
          {label(533,405,s>=3?'合力为零':'单侧受力',ink,24)}
        </>}
        {label(360,465,'改变面积，保持各侧压强不变',muted,24)}
      </>
    },
    read:(a,s)=>s<1?'面积单位里有几个长度因子？':s<2?'用单侧的法向力除以面积':s<3?'面积变为 '+num(a)+' cm²，单侧压力 '+10*a+' N':'两侧都有压力，表压为 0 kPa',
  },
  'td-c01-s01/13':{
    input:['观测窗','μs'],range:[1,10,1],start:3,marks:[1,5,10],drag:along(0,10,105,645),
    draw(t,s){
      // Synthetic, isolated impulse events; time unit μs. A stick's height
      // measures the impulse directly, not the instantaneous force.
      const end=105+54*t
      return <>
        {label(360,45,s<2?'分子与器壁的碰撞':'壁面所受的法向冲量示意',ink)}
        {line(117,117,596,117,ink,8)}
        {line(294,117,411,117,blue,11)}
        {label(409,96,'面积 A',blue,25)}
        {arrow(225,222,320,128,blue,4,16)}
        {arrow(320,128,415,222,teal,4,16)}
        {s>=1&&arrow(320,112,320,69,red,4,13)}
        {label(501,194,s<1?'碰撞':'法向向上',s<1?muted:red,24)}
        {rect(105,248,54*t,139,ice)}
        {line(105,387,651,387,ink,2.6)}
        {repeat(11,i=><>{line(105+i*54,387,105+i*54,394,ink,2)}
          {i%2===0&&label(105+i*54,425,i,muted,23)}
        </>)}
        {label(654,465,'时间 / μs',ink,24,'end')}
        {label(88,287,s>=2?'冲量':'',muted,23,'end')}
        {s>=2&&repeat(3,i=>line(106,353-i*34,645,353-i*34,rule,1.4,'5 6'))}
        {impulses.map(([at,j])=><g key={at}>
          {s>=2&&line(105+54*at,387,105+54*at,387-34*j,at<t?blue:rule,4)}
          {dot(105+54*at,s>=2?387-34*j:377,6,at<t?blue:muted)}
        </g>)}
        {guide(end,237,end,386,teal)}
        {label(98,465,s<2?'每点代表一次碰壁':'每格冲量为 I₀',blue,24,'start')}
        {s>=2&&repeat(4,i=>line(97,387-i*34,105,387-i*34,muted,2))}
      </>
    },
    read:(t,s)=>s<2?'窗内有 '+impulses.filter(([a])=>a<t).length+' 次碰壁':
      '平均法向力约 '+num(impulses.reduce((z,[a,j])=>z+(a<t?j:0),0)/t,3)+' I₀/μs',
  },
  'td-c01-s01/16':{
    input:['窗口时长','μs'],range:[0,5,.05],start:0,at:{2:2,3:2,4:2},marks:[0,2,5],
    format:x=>num(10**x,3)+' μs',drag:along(0,5,113,643),
    draw(x,s){
      // Both scales here are logarithmic. Expose the actual time, not its
      // logarithm, on the slider and at the graduated marks.
      const X=(u:number)=>113+106*u, Y=(u:number)=>118+91*u/2
      return <>
        {label(77,45,s>=2?'相对标准差 / %':'撞击率约 100 次/μs',ink,25,'start')}
        {label(671,45,'对数刻度',muted,24,'end')}
        {rect(113,96,106*x,297,ice)}
        {repeat(6,i=><>
          {line(X(i),96,X(i),397,rule,2,'5 6')}
          {label(X(i),428,['1','10','100','10³','10⁴','10⁵'][i],muted,23)}
        </>)}
        {arrow(113,393,681,393,ink,2.5,15)}
        {label(673,474,'时长 / μs',ink,25,'end')}
        {s>=2?<>
          {arrow(113,393,113,74,ink,2.5,15)}
          {repeat(4,i=><>
            {line(113,Y(2*i),643,Y(2*i),i===1?red:rule,2,'7 6')}
            {label(99,Y(2*i)+8,['10','1','0.1','0.01'][i],i===1?red:muted,23,'end')}
          </>)}
          {line(X(0),Y(0),X(5),Y(5),blue,4.5)}
          {s>=3&&<>
            {line(643,95,643,393,red,3,'9 7')}
            {label(618,121,'状态变化时间',red,24,'end')}
          </>}
        </>:<>
          {measure(113,X(x),242,'',blue)}
          {label(375,183,s===0?'延长窗口，平均会有多少次？':'预期 '+num(100*10**x,3)+' 次',ink)}
        </>}
        {guide(X(x),92,X(x),393,teal)}
        {dot(X(x),s>=2?Y(x):242,9,teal)}
      </>
    },
    read:(x,s)=>s<1?'把每微秒的次数换成每秒':s<2?'示例按平均撞击率恒定估计':
      '定率估计约 '+num(10**(1-x/2),3)+'%'+(s>=3&&x>4?'，注意状态变化':''),
  },
  'td-c01-s01/19':{
    input:['左室体积占比','%'],range:[25,75,1],start:35,at:{2:50,3:35},marks:[35,50,65],
    drag:along(0,100,75,645),
    draw(f,s){
      const wall=75+5.7*f, open=s>=3
      const l=open?1:50/f, r=open?1:50/(100-f)
      return <>
        {label(360,49,['固定导热隔板，左右气体等量','固定导热隔板，左右气体等量','自由活塞，比较松手时两侧推力','固定透气膜，同种气体可穿过','固定透气膜，同种气体可穿过'][s],ink,26)}
        {label(360,96,'同种理想气体，恒温，忽略重力',muted,24)}
        {rect(75,158,570,206,ice,ink,4)}
        {rect(wall,160,644-wall,202,mint)}
        {repeat(2,i=>{
          const n= open?Math.round(40*(i?100-f:f)/100):20
          const w=(i?645-wall:wall-75)-40, x=i?wall:75
          return repeat(n,j=>dot(x+20+w*scatter(j+4*i,2),177+167*scatter(j+4*i,3),5.8,i?teal:blue))
        })}
        {line(wall,155,wall,366,ink,8,open?'13 10':undefined)}
        {s!==2&&repeat(2,i=>rect(wall-23,142+222*i,46,14,muted,ink,3))}
        {s>=1&&<>
          {arrow(wall-6-56*l,255,wall-6,255,blue)}
          {arrow(wall+6+56*r,255,wall+6,255,teal)}
          {label(181,425,'左室 '+num(100*l,3)+' kPa',blue,25)}
          {label(535,425,'右室 '+num(100*r,3)+' kPa',teal,25)}
        </>}
        {label(360,476,'取等量等容时压强为 100 kPa，点为示意',muted,23)}
      </>
    },
    read:(f,s)=>s<1?'两边同温，压强也必须相同吗？':s===1?(f===50?'支座无须承担压差':'支座承担两侧压差'):
      s===2?(f===50?'两侧推力平衡':'松手时活塞受合力向'+(f<50?'右':'左')):'同温同种理想气体，平衡时无净迁移',
  },
  'td-c01-s01/26':{
    input:['扩散时间倍数',''],range:[0,.5,.005],start:0,at:{1:.005,2:.05,3:.5,4:.5},marks:[0,.05,.5],
    draw(tau,s){
      const initial=(u:number)=>60-40*u, current=(u:number)=>rodTemperature(u,tau)
      const {X,Y,pt,base}=axes('x / m',[0,.25,.5,.75,1],'温度 / °C',[20,30,40,50,60],'虚线为初始分布',269)
      const heat=centrePower(tau)
      return <>
        {base}
        {s>=2&&repeat(2,j=>poly([[X(j/2),Y(40)],...Array.from({length:61},(_,i)=>{
          const u=.5*j+i/120
          return pt(u,current(u))
        }),[X((j+1)/2),Y(40)]],j?ice:'#ffe5d4'))}
        {line(X(0),Y(initial(0)),X(1),Y(initial(1)),muted,2.8,'7 8')}
        {s>=3&&line(X(0),Y(40),X(1),Y(40),teal,3,'8 6')}
        {curve(u=>pt(u,current(u)),0,1,blue,4.5)}
        {paintRod(108,385,540,42,current)}
        {repeat(2,j=><>
          {rect(94+554*j,371,14,69,muted)}
          {repeat(5,i=>line(80+582*j,381+i*14,91+560*j,372+i*14,muted,2))}
        </>)}
        {s>=1&&heat>.1&&arrow(378-54*heat,406,378+54*heat,406,red,6)}
        {label(378,474,'两端绝热，时间单位为 L² / 热扩散率',muted,23)}
      </>
    },
    read:(t,s)=>s<1?'断开热源时，棒内温差会立刻消失吗？':
      s===1?'端面热流为零，观察中部的热流方向':
        s===2?'比较水平中线两侧的面积':
          '端温 '+num(rodTemperature(0,t),4)+'、'+num(rodTemperature(1,t),4)+' °C，终温 40 °C',
  },
  'td-c01-s01/28':{
    input:['气柱高度','m'],range:[5,20,1],start:10,marks:[5,10,20],
    drag:(_,y)=>(360-y)/11,
    draw(h,s){
      const top=gasHeight(h)
      return <>
        {label(360,45,'近地面空气　ρ ≈ 1.2 kg/m³',ink,26)}
        {rect(127,top,235,360-top,ice)}
        {line(127,top,362,top,blue,4)}
        {line(127,360,362,360,blue,4)}
        {guide(127,top,127,360)}{guide(362,top,362,360)}
        {line(94,top,94,360,muted,2)}
        {repeat(2,i=>line(84,i?360:top,106,i?360:top,muted,2))}
        {label(75,8+(top+360)/2,h+' m',muted,24,'end')}
        {s>=1&&<>
          {arrow(197,top-58,197,top,blue)}
          {arrow(197,438,197,360,blue)}
          {arrow(304,(top+360)/2,304,(top+360)/2+3.5*h,red)}
          {label(233,top-29,'上面受力',blue,23,'start')}
          {label(251,420,'下面受力',blue,23,'start')}
          {label(552,205,'重力',red,25)}
          {line(307,(top+360)/2+1.75*h,495,200,red,2,'6 7')}
        </>}
        {label(554,106,'取截面 1 m²',muted,24)}
        {s>=1&&label(552,254,'重 '+num(1.2*9.8*h)+' N',red,26)}
        {s>=2&&<>
          {label(552,317,'上端减下端',ink,24)}
          {label(552,363,signed(-1.2*9.8*h)+' Pa',blue,29)}
        </>}
        {label(360,480,'力箭头示方向，压力差放大显示',muted,23)}
      </>
    },
    read:(h,s)=>s<1?'选哪两个水平截面来比较？':s<2?'两面所受压力的差额支撑气柱':s===2?'改变高度，观察压强差':
      '相对 100 kPa，降幅约 '+num(1.2*9.8*h/1000,3)+'%',
  },
  'td-c01-s01/30':{
    input:['观察对象',''],range:[1,3,1],start:1,at:{1:1,2:2,3:3},marks:[1,2,3],
    format:x=>cases[x-1],
    draw(x,s){
      const reveal=s>=x
      if(x===1) return <>
        {label(360,50,'两端接恒温槽，读数已稳定',ink)}
        {rect(65,141,69,225,'#ffd7c7',red,7)}
        {rect(586,141,69,225,ice,blue,7)}
        {paintRod(134,224,452,58,u=>60-40*u)}
        {label(102,113,'60 °C',red)}{label(622,113,'20 °C',blue)}
        {line(360,154,360,254,ink,5)}{dot(360,254,9,ink)}
        {label(360,132,'40 °C',ink)}
        {reveal&&<>
          {repeat(2,i=>arrow(84+226*i,250,189+226*i,250,red,6))}
          {path('M134 299 V327 H360 V299',teal,3)}
          {label(247,367,'考察左半段',teal,24)}
        </>}
        {label(360,449,'侧面绝热，棒内无热源',muted,24)}
      </>
      return <>
        {label(360,49,x===2?'重力场中的等温气体':'无外场、无宏观流动的单一气体',ink)}
        {rect(154,104,400,284,ice,ink,6)}
        {repeat(8,i=>repeat(x===2?3+2*i:11,j=>{
          const n=x===2?3+2*i:11
          return dot(166+377*(j+.5+i%2*.18)/n,121+35*i+6*sin(i+3*j),6,blue)
        }))}
        {guide(154,241,554,241,teal)}
        {x===2&&<>{arrow(599,140,599,335,red)}{label(636,234,'g',red,30)}</>}
        {reveal&&<>
          {arrow(310,291,310,191,teal,6)}
          {arrow(396,191,396,291,teal,6)}
        </>}
        {label(360,443,reveal?'截面两侧平均穿越率相同':'沿高度观察分子分布',teal,25)}
        {label(360,482,'点的疏密仅作示意',muted,23)}
      </>
    },
    read:(x,s)=>s<x?'找出可能有净输运的截面':x===1?'流入等于流出，仍有热流':x===2?'密度有梯度，重力与压强差平衡':'局部仍有分子穿越，净流为零',
  },
  'td-c01-s01/31':{
    input:['进出流率','kg/min'],range:[0,4,.1],start:2,marks:[0,2,4],
    drag:x=>(x-216)/50,
    draw(m,s){
      const l=speedLength(m)
      return <>
        {label(360,46,'同一根管子，进出流率相等',ink,26)}
        {rect(37,167,646,119,ice)}
        {rect(216,167,l,119,mint)}
        {line(37,166,683,166,ink,5)}
        {line(37,286,683,286,ink,5)}
        {repeat(2,i=><>
          {guide(216+274*i,119,216+274*i,323,blue)}
          {label(216+274*i,103,(i?'流出 ':'流入 ')+num(m)+' kg/min',blue,25)}
          {arrow(216+274*i-21*m,224,216+274*i+21*m,224,teal)}
        </>)}
        {line(216+l,167,216+l,285,teal,4)}
        {m>0&&<>{line(216,327,216+l,327,teal,2)}{line(216+l,316,216+l,336,teal,2)}</>}
        {label(214+l/2,372,m>0?'一秒扫过的长度':'没有流动',teal,24)}
        {label(360,454,s>=2?'截面积 1 cm²，水的密度取 1000 kg/m³':'蓝色虚线固定在管道上',muted,24)}
      </>
    },
    read:(m,s)=>s<1?'管内水的质量会改变吗？':s<3?'固定段的质量变化率为零':
      '平均流速约 '+num(flow(m),3)+' m/s',
  },
  'td-c01-s01/32':{
    input:['探头位置','m'],range:[0,1,.01],start:.5,at:{2:0,3:.25,4:.25},marks:[0,.5,1],
    drag:along(0,1,108,648),
    draw(x,s){
      const {X,pt,base}=axes('x / m',[0,.25,.5,.75,1],'温度 / °C',[20,30,40,50,60],'两棒各长 1 m',310)
      return <>
        {base}
        {line(...pt(0,40),...pt(1,40),teal,4)}
        {line(...pt(0,60),...pt(1,20),blue,4,'10 7')}
        {guide(X(x),77,X(x),310)}
        {s>=1&&<>
          {line(...pt(x,40),...pt(x,60-40*x),red,6)}
          {dot(...pt(x,40),9,teal)}{dot(...pt(x,60-40*x),7,blue)}
        </>}
        {s>=2&&repeat(2,i=>line(...pt(i,40),...pt(i,60-40*i),red,3,'5 7'))}
        {dot(...pt(.5,40),6,ink)}
        {label(108,400,'甲棒　恒温',teal,24,'start')}
        {label(310,400,'乙棒　线性降温',blue,24,'start')}
        {label(360,469,s?'两种预言相差 '+num(difference(x))+' K':'中点已有读数，只能再测一次',s?red:ink,26)}
      </>
    },
    read:(x,s)=>s<1?'把竖线移到你想测量的位置':s<3?'甲 40 °C，乙 '+num(60-40*x)+' °C':
      x===.5?'两次在同一点，无法估计温度梯度':'稳态、均匀、侧面绝热且无内热源',
  },
}
