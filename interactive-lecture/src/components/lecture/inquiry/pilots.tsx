import { arrow, blue, curve, dot, guide, ice, ink, label, line, mint, muted, path, poly, red, ring, rule, teal } from '../teaching/figures/kit'
import type { Lessons, Experiment } from './model'
import { texNumber } from './graphs'

const pressure = (x: number) => 200 - 50*x // kPa at x litres
export const piston: Experiment = {
  check(x) {
    const [u,w,q]=piston.measure(x)
    return 'Q='+texNumber(u)+'+'+texNumber(-w)+'\\simeq '+texNumber(q)+'\\,\\mathrm{J}'
  },
  input: ['末体积', 'L'], range: [2, 3, .01], stops: [2, 2.5, 3],
  outputs: [['ΔU','J'],['外界做功 W','J'],['吸热 Q','J']],
  measure(x) {
    const du = 1.5 * (pressure(x)*x - 200)
    const w = -(100 + pressure(x))*(x-2)/2
    return [du, w, du-w]
  },
  drag: x => 1 + (x-116)/257,
  draw(v, reveal) {
    const x = (n: number) => 116 + (n-1)*257
    const y = (p: number) => 410 - p*2.02
    const p = pressure(v)
    return <>
      {[50,100,150].map(t=><g key={t}>{line(78,y(t),665,y(t),rule,1.4,'6 7')}{label(66,y(t)+8,String(t),muted,23,'end')}</g>)}
      {arrow(78,410,688,410,ink,2.6,15)}{arrow(78,410,78,48,ink,2.6,15)}
      {label(60,33,'p / kPa',ink,23,'start')}{label(682,477,'V / L',ink,23,'end')}
      {[1,1.5,2,2.5,3].map(t=><g key={t}>{line(x(t),410,x(t),418,ink,2)}{label(x(t),446,String(t),muted,24)}</g>)}
      {poly([[x(2),410],[x(2),y(100)],[x(v),y(p)],[x(v),410]],mint)}
      {line(x(1),y(150),x(3),y(50),blue,5)}
      {arrow(x(1.4),y(130),x(1.72),y(114),blue,4,18)}
      {guide(x(2),y(100),x(2),410,teal)}{guide(x(v),y(p),x(v),410,blue)}
      {dot(x(1),y(150))}{dot(x(3),y(50))}{dot(x(2),y(100),8,teal)}
      {label(x(2)-11,y(100)-21,'h',teal,30)}
      {v>2 && dot(x(v),y(p),10,red)}
      {label(647,85, p.toFixed(1)+' kPa', blue,29,'end')}
      {label(647,121, v.toFixed(2)+' L', muted,24,'end')}
      {reveal && v>=2.37 && label((x(2)+x(v))/2,374,'−W',teal,26)}
      {reveal && v===2.5 && label(x(v)+21,y(p)-20,'e',red,30)}
    </>
  },
}

// I(u)/I(0) = [2 J1(u)/u]^2. Series starts at the removable limit.
// The plotted field has |u| < 20 throughout the aperture range.
export function circularField(u:number) {
  let sum = 1, term = 1
  for (let k=1; k<=54; k++) {
    term *= -u*u / (4*k*(k+1))
    sum += term
    if (Math.abs(term) < 1e-16) break
  }
  return sum
}
export function airy(u:number) { return circularField(u)**2 }
export const airyZero = 3.8317059702075125
const gap = airyZero/(20*Math.PI) // mrad, equal to the first minimum at D = 10 mm
export const lens: Experiment = {
  check:d=>'c=\\frac{D}{10\\,\\mathrm{mm}}=\\frac{'+d+'}{10}='+texNumber(d/10),
  input:['圆孔直径 D','mm'], range:[5,16,.1], stops:[6,10,16],
  outputs:[['暗环角半径','mrad'],['角距 / 角半径',''],['中点光强 / I₀','']],
  measure:d=>[airyZero/(2*Math.PI*d),d/10,2*airy(airyZero*d/20)],
  drag:x=>5+(x-88)/544*11,
  draw(d, reveal) {
    const k = 2*Math.PI*d, extent = .158
    const x = (theta: number) => 360 + theta*283/extent
    const left = -gap/2, right = gap/2
    const y = (v:number)=>410-v*182
    const ray = airyZero/k
    const a = (t:number)=>airy((t-left)*k)
    const b = (t:number)=>airy((t-right)*k)
    return <>
      {label(360,37,'两点的角距固定，改变入射孔径',ink,26)}
      {arrow(72,410,676,410,ink,2.5,14)}{arrow(72,410,72,80,ink,2.5,14)}
      {label(20,75,'I / I₀',ink,22,'start')}
      {label(56,y(1)+7,'1',muted,23,'end')}{line(72,y(1),645,y(1),rule,1.5,'7 7')}
      {[-.1,0,.1].map(t=><g key={t}>{line(x(t),410,x(t),417,ink,2)}{label(x(t),445,String(t).replace('-','−'),muted,24)}</g>)}
      {label(688,446,'θ / mrad',ink,22,'end')}
      {[left,right].map(t=><g key={t}>{guide(x(t),127,x(t),410)}{dot(x(t),410,6,ink)}</g>)}
      {arrow(x(left),106,x(right),106,ink,2.5,12)}{arrow(x(right),106,x(left),106,ink,2.5,12)}
      {label(360,88,'Δθ',ink,24)}
      {reveal && <>
        {curve(t=>[x(t),y(a(t)+b(t))],-extent,extent,blue,5,280)}
        {[a,b].map((f,i)=><g key={i}>
          {path(Array.from({length:361},(_,j)=>{const t=(j/180-1)*extent;return (j?'L':'M')+x(t)+' '+y(f(t))}).join(' '),
            i?'#71448d':teal,3.5,'none',i?'3 6':'11 7')}
        </g>)}
        {dot(x(0),y(a(0)+b(0)),6,blue)}
        {dot(x(right),410,5,ink)}
        {ring(x(left+ray),410,11,red,'none',3)}
        {label(104,483,'┄ 左点',teal,22)}{label(239,483,'··· 右点','#71448d',22)}
        {label(385,483,'━ 总光强',blue,22)}{label(584,483,'○ 左点第一暗环',red,22)}
      </>}
      {!reveal && <>
        {[x(left),x(right)].map(cx=><g key={cx}>{ring(cx,256,80,blue,ice,2)}{ring(cx,256,43,blue,'#ffffffbb',2)}{dot(cx,256,12,blue)}</g>)}
        {label(360,370,'点源位置示意',muted,23)}
      </>}
    </>
  },
}

export const pilots: Lessons = {
  'td-c04-s06': {
    pages:[1,14,15,16,28,30], topic:'降温与吸热',
    given:'按经典单原子理想气体模型，1 mol 气体沿直线准静态膨胀。从 h 点的 2 L、100 kPa 出发，走到 2.5 L、75 kPa。只做体积功。',
    predict:{
      question:'气体降温，这半升里它还吸热吗？',
      options:['放热','不传热','吸热'], answer:2,
      reasons:['降温只能说明理想气体内能减少。还要看它向外做了多少功。','要使热量为零，内能的减少量必须恰好等于对外功。比较两组读数。','气体输出 43.75 J，内能只减少了 18.75 J，差额 25 J 由外界传热补足。'],
    },
    action:'沿直线继续膨胀到 3 L、50 kPa。在 2.5 L 和 3 L 分别记录从 h 点算起的累计读数，比较阴影面积和内能减少量。外界对气体做功为正。',
    proof:[
      ['用 pV 判断温度',String.raw`pV=(200x-50x^2)\,\mathrm J`,'令 x 为体积的升数。曲线在 x = 2 取最大值。之后温度降低，ΔU 等于 pV 变化量的 1.5 倍。'],
      ['把有向面积算进去',String.raw`Q=\Delta U-W=-18.75+43.75=25\,\mathrm J`,'从 2 L 到 2.5 L，外界做功 W 为负。梯形面积等于气体对外做功，1 kPa·L 对应 1 J。'],
      ['找吸热停止的位置',String.raw`\frac{\delta Q}{dx}=(500-200x)\,\mathrm J`,'由 dU 加上气体对外功 p dV，得到每一小段的热量。2.5 L 处热流换向。走到 3 L，前后两段热量恰好抵消。'],
    ],
    transfer:{question:'沿直线从 2.8 L、60 kPa 压缩到 2.5 L、75 kPa。气体在这段吸收的热量是多少？',
      options:['+9 J','−9 J','+25 J'],answer:0,
      reasons:['内能增加 1.5 × (187.5 − 168) = 29.25 J，外界做功 67.5 × 0.3 = 20.25 J，故 Q = +9 J。','−9 J 对应反向膨胀。沿同一直线压缩，功和内能变化都换号。','25 J 是从 h 点到 2.5 L 的累计热量。还要减去从 h 点到 2.8 L 的 16 J。']},
    watch:'把 dT = 0 和 δQ = 0 画在两条竖线上。图中累计量都从 2 L 的 h 点算起，换题后请用终点读数减起点读数。区分累计净热量为零与此刻绝热。',
    fallback:'在方格纸标出 (2,100)、(2.5,75)、(2.8,60)、(3,50)。标明起点和终点，用梯形算有向功，再用两端 pV 求内能变化。',
    revisit:'换成刚性双原子理想气体，温度极值仍在 2 L。用 5R/2 代入，检验吸热截止移到 7/3 L。',
    lab:piston,
  },
  sp5: {
    pages:[1,12,14,15,16,21], topic:'角距与衍射斑',
    given:'两颗等亮、互不相干的点光源，角距约 0.061 mrad。用波长 500 nm 的单色光和理想均匀圆孔成像。起初孔径为 6 mm。',
    predict:{question:'只把屏上的像放大两倍，能把这两点分开吗？',
      options:['能，中心间距加倍','不能，光斑也变宽','不能，角距变小'],answer:1,
      reasons:['观察中心距时还要量光斑半径。整体放大使两个长度同时加倍。','同一幅图的两个长度同比例变化。在 6 mm 孔径下，角距只有暗环角半径的约 0.6 倍。','目标的角距由物方几何决定。放大图像不会改变这两个入射方向。']},
    action:'先固定孔径 6 mm，在纸上把两像中心距和暗环半径都画成两倍，比较它们的比值。再把孔径调到 10 mm 和 16 mm，观察第一暗环和另一点中心。I₀ 为各孔径下单点的轴上光强。',
    proof:[
      ['一个点有多宽',String.raw`\theta_0\simeq1.22\,\frac{\lambda}{D}`,'在小角度下，从中央峰量到第一暗环。孔径从 6 mm 增至 10 mm，角半径由约 0.102 mrad 减至 0.061 mrad。'],
      ['把两个点放在同一标尺上',String.raw`c=\frac{\Delta\theta}{\theta_0}\simeq\frac{D\,\Delta\theta}{1.22\lambda}`,'非相干点源的强度相加。取 c = 1 为瑞利判据的临界位置，此时一个峰的中心落在另一个点的第一暗环上。'],
      ['分清放大与分辨',String.raw`\frac{2f\,\Delta\theta}{2f\,\theta_0}=c`,'焦距加倍，像点间距和斑半径同步增加。提高口径可增大 c。总强度随口径连续变化，判据是约定的比较标准。'],
    ],
    transfer:{question:'两等亮、互不相干的点源角距为 0.061 mrad。换用 600 nm 光，按瑞利判据恰可分辨需要多大的圆孔？',
      options:['约 8.3 mm','约 10 mm','约 12 mm'],answer:2,
      reasons:['波长变长会扩大衍射斑，缩小口径会让它更宽。','10 mm 是 500 nm 时的临界口径。现在 λ/D 已改变。','令第一暗环角半径等于两像角距。D ≈ 1.22λ/Δθ = 1.22 × 600 nm / (6.1 × 10⁻⁵) = 12 mm。']},
    watch:'请指出哪一个点的暗环与哪一个点的中心重合。若把双峰刚好消失当成瑞利判据，停在 c = 1 比较中央谷。',
    fallback:'画两份等宽剖面，标出峰和第一零点。用透明纸平移到临界，再把整幅图按同一比例放大。',
    revisit:'给出同一台望远镜，问两颗亮度相差悬殊的星能否照搬等强判据，要求说出光强对比和噪声的影响。',
    lab:lens,
  },
}
