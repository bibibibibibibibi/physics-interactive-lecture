// All distances are in m, gas volumes in L, pressure in kPa (1 kPa L = 1 J).
const tex=String.raw;
const sign=n=>n>0?'+'+n:String(n).replace('-','−');
const path=(d,c='jade',w=3,extra='')=>`<path d="${d}" class="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
const label=(x,y,text,c='')=>`<text x="${x}" y="${y}" class="${c}">${text}</text>`;
const dot=(x,y,c,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" class="${c}" fill="white" stroke-width="3"/>`;
const arrow=(x,y,a,b,c)=>path(`M${x} ${y}L${a} ${b}`,c,4,`marker-end="url(#tip-${c})"`);
export const walking=b=>({position:6-b,distance:6+b,velocity:(6-b)/4,speed:(6+b)/4});
function motion(b,preview){
  const {position,distance,velocity,speed}=walking(b);
  const at=158+56*position;
  const grid=Array.from({length:9},(_,i)=>{
    const x=46+56*i;
    return path(`M${x} 145v12`,'axis',1.5)+(i%2?'':label(x,181,i-2));
  }).join('');
  const svg=path('M158 49V209M494 49V142M'+at+' 104V206','grid',1.6,'stroke-dasharray="4 5"')+
    label(326,32,'向东 6 m','jade')+arrow(158,49,493,49,'jade')+dot(158,49,'jade',4)+
    (b?arrow(494,104,at,104,'amber'):'')+
    label(Math.min(454,(494+at)/2),88,b?'向西 '+b+' m':'不折返','amber')+
    path('M24 151H538L528 146M538 151L528 156','axis',1.6)+grid+
    label(158,134,'起点')+label(46,134,'西')+label(511,134,'东')+label(518,210,'x / m')+dot(at,151,'amber')+
    (preview?'':(position?arrow(158,209,at,209,'blue'):'')+label(Math.max(103,(158+at)/2),243,'位移 '+sign(position)+' m','blue'));
  return {svg,caption:'两行箭头对应同一直路上的两段行程，圆点标出终点。',
    stats:[['平均速度的 x 分量',sign(velocity)+' m/s'],['平均速率',speed+' m/s']],
    why:`位移是 ${sign(position)} m，路程是 ${distance} m。`+(!b?'没有折返，两种平均量的大小相等。':
      !position?'人回到起点，位移为零。走过的路程仍要全部计入。':position<0?'终点在原点西侧，平均速度指向西，平均速率仍为正。':'试着往西走满 6 m。回到起点时，哪一个量会变为零？')};
}

// Split signed flux with the solid angle subtended by a sphere at an exterior source.
export function fluxAt(d){
  if(d===2) return null;
  const scale=4e-9/8.8541878128e-12;
  const out=d<2?scale:scale/2*(1-Math.sqrt(1-(2/d)**2));
  return {out,inward:d<2?0:-out,net:d<2?out:0,field:Math.sign(2-d)*scale/(4*Math.PI*(2-d)**2)};
}
function gauss(d,preview){
  const flux=fluxAt(d), x=175+d*54;
  const svg=path('M30 137H520','grid',1.4,'stroke-dasharray="6 4"')+
    '<circle cx="175" cy="137" r="108" class="jade" fill="#dbede6" stroke-width="2"/>'+
    '<ellipse cx="175" cy="137" rx="108" ry="32" class="jade" fill="none" stroke-dasharray="5 5"/>'+
    label(175,15+60,'R = 2 m')+dot(175,137,'axis',2)+label(166,169,'O')+
    arrow(283,125,344,125,'jade')+label(330,111,'n','jade')+
    (!flux || preview?'':arrow(283,153,283+Math.sign(2-d)*55,153,'blue')+
      label(d<2?326:224,182,'E','blue'))+
    label(293,80,'P')+path('M288 85L283 131','axis',1)+dot(283,137,'jade',4)+
    dot(x,137,'amber',9)+path(`M${x-5} 137h10M${x} 132v10`,'amber',2)+
    label(x,Math.abs(x-283)<62?39:99,'+q','amber')+
    (Math.abs(x-283)<62?path(`M${x} 47V119`,'amber',1,'stroke-dasharray="3 5"'):'');
  const fmt=v=>v.toFixed(2).replace('-','−');
  return {svg,caption:'球面截面。P 为最右端，n 为外法线。箭头只表示方向。通量单位为 N·m²/C。',
    stats:flux?[['净通量',fmt(flux.net)],['穿入',fmt(flux.inward)],['穿出','+'+fmt(flux.out)]]:[],
    why:!flux?'此刻点电荷恰在积分面上，P 点场强无定义。需另行规定奇点的处理方式，不能直接套用内外两种结论。':
    'P 点场强的法向分量为 '+fmt(flux.field)+' N/C。'+(d===0?'各点的法向分量相等，这时可由总通量直接求场强。':d<2?
    '包围电荷不变。近端的场更强，不能再用平均值代表各点。':'近端有场线穿入，另一侧有场线穿出，两项恰好抵消。')};
}
const nR=0.25*8.314462618;
export function energyAt(T){
  const a=nR*T*Math.log(12/8),b=nR*300*Math.log(12/8),u=1.5*nR*(T-300);
  return {a,b,u,qa:a+u,qb:b+u};
}
function gas(T,preview){
  const {a,b,u,qa,qb}=energyAt(T);
  const X=v=>98+91*(v-8), Y=p=>223-p*1.32;
  const A=Y(nR*300/8),B=Y(nR*T/12);
  const curve=temp=>Array.from({length:101},(_,i)=>[X(8+i/25),Y(nR*temp/(8+i/25))].join(' '));
  const hi=curve(T),lo=curve(300);
  const grid=[0,50,100,150].map(v=>path(`M65 ${Y(v)}H491`,'grid',1)+label(38,Y(v)+6,v)).join('')+
    [8,9,10,11,12].map(v=>label(X(v),248,v)).join('');
  const svg=grid+label(107,17,'p / kPa')+label(529,230,'V / L')+
    path('M65 22V223H495','axis',1.5)+
    '<path d="M'+hi.join('L')+'L'+[...lo].reverse().join('L')+'Z" fill="#e6c98c" opacity=".55"/>'+
    path(`M98 ${A}L`+hi.join('L'),'amber',3.4)+path('M'+lo.join('L')+`L462 ${B}`,'jade',3,'stroke-dasharray="8 4"')+
    dot(98,A,'axis',5)+label(132,A+28,'初态')+dot(462,B,'axis',5)+label(502,B-12,'末态')+
    label(302,Y(nR*T/10)-17,'甲　'+T+' K','amber')+label(302,Y(nR*300/10)+35,'乙　300 K','jade');
  const j=z=>z.toFixed(1)+' J';
  return {svg,caption:T===300?'两条路径都只剩下 300 K 的等温膨胀，做功之差为零。':'实线甲先升温，虚线乙后升温。两条等温线之间的面积表示做功之差。',
    stats:[['甲做功',j(a)],['乙做功',j(b)],['共同 ΔU',j(u)]],
    why:`甲吸热 ${j(qa)}，乙吸热 ${j(qb)}。`+(T===300?'两条路径重合。等温膨胀时，理想气体内能不变。':'甲在更高的温度下膨胀，多做的功正好等于多吸收的热量。')};
}
export default {
 '1.1':{
   question:'往回走的 2 米，应该加还是减？',
   context:'沿直路从原点向东走 6 m，再向西走 2 m，共用 4 s。以地面为参考系，向东为正。',
   prompt:'这 4 秒内，平均速度是多少？',x:'向西走的距离 / m',range:[0,8,1,2],presets:[0,2,6,8],render:motion,
   formula:tex`\bar v_x=\frac{x_2-x_1}{\Delta t},\qquad\text{平均速率}=\frac{\Delta s}{\Delta t}`,
   read:'原题中，终点在原点以东 4 m 处，鞋底却走过了 8 m。前者除以 4 s 得向东 1 m/s，后者除以 4 s 得 2 m/s。两次计算的区别在分子。',
   summary:'位置要指明参考系。平均速度取决于位移，平均速率取决于路程。瞬时速度由位置对时间的导数给出，速度大小或方向改变都可能产生加速度。'
 },
 '5.3':{
   question:'球内没有电荷，球面上就没有电场吗？',
   context:'真空中只有一个 +4 nC 点电荷。以 O 为球心画一个半径 2 m 的假想球面，电荷在球心右侧，距球心 3.5 m。',
   prompt:'此时，净通量和球面上各点的场强怎样？',x:'电荷到球心的距离 / m',range:[0,5,0.05,3.5],presets:[0,0.65,2,3.5],render:gauss,
   formula:tex`\Phi_E=\oint_S \mathbf E\cdot\hat{\mathbf n}\,\mathrm dS=\frac{Q_{\mathrm{in}}}{\varepsilon_0}`,
   read:'通量相加时需要带上进出的符号。把电荷移到球心，再稍稍偏离，比较净通量与 P 点的场强。只有足够的对称性才能把未知场强从积分号里提出。',
   summary:'电场由全部电荷决定，闭合面的总电通量只由包围的净电荷决定。使用高斯定理求场时，还要论证场的方向以及哪些面上法向分量恒定。'
 },
 '13.2':{
   question:'初态和末态都相同，吸热也一定相同吗？',
   context:'0.25 mol 单原子理想气体由 8 L、300 K 到达 12 L、450 K。甲先等容升温再等温膨胀，乙先等温膨胀再等容升温。过程可逆，系统只做体积功，整体动能与势能不变。',
   prediction:{prediction:'哪条路径吸收的热量更多？',options:['甲更多','乙更多','两者一样多'],correct:0,feedback:[
     '甲在更高的压强下膨胀，对外做功更多。内能增量相同，多做的功就需要多吸收热量。',
     '等容升温段的体积不变，气体没有做体积功。请比较两条膨胀曲线下的面积。',
     '初末态相同，保证的是内能增量相同。还要比较两条路径的功。']},
   x:'末态温度 / K',range:[300,540,5,450],presets:[300,375,450,540],render:gas,
   formula:tex`\Delta U=Q-W,\qquad W=\int_{V_1}^{V_2}p\,\mathrm dV`,
   read:'吸热及系统对外做功取正。这里的体积功积分沿可逆路径计算。固定初末态，比较两个过程的热与功。再把末温降到 300 K，观察两条曲线如何重合。',
   summary:'内能是状态量，热量和功取决于过程。绝热只规定没有热传递。系统完成循环时，内能恢复原值，循环净吸热等于对外净功。'
 }
};
