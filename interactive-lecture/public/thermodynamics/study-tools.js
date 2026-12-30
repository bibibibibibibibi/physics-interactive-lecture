// Supply the established formula and knowledge-map views with the independent course.
const metals = ['#006744','#124ab4','#814500','#a52c20','#9c1766','#6225a8']
const labels = ['导论','平衡态','输运','第一定律','第二定律与熵','物态与相变']
export const reading = (id,page=1) =>
  (id==='td-c04-s06' ? '/thermodynamics/'+id+'/index.html?mode=read' :
    '/thermodynamics/index.html?mode=read&id='+id) + '&page='+page

async function catalogue(map) {
  const title = map ? '知识图谱' : '公式速查'
  document.body.classList.add('thermodynamics')
  document.title = title+' · 热力学'
  document.querySelector('h1').textContent = '热力学'+title
  document.querySelector('.nav-meta').textContent = '配套教材　《热学》第四版'
  const links = document.querySelectorAll('.site-nav .nav-link')
  links[0].href='/?menu=thermodynamics#catalog'
  links[1].href=(map?'formulas':'knowledge-map')+'.html?menu=thermodynamics'
  if(map) {
    document.querySelector('.footer-brand').textContent='热力学学习平台'
    document.querySelector('.footer-brand + span').textContent='《热学》第四版'
  } else {
    document.querySelector('#fx-q').placeholder='搜索公式、推导或课节，例如 熵变、pV'
    document.querySelector('.fx-head .sub').textContent='按章查找公式，点击条目回到课本中的推导。'
  }
  const result = await fetch('/thermodynamics/course.json')
  if(!result.ok) throw Error('热力学目录加载失败')
  return (await result.json()).lessons
}

// Short board headings describe the physical question. Keep the standard
// names searchable without adding more titles to the projected lesson.
const formulaNames=new Map([
  ['两条推理怎样相互检验','经典晶格热容 杜隆-珀替 Dulong-Petit'],
  ['为什么压强计很少剧烈抖动','相对涨落 统计平均'],
  ['用一个时间常量估计等待时间','弛豫时间 时间常数'],
  ['热平衡传递性怎样检验','热力学第零定律 Zeroth Law'],
  ['例题　用有限的测量做外推','定容气体温度计 零压极限'],
  ['水的三相点和开尔文','绝对温标 热力学温标 Kelvin'],
  ['由两条实验路径推出物态方程','理想气体状态方程 Boyle Charles'],
  ['定容约束与系数关系','热膨胀系数 压强系数 等温压缩系数'],
  ['混合理想气体的分压','道尔顿分压定律 Dalton'],
  ['推导　展开很多步的平方','布朗运动 随机游走 均方位移 Brownian'],
  ['从平动能读出温度','分子动理论 均方速率 平均平动动能'],
  ['从一条具体的势能曲线求力','分子势 伦纳德-琼斯 Lennard-Jones'],
  ['从低密度展开看偏差方向','范德瓦耳斯 范德瓦尔斯 维里系数 van der Waals'],
  ['把方差的交叉项写出来','相关性 协方差 涨落'],
  ['恰好碰撞几次的概率','泊松分布 Poisson'],
  ['从每排偏转推出整块板的矩','二项分布 高尔顿板 Galton'],
  ['实验　用同一块板检验大数规律','大数定律 标准误'],
  ['推导　飞行时间密度怎样换元','飞行时间法 雅可比 Jacobian'],
  ['麦克斯韦速率曲线','麦克斯韦速率分布 Maxwell-Boltzmann'],
  ['同一套积分还能算哪些矩','平均速率 方均根速率 麦克斯韦 Maxwell'],
  ['逐行推导　为什么指数必须是二次式','麦克斯韦速度分布 正态分布 Gaussian'],
  ['球坐标的体积元从哪里来','速度空间 速率分布 球壳'],
  ['从六分之一到四分之一','碰壁数 碰壁通量 各向同性'],
  ['出孔分子每颗带走多少平动能','小孔泻流 分子束 平均动能'],
  ['从局部梯度积分到有限高度','等温气压公式 气柱 标高'],
  ['为什么玻尔兹曼因子含指数','玻尔兹曼分布 正则分布 Boltzmann'],
  ['回看均分的统计依据','能量均分定理 分部积分 equipartition'],
  ['怎样判断液体是否服从牛顿定律','牛顿黏性定律 粘滞系数 剪切应力'],
  ['推导　流量为什么含四次方','泊肃叶定律 哈根-泊肃叶公式 Hagen-Poiseuille'],
  ['雷诺数从哪里来','层流 湍流 Reynolds'],
  ['选读　从球面应力求出六倍圆周率','斯托克斯阻力 沉降 Stokes'],
  ['选读　收缩管里的速度与压强','伯努利方程 Bernoulli'],
  ['稳态扩散管能测出什么','菲克第一定律 斐克定律 Fick'],
  ['推导　薄片的宽度如何消失','菲克第二定律 扩散方程 Fick'],
  ['选读　从平衡分布得到扩散与迁移率','爱因斯坦关系 Einstein'],
  ['温差怎样驱动能量传递','傅里叶定律 热流密度 Fourier'],
  ['从每秒碰几次到每次走多远','平均自由程 碰撞频率'],
  ['从存活概率到概率密度','自由程分布 指数分布'],
  ['用平均自由程先判断哪个实验会看见壁面','克努森数 Knudsen'],
  ['负载压强和接触压强分开记','准静态过程 可逆过程 摩擦'],
  ['用非均匀测点复原做功','体积功 外压 梯形积分'],
  ['第一定律与体积功的符号约定','热力学第一定律 内能 能量守恒 First Law'],
  ['焓的引入是一次乘积求导','焓 定压热容 enthalpy'],
  ['等内能斜率描述的是一族末态','焦耳自由膨胀 Joule'],
  ['不用焓再推一次迈耶关系','迈耶公式 迈耶关系 Mayer'],
  ['逐行消元　把温度从绝热式中消掉','泊松方程 可逆绝热过程 Poisson'],
  ['从给定的路径热容反推过程','多方过程 多方指数'],
  ['例 3　为什么相切不等于绝热','热流反向 吸放热分界'],
  ['为什么效率只剩下温度','卡诺循环 卡诺效率 Carnot'],
  ['对照阅读　把奥托四个状态逐个代入','奥托循环 Otto'],
  ['对照阅读　消去狄塞尔循环中的初温','狄塞尔循环 柴油机 Diesel'],
  ['推导　等焓线的斜率','焦耳-汤姆孙 焦耳-汤姆逊 节流系数 Joule-Thomson'],
  ['把两个反证写成同一张表','第二定律 等价性 开尔文 克劳修斯 Kelvin Clausius'],
  ['等功反证中的冷端差额','卡诺定理 热机效率 Carnot'],
  ['用热量比刻温度','热力学温标 Kelvin'],
  ['同一条界线限制制冷与供热','制冷系数 热泵 性能系数 COP'],
  ['从许多小卡诺循环拼成一圈','克劳修斯等式 可逆循环 Clausius'],
  ['推导　把体积改写成压强','理想气体熵变 热容'],
  ['实验　同一只气缸的两张图','温熵图 卡诺循环 T-S'],
  ['实验　先拔隔板再看仪表','自由膨胀 理想气体熵变 可逆参考路径'],
  ['若气体分子之间有吸引力','自由膨胀 真实气体熵变'],
  ['平衡温度为什么使整体熵最大','熵增原理 最大熵 热平衡'],
  ['推导　为什么损失的功与总熵产生有关','可用功损失 熵产生 Gouy-Stodola'],
  ['为什么等号变成小于等于','克劳修斯不等式 Clausius'],
  ['对数形式的最后一步','玻尔兹曼熵 统计熵 Boltzmann'],
  ['推导　一次跳跃要等几轮','居留时间 阿伦尼乌斯 Arrhenius'],
  ['推导　从一次跳跃到三维扩散','均方位移 随机游走 扩散系数'],
  ['一个球面，两种做功','球面附加压强 拉普拉斯压差 Laplace'],
  ['推导　小曲面上的两对边','附加压强 杨-拉普拉斯方程 杨氏-拉普拉斯 Young-Laplace'],
  ['推导　接触角的余弦从哪里来','杨氏方程 杨氏关系 润湿 Young'],
  ['弯月面下方的压强','毛细上升高度 毛细现象 Jurin'],
  ['算例　毛巾的孔道越细越好吗','毛细浸润 Lucas-Washburn'],
  ['为什么小液滴容易消失','开尔文公式 开尔文方程 曲率与饱和蒸气压 Kelvin'],
  ['临界半径是极大值还是极小值','临界核 成核势垒 临界半径'],
  ['推导　为什么称为杠杆法则','两相摩尔分数 lever rule'],
  ['怎样放置水平线','麦克斯韦等面积法 麦克斯韦等面积定则 Maxwell'],
  ['推导　怎样实际计算两块面积','麦克斯韦等面积法 Maxwell'],
  ['消元求出临界体积','范德瓦耳斯 范德瓦尔斯 临界参数 van der Waals'],
  ['得到克拉珀龙方程','相界斜率 Clapeyron'],
  ['复证　沿共存线同时微分','克拉珀龙方程 吉布斯自由能 Clapeyron'],
  ['汽化线的斜率能否直接积分','克劳修斯-克拉珀龙方程 饱和蒸气压 Clausius-Clapeyron'],
])
export const pageTerms=heading=>formulaNames.get(heading)??''
export async function formulas() {
  const lessons=await catalogue(false)
  const subjects=labels.map((name,i)=>({name,color:metals[i]}))
  const entries=lessons.flatMap(({id,title,c,u,pages})=>pages.flatMap(([heading,,rows],i)=>
    rows.map(([label,latex])=>({subject:labels[c-1],scolor:metals[c-1],chid:id,chtitle:title,sec:heading,
      keywords:c+'.'+u+' '+pageTerms(heading),label:label===heading?'':label,latex,href:reading(id,i+2)}))))
  return {subjects,entries}
}

// The six clusters use the same sphere geometry as University Physics.
export async function knowledge(subjects) {
  const lessons=await catalogue(true)
  const layout={}, concepts=[], links=[]
  const anchor=[[0,.39],[-.33,.23],[.35,.21],[-.45,-.08],[-.15,-.08],[.20,-.09],[.46,-.09],[.04,-.4]]
  const sequence=[[0,1,3,4,5,2],[0,1,3,4,7,5,2],[0,1,3,4,7,5,2],[0,1,3,4,7,5,6,2],[0,1,3,4,5,2],[0,1,4,5,2]]
  const transitions=[
    ['比较平衡读数','测量状态量','建立粒子图像','由碰撞求压强','加入粒子间作用'],
    ['将计数转为概率','求速率分布','引入速度方向','按法向速度加权','加入外场势能','计算平均能量'],
    ['从动量到粒子输运','改用能量通量','追溯微观碰撞','统计飞行距离','估算输运系数','检查连续近似'],
    ['确定路径条件','进行能量核算','应用于理想气体','计算不同过程','判断局部热流','闭合路径做功','反向循环制冷'],
    ['比较热机效率','定义可逆热量的积分','判定熵产生','计算可用功损失','转向统计解释'],
    ['研究表面自由能','考虑弯曲界面','建立两相平衡','在相图中表示共存'],
  ]
  subjects.forEach((topic,i)=>{
    topic.name=labels[i]
    const group=lessons.filter(l=>l.c===i+1)
    const ids=group.map(l=>l.id)
    const positions={}
    group.forEach(({id,c,u,title,goal,prior,pages},j)=>{
      positions[id]=anchor[sequence[i][j]]
      concepts.push({id,label:title.split(' ').slice(1).join(' '),group:topic.id,ch:'td'+c,sec:c+'.'+u,
        keywords:pages.map(([heading])=>pageTerms(heading)).filter(Boolean).join(' '),
        match:prior,summary:goal,href:reading(id)})
      if(j) links.push({source:ids[j-1],target:id,label:transitions[i][j-1]})
    })
    layout[topic.id]={paths:[ids],positions}
  })
  const get=n=>lessons.find(l=>l.c*100+l.u===n).id
  for(const [a,b,label] of [[105,205,'从六向模型到角度积分'],[104,302,'由布朗运动求扩散系数'],[101,303,'区分稳态和热平衡'],
    [103,403,'比较定压与定容约束'],[106,604,'从分子势到共存平台'],[205,304,'区分碰壁和分子碰撞'],
    [207,404,'按自由度求热容'],[407,502,'从模型效率到普适上限'],[404,504,'比较自由膨胀的熵变'],
    [202,506,'从概率到多重度'],[503,605,'求相变熵'],[106,601,'用相互作用解释物态']])
    links.push({source:get(a),target:get(b),label})
  return [layout,{concepts,links}]
}
