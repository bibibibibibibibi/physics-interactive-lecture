// The same physical examples appear in the projected lesson, the reader,
// and the calculation sheets. Axis units and teaching values come from the
// examples, including the 300 K nitrogen sample shared by Chapters 1–3.
export function derivationFigures({plot,comparisonBars:bars,repeat,box,arrow,label,dot,path,navy,teal,red,blue,grey}){
  const title=text=>label(340,46,text,navy,30)
  const foot=(text,color=teal)=>label(340,483,text,color,26)
  const dashed=(d,color=grey)=>'<g stroke-dasharray="8 7">'+path(d,color,3)+'</g>'
  const timeScale=t=>20*Math.exp(-t/2)
  const barsAtWall=(x,y,ratio,c)=>box(x,y,ratio*130,35,c,c,3)
  const peak=Math.sqrt(2*8.31446261815324*300/.028)
  const maxwell=v=>4*(v/peak)**2*Math.exp(-((v/peak)**2))/(Math.sqrt(Math.PI)*peak)
  const speedWindow=(caption,moment,quantity,unit,yMax,point)=>plot(
    [0,1000,0,yMax],[0,300,500,750,1000],[0,yMax/2,yMax],'v / (m/s)',unit,caption,(f,d,t)=>{
      const y=v=>maxwell(v)*v**moment
      const fill=repeat(101,i=>{
        const v=300+2*i,x=112+478*v/1000
        return path('M'+x+' 398V'+(398-306*y(v)/yMax),'#b7e3d5',1.3)
      })
      return fill+f(y)+f(y,teal,300,500,7)+d(point,y(point),red)+t(765,.92*yMax,quantity,teal)
    })
  const shell=(x,count,title,unit)=>{
    const a=count?600:300,b=count?800:500
    return dot(x,244,count?'#f8c5ac':'#9ddcd0',b*.18)+dot(x,244,'white',a*.18)+
      path('M'+x+' 244h'+(b*.18),navy,3)+dot(x,244,navy,5)+dot(x+a*.18,244,navy,5)+dot(x+b*.18,244,navy,5)+
      label(x,220,'v',navy,24)+label(x,90,title,count?red:teal,25)+label(x,430,unit,count?red:teal,27)
  }
  const gaussian=(x,b)=>Math.sqrt(b/Math.PI)*Math.exp(-b*x*x)
  return {
    // Chapter 1. What an instrument perturbs, and what its mean value measures.
    '两条推理怎样相互检验':()=>title('经典晶格　每个方向有两项储能')+
      repeat(3,i=>{
        const y=117+i*110
        return label(80,y+16,'xyz'[i],navy,31)+box(119,y-29,216,70,'#e4efff',blue,6)+
          label(226,y+17,'动能　R/2',blue,26)+box(345,y-29,216,70,'#ffecdc',red,6)+
          label(453,y+17,'势能　R/2',red,26)+label(601,y+18,'R',navy,27)
      })+foot('定容摩尔热容　3R ≈ 24.9 J/(mol·K)'),
    '同温时最后停在哪里':()=>title('活塞向初压较低的一侧移动')+repeat(2,i=>{
      const y=114+i*200,x=75+265*(i?12/11:1)
      return box(75,y,530,112,'#e2efff',blue,2)+box(75,y,x-75,112,'#fff0e3',red,2)+
        box(x-6,y-9,12,130,'#64788e',navy,3)+label((75+x)/2,y+47,i?'110 kPa':'120 kPa',red,28)+
        label((605+x)/2,y+47,i?'110 kPa':'100 kPa',blue,28)+label((75+x)/2,y+89,i?'12 / 11 L':'1 L',navy,26)+
        label((605+x)/2,y+89,i?'10 / 11 L':'1 L',navy,26)
    })+dashed('M340 230V437')+arrow('M292 269H389',teal)+label(503,279,'向右 1/11 L',teal,24)+foot('末压相同，体积之和仍为 2 L'),
    '实验　从两次测温反算热流率':()=>plot([0,1,20,60],[0,.25,.5,.75,1],[20,30,40,50,60],'探头位置 / m','℃','上棒的两个测温位置',(f,d,t)=>
      f(x=>60-40*x,red)+f(()=>40,blue)+d(.25,50)+d(.75,30)+t(.40,52,'50 ℃',teal)+t(.60,27,'30 ℃',teal)+t(.86,43,'下棒',blue)),
    '反算探头热容的上限':()=>plot([0,.04,0,.8],[0,.01,.02,.03,.04],[0,.2,.4,.6,.8],'热容比 Cₘ / Cₛ','K','初温相差 20 K 时的测温扰动',(f,d,t)=>
      f(x=>20*x/(1+x))+f(()=>.2,red,0,.04,3)+d(1/99,.2,teal)+t(.011,.32,'上限 1 / 99',teal)+t(.030,.10,'允许 0.2 K',red)),
    '等到什么时候可以读数':()=>plot([0,12,0,20],[0,2,4,6,8,10,12],[0,5,10,15,20],'等待时间 / s','K','探头滞后　剩余温差的绝对值',(f,d,t)=>
      f(timeScale,blue)+d(2,20/Math.E)+d(2*Math.log(100),.2,red)+t(4.9,9,'2 s 后还差 7.36 K',teal)+
      t(8.85,3.7,'9.21 s 后差 0.2 K',red)+t(7.5,15,'时间常数 2 s',navy)),
    '定容约束与系数关系':()=>title('定容时两个体积改变量相消')+
      label(340,111,'温度升高引起膨胀',red,29)+arrow('M109 164H568',red)+
      dashed('M109 149V355')+dashed('M571 149V355')+label(340,220,'βₚ dT',red,35)+label(340,290,'−κₜ dp',blue,35)+
      arrow('M571 334H109',blue)+label(342,398,'压强增大引起收缩',blue,29)+foot('dV / V = βₚ dT − κₜ dp = 0'),
    '理想气体验算':()=>plot([2.6,3.6,80,130],[2.6,2.8,3,3.3,3.6],[80,90,100,110,120,130],'体积 / L','kPa','从同一点升温 30 K',(f,d,t)=>
      f(v=>300/v,grey)+f(v=>330/v,teal)+f(()=>100,red,3,3.3,7)+path('M303.2 275.6V214.4',blue,7)+
      d(3,100,navy)+d(3,110,blue)+d(3.3,100,red)+t(3.18,116,'定容 110 kPa',blue)+t(3.19,86,'定压 3.3 L',red)),
    '推导　展开很多步的平方':()=>title('四步的平方展开有十六项')+
      repeat(4,i=>repeat(4,j=>{
        const x=133+j*105,y=86+i*86
        return box(x,y,96,77,i===j?'#cff1e5':'#f2f6fb',i===j?teal:'#c2cfdd',5)+
          label(x+48,y+49,i===j?'ℓ²':'0',i===j?teal:grey,29)
      }))+foot('矩阵第 i 行、第 j 列为 ⟨sᵢ sⱼ⟩'),
    '再积一次为什么压强不变':()=>plot([0,1,0,2],[0,.25,.5,.75,1],[0,.5,1,1.5,2],'μ = cos θ','密度','在迎面半球和墙面事件中抽样',(f,d,t)=>
      f(()=>1,blue)+f(u=>2*u,red)+d(.5,1,blue)+d(2/3,4/3,red)+t(.24,1.16,'方向均匀',blue)+t(.42,1.74,'碰壁事件',red)+t(.79,.35,'均值 2/3',red)),
    '实验　测压盒中的三个读数':()=>title('连续入射与六向近似的比值')+
      repeat(3,i=>{
        const q=[1.5,2/3,1][i],y=111+i*104,c=[blue,red,teal][i]
        return label(124,y+26,['碰壁通量','平均冲量','压强'][i],navy,25)+barsAtWall(231,y,q,c)+
          label(542,y+28,['3 / 2','2 / 3','1'][i],c,30)
      })+dashed('M361 86V395')+label(361,424,'六向模型 = 1',navy,25)+foot('每次冲量变小，通量变大，乘积不变'),
    '从平动能读出温度':()=>plot([0,500,0,1800],[0,100,200,300,400,500],[0,600,1200,1800],'气体温度 / K','m/s','同温时的方均根速率',(f,d,t)=>{
      const rms=(m,T)=>Math.sqrt(3*8.314462618*T/m)
      return f(T=>rms(.004,T),red)+f(T=>rms(.028,T),blue)+d(300,rms(.004,300),red)+d(300,rms(.028,300),blue)+
        t(180,1440,'He　1368 m/s',red)+t(325,260,'N₂　517 m/s',blue)
    }),
    '变式　探测时间缩短到纳秒':()=>bars('1 ns 内碰壁次数的泊松分布',
      [1,.3375,.3375**2/2,.3375**3/6].map((w,i)=>{
        const p=w*Math.exp(-.3375)
        return [i+' 次',p,(100*p).toFixed(2)+'%',i?blue:red]
      }),'各向同性气体　平均次数为 0.3375'),
    '例题　求有效碰撞直径':()=>plot([0,8,.78,.90],[0,2,4,6,8],[.78,.81,.84,.87,.9],'入射能量 E / ε','d / r₀','能量越高，对心碰撞的最近距离越小',(f,d,t)=>
      f(E=>(1+Math.sqrt(1+E))**(-1/6),blue)+d(0,2**(-1/6),teal)+d(8,4**(-1/6),red)+t(2.2,.881,'零能 0.8909',teal)+t(6.1,.822,'8ε 时 0.7937',red)),
    '从低密度展开看偏差方向':()=>plot([0,2,.92,1.11],[0,.5,1,1.5,2],[.92,.96,1,1.04,1.08],'1 / Vₘ  (mol/L)','Z','压缩因子在稀薄端的斜率',(f,d,t)=>
      f(()=>1,grey,0,2,3)+f(x=>1/(1-.05*x)-.08*x,blue)+f(x=>1/(1-.05*x)-.02*x,red)+d(0,1)+
      t(1.29,.935,'低于玻意耳温度',blue)+t(.93,1.08,'高于玻意耳温度',red)),
    '本章回访　多测一个物理量':()=>plot([22,28,150,225],[22,24,25,26,28],[150,165,180,195,210,225],'RT / (L·bar/mol)','bar','同体积下的一次重合与两条斜率',(f,d,t)=>
      f(x=>7.5*x,blue)+f(x=>12*x-112.5,red)+d(25,187.5,teal)+t(23.8,208,'斜率 12',red)+t(26.3,170,'斜率 7.5',blue)),
    // Chapter 2. Separate the measure of an interval from its density.
    '把方差的交叉项写出来':()=>title('两粒子同时落在左侧的概率')+
      repeat(3,i=>{
        const x=59+i*202,color=[blue,red,teal][i]
        const weights=[[.25,.25,.25,.25],[.5,0,0,.5],[0,.5,.5,0]][i]
        return label(x+79,112,['独立','同侧','镜像'][i],color,27)+
          repeat(4,j=>{
            const a=x+j%2*81,b=164+Math.floor(j/2)*81
            return box(a,b,80,80,weights[j]?'#e7f3fa':'#fafbfd',color,1)+label(a+40,b+49,['0','1/4','1/2'][4*weights[j]],color,26)
          })+label(x+79,374,['1/4','1/2','0'][i],color,29)
      })+foot('行和列都按左、右排列，读每格的联合概率'),
    '从每排偏转推出整块板的矩':()=>plot([0,1,0,2.2],[0,.25,.5,.75,1],[0,.5,1,1.5,2],'向右偏转概率 p','方差','八排高尔顿板的落槽方差',(f,d,t)=>
      f(x=>8*x*(1-x),blue)+d(.5,2,red)+d(0,0)+d(1,0)+t(.5,1.53,'最大值 2',red)+t(.5,.6,'方向确定时方差为零',teal)),
    '归一化第二步　把多出的平方消掉':()=>plot([0,3,0,1],[0,.5,1,1.5,2,2.5,3],[0,.25,.5,.75,1],'u = v / vₚ','被积函数','分部积分后　I₂ = I₀ / 2',(f,d,t)=>
      f(u=>Math.exp(-u*u),blue)+f(u=>u*u*Math.exp(-u*u),red)+d(1,1/Math.E)+
      t(1.15,.80,'e⁻ᵘ²',blue)+t(2.05,.46,'u² e⁻ᵘ²',red)),
    '同一套积分还能算哪些矩':()=>plot([0,3,0,.65],[0,.5,1,1.5,2,2.5,3],[0,.2,.4,.6],'u = v / vₚ','被积函数','给高速分子不同的权重',(f,d,t)=>
      [2,3,4].map((j,i)=>{
        const c=[blue,teal,red][i],pos=Math.sqrt(j/2),g=u=>u**j*Math.exp(-u*u)
        return f(g,c)+d(pos,g(pos),c)+t([.43,.83,1.91][i],[.37,.51,.57][i],'n = '+j,c)
      }).join('')+t(2.58,.25,'uⁿ e⁻ᵘ²',navy)),
    '把面积分解成误差函数与边界项':()=>{
      // Integrate the density once on an evenly spaced speed grid.
      let area=0
      const cumulative=[0]
      for(let i=1;i<=1300;i++){area+=(maxwell(i-1)+maxwell(i))/2;cumulative.push(area)}
      return plot([0,1200,0,1],[0,300,500,800,1000,1200],[0,.2,.4,.6,.8,1],'v / (m/s)','累计概率','同一窗口的两个累计读数',(f,d,t)=>{
        const y=x=>cumulative[Math.round(x)]
        return f(y)+f(()=>y(300),grey,0,300,3)+f(()=>y(500),grey,0,500,3)+d(300,y(300),teal)+d(500,y(500),red)+
          t(262,.685,'0.57755',red)+t(175,.29,'0.20124',teal)+t(884,.33,'差值 0.37631',navy)
      })
    },
    '条件平均的分子可以解析求出':()=>speedWindow('区间一阶矩　阴影面积为 151.22 m/s',1,'v f(v)','无量纲',1.2,401.85),
    '速率窗内每个分子的平均动能':()=>speedWindow('区间二阶矩　动能给出额外的平方权重',2,'v² f(v)','m/s',600,405.84),
    '逐行推导　为什么指数必须是二次式':()=>plot([0,4,-4,0],[0,1,2,3,4],[-4,-3,-2,-1,0],'(vₓ / vₚ)²','对数比','对数密度差与分量的平方成正比',(f,d,t)=>
      f(x=>-x,teal)+d(1,-1,blue)+d(3,-3,red)+t(2.75,-.74,'斜率 −1',teal)+t(1.25,-3.02,'ln [ g(vₓ) / g(0) ]')),
    '直接求出一个分量的均方值':()=>plot([-3,3,0,.85],[-3,-2,-1,0,1,2,3],[0,.2,.4,.6,.8],'分量 x（约化单位）','密度','同样的面积，宽度随 a 改变',(f,d,t)=>
      f(x=>gaussian(x,.5),blue)+f(x=>gaussian(x,2),red)+t(-1.78,.505,'a = 0.5',blue)+t(1.45,.68,'a = 2',red)+d(1,gaussian(1,.5),blue)+d(.5,gaussian(.5,2),red)),
    '实验　选一层真正的速度球壳':()=>title('两层同厚球壳的过心截面')+
      shell(165,0,'300–500 m/s','37.63%')+shell(491,1,'600–800 m/s','19.08%')+foot('300 K 氮气　外壳体积约为内壳的 3.02 倍'),
    '直接求出一个窗口的束流比例':()=>bars('相同的速度窗　两种抽样概率',
      [['慢窗 · 体内',37.63,'37.63%',blue],['慢窗 · 射束',31.75,'31.75%',red],['快窗 · 体内',19.08,'19.08%',blue],['快窗 · 射束',27.40,'27.40%',red]],
      '慢窗 300–500 m/s　快窗 600–800 m/s'),
    '从悬浮计数估计玻尔兹曼常量':()=>title('两层等体积样本　颗粒比液体重')+
      box(84,81,316,337,'#f5fbff',navy)+repeat(2,i=>{
        const y=115+i*169
        return box(104,y,276,93,'#fff',teal,2)+repeat(i?12:6,j=>dot(132+(j%6)*44,y+(i?28+Math.floor(j/6)*38:47),blue,9))+
          label(541,y+54,i?'下层　N₁':'上层　N₂',navy,28)
      })+path('M424 164H465M444 164V333M424 333H465',teal,4)+label(503,259,'Δz',teal,31)+foot('平均计数之比随高度差指数变化'),
    '从能级占据比反算温度':()=>title('计数时把同一能级的权重相加')+
      path('M109 145H450',red,5)+path('M109 355H450',blue,5)+repeat(4,i=>dot(151+85*i,114,red,14)+label(151+85*i,186,'1/6',red,24))+
      dot(282,323,blue,20)+label(282,400,'1/3',blue,25)+label(543,158,'共 2/3',red,28)+
      label(543,365,'共 1/3',blue,28)+label(281,258,'ΔE = kT ln 2',navy,31)+foot('上能级有四个态，每态只有基态权重的一半'),
    '回看均分的统计依据':()=>plot([-2,2,0,4],[-2,-1,0,1,2],[0,1,2,3,4],'相对位移 q','U / kT','劲度增至四倍　平均势能不变',(f,d,t)=>
      f(q=>q*q,blue)+f(q=>4*q*q,red)+f(()=>.5,teal,-2,2,3)+
      [-1,1].map(sign=>d(sign*Math.sqrt(.5),.5,blue)+d(sign*Math.sqrt(.5)/2,.5,red)).join('')+
      t(-1.72,1.39,'q²',blue)+t(1.52,3.51,'4q²',red)+t(0,2.6,'平均值 ½',teal)),
    // Chapter 3. Check limiting cases in the same dimensionless coordinates.
    '选读　消去压强并求球外流场':()=>plot([1,6,0,1],[1,2,3,4,5,6],[0,.25,.5,.75,1],'半径比 r / a','速度比','斯托克斯流　球面处速度为零',(f,d,t)=>
      f(q=>1-1.5/q+.5/q**3,blue)+f(q=>1-.75/q-.25/q**3,red)+d(1,0)+
      t(2.4,.90,'赤道切向速率 / U',red)+t(4.35,.35,'轴线径向速率 / U',blue)),
    '选读　同一流线与旋转球':()=>title('同一高度　稳态不可压缩理想流体')+
      path('M45 117H181Q258 117 318 175T461 232H635M45 397H181Q258 397 318 339T461 282H635',navy,8)+
      arrow('M65 257H167',blue)+arrow('M421 257H605',red)+dashed('M128 119V396')+dashed('M511 230V284')+
      label(124,88,'截面 A₁',blue,27)+label(126,331,'u₁，p₁',blue,26)+label(522,187,'截面 A₂',red,27)+
      label(518,339,'u₂，p₂',red,26)+foot('沿流线　流速增大，静压降低'),
    '求出点源解的常量':()=>plot([-6,6,0,.44],[-6,-3,0,3,6],[0,.1,.2,.3,.4],'位置 / μm','μm⁻¹','点源扩散　两条曲线的总面积都为 1',(f,d,t)=>
      f(x=>gaussian(x,.5),red)+f(x=>gaussian(x,.125),blue)+t(-3.05,.344,'Dt = 0.5 μm²',red)+t(3.43,.20,'Dt = 2 μm²',blue)),
    '选读　从平衡分布得到扩散与迁移率':()=>title('沿外力方向　粒子数密度增大')+
      box(58,169,564,164,'#f5faff')+repeat(9,i=>repeat(i+1,j=>dot(89+i*62,251+(j-i/2)*16,blue,6)))+
      arrow('M126 127H555',red)+label(340,102,'漂移通量 nμF',red,26)+arrow('M555 380H126',teal)+
      label(340,421,'扩散通量 −D dn/dx',teal,26)+foot('平衡时两支通量大小相等、方向相反'),
    '推导　相对速度中怎样出现折合质量':()=>plot([0,4,0,.92],[0,1,2,3,4],[0,.2,.4,.6,.8],'速率 / vₚ','密度','同种分子　相对速率的尺度增大',(f,d,t)=>{
      const g=(x,a)=>4*x*x*Math.exp(-((x/a)**2))/(Math.sqrt(Math.PI)*a**3)
      return f(x=>g(x,1),blue)+f(x=>g(x,Math.SQRT2),red)+d(1,g(1,1),blue)+d(Math.SQRT2,g(Math.SQRT2,Math.SQRT2),red)+
        t(.33,.76,'单个',blue)+t(2.71,.655,'相对速率',red)+t(2.75,.85,'μ = m / 2',navy)
    }),
    '给定一颗快分子，它的碰撞率有多大':()=>{
      // For a fixed A, the angular mean of |v-w| is
      // max(v,w) + min(v,w)^2 / (3 max(v,w)). Average over the speeds of B.
      const mean=v=>{
        let total=0
        for(let k=0;k<400;k++){
          const w=(k+.5)*.015,a=Math.max(v,w),b=Math.min(v,w)
          total+=.015*(a+b*b/(3*a))*4*w*w*Math.exp(-w*w)/Math.sqrt(Math.PI)
        }
        return total
      }
      return plot([0,4,0,4.5],[0,1,2,3,4],[0,1,2,3,4],'甲的速率 / v₀','速率比','平均相对速率与甲的速率',(f,d,t)=>
        f(x=>x,grey,0,4,3)+f(mean,blue)+d(0,2/Math.sqrt(Math.PI))+t(1.05,2.43,'平均相对速率',blue)+t(2.98,1.87,'高速极限',navy)+t(2.53,.30,'v₀ 为乙的最概然速率',teal))
    },
  }
}
