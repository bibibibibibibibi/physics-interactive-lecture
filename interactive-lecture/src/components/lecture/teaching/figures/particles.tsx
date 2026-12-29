import { type Model, num, PI, sin, cos, exp, line, label, sym, arrow, curve, arc, guide, dot, ring, repeat, measure, rect, blue, teal, red, ink, muted, ice, rule } from './kit'

// Deterministic classroom demonstration. Independent exponential lifetimes
// are drawn once so that stepping back and forward replays the same sample.
const sample = (() => {
  let z = 4567
  return Array.from({length:256}, () => {
    z = z*48271 % 2147483647
    return -Math.log2(z/2147483647)
  })
})()
export const particles: Record<string,Partial<Model>> = {
  fourParents:{
    x:'历时 t/T½',min:0,max:4,start:2,step:.05,stops:[0,1,2,3,4],pauseAt:[1,2,3],forwardOnly:true,
    model:'四个独立衰变的母核，蓝色柱为不同剩余数的二项分布。',y:'恰剩一个母核的概率',
    fn:t=>4*2**(-t)*(1-2**(-t))**3,presets:[[0,'初始'],[1,'1 个半衰期'],[2,'2 个半衰期']],
    draw:v=>{
      const p=2**(-v)
      return <>
        {label(48,50,'从 4 个母核出发',ink,28,'start')}
        {label(671,50,'期望剩余  '+num(4*p,3)+' 个',teal,27,'end')}
        {line(54,384,674,384,rule,3)}
        {repeat(5,j=>{
          const q=[1,4,6,4,1][j]*p**j*(1-p)**(4-j),x=117+120*j,y=384-240*q
          return <>
            {rect(x-36,y,72,384-y,j===1?teal:blue)}
            {label(x,y-16,num(100*q,3)+'%',j===1?teal:ink,24)}
            {label(x,428,j,ink,27)}
          </>
        })}
        {label(354,485,'剩余母核数',muted,27)}
      </>
    },
  },
  momentumBalance:{
    x:'两条可见动量的夹角 / °',min:0,max:180,step:1,start:120,stops:[0,30,60,90,120,150,180],
    presets:[[90,'直角'],[120,'120°'],[180,'反向']],
    model:'初态总动量为零。两条可见动量大小分别为 1 和 0.8，单位相同。箭头首尾相接。',y:'缺失动量大小',
    fn:a=>Math.hypot(1+.8*cos(a*PI/180),.8*sin(a*PI/180)),
    drag:([x,y])=>180/PI*Math.atan2(Math.max(0,371-y),x-369),
    draw:(a,d,s)=>{
      const x=369+213.6*cos(a*PI/180),y=371-213.6*sin(a*PI/180)
      return <>
        {label(45,45,'初态总动量为零',ink,28,'start')}
        {label(55,108,'可见 1',blue,26,'start')}{label(232,108,'可见 2',teal,26,'start')}
        {s>1&&label(663,108,'缺失  '+num(d.fn(a),3),red,27,'end')}
        {guide(370,371,647,371)}
        {arrow(102,371,369,371,blue,6)}{arrow(369,371,x,y,teal,6)}
        {dot(102,371,8,ink)}{dot(369,371,7,ink)}
        {s>1&&(a===0||a===180?<>{guide(x,378,x,432,red)}{guide(102,378,102,432,red)}
          {arrow(x,425,102,425,red,5)}</>:arrow(x,y,102,371,red,5))}
        {s>=3&&label(359,485,'所缺的是动量矢量和',red,25)}
      </>
    },
  },
  betaDecay:{
    x:'补入的粒子',min:0,max:2,step:1,start:0,discrete:true,format:v=>['无','中微子','反中微子'][v],
    presets:[[0,'不补'],[1,'νₑ'],[2,'ν̄ₑ']],
    model:'在质子和电子以外增加一个粒子，核对通常的中子 β 衰变中末态的电荷、重子数与电子轻子数。',
    draw:(v,_d,s)=><>
      {label(355,50,'末态 · '+['质子与电子','再加电子中微子','再加电子反中微子'][v],ink,27)}
      {repeat(3,j=>{
        const x=314+j*147,n=j===1?1:j===2?[1,2,0][v]:0,c=n===(j===1?1:0)?teal:red
        return <>
          {label(x,128,['电荷 / e','重子数','轻子数'][j],muted,25)}
          {label(x,194,[1,1,0][j],ink,28)}
          {label(x,254,[-1,0,1][j],ink,28)}
          {label(x,314,v===0?'—':j<2?'0':v===1?'+1':'−1',ink,28)}
          {s>1&&<>{label(x,394,n,c,28)}{label(x,454,j===1?1:0,muted,27)}</>}
        </>
      })}
      {repeat(3,i=>label(48,194+i*60,['质子','电子','补入粒子'][i],ink,25,'start'))}
      {line(43,350,677,350,rule,2.5)}
      {s>1&&<>{label(48,394,'末态之和',ink,25,'start')}{label(48,454,'初态中子',muted,25,'start')}</>}
    </>,
  },
  'kin16-1':{
    stops:[0,1,2,3,4,5,6],pauseAt:[1,2,3,4,5],presets:[[0,'开始'],[1,'1 个半衰期'],[2,'2 个半衰期']],
    forwardOnly:true,tourSeconds:10,
    draw:(u,d,s)=>{
      const n=sample.reduce((m,t)=>m+Number(t>u),0)
      return <>
        {label(39,40,'256 个母核 · 一次模拟',ink,26,'start')}
        {repeat(256,i=>dot(48+(i%16)*25,80+Math.floor(i/16)*25,9,sample[i]>u?blue:'#dae3ef','none',0))}
        {label(574,135,'剩余母核',blue,27)}
        {label(574,197,num(n)+' 个',blue,38)}
        {s>1&&<>
          {label(574,307,'期望值',teal,26)}
          {label(574,364,num(2.56*d.fn(u),4)+' 个',teal,33)}
        </>}
        {label(231,486,'浅色为已衰变的位置',muted,22)}
      </>
    },
  },
  nuclearSize:{
    x:'质量数 A',min:12,max:216,step:1,start:64,discrete:true,stops:[12,27,64,125,216],
    model:'经验半径 R ≈ 1.2 A¹ᐟ³ fm。用球形截面比较尺度。',y:'半径 / fm',fn:a=>1.2*Math.cbrt(a),
    presets:[[27,'27'],[64,'64'],[216,'216']],
    draw:(a,d,s)=>{
      const r=25*d.fn(a)
      return <>
        {label(44,48,'半径与质量数',ink,28,'start')}
        {ring(260,253,r,blue,ice,4)}
        {ring(260,253,90,teal,'none',3)}
        {line(260,253,260+r,253,blue,4)}
        {dot(260,253,6,ink)}
        {label(566,176,'A = 27',teal,28)}
        {label(566,219,'3.6 fm',teal,26)}
        {label(566,314,'A = '+a,blue,28)}
        {label(566,366,num(d.fn(a),3)+' fm',blue,27)}
        {s>1&&measure(201,326,455,'5 fm',muted,true)}
      </>
    },
  },
  'kin16-2':{
    presets:[[70,'70 MeV'],[140,'140 MeV'],[280,'280 MeV']],
    drag:([x])=>197.327*93/Math.max(34,x-79),
    draw:(e,d,s)=>{
      const L=d.fn(e),X=(r:number)=>79+93*r,y=393-291/Math.E
      return <>
        {label(55,43,'指数衰减因子',ink,28,'start')}
        {arrow(79,393,678,393,muted,2.5)}
        {arrow(79,393,79,69,muted,2.5)}
        {label(48,113,'1',ink,25)}
        {label(45,y+8,'1/e',ink,25)}
        {guide(79,y,658,y,muted)}
        {curve(r=>[X(r),393-291*exp(-r/L)],0,6,blue,5)}
        {guide(X(L),y,X(L),393,red)}
        {dot(X(L),y,8,red)}
        {repeat(7,i=>label(X(i),431,String(i),muted,24))}
        {s>1&&label(655,144,'ℓ = '+num(L,4)+' fm',red,29,'end')}
        {label(660,481,'r / fm',ink,27,'end')}
      </>
    },
    plotReading:'横轴为交换粒子静能',reading:()=> '只显示指数因子，已除去 $1/r$',
  },
  'kin16-3':{
    stops:[0,30,60,90,120,150,180],presets:[[60,'60°'],[90,'90°'],[120,'120°']],
    drag:([x,y])=>180/PI*Math.acos(Math.max(-1,Math.min(1,(250-y)/Math.max(1,Math.hypot(x-256,y-250))))),
    draw:(a,d,s)=>{
      const t=a*PI/180,x=182*sin(t),y=-182*cos(t)
      return <>
        {ring(256,250,182,rule)}
        {guide(256,473,256,35,muted)}
        {arrow(256,250,256,35,ink,4)}
        {sym(222,51,'S',ink,32)}
        {arrow(256,250,256+x,250+y,blue,5)}
        {s>1&&arrow(256,250,256-x,250-y,teal,5)}
        {dot(256,250,10,ink)}
        {arc(256,250,64,PI/2-t,PI/2,red)}
        {label(54,43,'A = −0.6',ink,26,'start')}
        {repeat(s>1?2:1,i=>{
          const b=i?180-a:a,q=d.compare!(b),c=i?teal:blue,z=144+i*175
          return <>
            {label(488,z-24,num(b,4)+'°',c,25,'start')}
            {rect(487,z,177,31,ice)}
            {rect(487,z,177*q/1.6,31,c)}
            {label(664,z+75,'W = '+num(q,3),c,25,'end')}
          </>
        })}
        {label(365,488,'两箭头表示一对反演方向',muted,24)}
      </>
    },
  },
}
