// Figures use the same instrument readings as the slide and the printable board.
// Each key is a stable lesson heading, independent of its position in the deck.
import {coexistence,pressure,trial} from '../public/thermodynamics/coexistence.js'

export function phaseFigures({plot,repeat,gas,box,arrow,label,dot,path,navy,teal,red,blue,grey}) {
  const ice='#e5f2ff',warm='#fff0df',mint='#daf5ec',white='#fff',dim='#eef4f8'
  const title=t=>label(340,49,t,navy,30)
  const note=(t,c=teal)=>label(340,481,t,c,25)
  const dash=(d,c=grey,w=3)=>'<g stroke-dasharray="10 8">'+path(d,c,w)+'</g>'
  const fill=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`
  const shape=(d,c=ice,line=navy,w=4)=>fill(d,c)+path(d,line,w)
  const poly=(f,a,b,n=100)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n).map(x=>x.toFixed(2)).join(' ')).join('L')
  const ring=(x,y,r,c=navy,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`
  const xy=(x,y,theta,r)=>[x+r*Math.cos(theta),y+r*Math.sin(theta)]
  const turn=(x,y,angle,g)=>`<g transform="rotate(${angle} ${x} ${y})">${g}</g>`
  const tile=(x,y,w,h,t,c=navy,bg=white,f=25)=>box(x,y,w,h,bg,c)+label(x+w/2,y+h/2+.34*f,t,c,f)
  const color=[navy,blue,teal,red]
  const table=(caption,heads,rows,foot)=>{
    const w=616/heads.length,h=326/(rows.length+1)
    return title(caption)+[heads,...rows].map((row,i)=>row.map((t,k)=>{
      const x=32+k*w,y=78+h*i,c=color[k]
      const len=Array.from(String(t)).reduce((n,a)=>n+(a.charCodeAt(0)>255?1:.57),0)
      return box(x+1,y+1,w-2,h-2,i?i%2?dim:white:c,white,2)+
        label(x+w/2,y+h/2+8,t,i?c:white,Math.min(26,Math.floor((w-14)/len)))
    }).join('')).join('')+note(foot)
  }
  const pairs=(cap,rows,foot)=>title(cap)+rows.map(([a,b],i)=>{
    const y=92+113*i
    return tile(31,y,260,77,a,blue,ice)+arrow('M304 '+(y+38)+'h57',teal)+tile(379,y,270,77,b,teal,mint)
  }).join('')+note(foot)
  const axes=(x,y)=>arrow('M100 413V93',navy)+arrow('M83 395H612',navy)+label(49,90,y,navy,23)+label(624,434,x,navy,25)
  const span=(x1,x2,y,s,c=navy)=>path(`M${x1} ${y-10}v20m0 -10H${x2}m0 -10v20`,c,3)+label((x1+x2)/2,y+34,s,c,24)
  function latticeSite(n) {
    const x=113+n*225,y=229,r=57,dx=33,dy=-36
    const px=(a,b,c)=>[x+a*r+c*dx/2,y+b*r+c*dy/2]
    let out=''
    for(const a of [-1,1]) {
      out+=path('M'+px(-1,-1,a)+'L'+px(1,-1,a)+'L'+px(1,1,a)+'L'+px(-1,1,a)+'Z',grey,2)
      for(const j of [-1,1])out+=path('M'+px(a,j,-1)+'L'+px(a,j,1),grey,2)
    }
    let count=0
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      if(i*i+j*j+k*k!==[1,3,2][n])continue
      const q=px(i,j,k)
      count++
      out+=path('M'+x+' '+y+'L'+q,teal,3)+dot(...q,blue,8)
    }
    return out+dot(x,y,red,11)+label(x,109,['简单立方','体心立方','面心立方'][n],navy,25)+label(x,376,count+' 个',teal,28)
  }
  function distribution(enclosed) {
    const value=r=>r<.65?0:Math.max(0,1+1.67*Math.cos(6.45*(r-1))*Math.exp(-.91*(r-1)))
    const X=r=>112+478*r/4,Y=g=>398-306*g/3
    return plot([0,4,0,3],[0,1,2,3,4],[0,1,2,3],'距离 / d','g(r)',enclosed?'从中心积分到第一谷底':'第一壳以后逐渐接近均匀值',(f,p,t)=>
      (enclosed?fill('M112 398L'+poly(r=>[X(r),Y(value(r))],0,1.46)+'V398Z',teal,.16)+dash('M'+X(1.46)+' 92V398',red):'')+
      f(()=>1,grey,0,4,3)+f(value,blue)+p(1,value(1),red)+t(2.78,2.43,enclosed?'还须乘 4πnr²':'近邻峰',enclosed?teal:blue)+
      (enclosed?t(2.26,.42,'积分上限',red):t(3,.44,'远处 g ≈ 1',teal)))
  }
  function waiting(t) {
    return title('相同窗口 · t = '+t+' s')+[.1,2].map((tau,i)=>{
      const x=178+i*324,stay=Math.exp(-t/tau)
      return label(x,113,'τ = '+tau+' s',navy,27)+box(x-140,142,280,213,dim,grey)+
        repeat(60,n=>dot(x-112.5+n%10*25,175+Math.floor(n/10)*29.4,n*37%60<Math.round(60*stay)?red:teal,10))+
        label(x,408,'留存 '+(100*stay).toFixed(1)+'%',red,27)
    }).join('')+note('红色为尚未换位的标记，数量取整示意')
  }
  const solid={
  '从雪花的六个方向说起':()=>title('宏观分枝与微观对称')+repeat(6,i=>turn(191,251,i*60,
    path('M191 251V96M191 146l-35 -35M191 146l35 -35M191 188l-50 -47M191 188l50 -47',blue,7)))+
    path('M191 186A65 65 0 0 1 247 218',red,4)+label(245,173,'60°',red,24)+
    repeat(6,i=>{const a=i*Math.PI/3;return path('M'+xy(507,251,a,91)+'L'+xy(507,251,a+Math.PI/3,91),teal,5)+dot(...xy(507,251,a,91),teal,13)})+
    label(191,431,'普通雪晶',blue)+label(506,431,'六角基面',teal)+note('方向有规律，枝杈长度还受生长条件影响'),
  '给五种物态选测量方法':()=>table('怎样区分五种物态',['样品','可改变的量','观察结果'],[['稀薄气体','压强','体积明显变化'],['普通液体','容器形状','流动并贴壁'],['固体','小剪切力','保持有限形变'],['等离子体','外电场','带电粒子响应'],['超密物质','极高密度','量子统计效应']],'物态还可按内部结构进一步区分'),
  '取同样大小的一小块来数粒子':()=>title('同一小块空间，改变数密度')+box(31,111,286,286,white,blue)+dot(174,254,blue,9)+box(361,111,286,286,ice,teal)+repeat(100,i=>dot(382+i%10*27,132+Math.floor(i/10)*27,teal,9))+note('三维数密度增至千倍，间距约减为十分之一'),
  '从称重结果估算水分子的间距':()=>title('水分子的长度标尺')+pairsCube()+note('平均间距是体积开立方的结果'),
  '从近邻看到远处':()=>distribution(false),
  '第一近邻究竟有几个':()=>distribution(true),
  '算例　从四层计数求配位数':()=>table('第一壳内的四格计数',['分箱','本层平均数','累计'],[['1','0','0'],['2','2.1','2.1'],['3','3.4','5.5'],['4','0.5','6.0']],'已给每层计数，直接相加到谷底'),
  '晶粒里的重复单元':()=>title('沿两个基矢寻找等价格点')+repeat(35,j=>dot(142+j%7*66-Math.floor(j/7)*15,138+Math.floor(j/7)*67,blue,10))+
    arrow('M178 272h66',red)+arrow('M178 272l15 -67',teal)+label(212,312,'a',red)+label(151,228,'b',teal)+note('取整数步，落在等价位置'),
  '沿晶轴和面对角线各走一步':()=>title('立方晶格的一个晶面')+repeat(9,i=>dot(206+134*(i%3),131+134*Math.floor(i/3),i===4?red:blue,14))+
    arrow('M340 265H454',teal)+arrow('M340 265L458 147',red)+label(409,310,'a',teal)+label(361,186,'√2 a',red)+note('面外还有上、下两个轴向近邻'),
  '实验　用球壳逐层找近邻':()=>title('第一配位壳 · 中心用红色表示')+repeat(3,latticeSite)+note('最近距离依次为 a、√3 a/2、a/√2'),
  '随机取向怎样掩盖方向差异':()=>plot([0,90,0,5],[0,30,60,90],[0,1,2,3,4,5],'晶轴夹角 / °','κ / κ⊥','示例　轴向导热是横向的 4 倍',(f,p,t)=>f(x=>1+3*Math.cos(x*Math.PI/180)**2)+f(()=>2,teal)+t(61,3.55,'不同取向',blue)+t(26,1.45,'三维平均',teal)),
  '加热时再找一种证据':()=>title('同样加热，观察温度变化')+axes('Q','T')+path('M120 363L259 262H454L581 105',blue)+path('M120 363Q330 149 577 139',red)+label(362,311,'纯晶体熔化',blue)+label(371,121,'玻璃软化',red)+note('玻璃软化区的位置受升温速率影响'),
  '给邻居换位计时':()=>title('振动与换位的两个尺度')+axes('位置','能量')+path('M110 125Q211 580 349 157Q483 580 591 125',navy)+
    dash('M185 156H431')+dash('M192 339H368')+arrow('M303 332V165',red)+label(257,224,'Eᵈ',red)+dot(207,327,blue,13)+arrow('M174 287H252',blue)+
    arrow('M248 261Q351 32 456 259',teal)+label(464,112,'越过势垒',teal)+note('阱内振动多次，才有一次成功跳跃'),
  '推导　一次跳跃要等几轮':()=>title('数到第一次越过势垒为止')+repeat(5,i=>{const x=88+i*124;return dot(x,219,i===4?mint:ice,48)+ring(x,219,48,i===4?teal:blue)+
    label(x,228,i===4?'成功':'等待',i===4?teal:blue,25)+label(x,131,'第 '+(i+1)+' 轮',navy,22)+(i<4?label(x,332,'1 − q',blue):label(x,332,'q',teal))})+note('恰好第五轮成功的概率为 (1 − q)⁴ q'),
  '由等待时间推到留存曲线':()=>plot([0,4,0,1],[0,1,2,3,4],[0,.5,1],'t / τ','S(t)','第一次换位以前的留存率',(f,p,t)=>f(x=>Math.exp(-x))+f(()=>1/Math.E,teal)+p(1,1/Math.E,red)+t(2.51,.79,'t = τ 时留存 1/e',teal)),
  '算例　怎样用两次测量估计能垒':()=>plot([2.6,3.5,0,1.5],[2.6,2.9,3.2,3.5],[0,.5,1,1.5],'1000 K / T','ln(τ/2ps)','由两次测量求能垒 · 对数轴',(f,p,t)=>f(x=>2.495*(x-1000/360),blue,1000/360,1000/300)+p(1000/360,0)+p(1000/300,Math.log(4))+t(2.9,1.25,'低温等待更久',blue)),
  '实验　跟踪第一批邻居':()=>waiting(.1),
  '从剪切松弛到黏度':()=>plot([0,.2,0,50],[0,.05,.1,.15,.2],[0,10,20,30,40,50],'时间 / s','G / Pa','松弛模量下的面积给出黏度',(f,p,t)=>fill('M112 398L'+poly(x=>[112+478*x,398-306*Math.exp(-5*x)],0,1)+'V398Z',teal,.19)+f(x=>50*Math.exp(-x/.04),teal)+t(.123,29,'η = 2 Pa·s',teal)),
  '把快照变成轨迹':()=>title('先从每条轨迹扣除整体漂移')+repeat(3,i=>{const y=132+i*112;return arrow('M65 '+y+'h168',navy)+path('M249 '+y+['l81 -26 61 50 42 -41 123 22','l34 41 73 -53 94 14 115 -26','l71 -23 52 47 88 -38 95 12'][i],blue)+dot(249,y,red,8)})+note('深色箭头相同，蓝线表示各粒子相对运动'),
  '推导　从一次跳跃到三维扩散':()=>title('展开位移矢量的平方')+arrow('M96 346L262 169',blue)+arrow('M262 169L565 246',blue)+arrow('M96 346L565 246',red)+
    label(142,208,'第一步',blue)+label(440,151,'第二步',blue)+label(398,345,'合位移',red)+note('方向独立且均值为零，交叉项平均消失'),
  '比较升温后的扩散与黏度':()=>table('同一步长下的温度比较',['温度','等待时间','D / (nm²/ps)'],[['300 K','8 ps','0.001875'],['360 K','2 ps','0.007500'],['比值','1/4','4']],'步长取 0.30 nm，D = ℓ²/(6τ)'),
  '不要把短时斜率误认作扩散系数':()=>title('怎样选取长期扩散区')+axes('ln t','ln M')+path('M121 376L231 185Q246 162 266 164H378Q404 164 426 143L532 71',blue)+label(162,169,'弹道',red)+label(317,220,'近邻受困',teal)+label(491,210,'扩散',blue)+note('双对数斜率依次约为 2、0、1'),
  '热从哪里传过去':()=>pairs('三种不同的测量',[['稳态热流率','导热系数 κ'],['升温所需热量','定压比热容 cₚ'],['温度变化的传播','热扩散率 κ / (ρcₚ)']],'测量液体导热时要检查有无对流'),
  '回看　给两张近邻图补一次测量':()=>table('两份样品都有近邻峰',['观测量','样品甲','样品乙'],[['短时位移','受限','受限'],['长期位移','线性增长','仍在平台'],['留存比例','明显下降','接近一'],['需要复查','有无漂移','观察是否够长']],'乙的弛豫时间可能长于本次录像'),
  }
  function pairsCube(){
    return shape('M101 155L178 95H466L389 155Z',ice)+shape('M389 155L466 95V330L389 398Z',mint)+box(101,155,288,243,dim,navy,0)+
      repeat(33,i=>dot(132+45*(i%6),178+39*Math.floor(i/6),blue,9))+
      label(547,209,'1 nm³',teal,27)+label(550,268,'约 33 个',navy,25)+label(550,312,'水分子',navy,25)
  }


  function menisci(){
    return title('开口管下端 · 从下方气体看')+[2,2.98,4].map((length,i)=>{
      const x=122+i*218,y=112+50*length
      const arc='M'+(x-57)+' 112a57 57 0 0 0 114 0V'+y+'q-57 '+((i-1)*45)+' -114 0Z'
      return shape(arc,ice,blue)+path('M'+(x-57)+' 88V'+y+'m114 0V88',navy,7)+
        label(x,360,length+' cm',navy,26)+label(x,410,['凹　−96 Pa','平　0 Pa','凸　+100 Pa'][i],color[i+1],26)
    }).join('')+note('内径 1 mm，上端完全润湿，下缘钉扎')
  }
  const capTube=()=>path('M214 85V382M418 85V382',navy,7)+
    shape('M217 145Q316 260 415 145V338H217Z',ice,blue,3)+fill('M64 335H605V415H64Z',ice)+path('M64 335H217M415 335H605',blue,4)+
    path('M61 299V415H608V299',navy,6)
  const surfaces={
  '为什么表层的分子不一样':()=>title('穿过表面层的数密度')+
    repeat(67,i=>dot(71+i%8*27+(i%2?4:-4),375-27*Math.floor(i/8),blue,9))+
    gas(65,84,225,53,4)+dash('M38 146H630M38 190H630')+
    arrow('M353 393V85',navy)+arrow('M338 370H640',navy)+
    path('M379 97V137C379 197 583 137 583 194V370',teal,5)+
    label(315,105,'z')+label(615,410,'n(z)')+label(467,119,'气相',teal)+label(475,286,'液相',blue)+note('放大界面，密度在有限厚度内连续过渡'),
  '在液面上剪一条想象的缝':()=>title('沿切线且垂直于截线')+box(58,114,564,276,ice,blue)+
    dash('M340 115V390',navy,5)+repeat(3,i=>arrow('M328 '+(172+81*i)+'h-122',teal)+arrow('M352 '+(172+81*i)+'h122',red))+
    label(174,286,'σ dl',teal)+label(501,286,'σ dl',red)+label(340,433,'截线长 l',navy,26)+note('左右两部分对彼此的拉力等大反向'),
  '恒温拉膜需要交换热量吗':()=>title('恒温拉膜时的能量交换')+tile(200,183,280,135,'液膜  ΔU',navy,ice,33)+
    tile(230,78,220,61,'恒温热源',red,warm)+arrow('M340 141V181',red)+label(439,172,'T ΔS',red,25)+
    arrow('M53 250H196',teal)+label(115,207,'σ ΔA',teal,28)+label(118,298,'外功',teal,25)+
    label(340,403,'ΔU = T ΔS + σ ΔA',navy,33)+note('定温定容，可逆拉伸时 ΔF = σ ΔA'),
  '从温度效应看表面内能':()=>plot([260,340,63,81],[260,280,300,320,340],[63,69,75,81],'T / K','mN/m','斜率给出单位面积表面熵',(f,p,t)=>f(x=>72-.15*(x-300))+p(300,72,red)+t(287,66,'斜率 −0.15 mN/(m·K)',teal)+t(315,77,'300 K 时',red)),
  '推导　怎样把拉力换成表面张力':()=>title('位移 1 cm，前后两面同时增加')+
    box(83,114,354,247,ice,blue,1)+box(437,114,91,247,mint,teal,0)+path('M589 114H83V361H589',navy,9)+dash('M437 114V361')+
    path('M528 92V383',red,12)+arrow('M535 238H634',red)+label(591,199,'F',red)+
    label(250,249,'l = 5 cm',blue)+span(437,528,398,'Δx',teal)+note('每面增加 5 cm²，两面共增加 10 cm²'),
  '实验　同时读弹簧和面积尺':()=>plot([0,2.5,0,4],[0,.5,1,1.5,2,2.5],[0,1,2,3,4],'Δx / cm','mN','恒力下的功等于矩形面积',(f,p,t)=>fill('M112 398V168.5H494.4V398Z',teal,.18)+f(()=>3,teal)+p(1,3,blue)+p(2,3,red)+t(1,1.3,'60 μJ',teal)+t(1,3.47,'3.0 mN',teal)),
  '算例　八滴水合成一滴':()=>title('总体积相同，界面面积减半')+repeat(8,i=>dot(76+i%4*68,187+Math.floor(i/4)*95,ice,31)+ring(76+i%4*68,187+Math.floor(i/4)*95,31,blue))+
    arrow('M321 233H425',teal)+dot(526,233,mint,62)+ring(526,233,62,teal)+label(171,387,'8 × 4πR²',blue)+label(525,387,'4π(2R)²',teal)+note('半径 1 mm 的水滴合并，释放约 3.67 μJ'),
  '一个球面，两种做功':()=>title('沿法线给液滴一个微小位移')+
    dot(324,260,mint,157)+dot(324,260,ice,120)+ring(324,260,120,blue)+ring(324,260,157,teal)+
    repeat(8,i=>turn(324,260,i*45,arrow('M324 135V102',red)))+dot(324,260,navy,6)+
    path('M324 260H444',navy,3)+label(380,241,'R')+label(509,140,'dR',red)+note('压差做功 Δp dV，界面自由能增加 σ dA'),
  '压差的符号由哪一侧决定':()=>title('规定由内向外为正')+shape('M65 393V82A376 376 0 0 1 432 393Z',ice,blue,4)+
    arrow('M231 252L361 157',teal)+arrow('M537 96L393 201',red)+
    label(215,222,'内压',teal)+label(551,165,'外压',red)+label(202,341,'液体',blue)+label(538,341,'气体',navy)+note('同一次向外位移，内压做正功，外压做负功'),
  '半球投影面积的积分细节':()=>title('把纬圈窄带投影到赤道面')+shape('M117 346A198 198 0 0 1 513 346Z',ice,blue)+
    dash('M315 346V87M453 204V346')+path('M315 346L455 206',navy,4)+path('M315 261A85 85 0 0 1 375 286',red)+
    path('M172 209Q310 242 458 209',teal,11)+arrow('M455 206L541 120',red)+arrow('M455 206V85',teal)+
    label(360,248,'α',red,26)+label(553,221,'dF',red)+label(402,108,'dFz',teal,26)+span(315,455,377,'R sin α')+note('竖直分量带有一个额外的 cos α'),
  '小气泡和肥皂泡':()=>title('同样半径 1 mm 的气泡')+box(37,95,282,287,ice,blue)+dot(178,238,white,93)+ring(178,238,93,blue)+
    ring(505,238,93,teal)+ring(505,238,104,teal)+label(178,247,'60 Pa',blue)+label(505,247,'120 Pa',teal)+
    label(178,424,'液内气泡',blue,26)+label(505,424,'肥皂泡',teal,26)+note('薄膜有内外两个界面，取 σ = 30 mN/m'),
  '从内表面穿到外表面':()=>title('薄膜中两次压降依次相加')+ring(252,243,155,teal,5)+dot(252,243,ice,152)+dot(252,243,white,117)+ring(252,243,117,blue,5)+
    arrow('M255 243H527',red)+dot(252,243,navy,8)+dot(388,243,blue,8)+dot(483,243,teal,8)+
    label(246,210,'pᵢ')+label(408,205,'p膜',blue,25)+label(496,209,'p外',teal,25)+label(533,337,'外界',teal)+note('薄膜厚度已放大，内外曲率半径略有差别'),
  '实验　换界面还是换半径':()=>plot([.5,3,0,250],[.5,1,1.5,2,2.5,3],[0,50,100,150,200,250],'R / mm','Δp / Pa','压差相等时，肥皂泡半径加倍',(f,p,t)=>f(x=>60/x)+f(x=>120/x,red)+f(()=>60,teal,1,2,3)+p(1,60)+p(2,60)+t(1.8,174,'双界面',red)+t(2.48,93,'单界面',blue)),
  '从球面推广到柱面':()=>title('在互相垂直的方向上量曲率')+shape('M137 139H532V326H137Z',ice,blue)+
    '<ellipse cx="137" cy="232.5" rx="58" ry="93.5" fill="#e5f2ff" stroke="'+blue+'" stroke-width="5"/>'+
    path('M532 139A58 93.5 0 0 1 532 326',blue)+path('M137 232V139',red)+dot(137,232,red,6)+label(105,192,'R',red,25)+
    arrow('M249 224H514',teal)+label(376,193,'轴向平直',teal)+label(338,406,'圆周方向 1/R，轴向 0',navy,27)+note('柱面的附加压强只有球面的一半'),
  '推导　小曲面上的两对边':()=>title('先取一对边看法向分力')+path('M140 238Q340 88 540 238',blue,8)+
    arrow('M140 238L53 303',teal)+arrow('M540 238L627 303',teal)+
    dash('M140 238L290 438M540 238L390 438')+arrow('M340 167V322',red)+label(416,239,'合力',red,25)+
    label(103,213,'σ b',teal)+label(577,213,'σ b',teal)+label(340,129,'弧长 a',blue,25)+
    label(340,407,'dφ₁',navy,25)+note('对另一对边互换 a、b，再把两个贡献相加'),
  '弯曲一定意味着压差吗':()=>title('两圆环间的肥皂膜')+repeat(11,i=>{
    const y=107+i*28,r=68*Math.cosh((y-247)/83)
    return '<ellipse cx="340" cy="'+y+'" rx="'+r+'" ry="'+r*.18+'" fill="none" stroke="'+(i===5?red:i%10?grey:navy)+'" stroke-width="'+(i%5?2:5)+'"/>'
  })+repeat(2,i=>path('M'+poly(y=>[340+(i?1:-1)*68*Math.cosh((y-247)/83),y],107,387),teal,5))+
    label(179,249,'母线',teal,27)+label(497,249,'腰圆',red,27)+note('腰部两个主曲率大小相等、符号相反'),

  '从哪一边量接触角':()=>title('从固壁转到切线，扇形留在液体内')+
    repeat(3,i=>{
      const x=64+214*i,a=[60,90,120][i]*Math.PI/180,y=306,r=52
      const line='M'+x+' '+y+'L'+xy(x,y,-a,125)
      return shape(line+'H'+(x+132)+'V306Z',ice,white,1)+path('M'+(x-35)+' 306h209',navy,5)+path(line,blue)+
        path('M'+(x+r)+' '+y+'A52 52 0 0 0 '+xy(x,y,-a,r),red,5)+
        label(x+89,269,'液',blue,23)+label(x+50,375,[60,90,120][i]+'°',red,30)+label(x+50,123,['上升','等高','下降'][i],teal,27)
    })+note('同样的接触角也可在竖直管壁上测量'),
  '推导　接触角的余弦从哪里来':()=>title('把三相接触线向右移动 dx')+
    shape('M72 104H229L407 322H72Z',ice,white,1)+path('M55 322H629',navy,7)+path('M229 104L407 322',blue,6)+
    dash('M229 104L490 322',teal)+arrow('M407 321L322 217',blue)+arrow('M407 322H175',teal)+arrow('M407 322H601',red)+
    label(339,181,'σ',blue)+label(210,291,'σ固液',teal,26)+label(557,291,'σ固气',red,26)+
    path('M341 322A66 66 0 0 1 365 271',navy,4)+label(308,284,'θ',navy,24)+span(407,490,369,'dx')+note('固液面积增加 l dx，固气面积减少相同的量'),
  '用三种界面能预测润湿':()=>plot([-80,80,0,180],[-73,-36.5,0,36.5,73],[0,60,90,120,180],'界面能差 / (mJ/m²)','θ / °','部分润湿 · σ = 73 mN/m',(f,p,t)=>f(x=>Math.acos(x/73)*180/Math.PI,blue,-73,73)+p(36.5,60)+p(0,90,red)+t(32,128,'36.5 → 60°',teal)+t(-39,42,'差值为负',blue)),
  '同一滴水为何有两个角':()=>title('钉扎阶段，底边保持不变')+
    shape('M123 338Q340 -141 557 338Z',ice,blue,5)+shape('M123 338Q340 159 557 338Z',mint,teal,5)+
    path('M62 338H618',navy)+label(340,196,'前进角',blue)+label(340,305,'后退角',teal)+
    dot(123,338,red,9)+dot(557,338,red,9)+span(123,557,371,'相同的润湿底面')+note('加液与抽液时，接触线在不同角度开始移动'),
  '弯月面下方的压强':()=>title('球冠近似 · 管半径与曲率半径')+
    shape('M168 208A196 196 0 0 0 512 208V399H168Z',ice,blue)+path('M168 102V400M512 102V400',navy,7)+
    path('M168 208L340 114V302',red,4)+dash('M340 114H512')+dot(340,114,red,7)+
    path('M168 208l49 89',teal,5)+path('M168 276A68 68 0 0 0 201 268',teal,4)+label(197,315,'θ',teal)+
    label(225,147,'R',red)+label(419,104,'r',navy)+label(403,230,'气',grey)+label(340,367,'液',blue)+note('R cos θ = r，曲率中心在气体一侧'),
  '把管内外的压强沿路写全':()=>title('以同一平液面为起点')+capTube()+dash('M65 202H598')+
    arrow('M134 332V202',teal)+arrow('M316 335V213',blue)+label(134,172,'气柱',teal,26)+label(368,304,'液柱',blue,26)+
    label(488,376,'p₀',navy)+path('M535 202V335M523 202h24M523 335h24',navy,3)+label(572,280,'h')+note('压降相减，留下 (ρ液 − ρ气) g h'),
  '把力法和压强法放在一起':()=>title('同一段液柱的竖直平衡')+capTube()+arrow('M213 149V71',teal)+arrow('M418 149V71',teal)+
    arrow('M316 238V378',red)+label(145,111,'σ dl',teal,26)+label(487,111,'σ dl',teal,26)+label(515,285,'有效重力',red,26)+
    note('圆周拉力的竖直合力除以管截面积，得到压差'),
  '用两根管核对':()=>plot([.25,1.5,0,65],[.25,.5,.75,1,1.25,1.5],[0,15,30,45,60],'r / mm','h / mm','完全润湿时，半径与高度成反比',(f,p,t)=>f(x=>14.898/x)+p(.5,29.796)+p(1,14.898,red)+t(.94,40,'0.50 mm → 29.8 mm',teal)+t(1,24,'1.00 mm → 14.9 mm',red)),
  '算例　毛巾的孔道越细越好吗':()=>plot([0,2,0,5],[0,.5,1,1.5,2],[0,1,2,3,4,5],'相对时间','h² 比值','早期黏性流动，忽略重力与惯性',(f,p,t)=>f(x=>2*x,blue)+f(x=>x,teal)+t(.74,3.1,'粗管 2r',blue)+t(1.67,.8,'细管 r',teal)),
  '实验反演　由一组高度求表面张力':()=>table('θ = 60° · 从测量反推 σ',['r / mm','h / mm','rh / mm²','σ / (mN/m)'],[['0.50','14.9','7.45','73.0'],['1.00','7.45','7.45','73.0']],'半径与高度可交叉核对，接触角须独立测量'),
  '为什么直角附近不宜测张力':()=>plot([0,87,0,25],[0,30,45,60,85],[0,5,10,15,20,25],'θ / °','误差 %','角度读数偏差 1° 的一阶估计',(f,p,t)=>f(x=>Math.tan(Math.PI*x/180)*Math.PI/1.8,red)+p(60,3.02)+p(85,19.95,red)+t(57,19.6,'85° 时约 20%',red)+t(34,6.2,'60° 时约 3%',teal)),
  '多粗的管还能用球冠近似':()=>plot([0,3.5,0,1.6],[0,.5,1,2,2.73,3.5],[0,.4,.8,1,1.6],'r / mm','Bo','重力与曲率作用的相对大小',(f,p,t)=>f(x=>9.8*x*x/73)+f(()=>1,red)+p(2.73,1,red)+p(.5,.034)+p(1,.134)+t(1.17,1.22,'毛细长度 2.73 mm',red)+t(.98,.49,'小管径',teal)),
  '两端开口的水柱　先画压强路径':()=>title('内径 1 mm，取外界为压强零点')+
    shape('M117 121A69 69 0 0 0 255 121V379Q186 408 117 379Z',ice,blue)+path('M117 87V379M255 87V379',navy,7)+
    arrow('M186 92V218',red)+arrow('M186 235V363',teal)+
    label(430,114,'上方大气  0 Pa')+label(430,208,'上端液体  −292 Pa',red,26)+label(430,292,'沿水柱增加 ρgL',teal,26)+
    label(430,391,'下端  ρgL − 292 Pa',blue,26)+note('先过上端液面，再向下走过长度 L'),
  '短柱和长柱的下端朝哪边弯':menisci,
  '实验　上下两个液面分别测压':()=>plot([0,6.5,-320,350],[0,1,2,3,4,5,6],[-292,-150,0,150,292],'L / cm','Pa','下端表压随柱长线性增加',(f,p,t)=>f(()=>0,grey)+f(()=>292,red)+f(x=>98*x-292,blue,0,584/98)+p(2,-96)+p(4,100)+p(292/98,0,red)+t(1.9,177,'平面条件 2.98 cm',teal)+t(4.92,-187,'压差为正时下凸',blue)),
  '回到一块湿布和一只气泡':()=>table('将一个实验量加倍',['装置','保持不变','改变','读数'],[['双面薄膜','σ','杆长 ×2','拉力 ×2'],['单个气泡','σ','半径 ×2','压差 ÷2'],['毛细管','θ、σ','管径 ×2','高度 ÷2']],'每次比较，只改变一个独立量'),
  }


  const dewdrop=(x,y,r)=>shape(`M${x} ${y-r*1.38}c${-r*.36} ${r*.72} ${-r} ${r} ${-r} ${r*1.48}a${r} ${r} 0 0 0 ${r*2} 0c0 ${-r*.48} ${-r*.61} ${-r*.8} ${-r} ${-r*1.48}Z`,ice,blue,3)
  const vapor={
  '水和冰算几种物质、几个相':()=>title('同一种物质的三种相')+box(109,95,390,313,dim,navy)+gas(133,101,345,101,14)+
    box(113,223,382,181,'#a6ddfc',blue,2)+turn(233,272,-6,box(172,211,122,122,white,teal,2)+repeat(16,i=>dot(190+i%4*28,229+Math.floor(i/4)*28,teal,7)))+
    path('M415 141H533M272 267H533M423 340H533',navy,3)+label(587,152,'蒸气',navy,28)+label(587,276,'冰',teal)+label(587,349,'水',blue)+note('组分数 1，相数 3，处在三相共存条件'),
  '从分子碰壁数估计返回通量':()=>title('到达表面以后，还有一次选择')+
    fill('M49 269H630V404H49Z',ice)+path('M49 269H630',blue,6)+
    arrow('M76 103L191 269',teal)+arrow('M191 269L230 359',teal)+arrow('M297 103L412 269',red)+arrow('M412 269L527 103',red)+
    dot(191,269,teal,9)+dot(412,269,red,9)+
    label(211,125,'入射',navy)+label(118,351,'凝结',teal)+label(550,205,'反射',red)+label(462,356,'返回液相 J',blue,26)+note('每秒每单位面积，真正进入液体的占比为 α'),
  '先问杯里还剩多少液体':()=>title('20 ℃ · 气相体积约 1 L')+repeat(2,i=>{
    const x=60+i*321
    return box(x,105,239,258,dim,navy)+gas(x+21,124,191,186,i?31:18)+(i?box(x+4,318,231,41,ice,blue,3):'')+
      label(x+120,405,i?'注水 30 mg':'注水 10 mg',navy,28)+label(x+120,450,i?'剩液 12.7 mg':'全部蒸发',i?teal:blue,25)
  }),
  '密闭容器中还能画出一段平台':()=>plot([0,35,0,3],[0,10,17.3,25,30,35],[0,1,2,2.34,3],'加入的水 / mg','kPa','等温加水，剩液出现后分压不再升高',(f,p,t)=>f(m=>2.34*m/17.3,blue,0,17.3)+f(()=>2.34,teal,17.3,35)+p(17.3,2.34,red)+p(30,2.34,teal)+t(9,2.63,'饱和点',red)+t(23,1.26,'液汽共存',teal)+t(11,.49,'仅蒸气',blue)),
  '一滴水蒸发能带走多少热量':()=>title('1 g 水汽化，热量从哪里来')+box(115,223,327,180,ice,blue)+path('M112 152V406H445V152',navy,6)+
    repeat(3,i=>arrow('M'+(180+i*99)+' 208v-93',red))+label(281,289,'剩余 100 g',blue)+label(281,355,'约降 5.7 K',teal)+
    label(521,111,'带走热量',red,26)+label(523,153,'2.4 kJ',red,27)+arrow('M623 303H458',teal)+label(540,267,'环境补热',teal,26)+note('绝热估算忽略补热和杯子的热容'),
  '实验　把两块板调到露点两侧':()=>title('同一团空气 · 露点 19 ℃')+repeat(2,i=>{
    const x=47+i*322
    return box(x,137,263,192,i?warm:ice,i?red:blue)+
      (i?'':repeat(10,j=>dewdrop(x+36+46*(j%5),195+Math.floor(j/5)*73+(j%3)*10,12+(j*3)%8)))+
      label(x+132,104,i?'乙板 21 ℃':'甲板 17 ℃',i?red:blue,28)+label(x+132,392,i?'高 2 K':'低 2 K',i?red:blue,29)
  })+note('交换两板温度，再观察水滴出现的位置'),
  '给露点判断加上误差范围':()=>title('用区间判断是否跨过露点')+
    path('M95 377H597',navy,4)+dash('M346 93V377',red)+
    repeat(7,i=>path('M'+(106+80*i)+' 367v20',grey,3)+label(106+80*i,419,i-3,navy,23))+
    [-2,-.2,2].map((delta,i)=>{
      const x=346+80*delta,y=152+88*i
      return path(`M${x-64} ${y-13}v26m0 -13h128m0 -13v26`,color[i+1],5)+dot(x,y,color[i+1],9)+
        label(x,y-27,['低于露点','区间跨零','高于露点'][i],color[i+1],24)
    }).join('')+note('板温减露点 / K，最坏情况下误差为 ±0.8 K'),
  '为什么要比较两相的摩尔自由能':()=>title('固定温度、压强，转移少量物质')+tile(54,146,192,198,'液相 gₗ',blue,ice,30)+tile(435,146,192,198,'气相 gᵥ',teal,mint,30)+
    arrow('M251 216H429',teal)+arrow('M429 282H251',blue)+label(340,179,'汽化',teal,25)+label(340,330,'凝结',blue,25)+label(340,409,'dG = (gᵥ − gₗ) dνᵥ')+note('两种方向都不能降低 G 时，两个摩尔值相等'),
  '推导　平面平衡怎样移到小液滴':()=>plot([1,3,0,1.2],[1,1.5,2,2.5,3],[0,.3,.6,.9,1.2],'p / p₀','Δg / RT','等温增压 · 从平面饱和态出发',(f,p,t)=>f(x=>Math.log(x),teal)+f(x=>.04*(x-1),blue)+p(1,0,red)+t(1.77,.9,'蒸气  ln(p/p₀)',teal)+t(2.19,.22,'液体斜率放大示意',blue)),
  '把曲率的两项压强改变量分开':()=>title('始末点之间的两段压强差')+
    tile(38,169,143,134,'p₀',navy,dim,33)+tile(267,169,143,134,'p',teal,mint,33)+tile(497,169,143,134,'pₗ',blue,ice,33)+
    arrow('M184 235H264',teal)+arrow('M414 235H493',blue)+label(225,140,'p − p₀',teal)+label(455,140,'2σ/r',blue)+
    label(109,345,'平界面',navy,25)+label(338,345,'滴外蒸气',teal,25)+label(567,345,'滴内液体',blue,25)+note('液体体积很小，仍要先写全两项再作近似'),
  '为什么小液滴容易消失':()=>title('同样的蒸气压，凝结方向会反转')+box(53,277,240,108,ice,blue,1)+dot(504,270,ice,90)+ring(504,270,90,blue)+
    repeat(3,i=>arrow('M'+(108+i*66)+' 138V269',teal))+repeat(3,i=>turn(504,270,(i-1)*55,arrow('M504 177V87',red)))+
    label(172,334,'平液面',blue)+label(503,278,'小液滴',blue,24)+label(172,420,'净凝结',teal,26)+label(503,420,'净蒸发',red,26)+note('环境分压介于两个饱和压之间'),
  '复证　用液面高度推曲率效应':()=>title('用气柱和凹液面再算一次')+capTube()+arrow('M146 327V205',red)+label(143,174,'p(h)',red,26)+label(142,389,'p₀',blue,26)+
    arrow('M317 332V216',teal)+path('M482 202H523V335H482',navy,3)+label(570,272,'h')+note('凹面上方的饱和压低于槽中平液面上方'),
  '在同一团蒸气里放入两颗液滴':()=>plot([30,220,1,1.04],[30,50,105,150,200],[1,1.01,1.02,1.03,1.04],'r / nm','p / p₀','过饱和度 1% 的两颗胚滴',(f,p,t)=>f(r=>Math.exp(1.04/r))+f(()=>1.01,teal)+p(50,Math.exp(1.04/50),red)+p(200,Math.exp(1.04/200))+p(104.52,1.01,navy)+t(88,1.027,'小滴缩小',red)+t(170,1.016,'大滴长大',teal)+t(101,1.003,'临界半径',navy)),
  '新相从哪里长出来':()=>plot([0,1.7,-10,10],[0,.5,1,1.5],[-10,-5,0,5,10],'r / r*','相对功','形成新界面的代价与体积收益',(f,p,t)=>f(x=>3*x*x,red)+f(x=>-2*x*x*x,teal)+f(x=>3*x*x-2*x*x*x,blue)+p(1,1,blue)+t(.71,5,'面积项',red)+t(.67,-5.4,'体积项',teal)+t(1.38,1.8,'总功',blue)),
  '把体积收益写成过饱和度':()=>plot([.5,3,0,225],[.5,1,1.5,2,2.5,3],[0,50,100,150,200],'(S − 1) × 100%','r*/ nm','过饱和程度越高，临界半径越小',(f,p,t)=>f(x=>1.039/Math.log1p(x/100))+p(1,104.42)+p(2,52.47,red)+t(1.76,140,'1% 时约 105 nm',teal)+t(2.32,80,'2% 时约 52 nm',red)),
  '实验　试着把胚滴放在峰顶':()=>plot([0,1.6,-.6,1.3],[0,.5,1,1.5],[-.5,0,.5,1],'r / r*','相对功','峰顶在 1，第二个零点在 1.5',(f,p,t)=>f(()=>0,grey)+f(x=>3*x*x-2*x*x*x)+p(1,1,red)+p(1.5,0,teal)+arrow('M337 207l-69 69',teal)+arrow('M480 208l56 85',red)+t(.34,.93,'缩小',teal)+t(1.38,.98,'长大',red)),
  '为什么成核先出现在边角':()=>title('均匀成核与壁面成核')+dot(171,230,ice,116)+ring(171,230,116,blue)+shape('M391 288A132 132 0 0 1 620 288Z',mint,teal)+path('M347 288H652',navy,9)+
    label(171,238,'整球',blue)+label(505,209,'球冠',teal)+label(171,404,'体内成核',blue)+label(504,404,'壁面成核',teal)+note('同一曲率半径，润湿的壁面可降低成核功'),
  '推导　平壁上的核省掉多少代价':()=>title('在平壁上截取一块球冠')+ring(330,278,168,grey,3)+
    shape('M184.51 194A168 168 0 0 1 475.49 194Z',ice,blue)+path('M51 194H628',navy,6)+
    dot(330,278,red,7)+path('M330 278L184.51 194',red,4)+path('M184.51 194L234.51 107.4',teal,5)+
    path('M236 194A51.5 51.5 0 0 0 210.25 149.4',teal,4)+label(265,173,'θ',teal)+label(237,271,'r',red)+
    label(513,152,'气液面',blue,25)+label(524,237,'固壁',navy,25)+label(330,379,'球心在壁下',grey,25)+note('图中 θ = 60°，底半径 r sin θ，高 r(1 − cos θ)'),
  '从成核功读出等待时间':()=>plot([0,180,0,1],[0,30,60,90,120,150,180],[0,.25,.5,.75,1],'接触角 / °','f(θ)','壁面成核功与均匀成核功之比',(f,p,t)=>f(x=>{const c=Math.cos(x*Math.PI/180);return (2+c)*(1-c)**2/4})+p(60,5/32,red)+p(90,.5)+t(51,.7,'90° 时为 1/2',teal)+t(116,.12,'60° 时为 5/32',red)),
  '表面蒸发与内部沸腾':()=>title('从液面逸出与在液内长大')+box(66,203,548,211,ice,blue,1)+path('M62 116V418H618V116',navy)+
    repeat(3,i=>arrow('M'+(148+i*71)+' 198V114',teal))+dot(457,310,white,69)+ring(457,310,69,red)+label(457,320,'蒸气',red,25)+label(224,274,'蒸发',teal)+label(218,374,'沸腾还须克服',blue,25)+label(479,162,'外压',navy)+note('液内汽泡还受到液柱压强和曲率项的作用'),
  '液体里的小泡还混有空气':()=>plot([.6,2.5,0,5],[.6,1,1.5,2,2.5],[0,1,2,3,4,5],'r / r₀','相对值','等温膨胀时，固定量空气的分压',(f,p,t)=>f(x=>1/x**3,red)+f(x=>1/x,blue)+p(1,1,teal)+t(1.6,3.9,'空气分压 ∝ r⁻³',red)+t(1.78,1.57,'曲率压差 ∝ r⁻¹',blue)),
  '实验　改变一颗汽泡的深度':()=>plot([0,25,0,400],[0,5,10,15,20,25],[0,100,200,300,400],'深度 / cm','rc / μm','饱和压高于外压 2.50 kPa',(f,p,t)=>f(x=>120000/(2500-98*x))+p(10,120000/1520)+p(20,120000/540,red)+t(8,133,'79 μm',teal)+t(15,267,'222 μm',red)),
  '过热与减压制冷为什么能并存':()=>pairs('减压后的三个时刻',[['外压降低','平衡沸点降低'],['仍有成核势垒','可能保持过热'],['汽泡形成并长大','汽化吸热，水温下降']],'同时测量外压和水温，辨认发生的先后顺序'),
  '云室和泡室记录了什么':()=>title('粒子径迹周围的相变')+repeat(2,i=>{
    const x=40+i*322
    return box(x,102,278,266,i?ice:dim,navy)+
      path(`M${x+21} 335Q${x+36} 130 ${x+254} 149`,grey,3)+
      repeat(13,j=>{
        const t=j/12,X=x+21+30*t+203*t*t,Y=335-410*t+224*t*t,r=7+((7*j)%5)
        return i?dot(X,Y,white,r)+ring(X,Y,r,teal,3):dot(X,Y,blue,r)
      })+label(x+139,420,i?'泡室 · 汽泡':'云室 · 液滴',i?teal:blue,26)
  })+note('图中显示成核位置，电离粒子的尺度更小'),
  }


  // Keep equal-area plots on linear axes. Use the same roots as the 3D piston.
  const sat=coexistence(.9)
  const maxwell=(level,action='')=>{
    const {left:a,right:b,middle:m}=trial(.9,level)
    const X=u=>112+478*(u-.5)/2.5,Y=p=>398-306*(p-.35)/.5
    const band=(lo,hi,c)=>fill('M'+poly(u=>[X(u),Y(pressure(.9,u))],lo,hi)+'L'+X(hi)+' '+Y(level)+'H'+X(lo)+'Z',c,.28)
    return plot([.5,3,.35,.85],[.5,1,1.5,2,2.5,3],[.4,.5,.6,.7,.8],'u = v / vc','P',action==='move'?'上调水平线，两端交点都要重求':'t = 0.90 · 水平线 P₀ = '+level.toFixed(3),(f,p,t)=>
      band(a,m,teal)+band(m,b,red)+f(x=>pressure(.9,x),blue)+f(()=>level,navy,.5,3,4)+
      [a,m,b].map(v=>p(v,level,navy)).join('')+
      (action==='move'?dash('M'+X(.5)+' '+Y(.69)+'H590',teal)+
        [trial(.9,.69).left,trial(.9,.69).right].map(v=>p(v,.69,teal)).join('')+t(1.95,.786,'两端的被积函数为零',teal)+t(2,.46,'上调后净面积减小',navy):
        action==='roots'?t(a+.08,level+.045,'u₁',navy)+t(m,level-.065,'u₂',navy)+t(b,level+.048,'u₃',navy)+t(1.96,.447,'原函数在端点作差',blue):
        t(.95,.396,'A₋',teal)+t(1.68,.771,'A₊',red)+t(2.07,.472,action||'比较两块有向面积',navy)))
  }
  const equal=(u,T=.9,s=sat)=>s&&u>s.left&&u<s.right?s.p:pressure(T,u)
  function potential(level){
    const {left:a,middle:m,right:b}=trial(.9,level)
    const f=u=>-2.4*Math.log(3*u-1)-3/u+level*u
    return plot([.5,3,-.05,.11],[.5,1,1.5,2,2.5,3],[-.04,0,.04,.08],'u','ΔΦ','固定外压 P = '+level.toFixed(3)+' · 减去左谷的势',(curve,p,t)=>
      curve(x=>f(x)-f(a))+p(a,0,teal)+p(m,f(m)-f(a),red)+p(b,f(b)-f(a),teal)+
      t(.87,-.026,'液态',teal)+t(1.35,.086,'极大值',red)+t(2.3,f(b)-f(a)-.02,'气态',teal))
  }
  const segments=()=>plot([.5,3,.32,.9],[.5,1,1.5,2,2.5,3],[.4,.5,.6,.7,.8],'u','P','蓝色稳定，绿色亚稳，橙色不稳定',(f,p,t)=>{
    const {left,a,b,right,p:q}=sat
    const cuts=[.5,left,a,b,right,3]
    return dash('M112 '+(398-306*(q-.32)/.58)+'H590')+
      cuts.slice(1).map((v,i)=>f(x=>pressure(.9,x),[blue,teal,red,teal,blue][i],cuts[i],v,7)).join('')+
      [left,a,b,right].map(u=>p(u,pressure(.9,u),navy)).join('')+
      t(.87,.359,'失稳点 a',red)+t(1.61,.798,'失稳点 b',red)+t(2.33,.55,'共存端点',teal)
  })
  const vanDerWaals={
  '安德鲁斯怎样追到平台的终点':()=>plot([.5,4,.3,1.6],[.5,1,2,3,4],[.4,.7,1,1.3,1.6],'u','P','等温压缩 · 约化模型示意',(f,p,t)=>{
    const T=294.5/304,s=coexistence(T)
    return f(x=>equal(x,T,s),blue)+f(x=>pressure(1,x),teal)+f(x=>pressure(313/304,x),red)+p(1,1,teal)+
      t(2.79,1.34,'313 K',red)+t(2.18,1.06,'304 K',teal)+t(1.13,.54,'294.5 K',blue)
  }),
  '怎样从一组实验点认出平台':()=>plot([.5,4,.3,1.4],[.5,1,2,3,4],[.4,.6,.8,1,1.2,1.4],'u','P','从右向左压缩 · 等温测点示意',(f,p,t)=>f(x=>equal(x),grey,.5,4,3)+[.532,.55,.57,.59,sat.left,.9,1.3,1.7,2,sat.right,2.7,3,3.4,3.9].map(u=>p(u,equal(u),u>=sat.left&&u<=sat.right?teal:blue)).join('')+t(1.1,1.18,'液体',blue)+t(1.74,.79,'液汽共存',teal)+t(3.37,.71,'蒸气',blue)),
  '为什么凝结时必须向外传热':()=>title('一摩尔饱和蒸气完全凝结')+box(161,142,337,248,ice,blue,0)+gas(189,195,279,65,20)+box(165,270,329,116,'#9ed4ff',blue,1)+
    box(151,131,357,34,'#c0d0df',navy,3)+arrow('M330 68V130',teal)+label(448,100,'外界做功',teal,25)+
    arrow('M152 294H49',red)+arrow('M506 294H610',red)+label(557,249,'放热',red,25)+label(330,351,'液体',blue)+note('恒压且只有体积功，放热量等于摩尔汽化热'),
  '推导　为什么称为杠杆法则':()=>title('在平均体积处放一个支点')+path('M90 259H591',navy,8)+
    shape('M245 259L206 331H284Z',mint,teal)+arrow('M90 104V252',blue)+arrow('M591 172V252',red)+
    label(150,128,'νₗ',blue)+label(535,184,'νg',red)+
    span(90,245,364,'v − vₗ',blue)+span(245,591,364,'vg − v',red)+label(245,232,'v',teal)+note('每端的物质的量，乘同一侧的力臂'),
  '平台上还有多少蒸气':()=>title('平均体积 3，两个端点为 1 和 9')+path('M86 208H594',grey,8)+path('M86 208H213',red,10)+
    repeat(9,i=>dot(86+i*63.5,208,i===2?red:navy,i%2?5:9)+label(86+i*63.5,263,1+i,navy,23))+
    label(86,156,'液',blue)+label(213,156,'平均',red)+label(594,156,'汽',teal)+box(86,326,381,59,ice,blue,0)+box(467,326,127,59,mint,teal,0)+
    label(277,365,'液相 75%',blue,26)+label(530,365,'汽 25%',teal,23)+note('从液端量到平均点，相对长度给出气相份额'),
  '实验　活塞移动时哪一个点没动':()=>plot([.5,3,.3,1.15],[.5,1,1.5,2,2.5,3],[.4,.6,.8,1],'u','P','t = 0.90 · 平台上移动的是体积',(f,p,t)=>f(u=>equal(u),blue)+f(()=>sat.p,teal,sat.left,sat.right,7)+p(sat.left,sat.p)+p(sat.right,sat.p)+p((sat.left+sat.right)/2,sat.p,red)+t(1,.496,'0.6034',teal)+t(2.34,.48,'2.3488',teal)+t(1.48,.786,'xg = 0.50',red)+t(1.85,1.003,'P = 0.6470',navy)),
  '把杠杆搬到温度熵图上':()=>title('汽化潜热是等温线下的面积')+axes('s','T')+fill('M189 395V173H520V395Z',teal,.16)+path('M189 173H520',teal,6)+dash('M189 173V395M520 173V395')+
    dot(189,173,blue)+dot(520,173,red)+label(190,139,'饱和液',blue)+label(520,139,'饱和汽',red)+label(355,287,'T (sg − sₗ)',teal,32)+
    label(189,431,'sₗ')+label(520,431,'sg')+note('沿等温共存路径可逆汽化一摩尔'),
  '算例　只汽化四分之一摩尔':()=>plot([0,1,0,21],[0,.25,.5,.75,1],[0,5,10,15,20],'汽化量 / mol','kJ','400 K · 摩尔汽化热 20 kJ/mol',(f,p,t)=>f(x=>20*x,teal)+p(.25,5,red)+p(1,20)+t(.35,14.5,'汽化四分之一摩尔',teal)+t(.63,4.1,'吸热 5 kJ',red)),
  '回弯的哪段不稳定':()=>plot([.5,2.8,.33,.94],[.5,1,1.5,2,2.5],[.4,.5,.6,.7,.8,.9],'u','P','把斜率为正的一段标出来',(f,p,t)=>f(u=>pressure(.9,u))+f(u=>pressure(.9,u),red,sat.a,sat.b,8)+p(sat.a,pressure(.9,sat.a),red)+p(sat.b,pressure(.9,sat.b),red)+t(1.51,.82,'κT 为负',red)+t(2.16,.485,'压缩率为正',blue)),
  '回到第一章那条均匀曲线':()=>maxwell(.65,'roots'),
  '推导　小扰动会不会被放大':()=>potential(sat.p),
  '把局部极小值和最低点分开':()=>potential(.665),
  '在一条等温线上圈出五段':segments,
  '复证　两端为什么有一条公切线':()=>plot([.5,3.05,-.018,.082],[.5,1,1.5,2,2.5,3],[0,.02,.04,.06,.08],'u','差值','减去公切线后，两端同时相切',(f,p,t)=>{
    const g=u=>-2.4*Math.log(3*u-1)-3/u+sat.p*u
    return f(u=>g(u)-g(sat.left),blue)+f(()=>0,teal,sat.left,sat.right)+p(sat.left,0,red)+p(sat.right,0,red)+t(1.78,.073,'均匀态的超额自由能',blue)+t(1.61,-.012,'两相混合态',teal)
  }),
  '给两块面积各自定正负':()=>maxwell(.67,'g₃ − g₁ = A₋ − A₊'),
  '给实验图换上无量纲坐标':()=>table('横纵坐标都用临界常数作单位',['量','实际变量','约化变量'],[['温度','T','t = T / Tc'],['压强','p','P = p / pc'],['摩尔体积','v','u = v / vc'],['功的单位','pc vc','1']],'直线坐标使面积只相差同一个常数因子'),
  '推导　怎样实际计算两块面积':()=>maxwell(sat.p,'roots'),
  '试探线每动一步　端点也在动':()=>maxwell(.61,'move'),
  '手算一次二分查找':()=>plot([.59,.71,-.11,.13],[.6,.625,.65,.675,.7],[-.1,-.05,0,.05,.1],'P₀','净面积','水平线上移，净面积单调减小',(f,p,t)=>f(()=>0,grey)+f(x=>trial(.9,x).difference,blue)+[.6,.65,.7].map(x=>p(x,trial(.9,x).difference,red)).join('')+p(sat.p,0)+t(.665,.072,'变号后缩小区间',teal)+t(.622,-.071,'P ≈ 0.647',blue)),
  '实验　把两块面积调到相等':()=>maxwell(sat.p,'两块面积都为 0.06175'),
  '回访　上次记录的压强该取哪一个':()=>table('同一组初始参数，改变状态约束',['约束','u','p / bar'],[['强制均匀','1.528','104.75'],['允许分相','1.528','93.61'],['平衡压强下降','相同','11.14']],'温度比 0.900，临界压强约 144.68 bar'),
  '实验　追踪两个端点怎样相遇':()=>plot([.88,1.05,0,3.3],[.88,.9,.95,1,1.05],[0,1,2,3],'t','u','共存的液端和汽端在临界点汇合',(f,p,t)=>f(x=>coexistence(x)?.left??1,blue,.88,1)+f(x=>coexistence(x)?.right??1,teal,.88,1)+p(1,1,red)+p(.9,sat.right)+p(.9,sat.left,blue)+t(.942,2.76,'饱和汽',teal)+t(.938,.28,'饱和液',blue)+t(1.006,1.86,'临界点',red)),
  '临界等温线为何同时有两个零导数':()=>plot([.55,1.85,-1,1],[.6,.8,1,1.2,1.5,1.8],[-1,-.5,0,.5,1],'u','斜率','温度上升，两个零斜率点并成一个',(f,p,t)=>{
    const slope=t=>u=>6/u**3-24*t/(3*u-1)**2
    return f(()=>0,grey)+f(slope(.9),blue)+f(slope(.97),teal)+f(slope(1),red)+[sat.a,sat.b].map(u=>p(u,0,blue)).join('')+p(1,0,red)+t(1.01,.836,'0.90',blue)+t(1.37,.44,'0.97',teal)+t(1.25,-.693,'t = 1.00',red)
  }),
  '消元求出临界体积':()=>pairs('两条临界条件相除',[['含温度的两项之比','2 / (vc − b)'],['含引力的两项之比','3 / vc'],['令两比值相等','vc = 3b']],'将 3b 代回一阶条件，求出临界温度'),
  '压强和约化方程怎样得到':()=>title('代入临界体积和温度')+tile(60,123,213,127,'4a / (27b²)',blue,ice,28)+tile(408,123,213,127,'3a / (27b²)',red,warm,28)+
    label(340,194,'−',navy,41)+label(167,100,'排斥修正项',blue,24)+label(514,100,'吸引项',red,24)+
    arrow('M340 248V313',teal)+tile(172,325,336,84,'pc = a / (27b²)',teal,mint,29)+note('再算 pc vc / (R Tc)，得到 3/8'),
  '把两个修正项逐项约化':()=>plot([.65,2.5,0,8],[.7,1,1.5,2,2.5],[0,1,2,4,6,8],'u','P','t = 1 · 两个修正项相减',(f,p,t)=>f(x=>8/(3*x-1),blue)+f(x=>3/x**2,red)+f(x=>pressure(1,x),teal)+p(1,4,blue)+p(1,3,red)+p(1,1)+t(1.54,5.72,'8 / (3u − 1)',blue)+t(1.7,3.39,'3 / u²',red)+t(2.02,2.27,'两项之差',teal)),
  '模型预言了什么':()=>table('相同约化温度下的两种模型流体',['临界压强','t','P饱和','p饱和'],[['5 MPa','0.90','0.647','3.24 MPa'],['10 MPa','0.90','0.647','6.47 MPa']],'同一条约化等温线，换回实际单位后数值不同'),
  '临界系数有两种取法':()=>table('临界点数据检验',['约定','范德瓦耳斯','二氧化碳'],[['pc vc / RTc','0.375','约 0.274'],['RTc / (pc vc)','约 2.67','约 3.65']],'先看定义，再比较同一定义下的预言和实测值'),
  '再检验　水平点怎样穿过临界压强':()=>plot([.6,1.5,.9,1.12],[.6,.8,1,1.2,1.4],[.9,.95,1,1.05,1.1],'u','P','临界等温线的水平拐点',(f,p,t)=>f(()=>1,grey)+f(u=>pressure(1,u),blue)+f(u=>1-1.5*(u-1)**3,red,.73,1.29,3)+p(1,1)+t(.83,.944,'精确式',blue)+t(1.21,1.068,'局部三次近似',red)),
  }


  const phaseMap=(kind='regions')=>{
    const heat=kind==='heat',route=kind==='route'
    return title(heat?'两条等压升温路径':route?'两条路能否避开共存线':'简单物质的压强温度图')+
      axes('T','p')+path('M126 377Q202 365 253 315Q285 201 297 91',teal,5)+
      path('M253 315Q396 306 478 166',blue,6)+dot(253,315,navy,9)+dot(478,166,red,10)+
      label(173,208,'固',navy)+label(359,211,'液',teal)+label(520,312,'气',blue)+
      (heat?arrow('M129 256H574',red)+arrow('M129 351H574',red):
        route?arrow('M340 252H554',red)+arrow('M340 252V120H554V248',teal):
          label(183,294,'三相点',navy,24)+label(496,118,'临界点',red,24))+
      note(heat?'低于三相点压强时，固体可直接升华':route?'上方的路径绕过液汽线终点，始终保持单相':'三条共存线相交，液汽共存线有一个终点')
  }
  const strip=(ts=false)=>title(ts?'在温度熵图上沿顺时针走':'在两条共存平台之间取小循环')+axes(ts?'S':'V',ts?'T':'p')+
    shape(ts?'M215 169H495V302H215Z':'M225 169H481L518 302H201Z',mint,teal,4)+
    arrow('M253 169H455',red)+arrow('M458 302H258',blue)+dash('M101 169H575M101 302H575')+
    label(208,136,'A')+label(492,136,'B')+label(505,349,'C')+label(205,349,'D')+
    label(354,248,ts?'ΔS dT':'ΔV dp',teal,33)+
    label(163,240,ts?'dT':'dp',red,27)+path('M141 169h-13v133h13',red,4)+
    note(ts?'两条竖边为可逆绝热过程，循环面积等于净功':'两侧绝热边略微倾斜，一阶近似保留窄条面积')
  const satWater=T=>2.34*Math.exp(44000/8.314*(1/293.15-1/(273.15+T)))
  const phases={
  '一条平台压成一个点':()=>title('体积坐标消失时，整条平台投成一点')+
    arrow('M76 372V99',navy)+arrow('M62 349H286',navy)+arrow('M411 372V99',navy)+arrow('M393 349H632',navy)+
    path('M106 127Q107 195 128 228H233L269 286',blue)+path('M432 312Q558 274 593 138',teal)+
    path('M128 228H233',red,9)+dot(128,228,red)+dot(233,228,red)+dot(550,228,red,11)+
    arrow('M292 228H383',red)+label(338,196,'投影',red,24)+label(42,111,'p')+label(381,111,'p')+
    label(277,394,'v')+label(623,394,'T')+label(173,306,'同一温度',blue,24)+label(484,195,'同一压强',teal,24)+note('改变两相比例，温度和压强都保持不变'),
  '实验　转动一张状态曲面':()=>title('把不同温度的平台逐层叠起')+
    repeat(11,i=>{
      const t=.87+i*.013,s=coexistence(t),x=u=>95+u*147+i*19,y=p=>438-p*184-i*11
      return path('M'+poly(u=>[x(u),y(equal(u,t,s))],.544+i*.017,3.1-i*.093),i===3?blue:grey,i===3?6:2)+
        (s?path('M'+x(s.left)+' '+y(s.p)+'H'+x(s.right),i===3?red:teal,i===3?7:4):dot(x(1),y(1),red,9))
    })+arrow('M74 393V127',navy)+arrow('M74 393H592',navy)+arrow('M74 393L268 114',navy)+
    label(46,118,'P')+label(591,432,'u')+label(287,105,'t')+label(512,129,'临界点',red,26)+note('红线为选中的截面，共存平台逐渐缩成一点'),
  '沿等压线加热会遇到什么':()=>phaseMap('heat'),
  '把熔化、凝固、升华和凝华配成对':()=>title('在三相点把两条路径加起来')+tile(237,92,205,83,'液态 hₗ',teal,mint,29)+tile(38,328,195,83,'固态 hₛ',navy,dim,29)+tile(447,328,195,83,'气态 hg',blue,ice,29)+
    arrow('M142 319L250 181',teal)+arrow('M425 181L534 319',red)+arrow('M240 369H441',blue)+
    label(115,205,'熔化',teal)+label(557,205,'汽化',red)+label(340,331,'升华',blue)+note('同一初末态，升华焓等于熔化焓加汽化焓'),
  '沿着相界走':phaseMap,
  '三相点在体积图上为什么是一段线':()=>title('三相点温度和压强都已确定')+path('M92 249H589',blue,7)+
    [92,211,589].map((x,i)=>dot(x,249,color[i+1],11)+label(x,204,['固','液','汽'][i],color[i+1])).join('')+
    dot(356,249,navy,11)+arrow('M356 142V233',navy)+label(356,110,'混合物平均体积',navy,27)+
    span(92,589,318,'相分数变化，平均体积可以连续改变')+note('横坐标为摩尔体积，端点间距仅作示意'),
  '能从液体连续走到气体吗':()=>phaseMap('route'),
  '相变时哪些量跳变':()=>title('一级相变 · 取固定压强')+repeat(2,i=>{
    const x=77+i*328
    return arrow(`M${x} 379V101`,navy)+arrow(`M${x-13} 354h252`,navy)+label(x-29,105,i?'s':'g')+label(x+220,395,'T')+
      dash('M'+(x+111)+' 114V350')+(i?path(`M${x+13} 312l98 -37m0 -96l102 -44`,teal)+arrow(`M${x+111} 273v-93`,red):
        path(`M${x+14} 143l97 47 102 127`,blue))+label(x+115,431,i?'熵跳变':'自由能连续',i?teal:blue,25)
  })+note('斜率的变化对应熵的跳变，潜热为 T Δs'),
  '从两条热力学定律核对潜热':()=>pairs('同一摩尔物质 · 恒压可逆转相',[['第一定律','Q = Δu + p Δv'],['第二定律','Q = T Δs'],['相平衡','Δg = Δh − T Δs = 0']],'两个热量表达式相等，给出 L = Δh = T Δs'),
  '连续相变一定有尖锐的热容峰吗':()=>title('相变处的热容可以有不同形状')+axes('T','cₚ')+
    path('M118 300Q250 286 342 251M342 144Q407 194 584 207',blue,5)+dash('M342 96V395')+path('M118 363Q267 358 342 288Q412 358 586 367',teal,5)+
    label(202,204,'有限跳跃',blue,26)+label(506,303,'尖角',teal,26)+label(342,435,'Tc',navy,25)+note('示意两种情形。温区缩至零时，积分都趋于零'),
  '把水的熔化过程算一遍':()=>title('10 g 冰从熔点开始吸热')+box(64,156,552,125,dim,navy,2)+
    box(67,159,164,119,ice,blue,1)+label(150,230,'水 3.0 g',blue,25)+label(418,230,'冰 7.0 g',navy,29)+
    span(64,231,318,'1000 J',blue)+span(231,616,318,'还需 2335 J',navy)+label(340,103,'全熔所需 3335 J',teal,29)+note('冰水共存时温度不变，熵增加约 3.66 J/K'),
  '在两条平台间走一小圈':()=>strip(),
  '给微小卡诺循环的四个角编号':()=>strip(true),
  '得到克拉珀龙方程':()=>title('把循环效率与卡诺效率比较')+tile(43,105,259,116,'Δv dp / L',teal,mint,33)+tile(378,105,259,116,'dT / T',red,warm,33)+
    label(340,176,'≈',navy,42)+arrow('M340 223V297',navy)+tile(102,309,476,103,'dp / dT = L / (T Δv)',blue,ice,34)+note('取同一转变方向，潜热和体积差都按每摩尔计'),
  '实验　从循环面积反算相界斜率':()=>plot([0,3,0,150],[0,.5,1,1.5,2,2.5,3],[0,25,50,75,100,125,150],'温差 / K','功 / J','按每摩尔计 · Δv = 0.025 m³/mol',(f,p,t)=>f(x=>50*x)+p(1,50,red)+t(1.95,46,'温差 1 K，做功 50 J',red)+t(.92,111,'斜率 50 J/K',teal)),
  '实验　改变熔化时的体积差':()=>plot([0,3,-.25,.25],[0,.5,1,1.5,2,2.5,3],[-.2,-.1,0,.1,.2],'Δp / MPa','ΔT / K','熔化潜热相同，体积差符号相反',(f,p,t)=>f(x=>-.0728*x,blue)+f(x=>.0728*x,red)+p(1,-.0728,blue)+p(1,.0728,red)+t(1.08,.172,'膨胀熔化',red)+t(1.09,-.174,'普通冰',blue)),
  '第五次小组汇报　回南天的水从哪里来':()=>table('第五组 · 预测表（示例数据）',['条件','甲板','乙板'],[['露点','19 ℃','19 ℃'],['初始板温','17 ℃','21 ℃'],['温差','−2 K','+2 K'],['预测','甲先凝露','暂不凝露'],['交换温度后','暂不凝露','乙先凝露']],'实测时另记第一滴出现的时刻和凝水量'),
  '复证　沿共存线同时微分':()=>title('在相界上移动一小步')+axes('T','p')+path('M130 366Q423 310 573 92',teal)+
    path('M264 322H460V217',red,4)+arrow('M264 322L460 217',blue)+dot(264,322,blue)+dot(460,217,blue)+
    label(361,363,'dT',red)+label(502,280,'dp',red)+label(307,210,'两相 dg 相同',blue,26)+note('沿共存线，Δv dp 与 Δs dT 恰好相等'),
  '用相界两侧的自由能确定方向':()=>title('在共存点附近分两次微扰')+axes('T','p')+path('M153 366L536 108',teal)+dot(340,240,navy,10)+
    arrow('M342 240H572',red)+arrow('M340 238V93',blue)+label(222,122,'增压',blue,26)+label(225,167,'偏向小体积相',blue,23)+
    label(482,287,'升温',red,26)+label(481,324,'偏向高熵相',red,23)+note('比较同温同压下两相的摩尔吉布斯自由能'),
  '汽化线的斜率能否直接积分':()=>plot([10,40,0,8],[10,15,20,25,30,35,40],[0,2,4,6,8],'温度 / ℃','kPa','常潜热近似下的水汽饱和压',(f,p,t)=>f(satWater)+p(20,2.34,teal)+p(25,satWater(25),red)+t(22,6.02,'L ≈ 44 kJ/mol',teal)+t(31,1.54,'蒸气近似理想',blue)),
  '怎样检查常潜热近似':()=>plot([3.15,3.55,-.9,1.51],[3.15,3.25,3.35,3.45,3.55],[-.8,0,.6,1.2],'1000 K / T','ln 比值','看斜率是否随温区改变',(f,p,t)=>f(x=>-44/8.314*(x-1000/293.15),grey)+f(x=>-44/8.314*(x-1000/293.15)-5*(x-1000/293.15)**2,teal)+t(3.42,1.05,'常潜热给出直线',navy)+t(3.29,-.64,'变潜热示意',teal)),
  '例题　用饱和压估计汽化潜热':()=>plot([3.34,3.43,-.12,.42],[3.34,3.37,3.4,3.43],[-.1,0,.1,.2,.3,.4],'1000 K / T','ln 比值','以 20 ℃ 的饱和压为参考',(f,p,t)=>{
    const a=1000/298.15,b=1000/293.15,z=Math.log(3.17/2.34)
    return f(x=>z*(b-x)/(b-a),teal,a,b)+p(a,z,red)+p(b,0,blue)+t(3.369,.35,'25 ℃',red)+t(3.416,.068,'20 ℃',blue)+t(3.367,-.047,'斜率约 −5.3',teal)
  }),
  '把露点从压强反算回来':()=>plot([12,27,1,4],[12,15,18,20,23,25,27],[1,1.5,2,2.5,3,3.5,4],'温度 / ℃','kPa','水平线与饱和压曲线相交处为露点',(f,p,t)=>f(satWater)+f(()=>2.064,teal)+p(18,2.064,red)+t(15.6,3.05,'水汽分压 2.064 kPa',teal)+t(21.5,1.46,'露点约 18 ℃',red)),
  '应用　山上的沸点为什么降低':()=>plot([0,2,93,101],[0,.5,1,1.5,2],[94,96,98,100],'高度 / km','℃','近海平面局部估计，温度梯度取常数',(f,p,t)=>f(z=>100-3.2*z)+p(1,96.8,red)+t(.61,94.77,'每千米约降 3.2 K',blue)+t(1.41,99.05,'外压降低',red)),
  '给普通冰加压':()=>plot([0,2,-.16,.02],[0,.5,1,1.5,2],[-.15,-.1,-.05,0],'Δp / MPa','ΔT / K','普通冰与液态水 · 初始斜率',(f,p,t)=>f(v=>-273*1.6/6000*v,blue)+p(1,-.0728,red)+t(1.36,-.035,'1 MPa → −0.073 K',red)+t(.625,-.13,'体积变化为负',blue)),
  '为什么不能把冰的公式用到所有压力':()=>title('局部斜率的适用范围')+axes('T','p')+
    path('M354 369Q334 247 225 170Q413 133 538 91',blue)+path('M225 170L127 90',teal)+
    dash('M356 375L312 113',red)+dot(354,369,red)+label(460,311,'液态水',blue,27)+label(199,292,'普通冰',teal,26)+
    label(228,110,'高压冰',navy,23)+label(432,202,'局部切线',red,25)+note('示意图。换了固相，就要重新取 Δv 和潜热'),
  '全章回看　一杯水的三个尺度':()=>pairs('一杯水的三个尺度',[['单个分子','先振动，后换位'],['毫米液滴','曲率决定附加压强'],['两种宏观相','共存线由 Δs / Δv 决定']],'先找测量的尺度和约束，再写相应的方程'),
  }
  return {...solid,...surfaces,...vapor,...vanDerWaals,...phases}
}

