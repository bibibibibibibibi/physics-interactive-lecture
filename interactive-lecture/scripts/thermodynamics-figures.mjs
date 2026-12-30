import { derivationFigures } from './thermodynamics-derivation-figures.mjs'
import { phaseFigures } from './thermodynamics-phase-figures.mjs'
import { secondLawFigures } from './thermodynamics-second-law-figures.mjs'
import { firstLawFigures } from './thermodynamics-first-law-figures.mjs'
import { transportFigures } from './thermodynamics-transport-figures.mjs'
// Original board sketches. Coordinates refer to the 680 × 520 illustration panel.
const navy='#21446b', teal='#067b74', red='#c54e28', blue='#235cb7', grey='#8096ab'
const box=(x,y,w,h,fill,stroke=navy,r=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`
const path=(d,c=navy,w=5,tip=false)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${tip?'marker-end="url(#a'+c.slice(1)+')"':''}/>`
const arrow=(d,c=blue)=>path(d,c,5,true)
const label=(x,y,s,c=navy,f=30)=>`<text x="${x}" y="${y}" font-size="${f}" fill="${c}" text-anchor="middle">${s}</text>`
const dot=(x,y,c=blue,r=9)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const gas=(x,y,w,h,n)=>repeat(n,i=>dot(x+w*((i*47+11)%101)/101,y+h*((i*i*13+i*83+37)%109)/109,i%3?blue:teal,7))
const axes=(x,y)=>arrow('M92 447V62',navy)+arrow('M92 414H628',navy)+label(49,74,y)+label(616,467,x)
const wall=()=>box(506,62,36,390,'#b6c8dc')+repeat(12,i=>path('M507 '+(96+30*i)+'l34 -30',grey,3))
const bath=()=>box(104,34,460,65,'#ffebda',red)+label(334,77,'高温热源',red)+box(104,407,460,65,'#e5efff',blue)+label(334,450,'低温热源',blue)
const chamber=()=>box(58,128,564,238,'#edf6ff')+gas(86,155,202,182,25)
const diagrams={
  '101.1':()=>box(48,141,565,296,'#d8f0fc','#78a3c8')+label(127,405,'温水')+
    box(171,128,315,220,'#fff3d9')+gas(188,172,277,157,29)+
    box(312,28,37,104,'#9aacc0')+box(166,119,325,31,'#bdcbdb')+
    '<g stroke-dasharray="13 9">'+box(179,156,299,185,'none',red)+'</g>'+
    arrow('M543 244H441',red)+label(573,225,'Q',red)+arrow('M400 107V38')+label(473,78,'Δx',blue)+
    path('M351 342V400H423',red,3)+label(501,414,'系统边界',red,26),
  '101.3':()=>box(45,174,100,169,'#fee6d7',red)+box(536,174,100,169,'#e0eeff',blue)+box(112,221,455,76,'url(#rod)')+
    label(97,140,'60 ℃',red)+label(581,140,'20 ℃',blue)+label(340,125,'40 ℃')+path('M340 149V216')+
    arrow('M185 366H488',red)+label(340,422,'热流方向',red),
  '101.4':()=>box(176,54,241,407,'#f0f7ff')+repeat(9,i=>gas(191,65+i*43,206,30,3+i))+
    arrow('M110 446V63',navy)+label(82,65,'z')+arrow('M506 103V236',red)+label(548,170,'g',red)+
    box(178,270,236,34,'#def5ec',teal,1)+label(508,300,'厚度 dz',teal),
  '102.1':()=>box(54,66,201,113,'#fff0da',red)+box(425,66,201,113,'#e5f2ff',blue)+
    box(212,330,256,110,'#e3f6f2',teal)+label(154,133,'物体 A',red)+label(525,133,'物体 B',blue)+label(340,396,'温度计 C',teal)+
    path('M154 180L276 330M525 180L404 330',teal)+label(133,274,'热平衡',teal)+label(544,274,'热平衡',teal)+
    path('M255 125H425',grey,3)+label(340,110,'同温'),
  '103.1':()=>axes('V','p')+repeat(3,i=>path('M'+Array.from({length:93},(_,j)=>[145+j*5,414-(16300+i*15000)/(55+j*5)].filter(Boolean)).filter(p=>p[1]>48).map(p=>p.join(' ')).join('L'),[blue,teal,red][i]))+
    label(465,205,'T₃ > T₂ > T₁')+label(631,329,'T₃',red,24)+label(631,358,'T₂',teal,24)+label(631,387,'T₁',blue,24),
  '104.1':()=>box(44,47,592,418,'#f6faff','#d5e3f3')+path('M121 328l76 -65 -36 -54 49 -60 90 15 -29 82 68 61 83 -57 -37 -93 105 -40 33 85 -28 87 62 53',blue)+
    dot(121,328,teal,14)+dot(557,342,red,14)+arrow('M141 329L529 341',red)+label(116,388,'起点',teal)+label(552,400,'终点',red)+label(330,388,'净位移',red),
  '105.1':()=>wall()+arrow('M112 96L486 248',blue)+arrow('M497 262L128 412',teal)+dot(496,256,red,11)+
    path('M85 256H485',grey,3)+label(181,78,'入射',blue)+label(186,461,'反射',teal)+label(356,238,'θ')+
    arrow('M515 256H633',red)+label(592,215,'冲量',red),
  '106.1':()=>repeat(3,i=>{
    const y=108+i*146,d=66+i*52
    return dot(269-d,y,blue,31)+dot(269+d,y,blue,31)+label(556,y+12,['排斥','平衡','吸引'][i])+
      (i===0?arrow('M170 108H75',red)+arrow('M369 108H463',red):i===2?arrow('M133 400H223',teal)+arrow('M405 400H315',teal):'')
  }),
  '201.1':()=>diagrams['105.1'](),
  '202.1':()=>repeat(4,i=>repeat(i+1,j=>dot(340+92*j-i*46,80+74*i,grey,10)))+
    path('M340 38L340 80L294 154L340 228L386 302L340 376',red,4)+
    repeat(5,i=>box(121+92*i,434-[13,52,78,52,13][i],70,[13,52,78,52,13][i],'#bedafe',blue,3)+label(156+92*i,479,[1,4,6,4,1][i])),
  '203.1':()=>box(36,138,156,230,'#e6f3ff')+gas(50,161,119,192,25)+
    repeat(2,i=>box(234+256*i,105,18,132,'#acbfd2')+box(234+256*i,270,18,132,'#acbfd2'))+
    arrow('M172 253H600',red)+label(364,218,'速度 v',red)+label(371,85,'飞行距离 L')+path('M242 97H499',grey,3)+
    label(369,462,'通过时间 Δt = L / v'),
  '204.1':()=>arrow('M266 322H590',navy)+arrow('M266 322V68',navy)+arrow('M266 322L74 449',navy)+
    label(608,366,'vᵧ')+label(211,83,'v<tspan dy="7" font-size="20">z</tspan>')+label(100,486,'vₓ')+arrow('M266 322L446 163',teal)+
    dot(449,160,red,11)+label(502,135,'v',red)+path('M449 160V370L519 322',grey,3),
  '204.4':()=>dot(331,251,'#c9e4fa',191)+dot(331,251,'#eff8ff',164)+
    '<ellipse cx="331" cy="251" rx="190" ry="57" stroke="#3670b6" stroke-width="4" fill="none"/>'+
    arrow('M331 251L447 143')+label(367,175,'v',blue)+path('M467 115L547 73',red,4)+label(570,72,'dv',red),
  '205.1':()=>diagrams['105.1'](),
  '205.4':()=>box(54,65,267,384,'#e6f3ff')+gas(82,93,210,324,42)+
    path('M321 72V231M321 273V441',navy,11)+path('M321 232V272','#fff',13)+
    repeat(5,i=>arrow('M315 252L582 '+(122+i*65),i%2?blue:teal))+label(453,417,'小孔分子束'),
  '206.1':()=>diagrams['101.4'](),
  '207.1':()=>box(130,72,403,305,'#fff5de')+gas(160,105,342,234,47)+
    repeat(3,i=>arrow('M'+(250+i*78)+' 459v-108',red))+label(336,50,'刚性密闭容器')+label(492,452,'Q',red),
  '301.1':()=>transport['两层流体怎样互相拖动'](),
  '401.1':()=>repeat(2,i=>{const x=75+i*300
    return box(x,152,225,247,'#e9f5fe')+gas(x+20,196,184,179,20)+box(x-5,138,235,33,'#a8bed1')+
      (i?repeat(21,j=>dot(x+27+28*(j%7),126-19*Math.floor(j/7),'#b48427',9)):box(x+62,45,101,90,'#bbcad8'))+
      label(x+110,458,i?'逐粒减沙':'移走砝码')
  }),
  '402.1':()=>diagrams['101.1'](),
  '402.4':()=>axes('V','p')+path('M166 338V111H518',blue)+path('M166 338H518V111',teal)+
    dot(166,338,navy)+dot(518,111,navy)+label(147,382,'A')+label(555,112,'B')+label(333,91,'先升压',blue)+label(333,386,'先膨胀',teal),
  '403.1':()=>diagrams['207.1'](),
  '404.1':()=>diagrams['504.1'](),
  '405.1':()=>axes('V','p')+path('M157 97H566M157 97V375',grey,4)+
    repeat(2,i=>path('M'+Array.from({length:84},(_,j)=>[157+5*j,414-317*(67/(67+5*j))**(i?5/3:1)].join(' ')).join('L'),i?teal:blue))+
    dot(157,97,navy)+label(431,72,'定压')+label(511,284,'等温',blue)+label(249,399,'可逆绝热',teal,24),
  '407.1':()=>diagrams['501.2'](),
  '408.1':()=>bath()+arrow('M330 186V110',red)+label(254,159,'Q热',red)+box(246,199,168,105,'#e3f5f2',teal)+label(330,264,'制冷机',teal)+
    arrow('M594 251H423',teal)+label(514,228,'输入功',teal)+arrow('M330 406V317')+label(258,365,'Q冷',blue),
  '601.1':()=>repeat(2,i=>box(42+i*317,94,272,295,'#eef6ff')+repeat(42,j=>dot(68+i*317+43*(j%6)+8*Math.sin(2.76*j+i*8)+5*(Math.floor(j/6)%2),124+39*Math.floor(j/6)+8*Math.cos(5.86*j+i*4),j%3?blue:teal,12))+label(176+i*317,448,i?'液体快照':'玻璃快照')),
  '602.1':()=>box(114,144,348,239,'#d4f1fb',teal,0)+path('M573 144H114V383H573',navy,11)+
    box(444,108,26,314,'#9fb7cf')+arrow('M473 261H610',red)+label(542,225,'F',red)+label(271,268,'双面液膜',teal)+label(455,474,'滑杆'),
  '602.4':()=>box(53,314,572,140,'#c3e6ff')+path('M210 48V417M292 48V417M411 48V417M535 48V417',navy,6)+
    '<path fill="#c3e6ff" d="M214 95Q251 148 288 95V332H214ZM415 163Q473 230 531 163V332H415Z"/>'+
    path('M214 95Q251 148 288 95M415 163Q473 230 531 163',blue,5)+label(248,68,'细管')+label(468,126,'粗管'),
  '603.1':()=>box(96,81,485,351,'#edf7ff')+gas(126,94,414,133,15)+box(100,269,477,159,'#a1d4fc',blue,4)+
    arrow('M260 305V173',red)+arrow('M414 173V305',teal)+label(203,197,'蒸发',red)+label(473,197,'凝结',teal)+label(334,391,'液态水'),
  '604.1':()=>axes('V','p')+path('M159 76Q163 194 196 249H426Q489 322 605 346',blue)+
    dot(196,249,teal)+dot(426,249,teal)+label(310,213,'气液共存',teal)+label(237,99,'液体')+label(554,282,'气体'),
  '604.4':()=>reducedIsotherm(4),
  '605.1':()=>axes('T','p')+path('M148 387Q472 340 523 95',blue)+dot(523,95,red,12)+label(463,64,'临界点',red)+
    label(262,174,'液体')+label(520,358,'气体')+label(317,402,'共存曲线',blue,27),
  '301.2':()=>box(60,70,559,34,'#afc0ce')+box(60,398,559,34,'#afc0ce')+arrow('M160 39H501')+
    repeat(6,i=>arrow('M146 '+(356-45*i)+'h'+(52+52*i),teal))+path('M146 395L503 105',grey,3)+
    label(342,479,'下板固定')+label(563,47,'U',blue),
  '302.1':()=>chamber()+gas(379,155,222,182,6)+path('M342 89V407',grey,3)+arrow('M239 78H437',teal)+label(343,449,'标记粒子净流向右',teal),
  '303.1':()=>box(141,112,399,257,'url(#rod)')+box(97,73,46,339,'#ffecd2',red)+box(540,73,46,339,'#ebf2ff',blue)+
    label(120,56,'热面',red)+label(562,56,'冷面',blue)+arrow('M205 235H455',red)+label(332,206,'热流',red)+label(339,460,'平板厚度 L'),
  '304.1':()=>dot(201,265,'#e2edfb',146)+dot(201,265,blue,73)+dot(201,119,teal,73)+path('M202 119H590',teal,3)+
    arrow('M540 81H336',teal)+path('M201 119V265','#fff',4)+label(270,192,'d',navy)+label(430,309,'碰撞截面')+label(430,363,'πd²'),
  '305.1':()=>chamber()+path('M342 129V364',grey,3)+arrow('M91 232H549')+label(330,430,'无碰撞飞行距离 x'),
  '306.1':()=>path('M65 260H615',grey,4)+gas(90,60,475,119,24)+gas(90,345,475,88,24)+arrow('M230 153L316 349',red)+arrow('M471 349L382 153',blue)+label(344,479,'穿过截面的双向交换'),
  '307.1':()=>box(56,113,565,31,'#bdcedc')+box(56,364,565,31,'#bdcedc')+path('M82 276L219 146L273 362L485 162L555 251',blue)+
    label(330,76,'平均自由程 λ')+label(331,464,'板间距 L'),
  '501.1':()=>diagrams['101.1'](),
  '501.2':()=>bath()+arrow('M330 99V187',red)+label(254,159,'Q热',red)+box(246,199,168,105,'#e3f5f2',teal)+label(330,264,'热机',teal)+
    arrow('M414 251H594',teal)+label(507,228,'W输出',teal)+arrow('M330 305V393')+label(258,365,'Q冷',blue),
  '502.1':()=>diagrams['501.2'](),
  '503.2':()=>axes('V','p')+path('M167 341Q235 102 538 102',blue)+path('M167 341Q464 324 538 102',teal)+
    dot(167,341,navy)+dot(538,102,navy)+label(145,379,'A')+label(574,108,'B')+label(225,146,'路径 1',blue)+label(471,352,'路径 2',teal),
  '504.1':()=>chamber()+box(332,127,16,240,'#cad5df',navy,0)+arrow('M339 116V41',red)+label(483,253,'真空')+label(340,438,'绝热刚性外壁'),
  '505.4':()=>diagrams['504.1'](),
  '506.1':()=>box(57,94,565,312,'#f0f6fe')+path('M340 95V406',grey)+repeat(4,i=>dot([142,236,175,483][i],[180,245,338,267][i],i===3?teal:blue,27))+
    label(195,61,'左侧')+label(484,61,'右侧')+label(343,461,'左侧有 3 枚的一个配置'),
}

// Identify drawings by the physical argument, independent of the slide order.
const legacy = {
  '系统边界与交换':'101.1','温度稳定的导热棒':'101.3','重力场中的平衡气柱':'101.4',
  '温度计充当第三个系统':'102.1','从等温线到状态曲面':'103.1','显微镜里的曲折轨迹':'104.1',
  '一次碰壁传递的动量':'105.1','分子间的吸引和排斥':'106.1',
}
function plot([xmin,xmax,ymin,ymax], xt, yt, xname, yname, caption, draw){
  const x=v=>112+478*(v-xmin)/(xmax-xmin)
  const y=v=>398-306*(v-ymin)/(ymax-ymin)
  const curve=(f,c=blue,a=xmin,b=xmax,w=5)=>{
    let drawing='',visible=false
    for(let i=0;i<=220;i++){
      const t=a+(b-a)*i/220,v=f(t)
      if(!Number.isFinite(v)||v<ymin-1e-6||v>ymax+1e-6){visible=false;continue}
      drawing+=(visible?'L':'M')+x(t).toFixed(1)+' '+y(v).toFixed(1)
      visible=true
    }
    return path(drawing,c,w)
  }
  const point=(a,b,c=teal)=>dot(x(a),y(b),c,8)
  const tag=(a,b,t,c=navy)=>label(x(a),y(b),t,c,26)
  return label(343,45,caption,navy,30)+
    xt.map(v=>path('M'+x(v)+' 88V398','#cedbe4',2)+label(x(v),436,v,navy,23)).join('')+
    yt.map(v=>path('M112 '+y(v)+'H599','#cedbe4',2)+label(64,y(v)+8,v,navy,23)).join('')+
    path('M112 78V398H606',navy,3)+label(492,493,xname,navy,25)+label(62,68,yname,navy,23)+
    draw(curve,point,tag)
}
const rodPlot=()=>plot([0,1,20,60],[0,.25,.5,.75,1],[20,30,40,50,60],'位置 / m','℃','相同的中点示数',(curve,point,tag)=>
  curve(v=>60-40*v,red)+curve(()=>40,blue)+point(.5,40)+tag(.83,43,'A',blue)+tag(.14,48,'B',red))
// The two shafts are joined inside the boundary of the combined device.
function coupled(qh1,qc1,work,qh2,qc2,description){
  return bath()+box(76,204,159,83,'#eaf4ff',blue)+box(445,204,159,83,'#eff8ef',teal)+
    label(156,258,'正向机',blue)+label(525,258,'逆向机',teal)+
    arrow('M154 102V193',red)+label(73,159,qh1,red,24)+arrow('M524 200V110',red)+label(603,159,qh2,red,24)+
    (qc1?arrow('M154 290V394')+label(73,359,qc1,blue,24):label(154,360,'无排热',blue,24))+
    arrow('M524 401V299')+label(602,359,qc2,blue,24)+
    (work?arrow('M239 247H432',teal)+label(340,219,work,teal,24):'')+label(340,342,description,navy,24)
}
function heatBars(a,b,qa,qb,words){
  return box(53,88,244,252,'#fff0e6',red)+box(383,88,244,252,'#ecf6ff',blue)+
    label(175,146,a,red)+label(505,146,b,blue)+label(175,295,qa,red,27)+label(505,295,qb,blue,27)+
    arrow('M203 215H469',red)+label(339,194,'传热',red,25)+label(340,431,words,navy)
}
function rectangleCycle(entropy=false){
  return axes(entropy?'S':'V',entropy?'T':'p')+box(171,117,356,202,'#edf6ff',navy,0)+
    arrow('M171 290V185')+arrow('M203 117H395',red)+arrow('M527 149V270',teal)+arrow('M479 319H262')+
    label(141,351,entropy?'4':'A')+label(141,102,entropy?'1':'B')+label(559,102,entropy?'2':'C')+label(559,351,entropy?'3':'D')+
    label(350,222,entropy?'净热 = 600 J':'净功 = 100 J',teal)+
    label(350,86,entropy?'600 K':'200 kPa',red,26)+label(350,365,entropy?'300 K':'100 kPa',blue,26)
}
function pairPistons(){
  return repeat(2,i=>{
    const x=75+300*i,y=i?114:207
    return box(x,90,222,298,'#f9fafb')+box(x,y,222,388-y,'#fcead8',grey)+gas(x+17,y+46,190,325-y,14)+
      box(x-3,y,228,27,'#b2cad9')+(i?box(x+69,62,84,50,'#dcdfda')+arrow('M573 198V102',teal):path('M50 198H321',red,9))+
      label(x+111,457,i?'恒定负载':'活塞锁定')
  })
}
function firstLawPV(){
  return plot([2,4,75,325],[2,2.5,3,3.5,4],[100,150,200,250,300],'V / L','kPa','同一初态的两条膨胀路径',(f,d,t)=>
    f(v=>600/v)+f(v=>300*(2/v)**(5/3),teal)+d(2,300,navy)+d(4,150,blue)+d(4,300*.5**(5/3),teal)+
    t(3.5,220,'等温',blue)+t(2.8,108,'可逆绝热',teal))
}
function throttle(){
  return box(51,118,578,265,'#f4faff')+box(283,119,97,263,'#dae0e6',grey,1)+
    repeat(6,i=>path('M284 '+(152+38*i)+'h96',navy,5))+gas(66,135,204,228,36)+gas(399,135,202,228,10)+
    label(158,81,'高压端',navy)+label(512,81,'低压端',navy)+arrow('M84 251H250',red)+arrow('M410 251H587',red)+
    label(151,430,'推入 +p₁v₁',red,28)+label(524,430,'推出 −p₂v₂',red,28)
}
const energyDrawings={
  '双原子分子为何只算两个转动':()=>label(341,46,'质心不动，绕垂直轴转动')+path('M88 260H593',grey,8)+dot(145,260,blue,40)+dot(538,260,teal,40)+
    arrow('M338 407V105',navy)+dot(338,260,red)+arrow('M144 209V110')+arrow('M538 310V409',teal)+label(338,462,'沿杆轴转动时质点不动',navy,29),
  '把一个伸缩模单独拆开':()=>plot([-2,2,0,4],[-2,-1,0,1,2],[0,1,2,3,4],'位移 q','U','平衡间距附近的势能',(f,d,t)=>f(q=>q*q)+f(()=>2,red,-Math.sqrt(2),Math.sqrt(2),4)+d(0,0)+t(0,2.36,'总能量',red)+t(0,.48,'平衡点',teal)),
  '例题　弯曲振动为什么要算两次':()=>repeat(2,i=>{
    const y=142+238*i
    return path('M140 '+y+'h400',grey,9)+repeat(3,j=>dot(140+200*j,y,j===1?navy:red,29))+(i?
      repeat(3,j=>label(140+200*j,y+10,j===1?'×':'•','#ffffff',33))+label(340,479,'垂直纸面弯曲　• 向外　× 向内',navy,26):
      arrow('M140 108V30')+arrow('M540 108V30')+arrow('M340 176V248',teal)+label(171,237,'纸面内弯曲',blue,25))
  }),
  '气缸上装两只压力计':()=>box(208,87,267,351,'#e9f6ff')+gas(234,147,213,252,45)+box(199,81,283,28,'#b3c6d8')+arrow('M341 74V21',blue)+
    repeat(2,i=>path('M159 '+(178+188*i)+'h49',navy)+dot(105,178+188*i,navy,60)+dot(105,178+188*i,'#f2f6ff',54)+path('M105 '+(178+188*i)+'l'+(i?'26 -30':'-26 -30'),red))+
    label(569,187,'近活塞')+label(569,375,'近缸底')+label(343,488,'压强扰动需要传播时间',navy,27),
  '例题　两次减沙之间等多久':()=>plot([0,1,0,1],[0,.2,.4,.6,.8,1],[0,.25,.5,.75,1],'时间 / s','比例','压强偏差的衰减',(f,d,t)=>f(x=>Math.exp(-x/.2))+d(.2,Math.exp(-1))+d(1,Math.exp(-5))+t(.6,.65,'弛豫时间 0.2 s',teal)),
  '逐步取极限　矩形怎样填满曲线':()=>axes('V','p')+repeat(6,i=>{
    const h=312/(1+(i+1)/6)
    return box(131+70*i,414-h,70,h,'#d5e8fa',blue,0)
  })+path('M'+Array.from({length:101},(_,i)=>[131+4.2*i,414-312/(1+i/100)].join(' ')).join('L'),red,5)+
    label(425,110,'等温线',red)+label(131,457,'1 L')+label(542,457,'2 L'),
  '往返负载曲线读的是谁的功':()=>plot([1,2,50,130],[1,1.25,1.5,1.75,2],[60,80,100,120],'V / L','kPa','负载压强相差 10 kPa',(f,d,t)=>f(v=>120/v+5,red)+f(v=>120/v-5,blue)+t(1.68,110,'压缩',red)+t(1.24,66,'膨胀',blue)),
  '干摩擦和黏滞阻力有什么不同':()=>plot([0,1,0,3],[0,.5,1],[0,1,2,3],'速率 / (m/s)','J','固定行程的往返耗散示例',(f,d,t)=>f(()=>1,red)+f(u=>2*u,teal)+f(u=>1+2*u,blue)+t(.23,2.26,'合计',blue)+t(.45,.32,'黏滞',teal)+t(.80,.72,'干摩擦',red)),
  '第二种不可逆性　隔着温差传热':()=>heatBars('热源','金属','400 K','300 K','缩小接触面积，初始温差不变'),
  '先画能量穿过的边界':()=>box(117,161,438,256,'#e2f5ff')+path('M221 83V329h60V83',red,9)+path('M430 89V320M372 320h116',navy,12)+box(379,40,101,81,'#cedbe5')+label(249,58,'电源',red)+
    label(430,91,'电机')+label(180,381,'水',blue)+label(340,476,'电阻与桨叶都在水中',teal),
  '外压变化时怎样积分':()=>plot([1,3,0,225],[1,1.5,2,2.5,3],[0,50,100,150,200],'V / L','kPa','沿直线由右向左压缩',(f,d,t)=>f(v=>250-50*v)+d(3,100)+d(1,200)+t(2.72,65,'起点',teal)+t(1.26,156,'终点',teal)),
  '在两条折线中间走直线':()=>diagrams['402.4']()+path('M166 338L518 111',red)+label(420,270,'直线 C',red,27),
  '相同温升需要相同热量吗':pairPistons,
  '热容不是常数时怎样算':()=>plot([300,400,27,31],[300,325,350,375,400],[27,28,29,30,31],'T / K','Cₚ,ₘ','定压摩尔热容的线性拟合',(f,d,t)=>f(v=>28+.02*(v-300),teal)+d(300,28)+d(400,30)+t(338,30.3,'J/(mol·K)',navy)),
  '把膨胀前沿的压力画对':()=>chamber()+arrow('M293 178H509')+arrow('M241 278H546',teal)+path('M341 126V367',grey,3)+label(318,436,'真空不提供外部阻力'),
  '推导　为什么定容热容也能算变容过程':()=>axes('V','T')+arrow('M170 337V113')+arrow('M170 113H534',teal)+path('M170 337Q486 335 534 113',grey,4)+label(146,378,'A')+label(146,96,'C')+label(576,109,'B')+label(359,92,'等温',teal)+label(231,205,'定容',blue),
  '给坐标图添上绝对温度':firstLawPV,
  '例题　可逆绝热膨胀到四升':firstLawPV,
  '等温功的对数从哪里来':()=>plot([2,4,100,320],[2,2.5,3,3.5,4],[100,150,200,250,300],'V / L','kPa','梯形的斜边位于等温线上方',(f,d,t)=>f(v=>600/v)+f(v=>450-75*v,red)+d(3,225,red)+d(3,200,blue)+t(3.5,252,'直线',red)+t(2.7,165,'等温线',blue)),
  '一张矩形循环图能告诉我们多少':()=>rectangleCycle(),
  '继续走完矩形的两条边':()=>rectangleCycle(),
  '从逆循环的热量比求最低输入':()=>diagrams['408.1'](),
  '节流前先选一个固定控制体':throttle,
  '节流阀前后还要计算流动功':throttle,
  '节流后的液体为什么会部分汽化':()=>box(111,102,461,284,'#e6f6fd')+box(111,102,369,284,'#afd9fc',blue,0)+
    label(292,261,'液相 80%',blue,36)+label(526,261,'20%',teal,29)+label(340,62,'出口混合物的质量分数')+label(339,460,'气相占五分之一的质量',navy,27),
  '倒过来看冰箱':()=>diagrams['408.1'](),
  '把第一个反证写成代数':()=>coupled('W','','W','Q冷+W','Q冷','冷源失去 Q冷'),
  '这次改用相同的净功配对':()=>coupled('500 J','200 J','300 J','600 J','300 J','高温端净得 100 J'),
  '三个热源怎样消去中间一级':()=>repeat(3,i=>box(66,38+i*182,525,76,['#ffefdf','#e6f6ee','#e4f3ff'][i],[red,teal,blue][i])+label(329,87+i*182,['高温热源','中间热源','低温热源'][i]))+
    repeat(2,i=>arrow('M238 '+(115+182*i)+'v93',i?teal:red)+arrow('M276 '+(165+182*i)+'h136',navy)+label(480,175+182*i,'做功',navy,26)),
  '热泵怎样用同一个上限':()=>diagrams['408.1'](),
  '从许多小卡诺循环拼成一圈':()=>axes('S','T')+repeat(3,i=>repeat(3,j=>box(157+124*i,104+j*90,124,90,'#eaf7f5',teal,0)))+
    arrow('M259 183V116',blue)+arrow('M301 113V176',red)+label(350,69,'共享边方向相反',navy),
  '同一循环，两种面积':()=>rectangleCycle(true),
  '读一条倾斜的温熵线':()=>plot([0,2,0,550],[0,.5,1,1.5,2],[0,100,200,300,400,500],'S − S₁ / (J/K)','K','温熵图下的面积给出可逆热',(f,d,t)=>f(s=>300+100*s,red)+t(1,202,'800 J',red)),
  '两个物体直接接触':()=>heatBars('热块','冷块','400 K','300 K','共同末温 350 K'),
  '例题　热容不同的两块金属':()=>heatBars('450 K','300 K','200 J/K','100 J/K','共同末温 400 K'),
  '从瞬时传热判断熵产生':()=>heatBars('高温端','低温端','−dq / Tₕ','+dq / T꜀','每传递一份热，两侧的熵变不同'),
  '把制动器的损失单独量出来':()=>repeat(2,i=>{const x=123+i*296,h=i?219:329
    return path('M'+(x-47)+' 421h220',navy)+arrow('M'+x+' 407v-'+(h-25),teal)+box(x+28,406-h,116,82,'#e0eaf7')+
      label(x+86,457-h,'20 kg')+label(x+85,532-h,i?'5.88 m':'8.82 m',teal)+label(x+55,469,i?'有制动':'无制动')}),
  '把十六个配置实际写出来':()=>repeat(16,k=>{const x=77+(k%4)*143,y=80+Math.floor(k/4)*92
    return box(x-16,y-34,122,67,'#f4f8fc',grey)+repeat(4,i=>dot(x+30*i,y,k&(1<<i)?blue:teal,11))})+
    label(342,453,'蓝点在左，绿点在右。每格一个配置。',navy,26),
  '一次偏置会怎样改变结论':()=>repeat(5,i=>{const h=3*[1,12,54,108,81][i]
    return box(74+110*i,415-h,88,h,'#d8eafa',blue,0)+label(118+110*i,400-h,[1,12,54,108,81][i],blue,25)+label(118+110*i,460,i)})+
    label(340,45,'左侧枚数的概率 × 256',navy,29),
}

const maxwell=(v,peak=422.098)=>4000/Math.sqrt(Math.PI)/peak*(v/peak)**2*Math.exp(-((v/peak)**2))
function maxwellPlot(kind){
  return plot([0,1300,0,2.2],[0,300,600,900,1200],[0,.5,1,1.5,2],'v / (m/s)','10⁻³ s/m',
    kind==='hot'?'氮气　温度增加一倍':kind==='beam'?'同温气体和泻流束':'300 K 氮气的速率密度',(f,d,t)=>{
      const line=f(v=>maxwell(v),blue)
      if(kind==='hot')return line+f(v=>maxwell(v,596.94),red)+t(245,2.02,'300 K',blue)+t(960,1.28,'600 K',red)
      if(kind==='beam')return line+f(v=>v/476.287*maxwell(v),teal)+t(162,1.69,'气室',blue)+t(862,1.64,'小孔束',teal)+d(476.287,maxwell(476.287),red)
      if(kind==='peak')return line+d(422,1.967)+t(751,1.91,'峰位 422 m/s',teal)
      const [a,b]=kind==='tail'?[844,1300]:[300,500]
      return repeat(63,i=>{
        const v=a+(b-a)*i/63,x=112+478*v/1300
        return path('M'+x+' 398V'+(398-306*maxwell(v)/2.2),'#a3dbc8',3)
      })+line+f(v=>maxwell(v),teal,a,b,6)+t(930,.85,kind==='tail'?'v > 2vₚ':'300 至 500',teal)
    })
}

// Companion figures for the probability and kinetic theory derivations.
const labelRow=(x,y,text,c=navy)=>label(x,y,text,c,25)
const poly=(points,fill,stroke=navy,w=3)=>`<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const ring2=(x,y,r,c=blue,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`
function distributionBars(title,values,units,footer) {
  const max=Math.max(...values),step=528/values.length
  return label(340,49,title)+path('M70 382H615',navy,4)+values.map((p,i)=>{
    const x=338+(i-(values.length-1)/2)*step,h=250*p/max
    const color=p===max?red:blue
    return box(x-step*.34,382-h,step*.68,h,p===max?'#ffddc8':'#dceaff',color,3)+
      label(x,362-h,units(p),color,units(p).length>4?20:23)+label(x,421,i,navy,26)
  }).join('')+label(344,483,footer,teal,26)
}
function comparisonBars(title,rows,axis) {
  const max=Math.max(...rows.map(r=>r[1]))
  const h=302/rows.length
  return label(340,46,title)+repeat(rows.length,i=>{
    const [text,value,note,color]=rows[i],y=95+h*(i+.5)
    return label(99,y+9,text,navy,24)+box(184,y-h*.287,283*value/max,h*.574,'#e8f5ff',color,7)+
      path('M185 '+y+'h'+(283*value/max),color,9)+label(568,y+9,note,color,25)
  })+label(340,468,axis,teal,27)
}
function markedBox(x,y,w,h,q){
  return box(x,y,w,h,'#fff8f0',navy,3)+box(x,y,w*q,h,'#e1f3ff',blue,3)+
    repeat(16,i=>{
      const v=((i*7)%16+.5)/16
      return dot(x+w*v,y+h*(.13+.74*((i*i*7+3*i)%23)/22),v<q?blue:red,6)
    })+path('M'+(x+w*q)+' '+(y-14)+'v'+(h+28),teal,5)
}
const kineticNotes={
  '时间平均与总体平均':()=>{
    const counts=[[7,8,10,6],[9,5,7,8],[8,10,7,11]]
    return label(340,40,'同一宏观条件下的粒子计数')+
      repeat(3,i=>labelRow(79,149+i*103,'气箱 '+(i+1))+repeat(4,j=>{
        const x=175+j*111,y=113+i*103
        return box(x,y,88,59,i===0?'#e3efff':j===0?'#ddf4e8':'#fff',i===0?blue:j===0?teal:grey)+
          label(x+44,y+41,counts[i][j],i===0?blue:j===0?teal:navy)
      }))+arrow('M177 94H590',blue)+arrow('M151 122V376',teal)+
      label(352,438,'横向　同一只气箱的不同时刻',blue,25)+label(352,481,'纵向　同一时刻的不同气箱',teal,25)
  },
  '从微观记录整理出一列宏观量':()=>label(340,54,'左右两室　四个带编号的粒子')+
    repeat(4,i=>{
      const x=57+(i%2)*316,y=107+Math.floor(i/2)*153
      const ids=[[1,3,2,4],[2,3,1,4],[4,0,1,2,3],[1,2,3,4,0]][i]
      const left=[2,2,1,3][i],numbers=ids.filter(Boolean)
      return box(x,y,246,108,'#f5faff',navy,5)+path('M'+(x+123)+' '+y+'v108',grey,4)+numbers.map((n,k)=>{
        const index=k<left?k:k-left
        const px=x+(k<left?0:123)+[34,87,59][index],py=y+[32,32,79][index]
        return dot(px,py,k<left?blue:red,18)+label(px,py+8,n,'white',22)
      }).join('')+labelRow(x+123,y+137,'左室计数 '+left)
    })+label(340,476,'上排两种排列给出同一个读数',teal,27),
  '把观测区从半箱改到任意位置':()=>label(340,61,'固定一幅照片，只移动观察面')+
    markedBox(90,112,500,114,.5)+markedBox(90,304,500,114,.25)+
    label(340,265,'半箱　8 / 16',blue,25)+label(340,460,'四分之一箱　4 / 16',blue,25),
  '实验　改变气箱的观察体积':()=>plot([0,1,0,6],[0,.25,.5,.75,1],[0,2,4,6],'体积分数 q','σ / 颗','64 颗粒子的计数标准差',(f,d,t)=>
    f(x=>Math.sqrt(64*x*(1-x)))+f(x=>Math.sqrt(128*x*(1-x)),red)+d(.5,4,blue)+d(.5,Math.sqrt(32),red)+
    t(.5,2.95,'独立位置',blue)+t(.192,5.53,'每对同侧',red)),
  '重复测量到底有几份新信息':()=>label(340,50,'同一次起伏被连续记录')+
    repeat(5,j=>{
      const y=130+j*53
      return box(68,y-23,535,46,j%2?'#f0fbf6':'#ebf3ff',j%2?teal:blue,5)+
        repeat(10,i=>label(97+i*53,y+8,[31,34,28,30,33][j],j%2?teal:blue,24))
    })+label(337,408,'每行 10 次测量完全相关',navy,26)+label(337,464,'若各行独立，只有 5 份独立信息',teal,26),
  '恰好碰撞几次的概率':()=>distributionBars('平均每窗 1 次碰撞　泊松分布',
    [1,1,.5,1/6,1/24,1/120].map(x=>x/Math.E),x=>(100*x).toFixed(1)+'%','横轴为每窗的碰撞次数 k，右尾未画出'),
  '碰撞次数能代替压强读数吗':()=>label(340,57,'两扇等长时间窗，各有三次碰撞')+
    repeat(2,j=>{
      const y=185+207*j
      return arrow('M83 '+y+'H612',navy)+repeat(3,i=>{
        const px=174+i*149,impulse=j?[1,3,2][i]:1
        return path('M'+px+' '+(y-2)+'v'+(-36*impulse),j?red:blue,14)+label(px,y+31,impulse+' J₀',j?red:blue,24)
      })+label(345,y-(j?129:72),'累计冲量 '+(j?6:3)+' J₀',j?red:blue,26)
    })+label(340,479,'压强由单位面积上的冲量率确定',teal,26),

  '哪些概率可以直接相加':()=>label(340,51,'16 条路径按首尾两次偏转分类')+
    dot(260,242,'#e3edfe',145)+dot(421,242,'#dff6ee',145)+
    "<path d='M340.5 121.4A145 145 0 0 1 340.5 362.6 A145 145 0 0 1 340.5 121.4' fill='#ffe4b5'/>"+
    ring2(260,242,145,blue)+ring2(421,242,145,teal)+
    labelRow(212,215,'首步向右',blue)+labelRow(470,215,'末步向右',teal)+
    label(205,282,'4',blue,39)+label(340,267,'4',red,39)+label(474,282,'4',teal,39)+
    label(340,434,'两个事件的并集有 12 条路径',navy,26)+label(340,482,'另有 4 条路径首尾均向左',grey,25),
  '改变每次向右的概率':()=>distributionBars('四排板　每排向右概率 0.7',[.3**4,4*.7*.3**3,6*.49*.09,4*.7**3*.3,.7**4],
    p=>(p*100).toFixed(2)+'%','槽号等于向右的次数'),
  '实验　用同一块板检验大数规律':()=>distributionBars('八排对称板　每槽的路径数',[1,8,28,56,70,56,28,8,1],String,'中央槽概率 70 / 256 ≈ 27.34%'),
  '从分布估计抽样误差':()=>plot([1,10,0,5],[1,3,5,7,10],[0,1,2,3,4,5],'投球数 N / 100','百分点','四排板中间槽频率的标准误',(f,d,t)=>
    f(x=>Math.sqrt(.375*.625/x)*10,teal)+d(1,Math.sqrt(.375*.625)*10)+d(4,Math.sqrt(.375*.625)*5)+t(6.3,3.42,'N 增至 4 倍',navy)+t(6.3,2.83,'误差减半',teal)),
  '从靶面的一格恢复一条带':()=>label(340,47,'固定横坐标，累加允许的纵坐标')+
    dot(328,256,'#eef6ff',176)+ring2(328,256,176,blue)+poly('420,106 440,120 440,392 420,406','#ffb675',red)+
    arrow('M95 256H597',navy)+arrow('M328 433V65',navy)+path('M328 256L430 112V256',teal,4)+
    labelRow(375,165,'R',teal)+labelRow(384,290,'x')+labelRow(570,238,'x')+
    labelRow(298,95,'y')+label(338,483,'带长随 |x| 增大而缩短',teal,27),
  '平均落点离靶心多远':()=>plot([0,1,0,2],[0,.25,.5,.75,1],[0,.5,1,1.5,2],'r / R','R fᵣ','均匀圆靶的径向概率密度',(f,d,t)=>
    f(x=>2*x,blue)+path('M431 398V194',red,4)+d(2/3,4/3,red)+t(.435,1.59,'平均半径',red)+t(.43,1.35,'2R / 3',red)),

  '把直方图变成连续密度':()=>plot([0,1,0,1],[0,.25,.5,.75,1],[0,.25,.5,.75,1],'x','F(x)','累积分布　F(x) = P(X ≤ x)',(f,d,t)=>
    f(x=>x*x,blue)+f(x=>1.1*x-.28,red,.27,.976,4)+path('M303 349H447V248',teal,4)+d(.4,.16)+d(.7,.49)+
    t(.55,.054,'h',teal)+t(.805,.261,'ΔF',teal)+t(.289,.784,'割线斜率 ΔF / h',red)),

  '先辨认速度选择器的两道缝':()=>{
    const wheel=(x,a)=>dot(x,222,'#e8f2ff',107)+ring2(x,222,107,navy)+
      path('M'+x+' 222v-135',grey,3)+
      path('M'+x+' 222l'+(-106*Math.sin(a))+' '+(-106*Math.cos(a)),red,12)+dot(x,222,navy,13)
    return label(340,48,'沿轴观察　出口缝滞后 18°')+
      wheel(162,0)+wheel(518,Math.PI/10)+arrow('M218 151Q263 175 250 232',teal)+arrow('M574 151Q619 175 606 232',teal)+
      labelRow(162,376,'入口缝正对束流',red)+labelRow(518,376,'出口缝仍需转动',red)+
      label(337,460,'飞行时间 L / v ＝ 转过错角所需时间',navy,26)
  },
  '实验　狭缝选中的是一个速率窗':()=>plot([300,500,14,24],[300,350,400,450,500],[14,16,18,20,22,24],'v / (m/s)','转角 / °','转频 50 Hz，盘距 0.40 m',(f,d,t)=>
    box(255.4,214.4,215.1,122.4,'#d9f4e7',teal,0)+f(v=>7200/v,blue)+f(()=>18,grey,300,500,2)+
    d(360,20,red)+d(400,18,red)+d(450,16,red)+t(432,22,'360 至 450 m/s',teal)),
  '缩小缝宽要付出什么代价':()=>comparisonBars('中心速率保持 400 m/s',
    [1,2,3,4].map((a,i)=>{const span=7200/(18-a)-7200/(18+a);return ['半宽 '+a+'°',span,span.toFixed(1)+' m/s',i===1?red:blue]}),'窗口越窄，通过的分子越少'),
  '推导　飞行时间密度怎样换元':()=>plot([1.5,5,0,700],[2,3,4,5],[0,200,400,600],'t / ms','v / (m/s)','1 m 飞行段的时间与速率',(f,d,t)=>
    f(x=>1000/x)+d(2,500,red)+d(3,1000/3,teal)+d(4,250,teal)+
    t(3.31,550,'2 ms → 500 m/s',red)+t(3.81,437,'3 ms → 333 m/s',teal)+t(2.705,109,'4 ms → 250 m/s',teal)),
  '三种特征速率':()=>{
    const ticks=[422.1,476.3,517.0]
    return label(340,48,'300 K 氮气　同一条速率曲线')+arrow('M52 381H632',navy)+
      arrow('M72 413V72',navy)+path(repeat(151,i=>(i?'L':'M')+(72+i*3.56)+' '+(381-135*maxwell(i*8))),blue,5)+
      ticks.map((v,i)=>{
        const x=72+534*v/1200,y=381-135*maxwell(v)
        return path('M'+x+' 379V'+y,[red,teal,blue][i],4)+dot(x,y,[red,teal,blue][i],7)
      }).join('')+
      path('M260 114L211 96H105',red,3)+path('M284 121L356 94H490',teal,3)+path('M302 139L405 181H571',blue,3)+
      label(162,86,'峰值 422',red,23)+label(442,86,'平均值 476',teal,23)+label(498,169,'方均根值 517',blue,23)+
      labelRow(563,421,'v / (m/s)')+label(335,481,'高速一侧长尾把平均值向右拉',teal,27)
  },
  '从速率分布换到平动能分布':()=>plot([0,5,0,.6],[0,1,2,3,4,5],[0,.2,.4,.6],'ε / (kT)','kT f(ε)','平动能的概率密度',(f,d,t)=>
    f(x=>2*Math.sqrt(x/Math.PI)*Math.exp(-x))+d(.5,Math.sqrt(2/Math.PI/Math.E),red)+
    t(2.52,.51,'能量峰位为 kT / 2',red)+t(3.34,.345,'平均能量为 3 kT / 2',teal)),
  '从全体平均拆出入选组':()=>plot([0,1100,0,2.2],[0,300,500,800,1100],[0,.5,1,1.5,2],'v / (m/s)','10⁻³ s/m','区间平均需要重新归一化',(f,d,t)=>
    repeat(60,i=>{const x=300+200*i/60;return path('M'+(112+478*x/1100)+' 398V'+(398-306*maxwell(x)/2.2),'#9fd8ca',3)})+
    f(x=>maxwell(x))+t(766,1.817,'面积 37.63%',teal)+d(422,maxwell(422),red)),
  '同温的氮气与氧气':()=>plot([0,1250,0,2.4],[0,300,600,900,1200],[0,.5,1,1.5,2],'v / (m/s)','10⁻³ s/m','300 K　气体摩尔质量不同',(f,d,t)=>
    f(v=>maxwell(v))+f(v=>maxwell(v,394.84),red)+d(394.84,maxwell(394.84,394.84),red)+d(422.098,maxwell(422.098),blue)+
    t(805,2.12,'氧气 395 m/s',red)+t(879,1.68,'氮气 422 m/s',blue)),
  '把两条曲线叠在同一标尺上':()=>plot([0,3.2,0,1],[0,.5,1,1.5,2,2.5,3],[0,.25,.5,.75,1],'u = v / vₚ','vₚ f(v)','横轴和纵轴同时约化',(f,d,t)=>
    f(x=>maxwell(x*422.098,422.098)*.422098,blue,0,3.2,9)+
    repeat(24,i=>{const u=.13*i;return dot(112+478*u/3.2,398-306*maxwell(u*596.94,596.94)*.59694,red,4.7)})+
    t(2.353,.854,'蓝线 300 K',blue)+t(2.353,.707,'红点 600 K',red)),

  '坐标取一个薄片　积分掉两个方向':()=>label(340,53,'固定一个分量，横向坐标仍可任取')+
    poly('291,155 412,81 412,325 291,399','#dff1fc',blue)+poly('346,155 467,81 467,325 346,399','#fce5d7',red)+
    path('M291 155H346M412 81H467M412 325H467M291 399H346',grey,3)+
    arrow('M93 280H606',navy)+arrow('M173 376V97',navy)+arrow('M88 336L272 213',navy)+
    labelRow(602,322,'vₓ')+labelRow(136,108,'v𝓏')+labelRow(239,199,'vᵧ')+
    label(319,438,'dvₓ',red,28)+label(340,487,'两平面之间的点都被选入',teal,26),
  '球坐标的体积元从哪里来':()=>label(340,50,'速度空间的一个小体积元')+
    arrow('M190 406V92',navy)+arrow('M115 394H593',navy)+arrow('M107 310L253 457',navy)+
    path('M190 394L299 153M190 394L354 197M190 394L415 259M190 394L339 199',grey,2)+
    poly('299,153 326,93 396,148 354,197','#dcebf8',blue)+
    poly('326,93 396,148 472,225 376,150','#f9d5c5',red)+
    poly('354,197 396,148 472,225 415,259','#e0f3ed',teal)+
    path('M190 280A114 114 0 0 1 263 307',navy,4)+label(219,270,'θ',navy,28)+
    labelRow(267,132,'dv',blue)+labelRow(477,150,'v dθ',red)+labelRow(477,301,'v sinθ dφ',teal)+
    labelRow(350,351,'v')+labelRow(151,116,'v𝓏')+
    label(343,487,'三条微小棱长相乘',navy,27),
  '把薄球壳体积展开到一阶':()=>label(340,47,'半径 v，厚度 Δv')+
    dot(308,263,'#faddca',175)+ring2(308,263,175,red)+dot(308,263,'#f5fbff',146)+ring2(308,263,146,blue)+
    arrow('M308 263L410 161',blue)+dot(308,263,navy,7)+
    path('M454 258H483M454 246V270M483 246V270',red,4)+label(554,269,'Δv',red,29)+label(326,183,'v',blue,29)+
    labelRow(342,490,'薄壳体积的一阶项为 4πv² Δv',teal),
  '同一宽度下比较两种选择':()=>comparisonBars('基准速率取最概然速率',
    [['薄片',.843,'84.3%',blue],['球内',.428,'42.8%',teal],['薄片减球',.415,'41.5%',red]],'薄片含有球外的点'),
  '实验　同一批点切成薄片和球壳':()=>label(340,47,'在同一批速度点中取样')+repeat(2,j=>{
    const x=179+322*j,y=237
    return ring2(x,y,129,grey,3)+(j?ring2(x,y,65,red,14):box(x+56,y-123,17,246,'#fbe3cc',red,2))+
      repeat(107,i=>{
        const a=i*2.4,r=124*Math.sqrt((i+.5)/107),u=r*Math.cos(a),v=r*Math.sin(a)
        return dot(x+u,y+v,(j?Math.abs(r-65)<9:u>=56&&u<=73)?red:blue,4.2)
      })+label(x,412,j?'限制速率':'限制分量',j?red:blue,26)
  })+label(337,478,'图示为过原点的二维截面',teal,26),
  '数值检验　体积变化能解释多少':()=>comparisonBars('外壳与内壳之比',
    [['几何体积',3.02,'3.02',blue],['入选概率',.507,'0.507',teal],['平均密度',.168,'0.168',red]],'两层厚度均为 200 m/s'),


  '从速度空间直接数碰壁分子':()=>label(340,47,'在 Δt 内能够到达壁面的分子')+wall()+
    poly('142,226 506,121 506,303 142,408','#e2f1ff',blue)+
    arrow('M142 226L500 123',blue)+arrow('M142 408L500 305',blue)+
    path('M142 209V136M506 120V90',grey,3)+path('M142 140H504',teal,4)+
    labelRow(308,113,'vₓ Δt',teal)+labelRow(586,215,'面积 A')+
    repeat(17,i=>{const x=165+i*19;return dot(x,237+(i*61%143)-(x-142)*.289,teal,6)})+
    label(340,477,'体积取底面积乘法向高度',teal,26),
  '用半轴高斯积分复核通量':()=>plot([-2,2,0,.7],[-2,-1,0,1,2],[0,.2,.4,.6],'uₓ = vₓ / vₚ','密度','只累加正向穿过壁面的粒子',(f,d,t)=>
    f(x=>Math.exp(-x*x)/Math.sqrt(Math.PI))+f(x=>x*Math.exp(-x*x)/Math.sqrt(Math.PI),red,0,2)+
    t(-1.176,.58,'分量密度',blue)+t(1.18,.409,'乘以 uₓ',red)+t(-1.26,.282,'离开壁面',grey)),
  '碰壁时的平均方向余弦':()=>plot([0,1,0,2],[0,.25,.5,.75,1],[0,.5,1,1.5,2],'μ = cosθ','概率密度','入射半球内的方向余弦',(f,d,t)=>
    f(()=>1,blue)+f(x=>2*x,red)+d(2/3,4/3,red)+t(.274,1.209,'气室 1',blue)+t(.434,1.69,'壁面 2μ',red)+t(.672,.44,'壁面平均 2/3',teal)),
  '测压盒　逐项核对抵消关系':()=>label(343,49,'同一批快慢分子，两种计数')+
    repeat(2,i=>{
      const k=i?2:4,y=143+187*i
      return label(335,y-33,i?'撞壁事件中　快组占 3/4':'气室内部　快慢各一半',navy,27)+
        repeat(8,j=>dot(99+69*j,y+23,j<k?blue:red,22))
    })+label(195,462,'慢组 100 m/s',blue,25)+label(481,462,'快组 300 m/s',red,25),
  '从体内分布推到束流的峰':()=>plot([0,1200,0,2.3],[0,300,600,900,1200],[0,.5,1,1.5,2],'v / (m/s)','10⁻³ s/m','峰值移动与重新归一化',(f,d,t)=>
    f(x=>maxwell(x))+f(x=>x*maxwell(x)/476.287,red)+d(422.1,maxwell(422.1),blue)+d(516.96,maxwell(516.96)*516.96/476.287,red)+
    t(832,2.016,'束流峰位 517',red)+t(918,1.587,'气室峰位 422',blue)),
  '出孔分子每颗带走多少平动能':()=>comparisonBars('只看平均平动能',
    [['气室内',1.5,'3 kT / 2',blue],['穿孔束',2,'2 kT',red]],'每次穿孔多带走 kT / 2'),
  '把仪器读数还原到一次计数':()=>label(340,49,'1 ms 闸门　从小孔到探测屏')+
    repeat(3,i=>{
      const y=95+137*i
      return box(87,y,506,76,['#edf5ff','#e9f8f3','#fff1e7'][i],[blue,teal,red][i])+
        label(340,y+48,['穿过小孔　9.35 × 10⁷','落在圆屏　3.08 × 10⁶','落入低速窗　9.79 × 10⁵'][i],[blue,teal,red][i],28)+
        (i<2?arrow('M302 '+(y+82)+'v43',navy)+labelRow(441,y+116,['× 0.03296','× 0.3175'][i]):'')
    })+labelRow(340,494,'计数标准差约为 989',teal),

  '实验　根据三次读数反求标高':()=>plot([0,8,0,1],[0,2,4,6,8],[0,.2,.4,.6,.8,1],'z / km','n / n₀','300 K 等温气柱',(f,d,t)=>
    f(x=>Math.exp(-x/9.08089))+f(x=>Math.exp(-x/6.35662),red)+
    d(0,1,blue)+d(4,.643724,blue)+d(8,.41438,blue)+t(4.075,.785,'0.644',blue)+t(7.32,.547,'0.414',blue)+t(2.92,.23,'氩气',red)+t(6.66,.851,'氮气',blue)),
  '悬浮颗粒与浮力':()=>label(340,50,'浸没的球形颗粒')+
    box(111,99,455,323,'#e6f2ff',blue,4)+path('M111 99H566',teal,5)+dot(310,235,'#ffe4c1',61)+ring2(310,235,61,red)+
    arrow('M310 235V121',teal)+arrow('M310 235V395',red)+dot(310,235,navy,8)+
    labelRow(433,156,'浮力 ρ液 Vg',teal)+labelRow(434,366,'重力 ρ粒 Vg',red)+labelRow(340,476,'有效质量取两种密度之差乘体积'),
  '悬浮粒子的半径怎样影响沉降标高':()=>plot([0,2,0,1],[0,.5,1,1.5,2],[0,.25,.5,.75,1],'z / Hₐ','n / n₀','颗粒半径加倍，标高缩至八分之一',(f,d,t)=>
    f(x=>Math.exp(-x))+f(x=>Math.exp(-8*x),red)+d(1,1/Math.E,blue)+d(.125,1/Math.E,red)+
    t(1.46,.559,'半径 a',blue)+t(.572,.139,'半径 2a',red)),
  '在旋转系里重新做一遍受力平衡':()=>label(342,53,'俯看等温气筒中的一个小体积元')+
    dot(285,260,'#edf6ff',172)+ring2(285,260,172,blue)+ring2(285,260,94,grey,3)+
    arrow('M176 131Q245 77 338 106',blue)+label(212,152,'ω',blue,31)+dot(285,260,navy,7)+
    box(361,238,38,44,'#f8cfb6',red,3)+arrow('M376 260H233',blue)+arrow('M384 260H529',red)+
    labelRow(295,218,'压力合力',blue)+labelRow(548,227,'离心力',red)+label(286,314,'r',grey)+
    labelRow(340,488,'共转系中力平衡，外侧压强更大',teal),
  '实验　转筒里应该对什么量作图':()=>plot([0,1,0,1],[0,.25,.5,.75,1],[0,.25,.5,.75,1],'x 或 x²','ln(n/n₀)','x = r/R　同一组读数换横坐标',(f,d,t)=>
    f(x=>.898*x*x,blue)+f(x=>.898*x,red)+d(.5,.2245,blue)+d(.25,.2245,red)+
    t(.335,.612,'按 x² 作图',red)+t(.767,.305,'按 x 作图',blue)),
  '等体积与等厚圆环的取样差别':()=>label(340,51,'厚度相同的两条环带')+
    dot(317,254,'#ebf5ff',171)+ring2(317,254,171,navy)+ring2(317,254,56,blue,19)+ring2(317,254,133,red,19)+dot(317,254,navy,8)+
    path('M317 254H568',grey,3)+labelRow(576,240,'r')+labelRow(318,169,'外环',red)+labelRow(318,292,'内环',blue)+
    label(339,476,'每层体积与半径成正比',teal,28),
  '圆筒里随机抽到哪一层':()=>plot([0,1,0,1],[0,.25,.5,.75,1],[0,.25,.5,.75,1],'x = r/R','累计份额','半径 x 以内的粒子数占比',(f,d,t)=>
    f(x=>x*x)+f(x=>Math.expm1(.898*x*x)/Math.expm1(.898),red)+d(.5,.25,blue)+d(.5,.173,red)+
    t(.29,.719,'停转 25.0%',blue)+t(.298,.552,'旋转 17.3%',red)+path('M351 398V319',grey,3)),
  '大热源近似是在哪一步用的':()=>label(340,47,'复合系统的总能量固定')+
    box(63,88,550,305,'#e9f4ff',navy)+gas(90,112,490,246,54)+
    box(104,158,170,157,'#ffebdc',red)+label(189,211,'小系统',red,27)+label(189,270,'Eᵢ',red,31)+
    arrow('M281 226H385',red)+arrow('M385 261H281',blue)+box(402,171,154,120,'#f6fbff',blue)+
    labelRow(478,214,'大热源',blue)+labelRow(478,262,'E总 − Eᵢ',blue)+labelRow(339,467,'用熵的一阶展开估计热源的态数',teal),
  '从平均能量求单模热容':()=>plot([0,2,0,1],[0,.5,1,1.5,2],[0,.25,.5,.75,1],'kT / Δ','Cᵥ,ₘ / R','量子谐振子的单模热容',(f,d,t)=>
    f(z=>z===0?0:(1/z)**2*Math.exp(-1/z)/(1-Math.exp(-1/z))**2)+
    t(.58,.217,'冻结区',grey)+t(1.39,.668,'趋向经典极限',teal)),


  '由两次加热反推储能项数':()=>comparisonBars('两摩尔样品　温升均为 10 K',
    [['装气体',515,'515 J',blue],['空容器',100,'100 J',red],['气体吸热',415,'415 J',teal]],'先减去空容器，再按物质的量折算'),
  '检查动能展开中的交叉项':()=>label(340,49,'沿键轴分解两原子的速度')+
    repeat(2,i=>{
      const y=174+i*167
      return path('M146 '+y+'H526',grey,8)+dot(146,y,blue,34)+dot(526,y,red,23)+dot(273,y,teal,9)+
        labelRow(335,y+58,i?'相对质心的运动':'质心平动')+
        (i?arrow('M146 288H72',blue)+arrow('M481 288H629',red):
          arrow('M146 111H249',blue)+arrow('M481 111H584',red))
    })+label(338,477,'质心系中两粒子动量之和为零',teal,27),
  '线性分子与非线性分子':()=>label(340,55,'3 个原子，共有 9 个空间坐标')+
    path('M81 214H278M407 158L492 226L578 158',grey,10)+
    dot(81,214,red,33)+dot(180,214,navy,28)+dot(278,214,red,33)+
    dot(407,158,blue,24)+dot(492,226,red,41)+dot(578,158,blue,24)+
    label(180,322,'直线形 CO₂',navy,28)+label(492,322,'折线形 H₂O',navy,28)+
    labelRow(180,377,'3 平动，2 转动')+labelRow(492,377,'3 平动，3 转动')+
    label(180,445,'4 个振动模',teal)+label(492,445,'3 个振动模',teal),
  '实验　等量气体升温十开尔文':()=>comparisonBars('1 mol　定容升温 10 K',
    [['单原子',124.7,'124.7 J',blue],['刚性双原子',207.9,'207.9 J',teal],['振动双原子',291,'291.0 J',red],['直线三原子',540.4,'540.4 J',red]],'后两项取振动充分激发的经典极限'),
  '从一条热容曲线读温区':()=>label(340,48,'双原子分子的三个热容平台')+
    arrow('M96 411V74',navy)+arrow('M96 410H613',navy)+
    path('M96 348H193C258 348 243 234 310 234H380C454 234 446 123 519 123H601',blue,6)+
    repeat(3,i=>labelRow(57,357-i*112,['3/2','5/2','7/2'][i]))+
    labelRow(179,312,'平动',teal)+labelRow(332,201,'加转动',teal)+labelRow(520,96,'加振动',teal)+
    labelRow(340,462,'Cᵥ,ₘ / R 随温度的变化示意'),
  '检验　把弹簧劲度加到四倍':()=>plot([-3,3,0,.9],[-3,-2,-1,0,1,2,3],[0,.2,.4,.6,.8],'位移 / 原标准差','密度','同温度下的平衡位移分布',(f,d,t)=>
    f(x=>Math.exp(-.5*x*x)/Math.sqrt(2*Math.PI))+f(x=>2*Math.exp(-2*x*x)/Math.sqrt(2*Math.PI),red)+
    t(1.56,.708,'劲度 4κ',red)+t(-1.683,.503,'劲度 κ',blue)+t(1.961,.438,'宽度减半',teal)),
  '检验均分的边界　有限行程':()=>plot([-1.5,1.5,0,1],[-1.5,-1,0,1,1.5],[0,.25,.5,.75,1],'q / L','相对权重','坐标被截断，边界项不再为零',(f,d,t)=>
    f(x=>Math.exp(-4*x*x),blue,-1,1)+f(x=>Math.exp(-.28*x*x),red,-1,1)+
    path('M191.7 398V91M510.3 398V91',grey,3)+d(-1,Math.exp(-.28),red)+d(1,Math.exp(-.28),red)+
    t(-.616,.645,'高温',red)+t(.655,.419,'低温',blue)),
}


const kineticDrawings={
  ...kineticNotes,
  '同一组碰壁数据问两类问题':()=>repeat(3,i=>box(102+161*i,399-[120,300,180][i],112,[120,300,180][i],'#d8edff',blue,3)+label(158+161*i,375-[120,300,180][i]/2,[2,5,3][i])+label(158+161*i,449,'第 '+(i+1)+' 段',navy,26))+
    path('M71 199H598',red,3)+label(502,164,'平均 10/3',red,27),
  '对照　两个粒子总是一起走':()=>repeat(3,i=>{const y=58+146*i
    return box(80,y,329,111,'#eaf4fd')+path('M246 '+y+'v111',grey,3)+dot(154,y+59,teal,20)+dot(i===0?343:i===1?201:343,y+59,blue,20)+
      (i===1?path('M155 '+(y+59)+'h48',navy,7):i===2?path('M155 '+(y+59)+'h188',navy,4):'')+
      label(527,y+68,['相互独立','一起移动','分居两侧'][i],navy,29)}),
  '给高尔顿板逐排填数':()=>[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]].map((row,i)=>row.map((n,j)=>{
      const x=340+125*j-62.5*i,y=58+101*i
      return (i<4?path('M'+x+' '+y+'l-62.5 101M'+x+' '+y+'l62.5 101',grey,3):'')+
        dot(x,y,i===4?teal:blue,29)+label(x,y+10,n,'white',27)
    }).join('')).join(''),
  '等高的柱子是否有相同概率':()=>axes('v','f')+box(163,171,139,243,'#d9effd',blue,0)+box(302,171,278,243,'#dbf4ef',teal,0)+
    label(233,307,'14%',blue)+label(441,307,'28%',teal)+label(166,455,'300',navy,24)+label(302,455,'350',navy,24)+label(563,455,'450',navy,24)+label(363,130,'柱高均为 0.0028 s/m'),
  '圆靶上怎样把面积密度改成径向密度':()=>dot(338,250,teal,197)+dot(338,250,'#eef7fe',98.5)+dot(338,250,navy,6)+
    arrow('M340 250H529',navy)+label(383,231,'R/2',navy,25)+label(451,142,'3/4','#fff',29)+label(338,491,'外环与内圆的面积比为 3∶1'),
  '等宽时间窗对应多宽的速率窗':()=>plot([2,4,200,525],[2,2.5,3,3.5,4],[250,300,350,400,450,500],'飞行时间 / ms','m/s','程长 1 m 的换元曲线',(f,d,t)=>f(v=>1000/v)+[2,3,4].map(v=>d(v,1000/v)).join('')+t(3.4,450,'v = L / t',teal)),
  '麦克斯韦速率曲线':()=>maxwellPlot('peak'),
  '逐步求峰值　为什么零点不能当答案':()=>maxwellPlot('peak'),
  '归一化第一步　求半轴高斯积分':()=>axes('x','y')+path('M106 86A327 327 0 0 1 433 414',grey,3)+
    path('M92 414L404 128M92 414L499 233',blue)+path('M300 223 A282 282 0 0 1 350 300',teal,20)+label(389,253,'dA',teal,25)+label(193,258,'r',blue)+label(395,374,'第一象限'),
  '只考察选定速率区间':()=>maxwellPlot('band'),
  '怎样把实验窗的面积算出来':()=>maxwellPlot('band'),
  '实验　升温时固定同一道速度窗':()=>maxwellPlot('hot'),
  '高速尾部藏着多少分子':()=>maxwellPlot('tail'),
  '一个分子在两张图上的位置':()=>path('M92 135H617M148 37V461',navy,4)+path('M148 135H385V451',grey,4)+arrow('M148 135L380 444',teal)+
    label(283,111,'300',blue)+label(448,289,'−400',blue)+label(225,357,'500',teal)+label(612,110,'vₓ')+label(105,54,'vᵧ'),
  '各向同性为什么不等于分量独立':()=>dot(324,248,'#dfedfb',174)+repeat(29,i=>dot(324+174*Math.cos(i*.2167),248+174*Math.sin(i*.2167),blue,6))+
    path('M86 248H596M324 66V441',navy,4)+path('M463 143V352',red,6)+label(538,137,'0.8 v₀',red,24)+label(608,288,'vₓ')+label(325,484,'固定速率球面的二维截面',navy,27),
  '定出高斯曲线的宽度':()=>plot([-3,3,0,.65],[-3,-2,-1,0,1,2,3],[0,.2,.4,.6],'uₓ = vₓ / vₚ','gᵤ','单分量的归一化密度',(f,d,t)=>f(x=>Math.exp(-x*x)/Math.sqrt(Math.PI))+d(0,1/Math.sqrt(Math.PI))+t(-1.87,.49,'负方向',blue)+t(1.87,.49,'正方向',blue)),
  '同一标尺下的区间概率':()=>box(59,68,556,368,'#f3f7fc',grey)+box(219,68,236,368,'#d6eafb',blue,0)+dot(337,252,teal,118)+
    label(337,262,'球内','#fff')+label(337,113,'薄片',blue)+label(337,481,'球内的点全落在薄片内',navy,27),
  '为什么不能按入射角等分粒子':()=>dot(340,265,'#dcefff',192)+path('M340 30V487',navy,4)+repeat(2,i=>{
      const a=[.40,1.17][i],r=192*Math.sin(a),y=265-192*Math.cos(a)
      return '<ellipse cx="340" cy="'+y+'" rx="'+r+'" ry="'+r*.18+'" stroke="'+(i?teal:blue)+'" stroke-width="5" fill="none"/>'+path('M340 265L'+(340+r)+' '+y,i?teal:blue,3)
    })+label(201,69,'小角度',blue,26)+label(339,497,'球上的环带长度随极角改变',navy,26),
  '哪一段入射角贡献最多':()=>plot([0,90,0,1.1],[0,15,30,45,60,75,90],[0,.25,.5,.75,1],'入射角 / °','w','按弧度定义的入射角密度',(f,d,t)=>f(a=>Math.sin(a*Math.PI/90))+d(45,1)+t(45,.49,'峰位 45°',teal)),
  '小孔泻流中的分子束':()=>maxwellPlot('beam'),
  '实验　用两个区间看出选择偏差':()=>maxwellPlot('beam'),
  '从小孔计数到屏上计数':()=>box(102,63,29,164,'#c5d4e0')+box(102,259,29,194,'#c5d4e0')+path('M127 242H555M127 242L555 132M127 242L555 352',blue,4)+
    box(555,125,24,230,'#b5e7df',teal)+label(126,40,'小孔')+label(600,104,'屏',teal)+label(528,197,'Rₛ')+label(340,356,'L')+arrow('M151 381H532',navy),
  '标高与测温':()=>plot([0,20,0,1],[0,5,10,15,20],[0,.25,.5,.75,1],'z / km','n/n₀','300 K 下的等温模型',(f,d,t)=>f(z=>Math.exp(-.028*9.8*z*1000/(8.314*300)))+f(z=>Math.exp(-.032*9.8*z*1000/(8.314*300)),teal)+t(13,.53,'氮气',blue)+t(5,.18,'氧气',teal)),
  '怎样用第三个高度检查等温假设':()=>plot([0,800,-.1,0],[0,200,400,600,800],[-.09,-.06,-.03,0],'z / m','对数','ln(n/n₀) 随高度的斜率',(f,d,t)=>f(z=>-.09*z/800)+d(400,-.045)+t(565,-.026,'中点',teal)),
  '从重力场换到旋转场':()=>dot(339,253,'#dfeffa',202)+repeat(52,i=>{
    const a=i*2.4,r=195*((i+1)/53)**.24
    return dot(339+Math.cos(a)*r,253+Math.sin(a)*r,teal,7)})+
    dot(339,253,navy)+arrow('M339 253H494',red)+label(409,223,'r',red)+label(341,495,'共转系中外侧的数密度较大',navy,27),
  '微观态与能级的概率':()=>repeat(2,i=>{const y=373-i*244
    return path('M125 '+y+'H567',navy)+repeat(i?4:1,j=>dot(i?188+101*j:340,y-30,i?teal:blue,19))+label(74,y+11,i?'E₂':'E₁')+
      label(341,y+50,i?'4 个态，每态权重 1/2':'1 个态，权重 1',i?teal:blue,27)})+label(342,264,'总占据数之比　2∶1'),
  '汇报前检验　是不是同一种抽样':()=>maxwellPlot('beam'),
}

// The axes, model parameters and units below match the values in the lessons.
function balanceSlice(energy=false) {
  return label(338,62,energy?'薄层的能量收支':'薄层的粒子数收支')+
    box(39,132,594,218,energy?'url(#rod)':'#e8f3fc',navy,0)+box(255,132,145,218,'#f6fcfb',teal,0)+
    label(327,251,energy?'ΔU':'ΔN',teal,38)+arrow('M72 232H244',red)+label(150,193,'J(x)',red)+
    arrow('M408 232H558',blue)+label(520,193,'J(x + Δx)',blue,27)+
    path('M255 365v19H400v-19',navy,3)+label(327,425,'Δx')+label(323,489,'积累率 = 流入率 − 流出率',navy,27)
}
function logKn(kind){
  return plot([-2,2,0,1],[-2,-1,0,1,2],[0,.25,.5,.75,1],'log₁₀ Kn',kind?'Y':'概率',
    kind?'两种极限的标度':'法向飞行的直达概率',(c,p,t)=>
      kind?c(()=>1,blue,-2,-1)+c(x=>10**(-x),teal,.6,2)+t(-1.35,.86,'连续区',blue)+t(1.25,.41,'∝ 1/Kn',teal)+t(.02,.62,'过渡区待测',navy):
      c(x=>Math.exp(-(10**(-x))),blue)+[-1,0,1].map(x=>p(-x,Math.exp(-(10**x)),teal)).join('')+t(-1,.18,'中途碰撞',blue)+t(1.02,.68,'直达冷壁',teal))
}
function changeOfPhase(ice=false) {
  return axes('T','p')+path('M121 399Q199 386 266 293',teal)+
    path('M266 293Q467 259 547 101',blue)+path(ice?'M266 293L182 67':'M266 293L330 65',red)+
    dot(266,293,navy)+dot(547,101,blue,11)+label(545,64,'临界点',blue,27)+
    label(ice?152:188,183,'固体')+label(ice?340:397,157,'液体')+label(538,330,'气体')+
    label(331,340,'三相点',navy,26)+label(341,481,ice?'普通冰的熔化线示意':'常见的正斜率熔化线',red,26)
}
function saturationBar() {
  return label(339,58,'水汽分压固定在 2.064 kPa')+
    [[16,1.82],[18,2.064],[20,2.34],[25,3.17]].map(([temp,ps],i)=>{
      const x=95+136*i,h=ps*88
      return box(x,404-h,78,h,i===0?'#ffcdb7':'#cce3fb',i===0?red:blue,3)+
        label(x+39,445,temp+' ℃',navy,24)+label(x+39,385,ps,navy,23)
    }).join('')+
    path('M55 222H628',teal,5)+label(330,492,'柱高为当地温度下的饱和水汽压',navy,25)
}
function reducedIsotherm(mode) {
  const P=(u,t=.9)=>8*t/(3*u-1)-3/(u*u)
  return plot([.5,2.7,.25,1.25],[.5,1,1.5,2,2.5],[.25,.5,.75,1,1.25],'u = v / v临','P',
    mode===1?'均匀态的两个极值':mode===2?'等面积线与两相端点':mode===4?'等面积条件 · t = 0.9':'两处极值在临界点合并',(c,p,t)=>{
      if(mode===3)return c(v=>P(v,.9),blue)+c(v=>P(v,1),red)+p(1,1,teal)+t(1.46,1.1,'t = 1',red)+t(1.57,.55,'t = 0.9',blue)
      const a=.71859719,b=1.528505,l=.6034019,g=2.3488424,s=.64699835
      if(mode===4) {
        const x=u=>112+478*(u-.5)/2.2, y=v=>398-306*(v-.25)
        const area=(lo,hi,color)=>'<path fill="'+color+'" d="M'+x(lo)+' '+y(s)+
          repeat(121,i=>{const u=lo+(hi-lo)*i/120;return 'L'+x(u)+' '+y(P(u))})+'L'+x(hi)+' '+y(s)+'Z"/>'
        const m=1.09052663
        return area(l,m,'#ffb594')+area(m,g,'#98dac6')+c(v=>P(v),blue)+c(()=>s,teal,l,g,4)+
          t(.84,.324,'负面积',red)+t(1.64,.846,'正面积',teal)+t(1.68,1.086,'两块面积大小相等',navy)
      }
      return c(v=>P(v),blue)+c(()=>s,teal,l,g,4)+
        (mode===1?p(a,P(a),red)+p(b,P(b),red)+t(1.17,.99,'正斜率区',red)+t(1.82,.39,'t = 0.9',navy):
        p(l,s,teal)+p(g,s,teal)+t(1.59,.9,'P = 0.647',teal)+t(1.62,.43,'平台宽约 1.745',navy))
    })
}
const matterDrawings={
  '先选定动量通量的正方向':()=>path('M64 248H616',grey,3)+arrow('M132 124H542',red)+arrow('M132 378H283',blue)+
    label(344,82,'上层较快',red)+label(221,438,'下层较慢',blue)+
    dot(404,154,red)+arrow('M404 154L470 337',red)+dot(172,335,blue)+arrow('M172 335L204 157',blue)+label(528,479,'向上为正',navy,25),
  '管内速度为何中间大':()=>box(72,93,543,306,'#eaf5ff',navy,0)+path('M72 92H615 M72 399H615',navy,13)+
    path('M164 97Q917 246 164 395',teal,4)+repeat(9,i=>{const q=(i-4)/5;return arrow('M164 '+(246+149*q)+'h'+375*(1-q*q),blue)})+
    label(339,49,'轴向速度剖面')+label(341,466,'壁面无滑移，中心最快',teal),
  '推导　流量为什么含四次方':()=>plot([0,1,0,2],[0,.25,.5,.75,1],[0,.5,1,1.5,2],'径向距离 r / R','相对值','圆管内的速度与环带流量',(c,p,t)=>
    c(x=>1-x*x,blue)+c(x=>4*x*(1-x*x),teal)+t(.37,.35,'流速比',blue)+t(.54,1.76,'单位半径比的流量份额',teal)),
  '小球落下后多久才接近匀速':()=>plot([0,5,0,1.15],[0,1,2,3,4,5],[0,.5,1],'时间 t / τ','v / v终','从静止到终速',(c,p,t)=>
    c(x=>1-Math.exp(-x),blue)+p(3,1-Math.exp(-3))+t(3.2,.71,'约为终速的 95%',teal)),
  '推导　薄片的宽度如何消失':()=>balanceSlice(),
  '哪个位置的颜色先变浅':()=>plot([0,4,0,2],[0,1,2,3,4],[0,1,2],'位置','密度','峰顶流失，谷底积累',(c,p,t)=>
    c(x=>1+.81*Math.cos((x-1)*Math.PI/2),blue)+c(x=>1+.28*Math.cos((x-1)*Math.PI/2),teal)+
    t(.98,.66,'稍后',teal)+t(3.21,1.31,'初始',blue)+p(1,1.81,red)+p(3,.19,red)),
  '扩散抹平一条条色带需要多久':()=>plot([0,2,0,1],[0,.5,1,1.5,2],[0,.5,1],'时间 / τ长','振幅比','波长缩短一半，衰减快四倍',(c,p,t)=>
    c(x=>Math.exp(-x),blue)+c(x=>Math.exp(-4*x),teal)+t(.5,.29,'短波',teal)+t(1.02,.57,'长波',blue)),
  '实验　先找整体漂移':()=>plot([0,4,0,80],[0,1,2,3,4],[0,20,40,60,80],'时间 / s','μm²','位移二阶矩与方差',(c,p,t)=>
    c(x=>4*x*x+2*x,red)+c(x=>2*x,teal)+p(2,20,red)+p(4,72,red)+p(2,4)+p(4,8)+t(1.45,43,'含漂移',red)+t(3.04,14,'扣除漂移',teal)),
  '例题　双棒的温度和热流仪表':rodPlot,
  '推导　升温需要热流有多大差别':()=>balanceSlice(true),
  '多长时间才值得读取稳态温度':()=>plot([0,1,0,1.2],[0,.25,.5,.75,1],[0,.5,1],'位置 x / L','偏差比','两端恒温时的最慢衰减分量',(c,p,t)=>
    c(x=>Math.sin(Math.PI*x),red)+c(x=>Math.sin(Math.PI*x)/Math.E,blue)+c(x=>Math.sin(Math.PI*x)/Math.E**2,teal)+
    t(.5,1.08,'初始',red)+t(.52,.47,'经过 τ',blue)),
  '双层板的温降怎样分配':()=>plot([0,4,20,80],[0,1,2,3,4],[20,40,60,80],'距热端 / cm','℃','不同斜率，相同热流密度',(c,p,t)=>
    c(x=>80-15*x,grey,0,4,4)+c(x=>80-10*x,red,0,2)+c(x=>60-20*(x-2),blue,2,4)+
    p(2,60,teal)+t(2.7,63,'60 ℃',teal)+t(1.4,40,'均匀板',grey)),
  '把两层改成并排放置':()=>repeat(2,i=>{
    const y=93+244*i
    return label(336,y-36,i?'并联 · 两条路径':'串联 · 同一股热流')+
      box(80,y,515,111,'#f5f9ff',navy,4)+box(61,y-9,40,129,'#ffdfb8',red)+box(574,y-9,40,129,'#d1e2ff',blue)+
      (i?path('M103 '+(y+55)+'H574',grey,4)+arrow('M168 '+(y+27)+'H499',teal)+arrow('M168 '+(y+83)+'H499',teal):
        path('M336 '+y+'v109',grey,4)+arrow('M162 '+(y+56)+'H513',teal))
  }),
  '相对速率能用两个平均速率相减吗':()=>repeat(2,i=>{
    const y=151+211*i
    return dot(122,y,red,33)+dot(420+(i?0:109),y,teal,33)+arrow('M157 '+y+'h115',red)+
      arrow(i?'M455 362h115':'M494 151h-115',teal)+label(330,y-62,i?'并行 · 相对速率为零':'迎面 · 相对速率为 2v')
  }),
  '按扫过的体积计数':()=>[165,512].map(x=>'<ellipse cx="'+x+'" cy="259" rx="49" ry="147" fill="#cfe6fa" stroke="'+blue+'" stroke-width="4"/>').join('')+
    path('M165 112H512M165 406H512',blue,4)+gas(230,137,199,245,13)+arrow('M171 66H506',teal)+label(334,46,'g Δt',teal)+
    label(337,472,'扫掠体积 = 截面 × 路程'),
  '实验　直径加倍有两种做法':()=>plot([.35,.7,10,80],[.35,.45,.55,.65,.7],[20,40,60,80],'甲的直径 / nm','λ / nm','改变甲的直径，乙保持 0.35 nm',(c,p,t)=>
    c(x=>73.5*(.35/x)**2,blue)+c(x=>73.5*(.7/(.35+x))**2,teal)+t(.599,48,'痕量甲',teal)+t(.51,20,'纯甲',blue)+p(.7,32.666)+p(.7,18.375,blue)),
  '用一排薄层代替一整段路程':()=>label(340,53,'按等距离分成薄层')+
    repeat(6,i=>box(67+91*i,101,91,267,'#f5faff',grey,0)+repeat([10,8,6,5,4,3][i],j=>dot(112+91*i,125+24*j,blue)))+
    arrow('M78 411H603',teal)+label(340,474,'未碰撞的分子数逐层减少',teal,28),
  '典型距离有几种读法':()=>plot([0,4,0,1],[0,1,2,3,4],[0,.5,1],'距离 x / λ','S','中位数与平均自由程',(c,p,t)=>
    c(x=>Math.exp(-x),blue)+p(Math.log(2),.5,teal)+p(1,Math.exp(-1),red)+t(1.65,.58,'中位 0.693 λ',teal)+t(2.02,.32,'平均 λ',red)),
  '实验　由半透过厚度反算自由程':()=>plot([0,8,0,1],[0,2,4,6,8],[0,.5,1],'厚度 / mm','S','透过率的两把长度标尺',(c,p,t)=>
    c(x=>Math.exp(-x/2),blue)+c(x=>Math.exp(-x/4),teal)+p(2,1/Math.E,blue)+p(4,1/Math.E)+t(4.85,.6,'λ = 4 mm',teal)+t(1.4,.11,'λ = 2 mm',blue)),
  '从两次计数消除未知入射强度':()=>plot([0,8,4.5,10.5],[0,2,4,6,8],[5,7,9],'厚度 / mm','ln N','对数计数的斜率为 −1 / λ',(c,p,t)=>
    c(x=>Math.log(6020)+.5-x/4,teal)+p(2,Math.log(6020),red)+p(6,Math.log(2215),red)+t(2.1,9.22,'6020',red)+t(6,6.76,'2215',red)),
  '为什么这里出现六分之一':()=>dot(332,250,'#e9f4fc',189)+
    repeat(6,i=>{const a=i*Math.PI/3;return arrow('M332 250l'+Math.round(155*Math.sin(a))+' '+Math.round(155*Math.cos(a)),i===3?red:blue)})+
    dot(332,250,navy,15)+label(513,98,'向上 1/6',red)+label(340,487,'六方向模型的投影示意',navy,27),
  '恒温降压带来两种相反作用':()=>plot([.25,1.5,0,4],[.25,.5,1,1.5],[0,1,2,3,4],'压强比','倍数','恒温下各量除以初值',(c,p,t)=>
    c(x=>1/x,red)+c(()=>1,teal)+p(1,1)+p(.5,2,red)+t(.94,2.35,'扩散系数',red)+t(.67,.51,'黏度、热导率',teal)),
  '固定压强升温又会怎样':()=>plot([1,2,1,3],[1,1.25,1.5,1.75,2],[1,1.5,2,2.5,3],'温度比','倍数','定压升温 · 硬球模型',(c,p,t)=>
    c(x=>x**1.5,red)+c(x=>Math.sqrt(x),teal)+t(1.44,2.28,'扩散系数',red)+t(1.76,1.1,'黏度、热导率',teal)),
  '实验　数密度减半后读出扩散斜率':()=>plot([0,5,0,250],[0,1,2,3,4,5],[0,50,100,150,200,250],'时间 / μs','μm²','位移方差的增长率',(c,p,t)=>
    c(x=>24.3*x,blue)+c(x=>48.6*x,teal)+t(1.69,134,'密度减半',teal)+t(4.12,55,'原密度',blue)),
  '从连续介质走到两壁直接交换':()=>repeat(2,i=>{
    const y=92+236*i
    return label(339,y-29,i?'自由分子区':'连续介质区')+path('M74 '+y+'h533',red,12)+path('M74 '+(y+132)+'h533',blue,12)+
      (i?arrow('M213 334L480 453',teal)+arrow('M529 453L372 335',blue):path('M169 97l51 32 -48 27 100 -6 -33 42 71 -31 49 43 32 -61 95 31 -41 45',teal,6))
  }),
  '用无碰撞概率检查两个极限':()=>logKn(false),
  '例题　把杜瓦瓶分成三条漏热通道':()=>label(337,57,'热流率分项 · W')+
    [red,blue,teal].map((c,i)=>box(69+182*i,104,35,35,c,c,4)+label(155+182*i,133,['气体','支撑','辐射'][i],c,25)).join('')+
    [.60,.06,.006].map((q,i)=>{
      let x=137
      return label(77,240+94*i,['初始','抽气','再抽'][i],navy,24)+[q,.25,.15].map((v,j)=>{
        const b=box(x,200+i*94,v*401,53,[red,blue,teal][j],'#ffffff',0);x+=v*401;return b
      }).join('')+label(x+51,239+i*94,Number((q+.4).toFixed(3)),navy,27)
    }).join('')+label(321,497,'非气体通道合计 0.40 W',navy,27),
  '把量纲分析用回隔热问题':()=>logKn(true),
  '实验读图　为什么远处壳里粒子多':()=>label(343,51,'等厚薄壳 · 截面示意')+
    [185,490].map((x,i)=>dot(x,256,'#c9e2fb',84+64*i)+dot(x,256,'#fff',64+64*i)+dot(x,256,navy)+
      arrow('M'+x+' 256v-'+(62+64*i),teal)+label(x,462,i?'半径 2r':'半径 r',teal)).join(''),
  '单晶、多晶和玻璃的判据':()=>repeat(3,i=>{
    const x=122+215*i
    return box(x-98,89,196,306,'#eff6fd',grey)+repeat(6,r=>repeat(4,j=>{
      const q=(r*4+j)*2.391
      const dx=i===2?12*Math.cos(q):i===1&&r>2?(r-4)*10:0
      const dy=i===2?13*Math.sin(q):i===1&&r>2?(1.5-j)*11:0
      return dot(x-63+42*j+dx,127+45*r+dy,r>=3&&i===1?teal:blue,11)
    }))+label(x,450,['单晶','两晶粒','非晶'][i])
  }),
  '把快与慢写成无量纲比值':()=>plot([0,5,0,1],[0,1,2,3,4,5],[0,.5,1],'时间 t / τ','G/G₀','一次小形变后的应力松弛',(c,p,t)=>
    c(x=>Math.exp(-x),blue)+p(1,1/Math.E)+t(2.24,.45,'经过 τ 后剩 36.8%',teal)),
  '例题　由轨迹估计自扩散系数':()=>plot([0,20,0,280],[0,5,10,15,20],[0,60,120,180,240],'时间 / s','nm²','三维均方位移 · 线性区',(c,p,t)=>
    c(x=>12*x,blue)+p(10,120)+p(20,240)+t(12.3,72,'斜率 = 6D',teal)),
  '水珠合并时少了什么':()=>label(330,69,'体积相加，界面缩小')+
    dot(114,254,'#b1defd',77)+dot(270,254,'#b1defd',77)+arrow('M351 254h82',teal)+dot(542,254,'#b1defd',97)+
    label(192,401,'两颗等大水珠')+label(542,401,'合成一颗')+label(336,472,'界面面积剩下约 79.4%',teal),
  '复证　沿赤道切开液滴':()=>'<path d="M136 314A203 203 0 0 1 542 314Z" fill="#ddf2ff" stroke="'+navy+'" stroke-width="5"/>'+
    arrow('M339 258V42',red)+label(460,72,'压差合力',red)+
    arrow('M135 313V423',blue)+arrow('M542 313V423',blue)+label(340,451,'赤道上的整圈张力',blue)+
    path('M339 283V314M339 296H541',teal,3)+label(437,273,'R',teal),
  '两只气泡连起来会怎样':()=>box(148,252,348,24,'#e2eff8',navy,0)+
    dot(142,264,blue,77)+dot(142,264,'#ecfaff',69)+dot(484,264,blue,154)+dot(484,264,'#ecfaff',146)+
    arrow('M206 207h129',red)+label(267,173,'气流',red)+label(141,273,'R',blue)+label(483,274,'2R',blue)+
    label(338,472,'同一外压下，小泡内压较高',navy,29),
  '实验　让弯月面翻转':()=>plot([0,180,-32,32],[0,30,60,90,120,150,180],[-30,-15,0,15,30],'接触角 / °','h / mm','左管半径 0.50 mm，右管 1.00 mm',(c,p,t)=>
    c(x=>29.7959*Math.cos(x*Math.PI/180),blue)+c(x=>14.898*Math.cos(x*Math.PI/180),teal)+
    p(60,14.898,blue)+p(90,0,navy)+p(120,-14.898,blue)+t(109,14,'左管',blue)+t(46,-9,'右管',teal)),
  '相对湿度与露点是两种读数':saturationBar,
  '回南天的两块瓷砖':()=>label(338,65,'两块瓷砖，同一团空气')+path('M63 243H616',teal,4)+label(338,225,'露点 18 ℃',teal)+
    repeat(2,i=>{const x=188+i*303
      return box(x-108,342,216,56,'#dae7ed',grey)+label(x,448,i?'20 ℃':'16 ℃',navy)+
        arrow('M'+x+' 107V'+(i?'171':'289'),i?red:blue)+
        (i?label(x,315,'未达露点',red):repeat(6,j=>dot(x-79+32*j,329,blue,11)))
    }),
  '例题　曲率在什么尺度上重要':()=>plot([0,.1,1,1.12],[0,.025,.05,.075,.1],[1,1.04,1.08,1.12],'1/r  (nm⁻¹)','压强比','相对平面饱和压的升高',(c,p,t)=>
    c(x=>Math.exp(1.04*x),blue)+p(.1,Math.exp(.104),teal)+t(.069,1.038,'越小越难维持',teal)),
  '临界半径是极大值还是极小值':()=>plot([0,1.65,-.85,1.4],[0,.5,1,1.5],[-.5,0,.5,1],'半径 r / r*','相对值','成核自由能 ΔG / ΔG*',(c,p,t)=>
    c(()=>0,grey,0,1.65,2)+c(x=>3*x*x-2*x**3,blue)+p(1,1,red)+t(1,1.16,'临界核',red)+t(.41,-.32,'缩小',teal)+t(1.2,-.32,'长大',teal)),
  '例题　液面下一个蒸气泡':()=>box(97,106,485,332,'#c1e4ff',blue,0)+
    dot(358,308,blue,78)+dot(358,308,'#f6fcff',73)+label(358,318,'蒸气',teal)+
    path('M159 105h26M172 105V307H280M159 307h26',navy,3)+label(139,218,'h')+label(340,70,'液面外压')+
    arrow('M496 307H445',blue)+label(498,279,'液压',blue,26)+label(339,484,'曲率压差 2σ / r',teal),
  '例题　看起来占大半的是哪一相':()=>label(338,64,'同一份气液混合物')+
    [0.25,.8125].map((q,i)=>{
      const y=152+177*i
      return label(343,y-21,i?'体积分数':'摩尔分数')+box(63,y,554*q,85,'#add3ff',blue,0)+
        box(63+554*q,y,554*(1-q),85,'#cbecdf',teal,0)+label(63+277*q,y+53,i?'81.25%':'25%',navy,27)+
        label(340+277*q,y+53,i?'18.75%':'75%',navy,25)
    }).join('')+label(217,478,'蓝色 · 气相',blue,26)+label(473,478,'绿色 · 液相',teal,26),
  '共存线和失稳线为什么分开':()=>reducedIsotherm(1),
  '实验　把两块面积调到相等':()=>reducedIsotherm(2),
  '升温到平台消失':()=>reducedIsotherm(3),
  '相界为什么是一条线':()=>changeOfPhase(),
  '怎样从曲线认出一级相变':()=>axes('T','g')+path('M129 176L583 307',blue,4)+path('M129 79L583 404',red,4)+
    path('M129 176L356 241.5L583 404',teal,9)+dot(356,242,navy,8)+label(488,168,'稳定分支',teal)+
    arrow('M468 182L399 266',teal)+label(210,343,'低温相',blue)+label(493,391,'高温相',red,25),
  '推导　小循环为什么能看成窄条':()=>axes('V','p')+path('M142 97L188 212H528L598 299M142 189L187 298H527L598 377',grey,4)+
    '<path d="M244 212H464L500 298H280Z" fill="#c7eddf" stroke="'+teal+'" stroke-width="4"/>'+
    arrow('M277 212H429',red)+arrow('M463 298H319',blue)+label(356,188,'高温吸热',red)+label(373,352,'低温放热',blue)+
    label(370,266,'净功',teal,26),
  '最后一次读图　加压选择哪一相':()=>changeOfPhase(true),
}

const transport=transportFigures({plot,comparisonBars,repeat,gas,box,arrow,label,dot,path,navy,teal,red,blue,grey})
const phase=phaseFigures({plot,repeat,gas,box,arrow,label,dot,path,navy,teal,red,blue,grey})
const secondLaw=secondLawFigures({plot,comparisonBars,repeat,gas,box,arrow,label,dot,path,navy,teal,red,blue,grey})
const derived={
  ...derivationFigures({plot,comparisonBars,repeat,box,arrow,label,dot,path,navy,teal,red,blue,grey}),
  ...firstLawFigures({plot,comparisonBars,repeat,gas,box,arrow,label,dot,path,navy,teal,red,blue,grey}),
  ...transport,
  ...matterDrawings,
  ...kineticDrawings,
  ...energyDrawings,
  '两支温度计都停在四十度':()=>repeat(2,i=>{
    const y=157+236*(1-i)
    return box(101,y,501,57,i?'url(#rod)':'#e0e4e0')+label(61,y+40,i?'B':'A')+
      box(271,y-119,161,65,'#ecf7ff',navy)+label(350,y-75,'40 ℃')+path('M350 '+(y-54)+'v80')+dot(350,y+26,navy)+
      label(132,y-24,i?'60 ℃':'40 ℃',i?red:navy)+label(567,y-24,i?'20 ℃':'40 ℃',i?blue:navy)
  }),
  '一份可复查的实验记录':rodPlot,'逐步求出温度剖面':rodPlot,
  '从热现象到热运动':()=>box(64,58,550,388,'#eff8ff')+repeat(7,i=>{
    const x=171+(i%3)*170,y=138+Math.floor(i/3)*118,phi=i*2.67
    return dot(x,y,blue,14)+arrow('M'+x+' '+y+'l'+Math.round(78*Math.cos(phi))+' '+Math.round(68*Math.sin(phi)),teal)
  })+label(407,407,'局部无规运动',teal),
  '宏观方法怎样作出预言':()=>box(50,78,580,348,'#f4f7f9')+box(76,151,265,191,'#ffdebd',red)+box(341,151,134,191,'#cde3f7',blue)+
    label(208,222,'70 ℃',red)+label(206,290,'2 C',red)+label(409,222,'10 ℃',blue)+label(407,290,'C',blue)+arrow('M278 379H402',red)+label(553,257,'隔热壁',navy,26),
  '边界一换，能量账怎样变':()=>box(51,57,578,410,'#edf7ff',blue)+box(123,178,330,191,'#fff4e4',red)+
    label(305,285,'气体',red)+label(158,119,'水浴',blue)+arrow('M537 262H425',red)+label(527,231,'Q',red)+
    arrow('M307 17V214',navy)+label(350,117,'W')+label(347,424,'合并后热传递在边界内',blue,26),
  '为什么压强计很少剧烈抖动':()=>chamber()+gas(371,155,204,182,25)+path('M340 92V387',teal,4)+
    label(190,89,'左半盒')+label(491,89,'右半盒')+label(331,435,'统计同一时刻的位置',teal),
  '看相对涨落的大小':()=>plot([0,6,0,1],[0,2,4,6],[0,.5,1],'log₁₀ N','相对值','独立粒子的相对涨落',(f,d,t)=>
    f(u=>10**(-u/2))+d(2,.1)+d(6,.001)+t(2.6,.26,'10%')+t(5.5,.16,'0.1%')),
  '从松弛过程辨认平衡态':()=>repeat(2,i=>box(45,59+239*i,590,158,'#edf6ff')+
      gas(65,77+239*i,239,120,i?23:46)+(i?gas(364,316,240,120,23):box(330,50,16,176,'#a5b7c7')))+
    arrow('M247 256H436',red)+label(504,268,'撤板',red)+arrow('M287 352H398',blue)+arrow('M398 402H287',teal),
  '用一个时间常量估计等待时间':()=>plot([0,5,0,1],[0,1,2,3,4,5],[0,.5,1],'时间 / τ','相对差','接近平衡的指数衰减',(f,d,t)=>
    f(v=>Math.exp(-v))+d(1,1/Math.E)+d(Math.log(100),.01,red)+t(1.64,.44,'1/e')+t(4.46,.13,'1%',red)),
  '例题　锁住和放开活塞':()=>box(31,80,618,336,'#e9f5ff')+gas(60,202,223,119,25)+gas(394,202,222,119,20)+
    box(320,73,40,349,'#afc3ce')+arrow('M118 166H312',red)+arrow('M518 166H372',blue)+label(176,132,'120 kPa',red)+label(503,132,'100 kPa',blue)+
    label(171,380,'1 L')+label(506,380,'1 L')+label(342,478,'水平无摩擦活塞'),
  '一小段铜棒的能量守恒':()=>box(35,178,610,144,'url(#rod)')+box(229,147,217,206,'none',navy,2)+
    arrow('M91 245H277',red)+arrow('M391 245H577',red)+label(170,118,'流入 1.6 W',red)+label(502,118,'流出 1.6 W',red)+label(230,399,'x')+label(448,399,'x + Δx')+label(345,475,'段内储能不变',teal),
  '为什么等温气柱上稀下密':()=>plot([0,3,0,1],[0,1,2,3],[0,.5,1],'高度 / 标高','p / p₀','等温、恒定重力场',(f,d,t)=>f(v=>Math.exp(-v))+d(1,1/Math.E)+t(1.7,.4,'p₀ / e')),
  '实验　两支表在哪一点差得最多':()=>plot([0,100,0,100],[0,25,50,75,100],[0,25,50,75,100],'参考温度 / ℃','℃','两点定标后的示数',(f,d,t)=>f(v=>v)+f(v=>v*v/100,red)+d(50,50,blue)+d(50,25,red)+t(25,50,'线性',blue)+t(77,25,'平方',red)),
  '定容气体温度计的读数':()=>dot(159,257,blue,106)+dot(159,257,'#e6f6ff',101)+gas(92,197,124,111,20)+
    path('M245 264H363V379Q363 422 409 422H458Q501 422 501 379V98',navy,32)+path('M245 264H363V379Q363 422 409 422H458Q501 422 501 379V98','#e5f6ff',23)+
    path('M363 310V379Q363 422 409 422H458Q501 422 501 379V151',teal,24)+label(139,117,'气室')+label(505,71,'大气')+
    path('M531 151H570V310H396',grey,3)+label(604,244,'h')+label(308,366,'标记',red,25)+path('M316 310H389',red,4),
  '例题　用有限的测量做外推':()=>plot([0,100,1.1,1.12],[0,50,100],[1.1,1.11,1.12],'参考压强 / kPa','比值','减小充气量，逐步外推',(f,d,t)=>f(v=>1.1+.0002*v)+d(50,1.11)+d(100,1.12)+d(0,1.1,red)+t(27,1.102,'截距',red)),
  '温度计引起的扰动':()=>plot([0,1,30,40],[0,.25,.5,.75,1],[30,35,40],'探头与样品热容比','℃','探头 20 ℃，样品 40 ℃',(f,d,t)=>f(x=>(40+20*x)/(1+x))+d(1/9,38)+t(.32,38,'38 ℃')),
  '由两条实验路径推出物态方程':()=>axes('V','p')+path('M'+Array.from({length:106},(_,i)=>(195+3*i)+' '+(414-34200/(103+3*i))).join('L'),blue)+
    arrow('M372 292H535',red)+dot(226,159)+dot(372,292,red)+dot(536,292,red)+label(270,145,'1')+label(361,353,'中间态')+label(563,274,'2')+label(409,131,'等温',blue)+label(459,266,'等压',red),
  '从实验读出等温压缩系数':()=>plot([98,102,2.93,3.07],[98,99,100,101,102],[2.94,3,3.06],'压强 / kPa','L','等温线上的中心差分',(f,d)=>f(p=>300/p)+d(99,300/99)+d(101,300/101)+d(100,3,red)),
  '推导　把体积变化拆成两项':()=>axes('T','p')+arrow('M188 337H514',red)+arrow('M521 330V124',teal)+path('M188 337L521 121',grey,3)+dot(188,337)+dot(521,337)+dot(521,121)+label(331,388,'定压升温',red)+label(588,223,'加压',teal)+label(414,100,'末态')+label(182,296,'初态'),
  '有限变化为何要积分':()=>plot([100,200,0,3],[100,150,200],[0,1.5,3],'压强 / kPa','L','等温压缩与起点切线',(f,d,t)=>f(p=>300/p)+f(p=>3-.03*(p-100),red)+d(200,1.5)+t(179,2.1,'等温线',blue)+t(145,.92,'切线',red)),
  '迁移　打开两瓶之间的阀门':()=>box(43,120,344,276,'#e1f1ff')+box(461,120,172,276,'#fff0df')+box(383,248,84,27,'#e1e6f1')+
    gas(67,197,293,122,36)+gas(480,197,128,122,9)+path('M425 260V173M398 177H452',teal,9)+label(218,167,'300 kPa')+label(552,167,'150 kPa')+label(215,368,'2 L')+label(547,368,'1 L')+label(337,461,'同温，分别守恒物质的量',teal,28),


  '从数密度估计分子间距':()=>repeat(2,i=>{
    const x=57+i*311
    return box(x,109,257,265,'#f3f8ff')+repeat(i?64:9,k=>dot(x+((k%(i?8:3))+.5)*(i?32:85),113+(Math.floor(k/(i?8:3))+.5)*(i?32:85),i?teal:blue,11))+
      label(x+128,430,i?'液态水':'稀薄气体')})+label(338,63,'同一尺度下的间距示意'),
  '例题　数一数两侧的穿越':()=>box(52,80,576,334,'#e7f5fc')+gas(76,124,206,265,64)+gas(417,124,181,265,16)+path('M339 71V434',grey,4)+
    arrow('M248 191H430',red)+arrow('M392 307H288',teal)+label(321,164,'8',red)+label(365,350,'2',teal)+label(155,466,'80 粒')+label(519,466,'20 粒'),
  '先把两步走完再取平均':()=>path('M342 80L224 211L112 343M342 80L460 211L572 343M224 211L342 343L460 211',blue)+
    dot(342,80)+dot(224,211)+dot(460,211)+repeat(3,i=>dot(112+i*230,343,i===1?red:blue,13)+label(112+i*230,399,['−2ℓ','0','+2ℓ'][i])+label(112+i*230,460,['1/4','1/2','1/4'][i],teal)),
  '实验　用一组轨迹检验平方根律':()=>plot([0,16,0,8],[0,4,8,12,16],[0,2,4,6,8],'时间 / s','μm','横向方均根位移',(f,d,t)=>f(v=>2*Math.sqrt(v))+d(4,4)+d(16,8)+t(9,3,'时间 × 4')+t(9,1.9,'位移 × 2')),
  '若显微镜下有缓慢水流':()=>plot([0,8,0,96],[0,2,4,6,8],[0,32,64,96],'时间 / s','μm²','漂移速度 1 μm/s，D = 2 μm²/s',(f,d,t)=>f(v=>v*v+4*v,red)+f(v=>4*v)+t(4.1,65,'均方位移',red)+t(5,8,'扣去漂移',blue)),
  '谁能在这一小段时间到达墙面':()=>wall()+path('M191 75L503 187V383L191 271Z',blue,4)+
    arrow('M207 182L488 283',red)+label(345,197,'v Δt',red)+label(596,295,'ΔA')+path('M191 297V446M505 399V446M191 425H505',teal,4)+label(346,474,'vₓ Δt',teal)+gas(213,186,202,83,12),
  '六个方向的计数模型':()=>wall()+dot(302,245,navy,14)+repeat(6,i=>{
    const x=[183,-183,0,0,-112,112][i],y=[0,0,-157,157,-108,108][i]
    return arrow('M302 245l'+x+' '+y,i?blue:red)
  })+label(413,217,'+x',red)+label(578,455,'右壁'),
  '例题　快慢各半的气体':()=>repeat(2,i=>{
    const w=i?130:260,y=i?308:109
    return label(340,y-26,i?'壁面碰撞次数':'气室分子数')+box(80,y,w,96,'#d8efff',blue)+box(80+w,y,520-w,96,'#ffe5ce',red)+
      label(80+w/2,y+60,i?'25%':'50%',blue)+label(340+w/2,y+60,i?'75%':'50%',red)
  })+label(182,474,'慢组',blue)+label(486,474,'快组',red),
  '独立推导　追踪单个分子的往返':()=>box(84,75,509,317,'#f1f6fc')+arrow('M577 132L99 226',red)+arrow('M102 229L577 327',blue)+
    dot(585,130,red)+dot(94,228)+dot(585,329)+path('M86 412V456M590 412V456M86 438H590',navy,3)+label(339,479,'L')+label(337,145,'去程',red)+label(339,329,'回程',blue),
  '为什么碰壁通量的系数会改变':()=>path('M167 69A188 188 0 0 1 167 445Z',blue)+arrow('M75 257H594')+arrow('M167 257L449 81',red)+
    path('M286 184V331',teal,8)+path('M255 202A104 104 0 0 1 271 257',navy,4)+label(305,221,'θ')+label(522,106,'入射',red)+label(543,303,'法线',blue)+label(374,407,'入射半球',teal),
  '例题　同温氦气和氮气':()=>repeat(2,i=>dot(134,153+202*i,i?teal:blue,i?50:28)+arrow('M197 '+(153+202*i)+'h'+(i?141:373),i?teal:blue)+label(141,76+202*i,i?'N₂':'He')+label(451,207+202*i,i?'517 m/s':'1368 m/s',i?teal:blue)),
  '势能为零时分子力多大':()=>plot([.85,1.55,-1.1,1.6],[.9,1,1.2,1.4],[-1,0,1],'r / r₀','U / ε','势能零点与力零点',(f,d,t)=>f(v=>v**-12-2*v**-6)+f(()=>0,grey,.85,1.55,2)+d(2**(-1/6),0,red)+d(1,-1)+t(1.03,.23,'U = 0',red)+t(1.23,-.94,'F = 0',teal)),
  '势阱底附近的振动':()=>plot([.87,1.25,-1.1,1],[.9,1,1.1,1.2],[-1,0,1],'r / r₀','U / ε','最低点附近的二次近似',(f,d,t)=>f(v=>v**-12-2*v**-6)+f(v=>36*(v-1)**2-1,red)+d(1,-1)+t(1.13,.57,'谐振子',red)+t(1.18,-.9,'原势阱',blue)),
  '对心碰撞为什么使用约化质量':()=>dot(182,240,blue,48)+dot(503,240,teal,82)+arrow('M224 240H347',red)+arrow('M425 240H363',red)+
    label(176,146,'m₁')+label(505,119,'m₂')+path('M182 307V398M503 336V398M182 371H503',navy,4)+label(342,425,'r'),
  '为什么排除体积近似为自身的四倍':()=>dot(260,251,'#ffebdc',172)+'<circle cx="260" cy="251" r="172" stroke="'+red+'" stroke-width="4" stroke-dasharray="10 6" fill="none"/>'+
    dot(260,251,'#94c1f4',86)+dot(432,251,'#90dacb',86)+dot(260,251)+dot(432,251)+path('M260 251H432',navy,3)+label(346,226,'d')+
    label(256,56,'另一球心的禁区',red)+label(496,417,'球半径 d/2'),
  '两项修正何时抵消':()=>plot([.09,.4,.9,1.15],[.1,.2,.3,.4],[.9,1,1.1],'Vₘ / (L/mol)','Z','同温下的压缩因子',(f,d,t)=>f(v=>v/(v-.05)-2/(25*v))+f(()=>1,grey,.09,.4,3)+d(2/15,1)+t(.235,1.045,'两项抵消',teal)+t(.29,.915,'吸引占优',blue)),
}
export function drawingKey(unit,page,heading){
  if(unit>=601 && unit<=605 && phase[heading])return heading
  if(unit>=501 && unit<=506 && secondLaw[heading])return heading
  if(unit>=200 && page>0 && diagrams[unit+'.'+page])return unit+'.'+page
  return legacy[heading]??heading
}

export function drawFigure(unit,page,heading){
  const key=drawingKey(unit,page,heading)
  const draw=(unit>=601 && unit<=605 ? phase[key] : undefined)??(unit>=501 && unit<=506 ? secondLaw[key] : undefined)??diagrams[key]??derived[key]
  if(!draw)return null
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 520" font-family="system-ui,PingFang SC,sans-serif">
  <defs><linearGradient id="rod"><stop stop-color="#fbaf79"/><stop offset="1" stop-color="#75b5ec"/></linearGradient>
  ${[blue,teal,red,navy].map(c=>`<marker id="a${c.slice(1)}" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="${c}"/></marker>`).join('')}</defs>${draw()}</svg>\n`
}
