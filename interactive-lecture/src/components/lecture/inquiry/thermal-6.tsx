import type { Experiment, Lessons } from './model'
import { texNumber, along, lineLab, plot, q, series, tick } from './graphs'
import { arrow, blue, curve, dot, guide, ice, ink, label, line, mint, muted, poly, red, ring, teal, type Point } from '../teaching/figures/kit'

const relax:Experiment={
  check:x=>String.raw`\frac{G}{G_0}=e^{-${x}/10}\simeq ${texNumber(relax.measure(x)[1])}\%`,
  input:['观察时长','s'],range:[.1,100,.1],stops:[.1,10,100],
  outputs:[['时长 / τ',''],['剩余模量','%'],['已松弛比例','%']],
  measure:t=>[t/10,100*Math.exp(-t/10),-100*Math.expm1(-t/10)],
  drag:x=>10**along(-1,2)(x),
  draw(t,r){
    return plot({axes:['秒（对数轴）','G(t) / G₀'],x:[-1,2],y:[0,1],xticks:[-1,0,1,2],yticks:[0,.25,.5,.75,1],
      labelX:v=>String(10**v),graph:[[v=>Math.exp(-(10**v)/10),blue,'固定形变后']],marks:[1],caption:'结构弛豫时间 τ = 10 s',
      invite:'一次快照够了解结构吗？'},Math.log10(t),r)
  },
}
const bubble:Experiment={
  check:x=>String.raw`\Delta p_{\rm 膜}=\frac{4\times30}{${x}}\simeq ${texNumber(bubble.measure(x)[2])}\,{\rm Pa}`,
  input:['球半径 R','mm'],range:[.5,2,.01],stops:[.5,1,2],
  outputs:[['液滴压差','Pa'],['液中气泡压差','Pa'],['薄膜泡压差','Pa']],
  measure:r=>[60/r,60/r,120/r],
  drag:(x,y)=>Math.hypot(x-(x<360?183:537),y-236)/69,
  draw(r,reveal){
    const rad=69*r
    return <>
      {label(360,46,'各界面表面张力相同　σ = 30 mN/m',ink,25)}
      {series(2,i=>{
        const x=183+354*i
        return <>
          {ring(x,236,rad,blue,i?'white':ice,3)}
          {i===1&&ring(x,236,rad+7,teal,'none',3)}
          {dot(x,236,5,ink)}{arrow(x,236,x+rad,236,ink,3,14)}
          {label(x+rad/2,218,'R',ink,23)}
          {label(x,424,i?'薄膜泡':'液滴',ink,25)}
          {reveal&&label(x,468,i?'两个界面':'一个界面',i?teal:blue,23)}
        </>
      })}
    </>
  },
}
const nucleus:Experiment={
  check:x=>String.raw`\frac{\Delta G}{\Delta G_*}=(${x})^2(${texNumber(3-2*x)})\simeq ${texNumber(nucleus.measure(x)[2])}`,
  input:['半径 r/r*',''],range:[0,1.6,.01],stops:[0,.8,1.2],
  outputs:[['表面项比值',''],['体积项比值',''],['总成核功比值','']],
  measure:u=>[3*u*u,-2*u**3,u*u*(3-2*u)],drag:along(0,1.6),
  draw(u,r){
    return plot({axes:['r / r*','ΔG / ΔG*'],x:[0,1.6],y:[-.6,1.1],xticks:[0,.4,.8,1,1.2,1.6],yticks:[-.5,0,.5,1],
      graph:[[v=>v*v*(3-2*v),blue,'球形成核功']],caption:'用势垒高度作单位',marks:[1],
      invite:'顶点两侧，液滴向哪里走？'},u,r)
  },
}

// Reduced van der Waals isotherm at T/Tc = 0.9. For 0.60 ≤ P ≤ 0.70
// the two turning points separate three simple zeros in these brackets.
const pressure=(v:number)=>7.2/(3*v-1)-3/(v*v)
function roots(p:number) {
  return [[.5,.75],[.75,1.5],[1.5,4]].map(([a,b])=>{
    const sign=Math.sign(pressure(a)-p)
    for(let j=0;j<48;j++) {
      const m=(a+b)/2
      if(sign*(pressure(m)-p)>0)a=m
      else b=m
    }
    return (a+b)/2
  })
}
const signedArea=(p:number,a:number,b:number)=>
  2.4*Math.log((3*b-1)/(3*a-1))+3/b-3/a-p*(b-a)
const areas:Experiment={
  check:x=>String.raw`\int_{v_1}^{v_3}\!(P-${x})\,{\rm d}v\simeq ${texNumber(areas.measure(x)[2])}`,
  input:['试探压强 P₀',''],range:[.6,.7,.0001],stops:[.625,.6,.7],
  outputs:[['左交点 v₁',''],['右交点 v₃',''],['有向面积 A','']],
  measure:p=>{
    const [a,,b]=roots(p)
    return [a,b,signedArea(p,a,b)]
  },
  drag:(_,y)=>.32+(400-y)/480,
  draw(p,r){
    const X=(v:number)=>94+223*(v-.5),Y=(s:number)=>400-480*(s-.32)
    const pts=roots(p)
    const area=(a:number,b:number,c:string)=>{
      const vertices:Point[]=Array.from({length:121},(_,i)=>{
        const v=a+(b-a)*i/120
        return [X(v),Y(pressure(v))]
      })
      return poly(vertices,c)
    }
    return <>
      {label(80,43,'约化压强 P',ink,24,'start')}
      {label(645,41,'约化温度 0.90',ink,24,'end')}
      {arrow(94,400,666,400,ink,3,14)}{arrow(94,400,94,62,ink,3,14)}
      {[.4,.6,.8].map(s=><g key={s}>{guide(96,Y(s),650,Y(s))}{label(78,Y(s)+7,tick(s),muted,21,'end')}</g>)}
      {series(6,i=>label(X(.5+i*.5),436,String(.5+i*.5),ink,22))}
      {area(pts[0],pts[1],'#ffd3c4')}{area(pts[1],pts[2],mint)}
      {r&&<>
        {label(268,106,'左区 −'+(-signedArea(p,pts[0],pts[1])).toFixed(6),red,23)}
        {label(553,106,'右区 +'+signedArea(p,pts[1],pts[2]).toFixed(6),teal,23)}
      </>}
      {curve(v=>[X(v),Y(pressure(v))],.566,3,ink,4,450)}
      {line(95,Y(p),657,Y(p),blue,3.5)}
      {r&&pts.map(v=><g key={v}>{guide(X(v),Y(p),X(v),400)}{dot(X(v),Y(p),7,blue)}</g>)}
      {label(92,480,'试探压强 '+p.toFixed(4),blue,22,'start')}
      {label(655,480,'约化摩尔体积 v',ink,23,'end')}
    </>
  },
}
const melting:Experiment=lineLab({
  check:x=>String.raw`\Delta T\simeq-\frac{273\cdot1.6\cdot ${x}}{6000}\simeq ${texNumber(melting.measure(x)[0])}\,{\rm K}`,
  input:['压强增量','MPa'],range:[0,2,.01],stops:[0,1,2],
  outputs:[['普通冰熔点变化','K'],['正体积差对照','K']],
  measure:p=>[-.0728*p,.0728*p],
},{
  axes:['Δp / MPa','ΔT / K'],x:[0,2],y:[-.16,.16],xticks:[0,.5,1,1.5,2],yticks:[-.15,0,.15],
  graph:[[p=>-.0728*p,blue,'普通冰'],[p=>.0728*p,teal,'对照']],caption:'同一参考温度和潜热',invite:'熔化体积变化的符号呢？',
})

export const thermal6:Lessons={
  'td-c06-s01':{
    pages:[1,7,17,21,22,30],topic:'快照里的粒子会换邻居吗',lab:relax,
    given:'在一份近邻排列明显、远处无周期的样品上施加小阶跃剪切形变并保持。用单一弛豫时间 τ = 10 s 的指数模型描述剩余剪切模量。',
    predict:q('只看 0.1 s 内几乎不变的粒子排列，能否确认样品有长期的静态剪切刚度？',['能，短时不动说明长期不动','不能，观察时间太短','能，近邻有序就足够'],1,
      '观察时长只有一次典型弛豫时间的百分之一，局部结构暂时不动很常见。','要将观察时间与结构松弛时间比较，再测长时间的应力。','液体也常有近邻结构，静态的空间排列并未给出邻居交换时间。'),
    action:'把观察时长调到 10 s 和 100 s，记录剩余模量。横轴每一格都把观察时间乘十，读数前先对照 τ。',
    proof:[
      ['先比较两个时间尺度',String.raw`\chi=t_{\rm obs}/\tau`,'0.1 s 时 χ 为 0.01，100 s 时 χ 为 10。同一样品在两种观察窗里能呈现很不同的响应。'],
      ['用同一个模型预言读数',String.raw`G(t)/G_0=e^{-t/\tau}`,'在 t = τ 时剩下约 36.8%，十个弛豫时间后只剩约 0.00454%。短时能承受剪切，长时已近乎松弛。'],
      ['检查长时间极限',String.raw`\lim_{t\to\infty}G(t)=0`,'单指数模型给出流体型响应。这里测的是剪切模量，第 22 页另测近邻留存率，两者的弛豫时间未必相同。'],
    ],
    transfer:q('换样品后，弛豫时间 τ 从 10 s 增至 100 s。要达到原样品在 3 s 时的剩余模量比例，需观察多久？',['0.3 s','3 s','30 s'],2,
      '弛豫变慢了。要松弛到相同比例，观察时间应缩短还是延长？','观察时间相同，两个样品经历的弛豫时间个数相同吗？','原样品的 t/τ = 3/10。新样品也要满足 t/τ = 0.3，故应观察 0.3 × 100 s = 30 s。'),
    watch:'先问照片说明了空间的什么，再问时间证据来自哪里。单指数是教学模型，不能据一个有限时间点排除多个弛豫尺度。',
    fallback:'画相同的两张近邻图，给出下一张照片间隔分别为 0.1 和 100 s。用 e 的指数估计剩余剪切响应。',
    revisit:'若长期测到非零平台，可把模型改为 G∞ + (G₀ − G∞) exp(−t/τ)。让学生指出需要哪些额外读数。',
  },
  'td-c06-s02':{
    pages:[1,11,13,15,17,18],topic:'液滴、气泡与薄膜泡',lab:bubble,
    given:'球形液滴、液体中的球形气泡、空气中的薄肥皂泡，半径相同。各界面的表面张力均为 30 mN/m。忽略重力，薄膜两面半径近似相同。',
    predict:q('半径取 1 mm。哪个对象的内压比外压高 120 Pa？',['液滴','液体中的气泡','薄肥皂泡'],2,
      '液滴只有一个气液界面，压差为 60 Pa。','液中气泡也只有一个界面。气体在里面不会自动增加一层表面。','肥皂膜的内外表面都贡献曲率压差，合起来为 4σ/R。'),
    action:'半径依次取 1 mm 和 2 mm。比较同半径的三种压差，再找出一组半径不同而压差相同的液滴与薄膜泡。',
    proof:[
      ['让一个球面略微长大',String.raw`\Delta p\,4\pi R^2{\rm d}R=\sigma\,8\pi R\,{\rm d}R`,'准静态虚位移中，压力差所做的功用来增加界面自由能。左边乘的是体积增量，右边乘的是面积增量。'],
      ['单界面的压差',String.raw`\Delta p_{\rm 单}=\frac{2\sigma}{R}`,'σ = 0.030 N/m，R = 0.001 m，得 60 Pa。液滴和液中气泡都只有一层界面。'],
      ['让两层界面同时增大',String.raw`\Delta p_{\rm 泡}=\frac{4\sigma}{R}`,'薄肥皂泡的界面面积增量加倍。半径 2 mm 的薄膜泡与 1 mm 的液滴恰有相同压差。'],
    ],
    transfer:q('小泡半径 1 mm，表面张力 20 mN/m。大泡半径 2 mm，表面张力 50 mN/m。刚接通时空气向哪里流？',['小泡流向大泡','大泡流向小泡','没有净流动'],1,
      '两只泡的表面张力不同。除了半径，还要把各自的张力代入 4σ/R。','按 4σ/R，小泡内压高于外压 80 Pa，大泡高出 100 Pa。大泡内压高 20 Pa，空气先从大泡流向小泡。','外压相同是一个条件。要使两泡内压也相等，它们的 σ/R 还应满足什么关系？'),
    watch:'先从内到外数实际跨过几个气液界面。图中各界面张力均为 30 mN/m，薄膜厚度已放大。换用两种泡液后，要逐个比较张力与半径之比。',
    fallback:'在半球上画出赤道周长 2πR 和投影面积 πR²，数一次或两次周长上的拉力，再用受力平衡复证。',
    revisit:'让学生比较球面与圆柱面，圆柱面只有一个非零主曲率，单界面压差为 σ/R。',
  },
  'td-c06-s03':{
    pages:[1,15,19,20,21,23],topic:'刚出现的小液滴会长大吗',lab:nucleus,
    given:'在均匀过饱和蒸气中考察球形液滴。表面张力 σ 取常数，凝成单位体积液体带来的体自由能降低记为正数 b。用临界半径 r* 作长度单位。',
    predict:q('一颗小液滴半径略小于 r*，另一颗略大于 r*。若沿降低自由能的方向变化，会发生什么？',['都长大','小的缩小，大的长大','都趋向 r*'],1,
      '小于临界半径时，半径稍增带来的表面能增量更大。过饱和并不保证每个小核都长大。','越过自由能峰顶后，半径再稍增，体积收益的增量就大于表面代价的增量。','峰顶的两边向外走都能降低自由能，这个驻点不稳定。'),
    action:'把半径调到 0.8r* 与 1.2r*，记录各项与势垒高度之比。用曲线局部斜率判断变化方向。',
    proof:[
      ['面积代价减去体积收益',String.raw`\Delta G=4\pi r^2\sigma-\tfrac43\pi r^3 b`,'在小半径处面积项占优势。半径足够大时，负的三次方项增长更快。'],
      ['确定非零驻点的性质',String.raw`r_*=\frac{2\sigma}b,\qquad \Delta G''(r_*)=-8\pi\sigma`,'一阶导数为 4πr(2σ − br)。二阶导数为负，驻点是极大值。成核功在临界半径处为正，到 $1.5r_*$ 才降到零。'],
      ['把成核功写成无量纲曲线',String.raw`\frac{\Delta G}{\Delta G_*}=3u^2-2u^3,\qquad u=r/r_*`,'u = 0.8 时斜率为正，缩小可降低自由能。u = 1.2 时斜率为负，增大可降低自由能。'],
    ],
    transfer:q('表面张力 σ 和体驱动力 b 同时加倍。临界半径和成核势垒各怎样变化？',['半径减半，势垒降至 1/4','半径加倍，势垒增至 8 倍','半径不变，势垒加倍'],2,
      '只将 b 加倍会有这样的结果。把表面项的变化也写出来。','若只改变表面张力，临界半径会增大。这次分母中的 b 也加倍了。','在任意半径处，表面项和体积项都变为两倍。整条 ΔG 曲线的纵坐标加倍，峰的位置不动，峰高加倍。'),
    watch:'学生若盯着纵坐标的正负，要求他画局部切线。区分自由能越过最大值与穿过零点两个位置。',
    fallback:'画一条先升后降的曲线，用两支铅笔分别放在峰顶两侧。再写面项和体项，定位极大值。',
    revisit:'若引入润湿壁面，核的几何形状和新增界面改变。请指出均匀球核公式需要重算哪一项。',
  },
  'td-c06-s04':{
    pages:[1,17,18,20,24,25],topic:'把共存压强放在哪里',lab:areas,
    given:'范德瓦耳斯气体，温度取临界温度的 0.90 倍。压强 P 与摩尔体积 v 分别按临界值归一。蓝色试探线与等温线相交三次，红色面积记负，绿色记正。',
    predict:q('若绿色区域比红色区域大，下一步应怎样调节试探压强使两块等大？',['降低','升高','取两个极值压强的平均'],1,
      '降低蓝线会使曲线高于蓝线的面积更大，有向面积继续增加。','蓝线上移，绿色区域缩小，红色区域扩大。两块等大时，有向面积为零。','两侧宽度一般不同，极值压强的中点不能保证面积相等。'),
    action:'先在 0.600 和 0.700 记录两个外侧交点与有向面积，再移动蓝线，让面积差尽量接近零。每个位置都重新求交点。',
    proof:[
      ['压强相同还不够',String.raw`P(v)=\frac{7.2}{3v-1}-\frac3{v^2}`,'代入约化温度 0.90。每个试探压强下先解 P(v) = P₀，取最左和最右根作为候选液相、气相体积。'],
      ['同温同压下化学势相同',String.raw`A(P_0)=\int_{v_l}^{v_g}[P(v)-P_0]\,{\rm d}v=0`,'沿等温线由摩尔自由能差得到这项条件。计算得 A(0.600) 约 +0.09051，A(0.700) 约 −0.08144。'],
      ['为什么二分法能定位',String.raw`\frac{{\rm d}A}{{\rm d}P_0}=-(v_g-v_l)<0`,'两端被积函数为零，端点移动项消失。随试探压强增加，面积差单调减小。零点约为 0.6470。'],
    ],
    transfer:q('试探压强为 0.660 时，两外侧交点的横向间距约为 1.646。把试探压强降至 0.659，按一阶近似，A 的改变量是多少？',['约 +0.00165','约 −0.00165','约 +0.00061'],0,
      '水平线下降 0.001，原区间内每处的压强差都增大 0.001。两端原本相交，端点移动没有一阶贡献。故 ΔA ≈ 1.646 × 0.001。','先看曲线高于水平线的那一块。水平线下降后，正面积和负面积的绝对值分别怎样变？','把面积增量想成一条很窄的矩形。高度是压强改变量的大小，横向宽度应当用来乘还是除？'),
    watch:'要求先标出两端相平衡条件，阐明中间根只用于分区。蓝线达到平衡后才代表共存平台，回弯段不是实际平衡路径。',
    fallback:'给出 0.600、0.650、0.700 三点及面积差 +0.09051、−0.00520、−0.08144，让学生保留夹住零点的一半区间。',
    revisit:'临界点附近两外根靠近，面积对压强变化不再敏感。让学生用导数讨论有限面积误差对应的压强不确定度。',
  },
  'td-c06-s05':{
    pages:[1,14,17,18,20,29],topic:'加压后普通冰的熔点',lab:melting,
    given:'在普通冰与水的常压共存点附近取 T = 273 K，摩尔熔化潜热为 6.0 kJ/mol，液态减固态的摩尔体积差为 −1.6 cm³/mol。只作局部线性估计。',
    predict:q('给普通冰和水加压 1 MPa，平衡熔点怎样变化？',['升高约 0.073 K','降低约 0.073 K','不变'],1,
      '熔化吸热为正，但液态比普通冰更密，液态与固态的摩尔体积差是负的。','按共存线斜率，压强升高有利于体积较小的液相，平衡熔点略降。','压力会改变两相化学势，体积差不为零时交点温度也移动。'),
    action:'分别加压 1 和 2 MPa。记录普通冰和假想正体积差材料的熔点变化。对照材料只把体积差换成相反数。',
    proof:[
      ['规定相变方向',String.raw`\Delta v=v_l-v_s=-1.6\times10^{-6}\,{\rm m^3/mol}`,'将 1 cm³ 换成 10⁻⁶ m³。熔化从固相到液相，体积差为负，熔化潜热为正。'],
      ['把共存线斜率倒过来',String.raw`\frac{{\rm d}p}{{\rm d}T}=\frac{L_m}{T\Delta v},\quad \frac{{\rm d}T}{{\rm d}p}=\frac{T\Delta v}{L_m}`,'沿相界两相化学势相等。由两相摩尔熵差 Lₘ/T 得到克拉珀龙关系。已知压强增量时使用倒数。'],
      ['只在参考点附近外推',String.raw`\Delta T\simeq\frac{273(-1.6\times10^{-6})}{6000}\times10^6\,{\rm K}`,'每升高 1 MPa，普通冰熔点降低约 0.0728 K。若只翻转体积差的符号，温度变化也随之反号。'],
    ],
    transfer:q('按局部线性近似，要使普通冰的熔点降低约 0.10 K，压强应怎样改变？',['降压约 1.37 MPa','加压约 0.73 MPa','加压约 1.37 MPa'],2,
      '液态的摩尔体积较小，熔化线的斜率为负。想让熔点降低，压强应往哪个方向变？','加压 1 MPa 只让熔点降低约 0.073 K。要降低 0.10 K，加压幅度应比 1 MPa 大还是小？','由 TΔv/Lₘ 得到局部斜率 −0.0728 K/MPa。所需压强增量为 (−0.10)/(−0.0728) MPa，约 +1.37 MPa。'),
    watch:'让学生先写液相减固相，再标出横轴为压强增量。若学生拿饱和蒸气压趋势类比，追问两种相变体积差的符号。',
    fallback:'用一条很短的切线标出每 1 MPa 的温度下降量。把压强轴与温度轴交换，再读斜率单位。',
    revisit:'在相图上沿汽化线检查同一关系。汽化的体积差与潜热均为正，饱和压强随温度升高。',
  },
}
