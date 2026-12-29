import { type Model, blue, teal, muted, ink, red, rule, ice, mint, PI, cos, sin, deg, num, arrow, line, label, dot, guide, ring, rect, repeat, measure, curve, sym } from './kit'


export const propagation: Record<string,Partial<Model>> = {
  envelope:{
    x:'经过时间 / 周期',min:0,max:1,step:.005,start:0,stops:[0,.25,.5,.75,1],forwardOnly:true,tourSeconds:7,
    model:'均匀介质中的平面波。旧波面上的各点同时发出子波，图中只画出少数向前的半圆。',
    draw:t=><>
      {label(357,48,'传播方向',muted,28)}{arrow(445,40,595,40,muted,3)}
      {line(193,92,193,423,ink,5)}
      <svg x={190} y={87} width={318} height={342} overflow="hidden">
        {repeat(7,i=>curve(a=>[3+282*t*cos(a),21+50*i-282*t*sin(a)],-PI/2,PI/2,rule,2.5))}
      </svg>
      {line(193+282*t,92,193+282*t,423,teal,5)}
      {repeat(7,i=><>{dot(193,108+50*i,6,ink)}{dot(193+282*t,108+50*i,6,teal)}</>)}
      {arrow(193,258,193+282*t,258,red,5)}
      {label(179,472,'初始波面',ink,26)}
      {label(499,472,'新的包络面',teal,26)}
    </>,
  },
  joinWaves:{
    x:'时间 t / T',min:0,max:1,step:.0025,start:0,stops:[0,.125,.25,.5,.75,1],tourSeconds:11,
    model:'等幅反向行波，选取相位使左端始终为波节。两图采用相同的位移尺度。',
    draw:t=>{
      const y=(x:number,i:number)=>47*sin(3*PI*x+(i?1:-1)*2*PI*t)
      return <>
        {label(204,49,'向右传播',blue)}{label(520,49,'向左传播',teal)}
        {repeat(2,j=>line(60,136+220*j,660,136+220*j,rule,2))}
        {repeat(2,i=>curve(x=>[60+600*x,136-y(x,i)],0,1,i?teal:blue,4.5))}
        {repeat(4,i=>guide(60+200*i,72,60+200*i,466,rule))}
        {curve(x=>[60+600*x,356-y(x,0)-y(x,1)],0,1,ink,5)}
        {repeat(4,i=>dot(60+200*i,356,8,red))}
        {label(360,236,'两列波相加',ink,27)}
        {label(360,491,'红点为始终静止的波节',red,24)}
      </>
    },
  },
  stringModes:{
    x:'谐波序号 n',min:1,max:6,step:1,start:1,discrete:true,stops:[1,2,3,4,5,6],
    model:'两端固定，线密度和张力不变。显示两个极限位置，红点为波节。',
    draw:n=><>
      {label(360,54,n===1?'基频':'第 '+n+' 谐波',ink,30)}
      {measure(60,60+600/n,130,'λ/2',blue)}
      {line(60,267,660,267,muted,2)}
      {repeat(2,i=>curve(x=>[60+600*x,267+(i?-1:1)*101*sin(PI*x*n)],0,1,i?teal:blue,4,360))}
      {repeat(n+1,i=>dot(60+i*600/n,267,8,red))}
      {label(360,444,'波腹  '+n+' 个      波节  '+(n+1)+' 个',ink,30)}
    </>,
  },
  shortenString:{
    x:'参与振动的弦长 / cm',min:13,max:65,step:.5,start:65,stops:[13,32.5,48.5,65],
    model:'波速固定为 330 m/s。沿弦拖动红色支点，只看左段的基频振动。',
    presets:[[65,'全长'],[32.5,'按中点'],[13,'五分之一']],drag:([x])=>(x-59)/9.2,
    draw:l=><>
      {label(360,53,'基频   '+num(16500/l,4)+' Hz',ink,34)}
      {line(59,249,657,249,muted,3)}{line(59,140,59,340,ink,6)}
      {repeat(2,i=>curve(x=>[59+9.2*l*x,249+(i?-1:1)*88*sin(PI*x)],0,1,i?teal:blue,4))}
      {line(59+9.2*l,135,59+9.2*l,344,red,4)}{dot(59+9.2*l,249,11,red)}
      {measure(59,59+9.2*l,402,num(l)+' cm',ink,true)}
    </>,
  },
  sirenRate:{
    x:'向对方运动的速度 / (m/s)',min:-75,max:75,step:1,start:0,stops:[-75,-30,0,30,75],
    presets:[[-30,'远离'],[0,'静止'],[30,'接近']],
    model:'发声频率 1000 Hz，声速 340 m/s。始终只有一方相对空气运动。',
    draw:v=><>
      {label(360,44,v===0?'双方静止':v>0?'正在接近':'正在远离',ink,31)}
      {guide(360,85,360,392,muted)}
      {repeat(2,i=>{
        const f=i?340000/(340-v):1000*(340+v)/340,x=360+.94*(f-1000),c=i?teal:blue,y=176+i*166
        return <>
          {label(190,y-37,i?'声源动':'听者动',c,29)}
          {label(532,y-37,Math.round(f)+' Hz',c,30)}
          {line(78,y,642,y,rule,3)}{line(360,y,x,y,c,7)}{dot(x,y,10,c)}
        </>
      })}
      {label(360,448,'静止时 1000 Hz',muted)}
    </>,
  },
  radarAngle:{
    x:'速度与视线夹角 / °',min:0,max:180,step:1,start:0,stops:[0,45,90,135,180],
    presets:[[0,'远离'],[90,'横向'],[180,'靠近']],
    model:'固定雷达向右发射 10 GHz 电磁波，目标速率 30 m/s。取光速约为每秒三亿米，频移为回波频率减发射频率。',
    draw:v=>{
      const a=v*deg,x=414+192*cos(a),y=262-192*sin(a)
      return <>
        {ring(414,262,192,rule)}
        {line(75,262,653,262,muted,2)}{dot(75,262,12,ink)}
        {label(78,311,'雷达',ink,28)}
        {guide(x,y,x,262,teal)}
        {arrow(414,262,x,y,blue,6)}{arrow(414,262,x,262,teal,4)}
        {dot(414,262,9,red)}
        {label(163,55,'径向速度',teal)}{label(162,101,num(30*cos(a),3)+' m/s',teal,28)}
        {label(395,484,'回波频移  '+num(-2000*cos(a),4)+' Hz',blue,30)}
      </>
    },
  },
  waveKinds:{
    x:'时间 t / T',min:0,max:2,step:.01,start:0,stops:[0,.25,.5,1,2],tourSeconds:12,
    model:'两列波均向右传播。红点标记同一个质元，灰色竖线标出它们各自的平衡位置。',
    draw:t=><>
      {label(159,47,'横波',blue,29)}{label(159,301,'纵波',teal,29)}
      {repeat(2,i=>{
        const y=i?389:160
        return <>
          {guide(360,y-80,360,y+84,muted)}{line(38,y,682,y,rule,2)}
          {arrow(463,y-94,623,y-94,muted,3)}
          {repeat(37,j=>{
            const x=360+(j-18)*16,u=sin(2*PI*(t-(x-360)/288))
            return i?<>{line(x+24*u,y-37,x+24*u,y+37,j===18?red:teal,j===18?6:3)}
              {j===18&&dot(x+24*u,y,10,red)}</>:dot(x,y-65*u,j===18?10:6,j===18?red:blue)
          })}
        </>
      })}
      {label(360,490,'灰色箭头表示波的传播方向',muted,25)}
    </>,
  },
  oppositePoints:{
    x:'时间 t / T',min:0,max:1,step:.0025,start:0,stops:[0,.125,.25,.375,.5,.75,1],tourSeconds:9,
    model:'右行简谐波，红、绿两质元的平衡位置相距半波长。箭头表示质元速度。',
    draw:t=><>
      {measure(192,528,70,'λ/2')}
      {line(27,248,693,248,muted,2)}
      {curve(x=>[x,248-111*sin(2*PI*t-(x-192)*PI/336)],26,694,blue,5)}
      {repeat(2,i=>{
        const c=i?teal:red,x=i?528:192,u=2*PI*t-i*PI,y=248-111*sin(u)
        return <>{guide(x,99,x,404,rule)}{arrow(x,y,x,y-87*cos(u),c,7)}
          {dot(x,y,11,c)}{label(x,465,Math.abs(cos(u))<1e-8?'静止瞬间':cos(u)>0?'向上':'向下',c,30)}</>
      })}
    </>,
  },
  waveDirections:{
    x:'时间 t / T',min:0,max:1,step:.0025,start:0,stops:[0,.125,.25,.5,.75,1],tourSeconds:9,
    model:'上、下两列简谐波初始波形相同。圆点追踪从中央出发的同一波峰，淡线保留初始波形。',
    draw:t=>repeat(2,i=>{
      const y=146+242*i,c=i?teal:blue,u=i?-1:1
      return <>
        {label(358,y-98,i?'ωt + kx':'ωt − kx',c,30)}
        {line(46,y,674,y,rule,2)}{guide(360,y-87,360,y+90)}
        {curve(x=>[x,y-68*cos(2*PI*(x-360)/282)],48,672,rule,3)}
        {curve(x=>[x,y-68*cos(2*PI*(t-u*(x-360)/282))],48,672,c,4)}
        {dot(360+282*t*u,y-68,11,c)}
      </>
    }),
  },
  timeAtTwo:{
    x:'时间 / s',min:0,max:1,step:.0025,start:0,stops:[0,.125,.25,.375,.5,1],tourSeconds:13,
    model:'振幅 2 cm，周期 0.50 s，波长 4 m。上图是此刻波形，下图是在两个位置记录的振动。',
    draw:t=><>
      {label(184,45,'原点',blue,30)}{label(534,45,'两米处',teal,30)}
      {line(65,155,661,155,rule,2)}{line(65,354,661,354,rule,2)}
      {curve(x=>[65+149*x,155-70*cos(4*PI*t-.5*PI*x)],0,4,ink,4)}
      {line(65+596*t,265,65+596*t,441,muted,2)}
      {repeat(2,i=>{
        const c=i?teal:blue,x=65+i*298,p=(v:number)=>(i?-1:1)*70*cos(4*PI*v)
        return <>
          {guide(x,78,x,239)}{dot(x,155-p(t),10,c)}
          {curve(v=>[65+596*v,354-p(v)],0,1,c,4)}{dot(65+596*t,354-p(t),10,c)}
        </>
      })}
      {repeat(3,i=><>
        {label(65+i*298,256,2*i+' m',muted,24)}
        {label(65+i*298,480,i/2+' s',muted,24)}
      </>)}
    </>,
  },
  sameMean:{
    x:'频率比',min:.5,max:2,step:.01,start:1,stops:[.5,1,1.5,2],
    model:'介质相同，固定振幅与频率的乘积。蓝线为原振动，绿线为调整后的振动。横轴按原周期计。',
    draw:r=><>
      {label(178,51,'原振动',blue,27)}{label(546,51,'振幅比  '+num(1/r,3),teal,27)}
      {line(59,221,652,221,rule,2)}
      {curve(u=>[59+295*u,221-75*cos(2*PI*u)],0,2,blue,5)}
      {curve(u=>[59+295*u,221-75*cos(2*PI*r*u)/r],0,2,teal,4,320)}
      {repeat(3,i=>label(59+i*295,401,String(i),muted,25))}
      {label(165,461,'时间 t / T₀',muted,25)}{label(498,461,'平均能量密度之比  1',ink,26)}
    </>,
  },

  'kin10-1':{
    stops:[5,10,15,20,30,40],
    draw:(f,d)=>{
      const l=d.fn(f)
      return <>
        {label(360,49,'同一根弦上的瞬时波形',ink)}
        {measure(60,60+72*l,116,'λ = '+num(l,3)+' m',teal)}
        {repeat(5,i=><>{guide(60+144*i,163,60+144*i,374,rule)}{label(60+144*i,417,String(2*i),muted,24)}</>)}
        {line(53,265,669,265,muted,2)}
        {curve(x=>[60+72*x,265-92*cos(2*PI*x/l)],0,8,blue,5,360)}
        {dot(60,173,9,teal)}{dot(60+72*l,173,9,teal)}
        {label(360,474,'位置 x / m',muted)}
      </>
    },
  },
  markerWave:{
    x:'时间 / s',min:0,max:.4,start:0,step:.001,stops:[0,.05,.1,.15,.2,.4],tourSeconds:12,
    model:'向右的横波，u = 20 m/s，T = 0.20 s，纵向位移已放大',
    y:'标记点位移 / cm',fn:t=>5*sin(10*PI*t),
    draw:(t,d)=>{
      const x=369,y=244-d.fn(t)*22
      return <>
        {label(353,57,'波形传播',muted)}
        {arrow(240,88,479,88,muted,4)}
        {line(39,244,686,244,rule,2)}
        {guide(x,109,x,381)}
        {curve(u=>[x+80*u,244-110*sin(10*PI*t-PI*u/2)],-4,4,blue,5)}
        {repeat(17,i=>dot(49+i*40,244-110*sin(10*PI*t-PI*(i-8)/4),6,blue))}
        {arrow(x,y,x,y-94*cos(10*PI*t),teal,6)}
        {dot(x,y,11,red)}{label(355,453,'标记点  y = '+num(d.fn(t))+' cm',red)}
      </>
    },
  },
  'kin10-2':{
    stops:[0,.5,1,1.5,2,4],tourSeconds:12,
    draw:(t,d)=><>
      {label(177,51,'x = 0',blue)}{label(522,51,'x = 1 m',teal)}
      {arrow(435,103,640,103,ink,4)}{label(355,110,'波速',ink)}
      {arrow(50,264,690,264,muted,2.4)}
      {repeat(5,i=><>{guide(67+144*i,141,67+144*i,389,rule)}
        {label(67+144*i,426,String(i-1),muted,25)}</>)}
      {curve(x=>[211+144*x,264-108*cos(PI*t-PI*x/2)],-1,3,ink,5)}
      {repeat(2,i=>{
        const x=211+144*i,y=264-54*(i?d.compare!(t):d.fn(t)),c=i?teal:blue
        return <>{line(x,264,x,y,c,5)}{dot(x,y,12,c)}</>
      })}
      {label(360,480,'位置 x / m',muted)}
    </>,
  },
  'kin10-3':{
    stops:[0,45,90,180,270,360],forwardOnly:true,
    draw:(v,d)=>{
      const y=233-d.fn(v)*108,w=d.compare!(v)
      // The board y axis points down. dy/dx = −108(π/176) sin φ in these coordinates.
      const slopeHeight=53*108*PI/176*sin(v*deg)
      return <>
        {line(33,233,403,233,muted,2)}{guide(215,87,215,381,rule)}
        {curve(x=>[215+x,233-108*cos(v*deg-PI*x/176)],-176,176,blue,4.5)}
        {line(215-53,y+slopeHeight,268,y-slopeHeight,teal,4)}
        {arrow(215,y,215,y+97*sin(v*deg),red,6)}{dot(215,y,9,ink)}
        {label(212,52,'弦上固定质元',ink)}
        {label(206,423,'红色为横向速度',red,25)}{label(206,468,'绿色为弦的切线',teal,25)}
        {repeat(2,i=>{
          const x=i?625:484,c=i?teal:blue
          return <>
            {rect(x-32,113,64,225,'white',rule,4)}
            {rect(x-32,338-w*225,64,w*225,c,'none',3)}
            {label(x,77,i?'势能':'动能',c)}
            {label(x,384,num(w/2,3),c)}
          </>
        })}
        {label(555,451,'各占总峰值的比例',muted,23)}
      </>
    },
  },
  sphericalEnergy:{
    min:1,max:4,step:.02,start:2,stops:[1,1.5,2,3,4],x:'距离 r/r₀',y:'相对量',
    fn:v=>1/v**2,compare:v=>1/v,legend:['强度','振幅'],model:'均匀无吸收介质中的各向同性球面行波，远场',
    draw:r=><>
      {repeat(4,i=>ring(228,246,48*(i+1),rule,'none',2))}
      {repeat(16,i=>{
        const a=i*PI/8
        return arrow(228+45*cos(a),246+45*sin(a),228+48*r*cos(a),246+48*r*sin(a),teal,3,12)
      })}
      {ring(228,246,48*r,blue,'none',5)}{dot(228,246,10,ink)}
      {label(562,116,'球面面积比',muted)}{label(562,163,num(r*r),ink,32)}
      {label(562,239,'强度比',blue)}{label(562,286,num(1/r**2),blue,32)}
      {label(562,362,'振幅比',teal)}{label(562,409,num(1/r),teal,32)}
    </>,
  },
  'kin10-4':{
    stops:[0,.25,.5,.75,1,1.5,2],step:.01,
    draw:(v,d)=>repeat(2,i=>{
      const y=132+i*229,a=PI*(i-2*v),x=174+87*cos(a),z=y-87*sin(a),c=i?teal:blue
      return <>
        {arrow(87,y,174,y,muted,5)}{arrow(174,y,x,z,ink,5)}
        {arrow(87,y,x,z,c,6)}{dot(87,y,7,red)}{dot(x,z,8,c)}
        {label(328,y-43,i?'反相源':'同相源',c,27,'start')}
        {rect(328,y-11,326,22,i?mint:ice)}
        {rect(328,y-11,163*(i?d.compare!(v):d.fn(v)),22,c)}
        {label(328,y+65,'合振幅 / A = '+num(i?d.compare!(v):d.fn(v),3),c,26,'start')}
      </>
    }),
  },
  'kin10-5':{
    step:1/300,stops:[0,1/6,1/3,.5,2/3,5/6,1],
    drag:([x])=>(x-52)/612,
    draw:(v,d)=>{
      const x=52+612*v
      return <>
        {label(187,51,'初始时刻',blue)}{label(537,51,'半周期后',teal)}
        {line(52,236,664,236,muted,2)}
        {curve(t=>[52+612*t,236-113*sin(3*PI*t)],0,1,blue,5)}
        {curve(t=>[52+612*t,236+113*sin(3*PI*t)],0,1,teal,4)}
        {guide(x,87,x,384)}{dot(x,236-56.5*d.fn(v),11,blue)}{dot(x,236+56.5*d.fn(v),10,teal)}
        {repeat(4,i=><>{dot(52+204*i,236,9,ink)}{label(52+204*i,412,['0','L/3','2L/3','L'][i],ink)}</>)}
        {label(355,477,'振幅  '+num(Math.abs(d.fn(v)),4)+' cm',blue)}
      </>
    },
  },
  nodesTime:{
    min:0,max:1,step:.005,start:0,x:'时间 t/T',stops:[0,.25,.5,.75,1],tourSeconds:9,
    model:'第三谐波，红点是固定端与内部波节，灰线表示两个极限位置',
    draw:v=><>
      {label(360,59,'两端固定，三个半波长',ink)}
      {line(47,245,673,245,rule,2)}
      {repeat(2,i=>curve(t=>[48+624*t,245+(i?119:-119)*sin(3*PI*t)],0,1,rule,3))}
      {curve(t=>[48+624*t,245-119*cos(2*PI*v)*sin(3*PI*t)],0,1,blue,5)}
      {repeat(4,i=>dot(48+208*i,245,9,red))}
      {repeat(3,i=>{
        const x=152+208*i,y=245-119*cos(2*PI*v)*(i===1?-1:1)
        return <>{arrow(x,y,x,y+85*sin(2*PI*v)*(i===1?-1:1),teal,6)}{dot(x,y,11,blue)}</>
      })}
      {label(360,452,'绿色箭头表示质点速度',teal)}
    </>,
  },
  'kin10-6':{
    stops:[0,10,30,100,150,170],marks:[],
    draw:(v,d)=>repeat(2,i=>{
      const y=i?365:129,f=i?d.compare!(v):d.fn(v),c=i?teal:blue
      return <>
        {label(40,y-82,i?'听者靠近':'声源靠近',c,28,'start')}
        {label(669,y-82,num(f,4)+' Hz',c,30,'end')}
        {line(47,y,670,y,rule,2)}
        {repeat(6,j=>{
          const n=j+1,x=89-(i?0:88*n*v/340)
          return <g transform={'translate('+x+' '+y+')'}>{curve(a=>[88*n*cos(a),88*n*sin(a)],-.135*6/n,.135*6/n,c,3.6)}</g>
        })}
        {dot(89,y,16,c)}{dot(650,y,14,ink)}
        {i?arrow(650,y-42,650-v*.72,y-42,red,5):arrow(89,y-42,89+v*.72,y-42,red,5)}
        {sym(89,y+54,'S')}{sym(650,y+54,'P')}
      </>
    }),
  },
}
