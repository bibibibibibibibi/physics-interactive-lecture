import {
  arrow, blue, cos, dot, guide, ice, ink, label, line, mint, muted,
  PI, poly, rect, red, repeat, ring, rule, sin, sqrt, teal,
} from '../teaching/figures/kit'
import { along } from './graphs'
import type { Sketches } from './sketch'
import { chart, fmt, foot, percent, title } from './sketches-2-kit'

// Each bit records a labelled particle or a single deflection. Counting
// strings does not assume that their probabilities are equal.
const bit=(word:number,j:number)=>(word>>(3-j))&1
const ones=(word:number)=>[0,1,2,3].reduce((n,j)=>n+bit(word,j),0)
const multiplicity=[1,4,6,4,1]
const slots=(k:number)=>120+120*k

function directions(cx:number,v:number,discrete:boolean){
  const r=v*.145,y=183
  return <>
    {label(cx,43,discrete?'六个方向等可能':'球面上均匀取向',ink,25)}
    {rect(cx+135,61,11,244,muted)}
    {discrete ? repeat(6,i=>{
      const [dx,dy]=[[1,0],[-1,0],[-.36,-.85],[.36,.85],[-.58,.51],[.58,-.51]][i]
      return arrow(cx,y,cx+r*dx,y+r*dy,i===0?blue:muted,4.5,16)
    }) : <>
      {ring(cx,y,r,teal,mint,2.5)}
      <ellipse cx={cx} cy={y} rx={r} ry={.32*r} fill="none" stroke={teal} strokeWidth={2}/>
      {repeat(48,j=>{
        const a=PI*(3-sqrt(5))*j, z=(2*j+1)/48-1, rho=sqrt(1-z*z)
        return dot(cx+r*rho*cos(a),y+r*rho*sin(a),3.1,cos(a)>0?teal:muted,'none')
      })}
      {arrow(cx,y,cx+.8*r,y-.6*r,teal,4,15)}
    </>}
    {dot(cx,y,6,ink)}
  </>
}

// A fixed illustrative sequence, with the same first M frames for every
// setting. The standard errors below come from the model, not this trace.
const frames=[9,7,10,6,8,8,9,6,7,10,5,9,9,8,11,7,8,7,8,10,
              6,8,12,6,9,7,8,9,6,9,7,7,8,9,8,10,11,8,6,10,
              9,8,6,8,7,12,6,8,9,5,6,10,9,7,6,8,10,9,8,9,
              7,8,6,11,7,9,10,7,8,11,5,8,9,8,9,7,10,6,9,7,
              9,8,7,7,10,11,6,8,11,9,7,6,8,7,11,5,7,8,10,9]
const average=(m:number)=>frames.slice(0,m).reduce((a,b)=>a+b,0)/m
const frameX=(i:number)=>85+(i-1)*5.92
const frameY=(k:number)=>262-(k-4)*21
const subwindows=chart({name:'分段数 M',ticks:[4,20,40,60,80,100]},
  {name:'计数方差与空窗率',ticks:[0,.25,.5,.75,1]},{top:226,bottom:388})

export const counting:Sketches={
  'td-c02-s01/4':{
    input:['共同速率','m/s'],range:[200,800,10],start:500,marks:[200,500,800],
    drag:(x,y,old)=>y>315?old:(x<340?x-164:Math.hypot(x-516,y-183))/.145,
    read:(v,s)=>s===0?'右壁分别记录次数和冲量':s===1?'六向通量除以 n 为 '+fmt(v/6)+' m/s':
      s===2?'同一行比较两种方向模型':'六向计数比球面模型少三分之一',
    draw(v,s){
      return <>
        {directions(164,v,true)}{directions(516,v,false)}
        {line(36,325,684,325,rule,2)}
        {label(360,362,'通量 Γ / n',muted,24)}
        {label(360,430,'压强 p / (nm)',muted,24)}
        {repeat(2,i=>{
          const x=141+i*438,c=i?teal:blue,show=s>i
          return <>
            {label(x,362,show?fmt(v/(i?4:6))+' m/s':'？',c,24)}
            {label(x,430,show?fmt(v*v/3,4)+' m²/s²':'？',c,24)}
            {show&&<>
              {line(x-104,381,x-104+208*(v/(i?4:6))/200,381,c,7)}
              {line(x-104,450,x-104+208*(v/800)**2,450,c,7)}
            </>}
          </>
        })}
      </>
    },
  },
  'td-c02-s01/6':{
    input:['左室粒子数',''],range:[0,4,1],start:2,marks:[0,2,4],
    read:(k,s)=>s===0?'只交换身份，左室读数会变吗？':s===1?'四个位置依次对应 A、B、C、D':
      s===2?'左室 '+k+' 颗，共 '+multiplicity[k]+' 种排法':'独立且等可能，概率为 '+multiplicity[k]+'/16',
    draw(k,s){
      return <>
        {title('左室　'+k+' 颗　　　　　　　右室　'+(4-k)+' 颗')}
        {rect(42,65,636,139,'white',ink,6)}
        {guide(360,66,360,203)}
        {repeat(4,j=>{
          const x=j<k?80+77*j:406+77*(j-k)
          return <>
            {dot(x,134,27,j<k?blue:teal)}
            {label(x,143,'ABCD'[j],'white',25,'middle',false)}
          </>
        })}
        {s===0?<>
          {repeat(4,j=>{
            const x=183+118*j
            return <>
              {label(x,278,'ABCD'[j],ink,26)}
              {line(x,298,x-30,350,blue,3)}{line(x,298,x+30,350,teal,3)}
              {label(x-30,389,'左',blue,25)}{label(x+30,389,'右',teal,25)}
            </>
          })}
          {foot('为每个粒子独立选一边')}
        </>:<>
          {repeat(16,i=>{
            const x=47+(i%4)*162,y=237+Math.floor(i/4)*52
            const selected=s>=2 && ones(i)===k
            return <>
              {selected&&rect(x-8,y-8,149,46,ice,blue,5,2)}
              {repeat(4,j=>label(x+13+35*j,y+24,bit(i,j)?'左':'右',bit(i,j)?blue:teal,23,'middle',false))}
            </>
          })}
          {foot(s>=2?'框出左室读数同为 '+k+' 的排列':'按 A、B、C、D 的顺序读每组标签')}
        </>}
      </>
    },
  },
  'td-c02-s01/9':{
    input:['粒子总数 N',''],range:[100,10000,100],start:100,marks:[100,2500,10000],
    read:(n,s)=>s===0?'每个粒子能给左室贡献几颗？':s===1?'平均有 '+n/2+' 颗在左室':
      s===2?'独立时计数方差为 '+n/4:'标准差 '+fmt(sqrt(n)/2)+' 颗，约占均值 '+percent(1/sqrt(n)),
    draw(n,s){
      const band=(y:number,w:number,t:string,unit:string,hi:number,c:string,show:boolean)=><>
        {label(360,y-42,t,c,25)}
        {line(87,y,633,y,muted,2.5)}
        {show&&<>
          {rect(360-w,y-13,2*w,26,c)}
          {line(360-w,y-18,360-w,y+18,c,3)}{line(360+w,y-18,360+w,y+18,c,3)}
        </>}
        {repeat(5,j=>{
          const x=87+136.5*j
          return <>
            {line(x,y-5,x,y+8,ink,2)}
            {label(x,y+39,(j>2?'+':'')+fmt((j-2)*hi/2)+(j===2?'':unit),muted,23)}
          </>
        })}
      </>
      return <>
        {title('等可能、独立的 '+n+' 个粒子')}
        {rect(49,74,214,77,ice,blue,4)}
        {rect(263,74,214,77,mint,teal,4)}
        {label(154,121,s?'左　记 1':'左',blue,26,'middle',false)}
        {label(371,121,s?'右　记 0':'右',teal,26,'middle',false)}
        {label(587,121,s?'均值 '+n/2:'均值 ？',ink,25)}
        {band(246,273*sqrt(n)/120,'计数与均值之差',' 颗',60,blue,s>=2)}
        {band(389,273/(.12*sqrt(n)),'偏差占均值的比例','%',12,teal,s>=3)}
        {foot(s<2?'把一个粒子的平均贡献乘以总数':'色带从均值向两侧各伸出一个标准差')}
      </>
    },
  },
  'td-c02-s01/13':{
    input:['帧数 M',''],range:[1,100,1],start:4,at:{2:16,3:100},marks:[4,16,100],
    drag:along(1,100,frameX(1),frameX(100)),
    read:(m,s)=>s===0?'观察前 '+m+' 帧的左室计数':s===1?'这段示例的平均数为 '+fmt(average(m),4):
      s===2?'独立抽样的标准误差为 '+fmt(2/sqrt(m))+' 颗':'复制同一帧，标准误差仍为 2 颗',
    draw(m,s){
      return <>
        {title('示例　16 个粒子独立、等可能地分居两室')}
        {[4,8,12].map(k=><g key={k}>
          {guide(83,frameY(k),674,frameY(k),rule)}
          {label(66,frameY(k)+8,String(k),muted,23,'end')}
        </g>)}
        {label(27,71,'颗',muted,23)}
        {line(82,79,82,268,ink,2)}
        {line(82,268,676,268,ink,2)}
        {[1,25,50,75,100].map(i=><g key={i}>
          {label(frameX(i),302,i,muted,23)}
        </g>)}
        {label(360,338,'帧序号',muted,23)}
        {repeat(100,i=>dot(frameX(i+1),frameY(frames[i]),i>=m?3:m>40?3.5:5.5,i>=m?rule:blue,'white',.8))}
        {s===0&&label(360,394,'深蓝点为纳入平均的观测帧',blue,25)}
        {s>=1&&guide(85,frameY(average(m)),676,frameY(average(m)),red)}
        {s>=1&&label(360,380,'虚线为前 '+m+' 帧的平均值　'+fmt(average(m),4),red,25)}
        {s>=2&&repeat(s>=3?2:1,i=>{
          const y=420+48*i,c=i?teal:blue,sigma=i?2:2/sqrt(m)
          return <>
            {label(33,y+8,i?'同帧复制':'独立抽样',c,23,'start')}
            {line(170,y,170+136*sigma,y,c,11)}
            {label(482,y+8,'标准误差 '+fmt(sigma)+' 颗',c,23,'start')}
          </>
        })}
      </>
    },
  },
  'td-c02-s01/14':{
    input:['观测窗数 M',''],range:[2,8,1],start:4,marks:[2,4,8],
    read:(m,s)=>s===0?'各窗的偏差先相加，再除以几？':s===1?'平方后分母为 '+m*m:
      s===2?'自乘 '+m+' 项，互乘 '+m*(m-1)+' 项':'独立时，平均值方差是单窗的 1/'+m,
    draw(m,s){
      const size=310/m
      return <>
        {title(s===0?'每个观测窗给出一个偏差':'第 i 窗偏差 × 第 j 窗偏差')}
        {repeat(m,i=>{
          const x=88+(i+.5)*size,y=121+(i+.5)*size
          return <>
            {label(x,99,i+1,muted,23)}
            {s===0?<>{rect(x-size*.4,129,size*.8,225,ice,blue,4,2)}
              {label(x,250,'δ',blue,26,'middle',false)}</>:<>
              {label(57,y+8,i+1,muted,23)}
              {repeat(m,j=>{
                const pair=(i===0&&j===1)||(i===1&&j===0)
                const color=i===j?blue:s===2&&pair?teal:ice
                return <>
                  {rect(88+j*size+2,121+i*size+2,size-4,size-4,s>=2?color:ice,rule,2,1)}
                  {s===2&&pair&&dot(88+(j+.5)*size,y,6,'white','white')}
                  {s>=3&&i!==j&&label(88+(j+.5)*size,y+8,0,muted,23,'middle',false)}
                </>
              })}
            </>}
          </>
        })}
        {s>=1&&label(547,153,m+' × '+m+' 项',ink,28)}
        {s>=2&&label(547,226,'自乘 '+m+' 项',blue,25)}
        {s===2&&label(547,290,'同一对出现两次',teal,24)}
        {s>=3&&label(547,290,'独立时互乘均值为 0',muted,23)}
        {s===0&&label(545,244,'δ 表示单窗偏差',muted,24)}
        {foot(['求平均时，每个观测窗的权重一样','每一格对应一个乘积','两个白点标记同一对观测窗','对乘积取平均后，只剩对角线上的方差'][Math.min(s,3)])}
      </>
    },
  },

  'td-c02-s01/16':{
    input:['小段数 M',''],range:[4,100,1],start:10,marks:[4,20,100],drag:subwindows.drag,
    read:(m,s)=>s===0?'整窗按时间等分，期望碰撞 1 次':s===1?'单段命中率 '+percent(1/m):
      s===2?'计数方差 '+fmt(1-1/m)+'，均值为 1':'空窗率 '+percent((1-1/m)**m)+'，极限约 36.8%',
    draw(m,s){
      const g=subwindows, variance=(n:number)=>1-1/n, empty=(n:number)=>(1-1/n)**n
      return <>
        {g.axes}
        {label(365,90,'示例　每窗平均碰撞 1 次',ink,25)}
        {rect(90,110,560,45,ice)}
        {rect(90+560*Math.floor(.363*m)/m,110,560/m,45,blue)}
        {repeat(m+1,i=>line(90+i*560/m,110,90+i*560/m,155,muted,1.3))}
        {label(365,187,s?'深色表示一次命中的小段':'小段越短，两次碰撞会更常见吗？',muted,23)}
        {s>=2&&<>
          {g.stroke(variance,blue)}{g.cursor(m,variance(m))}
          {s>=3&&<>
            {g.stroke(empty,teal,4,100,'9 6')}{g.cursor(m,empty(m),teal)}
          </>}
        </>}
        {s<2&&guide(g.X(m),226,g.X(m),388,blue)}
        {foot(s<2?'固定期望数，方差会随分段数怎样改变？':s===2?'各段独立，每段取 0 或 1':'实线为计数方差　虚线为空窗概率')}
      </>
    },
  },
  'td-c02-s01/18':{
    input:['面积倍数',''],range:[1,100,1],start:1,at:{3:100},marks:[1,25,100],
    drag:(x,y,old)=>x>395&&y<347?(Math.max(0,x-409,y-75)/25)**2:old,
    read:(j,s)=>s===0?'通量和开放时长相同，比较两块探测片':s===1?'右片预期碰撞 '+j*10000+' 次':
      '右片计数标准差 '+fmt(100*sqrt(j),4)+' 次，约占 '+percent(.01/sqrt(j)),
    draw(j,s){
      return <>
        {title('相同通量、相同时长　左片期望数为 10⁴')}
        {repeat(2,i=>{
          const ratio=i?j:1,side=25*sqrt(ratio),x=186+348*i,c=i?teal:blue
          return <>
            {repeat(11,k=><>
              {line(x-125,75+25*k,x+125,75+25*k,rule,1.5)}
              {line(x-125+25*k,75,x-125+25*k,325,rule,1.5)}
            </>)}
            <g opacity={.18}>{rect(x-125,75,side,side,c)}</g>
            {rect(x-125,75,side,side,'none',c)}
            {label(x,365,'面积 '+ratio+' 格',c,25)}
            {s>=1&&label(x,405,'期望 '+ratio*10000+' 次',ink,24)}
            {s>=2&&label(x,443,'相对涨落 '+percent(.01/sqrt(ratio)),c,24)}
          </>
        })}
        {foot(s<3?'每一小格都与左片等大':j===1?'面积相同，达到相同精度所需的时长也相同':
          '另选方案　左片测 '+j+' 倍时长也能达到右片精度')}
      </>
    },
  },
}

const deflections=(flip:number)=>[1,0,1,0].map((d,i)=>i===flip-1?1-d:d)
function pathX(word:number[],row:number){
  return 197+75*(word.slice(0,row).reduce((a,b)=>a+b,0)-row/2)
}
const pathY=(row:number)=>91+76*row
const width=chart({name:'槽号 K',ticks:[-.5,0,2,4,6,8,10,12,14,16,16.5],text:t=>Number.isInteger(t)?String(t):''},
  {name:'落槽概率',ticks:[0,.1,.2,.3,.4,.5]},{top:136})
function binomial(n:number){
  const p=[.5**n]
  for(let i=1;i<=n;i++) p.push(p[i-1]*(n+1-i)/i)
  return p
}

// Twelve elementary bins, regrouped without changing a single count.
const sample=[10,10,10,10,10,10,20,20,20,20,30,30]
function regroup(n:number){
  const size=sample.length/n
  return Array.from({length:n},(_,i)=>sample.slice(i*size,(i+1)*size).reduce((a,b)=>a+b,0))
}
const histogram=chart({name:'位置 / m',ticks:[0,.02,.04,.06,.08,.1]},
  {name:'频率密度 / m⁻¹',ticks:[0,1,2,3,4]},{top:130})
const triangle=chart({name:'相对位置 x',ticks:[0,.25,.5,.75,1]},
  {name:'概率密度',ticks:[0,.5,1,1.5,2]})

export const probability:Sketches={
  'td-c02-s02/2':{
    input:['反转一步',''],range:[0,4,1],start:0,marks:[0,1,2],
    format:i=>i?'第 '+i+' 步':'原路径',
    read:(i,s)=>{
      const p=deflections(i),sum=p.reduce((a,b)=>a+b,0)
      return [p.map(d=>d?'右':'左').join('、'),'四步最多 16 种，不要求等概率',
        p[0]?'这条路径属于首步向右的事件':'这条路径的首步向左','本次向右 '+sum+' 次，落在 '+sum+' 号槽'][Math.min(s,3)]
    },
    draw(i,s){
      const p=deflections(i),word=p.reduce((n,j)=>2*n+j,0)
      return <>
        {label(193,46,'四次偏转',ink,26)}
        {label(534,46,s?'四步的所有走法':'记录这条路径',ink,26)}
        {repeat(4,j=><>
          {repeat(j+1,h=><>
            {line(197+75*(h-j/2),pathY(j),197+75*(h-j/2)-37.5,pathY(j+1),rule,2)}
            {line(197+75*(h-j/2),pathY(j),197+75*(h-j/2)+37.5,pathY(j+1),rule,2)}
            {dot(197+75*(h-j/2),pathY(j),6,ink)}
          </>)}
          {arrow(pathX(p,j),pathY(j)+5,pathX(p,j+1),pathY(j+1)-5,blue,5,17)}
          {s===0&&label(534,pathY(j)+46,'第 '+(j+1)+' 步　'+(p[j]?'向右':'向左'),blue,25)}
        </>)}
        {dot(pathX(p,4),pathY(4),12,blue)}
        {s>=3&&repeat(5,j=>label(47+75*j,456,j,muted,25))}
        {s>=1&&repeat(16,j=>{
          const x=396+152*(j%2),y=76+44*Math.floor(j/2)
          return <>
            {s>=2&&bit(j,0)===1&&rect(x-5,y,139,38,mint)}
            {j===word&&rect(x-5,y,139,38,'none',blue,5)}
            {repeat(4,k=>label(x+11+35*k,y+28,bit(j,k)?'R':'L',bit(j,k)?teal:ink,24,'middle',false))}
          </>
        })}
        {s>=1&&label(534,466,s>=2?'浅绿为第一步向右':'L 向左　R 向右',muted,23)}
      </>
    },
  },
  'td-c02-s02/6':{
    input:['沿用方向的概率',''],range:[0,1,.05],start:.5,at:{3:.75},marks:[0,.5,.75],
    drag:x=>Math.abs(x-360)/294,
    read:(p,s)=>s===0?'先遮住第一步向左的那一半':s===1?'右半区里，第二步向右占 '+percent(p):
      s===2?'右半区内的绿色部分占全板多少？':'第二步向右占 50%，连续向右占 '+percent(.5*p),
    draw(p,s){
      return <>
        {title('首步各占一半　面积表示概率')}
        {repeat(2,j=>{
          const x=66+294*j,q=j?p:1-p
          return <g opacity={s===1&&j===0 ? .42 : 1}>
            {label(x+147,100,j?'首步右　A':'首步左',j?blue:ink,25)}
            {rect(x,125,294,225,ice)}
            {rect(x,125,294*q,225,mint)}
            {rect(x,125,294,225,'none',j?blue:muted,0,j?4:2)}
            {line(x+294*q,125,x+294*q,350,teal,4)}
            {q>.17&&label(x+147*q,245,'右',teal,25,'middle',false)}
            {q<.83&&label(x+147*(q+1),245,'左',blue,25,'middle',false)}
            {s>=1&&(j===1||s>=3)&&label(x+147,395,'后一步向右 '+percent(q),teal,24)}
          </g>
        })}
        {foot('第二步　绿色为右 B，蓝色为左')}
      </>
    },
  },
  'td-c02-s02/9':{
    input:['选中槽号',''],range:[0,4,1],start:2,marks:[0,2,4],drag:along(0,4,120,600),
    read:(k,s)=>s===0?'数一数，选中槽接到几颗球？':s===1?'该槽频率 '+multiplicity[k]+'/16，五槽合计 1':
      s===2?'对平均槽号贡献 '+k*multiplicity[k]+'/16':'对槽号平方均值贡献 '+k*k*multiplicity[k]+'/16',
    draw(k,s){
      return <>
        {title('示例　16 颗球恰好按理论比例落槽')}
        {repeat(5,i=>{
          const x=slots(i),n=multiplicity[i],c=k===i?blue:muted
          return <>
            {i===k&&rect(x-54,101,108,237,ice)}
            {line(x-60,101,x-60,339,muted,2)}
            {repeat(n,j=>dot(x,318-38*j,18,c))}
            {label(x,377,i,c,25)}
            {s>=1&&label(x,87,n+'/16',c,23)}
            {s>=2&&label(x,424,(s>=3?i*i:i)*n+'/16',teal,23)}
          </>
        })}
        {line(660,101,660,339,muted,2)}{line(60,339,660,339,ink,3)}
        {foot(['从左到右读出五个槽的计数','上方标出每个槽的频率','下方各项相加，平均槽号为 2','下方各项相加，槽号平方的平均值为 5'][Math.min(s,3)])}
      </>
    },
  },
  'td-c02-s02/10':{
    input:['钉子排数 n',''],range:[1,16,1],start:4,at:{2:1,3:16},marks:[1,4,16],
    drag:width.drag,
    read:(n,s)=>s===0?'增加排数，分布会往哪边展开？':s===1?'平均槽号 '+n/2+'，比较两侧的位置':
      s===2?'每次向右记 1，单次偏转方差 0.25':'平均槽号 '+n/2+'，标准差 '+fmt(sqrt(n)/2)+' 个槽距',
    draw(n,s){
      const g=width,p=binomial(n),a=n/2,b=sqrt(n)/2
      return <>
        {g.axes}
        {repeat(n+1,i=>rect(g.X(i)-12,g.Y(p[i]),24,g.Y(0)-g.Y(p[i]),blue))}
        {s>=1&&guide(g.X(a),104,g.X(a),391,red)}
        {s>=3&&<>
          {line(g.X(a-b),96,g.X(a+b),96,teal,6)}
          {dot(g.X(a-b),96,7,teal)}{dot(g.X(a+b),96,7,teal)}
        </>}
        {foot(s>=3?'绿线两端各距平均槽号一个标准差':s>=1?'红色虚线标出分布中心':'各排独立，向左和向右等可能')}
      </>
    },
  },
  'td-c02-s02/11':{
    input:['选中槽号',''],range:[0,4,1],start:0,marks:[0,1,2],drag:along(0,4,120,600),
    read:(k,s)=>s===0?'相对均值，选中槽的偏差为 '+fmt(k-2):s<=2?'对方差贡献 '+(k-2)**2*multiplicity[k]+'/16':
      '直接相加得 1，标准差为 1 个槽距',
    draw(k,s){
      return <>
        {title('四排对称板　平均槽号 2')}
        {repeat(5,i=>{
          const x=slots(i),n=multiplicity[i],w=n*(i-2)**2
          return <>
            {rect(x-32,215-18*n,64,18*n,k===i?blue:rule)}
            {label(x,202-18*n,n+'/16',k===i?blue:muted,23)}
            {label(x,251,i,ink,24)}
            {s>=1&&<>
              {rect(x-32,410-w*19,64,w*19,k===i?teal:mint)}
              {label(x,394-w*19,w+'/16',teal,23)}
            </>}
          </>
        })}
        {line(56,215,665,215,muted,2)}
        {arrow(360,274,slots(k),274,red,4)}
        {dot(360,274,5,red)}
        {s>=1&&line(56,410,665,410,muted,2)}
        {s===0&&label(360,383,'有向偏差　'+fmt(k-2),red,26)}
        {foot(s===0?'箭头从均值指向所选槽号':'上图为概率　下图为偏差平方乘概率')}
      </>
    },
  },

  'td-c02-s02/14':{
    input:['区间等分数',''],range:[1,4,1],start:1,marks:[1,2,4],
    read:(m,s)=>s===0?'同一段落点记录，试着改变格宽':s===1?'200 个落点占全部 1000 个的 20%':
      '格宽 '+fmt(.1/m)+' m，总面积仍为 0.2',
    draw(m,s){
      const g=histogram,counts=regroup(m),w=.1/m
      return <>
        {s>=2&&g.axes}
        {s<2&&title('1000 个落点中，200 个在这一段')}
        {s>=2&&label(360,96,'只画出 0 至 0.1 m 内的落点',muted,23)}
        {repeat(m,i=>{
          const x=g.X(i*w),dx=g.X(w)-g.X(0),h=counts[i]/1000/w
          return s>=2?<>{rect(x,g.Y(h),dx,g.Y(0)-g.Y(h),i%2?mint:ice,i%2?teal:blue,0,2)}
            {label(x+dx/2,g.Y(h)-11,fmt(h),i%2?teal:blue,24)}
          </>:<>
            {rect(x,98,dx,282,i%2?mint:ice,i%2?teal:blue,0,2)}
            {s>=1&&label(x+dx/2,355,counts[i]+' 个',ink,24,'middle',false)}
          </>
        })}
        {s<2&&<>
          {repeat(12,j=>repeat(sample[j]/10,k=>dot(g.X((j+.5)/120),263-k*52,13,blue)))}
          {label(94,420,'0',muted,24)}{label(651,420,'0.1 m',muted,24)}
        </>}
        {foot(s<2?'示例分箱　每点代表 10 个落点':'每根柱子的面积等于该格频率')}
      </>
    },
  },
  'td-c02-s02/17':{
    input:['分界位置 x',''],range:[0,1,.01],start:.5,marks:[.25,.5,.75],drag:triangle.drag,
    read:(x,s)=>s===0?'斜率取多少，三角形面积才等于 1？':s===1?'横轴取全长的比例，总面积为 1':
      s===2?'分界点右侧概率 '+percent(1-x*x):'均值 2/3 m，分界点右侧占 '+percent(1-x*x),
    draw(x,s){
      const g=triangle,f=(v:number)=>2*v
      return <>
        {s===0?<>
          {title('落点密度与位置成正比')}
          {arrow(94,391,682,391,ink,3)}{arrow(94,391,94,78,ink,3)}
          {label(73,426,0,muted,24)}{label(651,426,1,muted,24)}
          {label(66,106,'？',blue,25)}
          {guide(94,g.Y(2),651,g.Y(2),blue)}
        </>:g.axes}
        {g.area(f,s>=2?x:0,1)}
        {g.stroke(f)}{line(651,g.Y(2),651,391,blue,3)}
        {g.cursor(x,f(x),teal)}
        {s>=3&&<>
          {guide(g.X(2/3),96,g.X(2/3),391,red)}
          {poly([[g.X(2/3)-10,381],[g.X(2/3)+10,381],[g.X(2/3),391]],red)}
        </>}
        {foot(s>=3?'红虚线为平均位置，绿点标出分界':s>=2?'用总面积减去左侧小三角形':'把 1 m 的全长取作位置单位')}
      </>
    },
  },
  'td-c02-s02/18':{
    input:['截取长度','cm'],range:[0,20,1],start:5,marks:[5,10,20],drag:along(0,20,122,656),
    read:(x,s)=>s===0?'同一段尺，换单位后概率会变吗？':s===1?'所选长度为 '+fmt(x/100)+' m':
      s===2?'比较两个长方形的高和宽':'两种单位算出的概率均为 '+percent(x/20),
    draw(x,s){
      return <>
        {title('同一把 20 cm 的尺　落点均匀')}
        {repeat(2,i=>{
          const y=216+198*i,c=i?teal:blue,visible=s>i
          return <>
            {label(122,y-115,i?'密度 / cm⁻¹':'密度 / m⁻¹',c,24,'start')}
            {label(655,y-115,i?'位置 / cm':'位置 / m',muted,24,'end')}
            {visible&&<>
              {rect(122,y-88,534,88,i?mint:ice,c,0,2)}
              <g opacity={.3}>{rect(122,y-88,26.7*x,88,c)}</g>
            </>}
            {line(122,y-89,122,y,ink,2)}
            {line(122,y,656,y,ink,2)}
            {label(104,y-74,visible?(i?'0.05':'5'):'？',c,25,'end')}
            {repeat(21,k=><>
              {line(122+26.7*k,y,122+26.7*k,y+(k%5===0?12:6),ink,2)}
              {k%5===0&&label(122+26.7*k,y+40,fmt(i?k:k/100),muted,23)}
            </>)}
            {line(122+26.7*x,y-87,122+26.7*x,y,red,4)}
          </>
        })}
      </>
    },
  },
}
