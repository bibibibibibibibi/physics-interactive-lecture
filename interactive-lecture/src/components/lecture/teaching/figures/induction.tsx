import { type Model, blue, teal, ink, muted, rule, red, ice, mint, PI, deg, sin, cos, atan2, exp, abs, num, rect, dot, ring, guide, arrow, label, line, repeat, measure, arc, sym, curve, cross } from './kit'


export const induction: Record<string,Partial<Model>> = {
  twoSurfaces:{
    x:'共用同一个边界',min:0,max:1,start:0,step:1,stops:[0,1],discrete:true,sceneOnly:true,
    model:'正在充电的理想平行板。比较截过自由电流的圆面与从板间穿过的曲面，只改变曲面，不动边界。',
    fn:v=>v,format:v=>v?'曲面':'圆面',presets:[[0,'穿过导线'],[1,'穿过板间']],
    draw:v=><>
      <ellipse cx="202" cy="230" rx="43" ry="157" fill={!v?'#d7f4ef':'none'} stroke="none"/>
      {v===1&&<>
        <path d="M202 73H424 C505 73 508 105 508 230 S505 387 424 387 H202 C260 387 260 73 202 73 Z"
          fill="#c7efe6" fillOpacity=".55"/>
        <path d="M202 73H424 C505 73 508 105 508 230 S505 387 424 387 H202" stroke={teal} strokeWidth="4" fill="none"/>
        <ellipse cx="483" cy="230" rx="25" ry="135" stroke={teal} strokeWidth="2.5" strokeDasharray="7 6" fill={mint}/>
      </>}
      <ellipse cx="202" cy="230" rx="43" ry="157" fill="none" stroke={teal} strokeWidth="5"/>
      {line(35,230,402,230,ink,5)}{line(560,230,688,230,ink,5)}
      {arrow(55,181,143,181,blue,5)}{sym(97,158,'I',blue)}
      {sym(186,43,'C',teal)}
      {repeat(2,i=><>
        {line(403+154*i,118,403+154*i,342,i?blue:red,8)}
        {repeat(5,k=>label(423+114*i,151+k*43,i?'−':'+',i?blue:red,24))}
      </>)}
      {repeat(5,i=>arrow(442,142+i*43,517,142+i*43,muted,3,11))}
      {v===0&&dot(202,230,10,teal)}
      {label(348,472,v?'板间    电位移通量在变化':'引线    导体内的传导电流',ink,28)}
    </>,
  },
  inductionPulse:{
    x:'磁通量变化历时 / s',min:.5,max:3,start:1.5,step:.01,stops:[.5,1,1.5,2,3],
    y:'峰值电流 / mA',fn:t=>20/t,model:'总电阻不变，忽略自感，磁通链的减少量固定。示例电流为正弦平方脉冲，改变历时，净电荷保持 10 mC。',
    drag:([x])=>(x-98)/177,
    draw:(t,d,s)=>{
      const f=(u:number)=>365-7*d.fn(t)*sin(PI*u)**2
      const outline=Array.from({length:151},(_,i)=>'L'+(98+177*t*i/150)+' '+f(i/150)).join(' ')
      return <>
        {arrow(98,385,98,42,muted,3)}{label(73,31,'I / mA',ink,24)}
        {arrow(72,365,677,365,muted,3)}{label(660,411,'t / s',ink,24)}
        {s>1&&<path d={'M98 365 '+outline+' Z'} fill={ice}/>}
        {curve(u=>[98+177*t*u,f(u)],0,1,blue,5)}
        {guide(98,f(.5),98+88.5*t,f(.5))}{dot(98+88.5*t,f(.5),7,teal)}
        {label(83,f(.5)+7,num(d.fn(t),3),teal,24,'end')}
        {label(98+177*t,411,num(t),muted,23)}
        {s>2&&label(348,477,'曲线下的面积  10 mC',blue,29)}
      </>
    },
  },
  slidingRod:{
    x:'向右速度 / (m/s)',min:-4,max:4,step:.1,start:2,stops:[-4,-2,0,2,4],y:'上端电势减下端电势 / V',
    model:'向里匀强磁场 0.40 T，棒长 0.50 m。比较开路平衡时上端相对于下端的电势。',
    fn:v=>.2*v,
    draw:(v,d,s)=><>
      {repeat(5,i=>repeat(4,j=>cross(92+127*i,69+97*j,false,rule,11)))}
      {rect(320,57,62,298,ice,muted,7)}
      {v!==0&&<>{label(351,104,v>0?'+':'−',v>0?red:blue,41)}
        {label(351,340,v>0?'−':'+',v>0?blue:red,41)}
        {arrow(351,207,351+62*v,207,teal,6)}
        {s>1&&arrow(351,207+22*v,351,207-22*v,red,6)}
        {s>1&&arrow(424,207-22*v,424,207+22*v,blue,6)}</>}
      {label(171,414,'正电荷的磁场力',red,25)}{label(531,414,'静电场方向',blue,25)}
      {s>2&&label(353,476,'上端相对下端  '+num(d.fn(v))+' V',ink,30)}
    </>,
  },

  'kin8-1':{
    stops:[0,90,180,270,360],forwardOnly:true,tourSeconds:11,
    drag:([x,y])=>(atan2(229-y,x-207)/deg+360)%360,
    draw:(v,d,s)=>{
      const a=v*deg,p=d.fn(v),e=d.compare!(v)
      return <>
        {repeat(5,i=>arrow(38,83+73*i,388,83+73*i,rule,3.5))}
        {sym(355,57,'B',muted)}
        {line(207-149*sin(a),229-149*cos(a),207+149*sin(a),229+149*cos(a),ink,9)}
        {arc(207,229,61,0,a,teal,4)}
        {arrow(207,229,207+151*cos(a),229-151*sin(a),blue,7)}
        {dot(207,229,9,ink)}
        {label(210,462,'蓝色箭头为正法线',blue,24)}
        {line(432,229,691,229,muted,2)}
        {guide(432,81,691,81)}{guide(432,377,691,377)}
        {label(498,53,'Φ / Φₘ',blue)}
        {label(630,53,'ε / εₘ',teal)}
        {repeat(2,i=>{
          const f=i?e:p,x=498+132*i,c=i?teal:blue
          return <>
            {(i===0||s>1)&&<>{rect(x-26,229-148*Math.max(0,f),52,148*abs(f),c,'none',3)}
              {dot(x,229-148*f,6,c)}{label(x,444,num(f,3),c,28)}</>}
          </>
        })}
      </>
    },
  },
  'kin8-2':{
    stops:[0,.25,.5,.75,1],drag:([x])=>(x-83)/519,
    draw:(v,d,s)=>{
      const len=519*v
      return <>
        {repeat(5,i=>repeat(3,j=>cross(98+131*i,73+141*j,false,rule,11)))}
        {line(83,110,83+len,110,ink,11)}
        {dot(83,110,13,teal)}
        {sym(43,120,'O')}
        {repeat(5,i=>arrow(83+len*(i+1)/5,118,83+len*(i+1)/5,118+225*v*(i+1)/5,blue,5))}
        {guide(83,118,83+len,118+225*v)}
        {v>.12&&measure(83,83+len,49,'ℓ')}
        {s>1&&label(360,409,'端速 '+num(5*v)+' m/s',blue)}
        {s>2&&label(360,472,'电动势 '+num(d.fn(v))+' V',teal,29)}
      </>
    },
  },
  vortexField:{
    x:'环路半径 r / R',min:0,max:2.5,step:.01,start:.5,stops:[0,.5,1,1.5,2.5],
    model:'圆柱内向里的匀强磁场均匀增强，柱外磁场为零。感生电场大小以边界值归一化。',
    fn:v=>v<=1?v:1/v,y:'E / E(R)',drag:([x,y])=>Math.hypot(x-256,y-239)/87,
    draw:(r,d)=><>
      {ring(256,239,87,muted,ice)}
      {repeat(9,i=>cross(256+58*cos(i*2*PI/9),239+58*sin(i*2*PI/9),false,muted,8))}
      {cross(256,239,false,muted,9)}
      {ring(256,239,87*r,blue,'none',4)}
      {dot(256+87*r,239,9,teal)}
      {arrow(256+87*r,239,256+87*r,239-151*d.fn(r),teal,7)}
      {label(595,119,'磁场向里',ink)}
      {label(595,160,'逐渐增强',ink)}
      {label(595,281,'E / E(R)',teal)}
      {label(595,330,num(d.fn(r)),teal,34)}
    </>,
  },
  'kin8-3':{
    stops:[0,.25,.5,.75,1],
    draw:(k,d,s)=><>
      {repeat(2,i=>{
        const x=i===0?179:537,c=i===0?teal:blue,h=i?4:2,f=i?d.fn(k):2
        return <>
          {label(x,59,i?'副线圈 · 开路':'原线圈',c,28)}
          {rect(x-100,95,200,130,i?ice:mint,rule,8)}
          {repeat(4*h,j=><ellipse cx={x-86+172*(j+.5)/(4*h)} cy="160" rx="14" ry="78" fill="none" stroke={c} strokeWidth="3"/>)}
          {label(x,285,i?'L₂ = 4 H':'L₁ = 1 H',c)}
          {s>1&&<>{rect(x-135,341,270,25,'white',rule,3)}
            {rect(x-135,341,270*f/4,25,c,'none',3)}
            {label(x,431,num(f)+' V',c,32)}</>}
        </>
      })}
      {guide(290,160,430,160,blue)}{label(360,130,'k',muted)}
      {label(360,487,'比较电动势的大小',ink,23)}
    </>,
  },
  lrRise:{
    x:'时间 t / τ',min:0,max:6,step:.02,start:1,stops:[0,1,2,3,5],
    model:'恒压电源，线性 L 与 R 串联，起初无电流。以电源电压与稳态电流归一化，τ=L/R。',
    y:'归一化值',fn:t=>1-exp(-t),compare:t=>exp(-t),legend:['电流','反电动势大小'],
    draw:(v,d)=><>
      {label(351,52,'接通电源后的瞬间与稳态',ink,28)}
      {repeat(2,i=>{
        const c=i?teal:blue,vv=i?d.compare!(v):d.fn(v),y=176+192*i
        return <>
          {label(74,y-44,i?'反电动势大小 / 电源电压':'电流 / 稳态电流',c,27,'start')}
          {rect(74,y,570,37,'white',rule,4)}{rect(74,y,570*vv,37,c,'none',3)}
          {label(644,y-44,num(vv),c,30,'end')}
        </>
      })}
    </>,
  },
  'kin8-4':{
    stops:[1,1.5,2,2.5,3,4],drag:([x,y])=>Math.hypot(x-264,y-242)/53,
    draw:(v,d,s)=><>
      {ring(264,242,212,ink,'white',8)}
      {ring(264,242,53*v,blue,ice,3)}
      {repeat(11,i=>ring(264,242,53*4**((i+1)/12),rule,'none',1.7))}
      {ring(264,242,53,ink,mint)}{sym(264+26.5*v,228,'r')}
      {line(264,242,264+53*v,242,ink,3)}
      {dot(264+53*v,242,9,red)}
      {label(588,101,'内半径 a',ink)}
      {label(588,158,'外半径 4a',ink)}
      {s>1&&<>{label(588,308,'磁能占比',muted)}
        {label(588,370,num(d.fn(v))+'%',blue,34)}</>}
    </>,
  },
  'kin8-5':{
    stops:[0,.5,.75,1,1.5],drag:([x,y])=>Math.hypot(x-258,y-244)/148,
    draw:(r,d,s)=><>
      {ring(258,244,148,ink,ice,4)}
      {ring(258,244,148*Math.min(1,r),'none',mint,0)}
      {repeat(7,i=>repeat(7,j=>Math.hypot(i-3,j-3)*42<142 ?
        cross(258+42*(i-3),244+42*(j-3),true,Math.hypot(i-3,j-3)*42<=r*148?teal:muted,8):null))}
      {ring(258,244,148*r,teal,'none',4)}
      {line(258,244,258+148*r,244,ink,3)}
      {dot(258+148*r,244,8,red)}
      {label(584,101,'导线电流',muted)}
      {label(584,149,'2 A',ink,32)}
      {s>1&&<>{label(584,302,'位移电流',teal)}
        {label(584,358,num(d.fn(r))+' A',teal,34)}</>}
    </>,
  },
  planeWave:{
    model:'真空平面波沿 x 轴传播，电场与磁场分别用自身振幅归一化。',
    x:'时间 t / T',min:0,max:2,step:.01,start:0,stops:[0,.25,.5,.75,1,2],tourSeconds:9,
    draw:t=>{
      const f=(x:number)=>sin(2*PI*(x-t))
      return <>
        {arrow(48,241,675,241,muted,3)}{sym(685,279,'x')}
        {repeat(25,i=>{
          const u=i/12,x=75+280*u,v=f(u)
          return <>
            {line(x,241,x,241-156*v,blue,2.2)}
            {line(x,241,x+49*v,241+71*v,teal,2.2)}
          </>
        })}
        {curve(u=>[75+280*u,241-156*f(u)],0,2,blue,4.5)}
        {curve(u=>[75+280*u+49*f(u),241+71*f(u)],0,2,teal,4)}
        {label(144,471,'电场 E',blue,29)}{label(359,471,'磁场 B',teal,29)}
        {label(569,471,'传播方向',ink,26)}{arrow(482,422,651,422,ink,4)}
      </>
    },
  },
}
