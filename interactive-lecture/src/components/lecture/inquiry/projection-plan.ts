import type { Build } from '../gauss/teaching/lesson'
import type { Page as Topic } from '../teaching/plan'
import { asQuiz, proofSetting, readingLine } from './model'
import { words, type Course, type Page } from './pages'
import { exitHints, exitQuestion } from './context'
import { qualifications } from './qualifications'
import { thermalQuestions } from './thermal-questions'

const clock = { special:[0,2,6,11,15,18,20], thermal:[0,1,4,7,9,11,12] }

// The final prompt is left for students to solve aloud. Its last field is
// private, for the lecturer to judge the response and plan a follow-up.
export const discussions:Record<string,[board:string,exit:string,evidence:string]>={
  sp1:['角动量守恒下的能量变化','收臂后若要回到原来的转速，怎样做可以不借助外界力矩？','要求用同一竖直轴上的角动量说明伸臂复原转动惯量，再交代多出的转动动能去了哪里。'],
  sp2:['磁通量斜率与回路方向','把图上三段磁通量都抬高 0.02 Wb，哪一段电动势会改变？','三段斜率都不变。若学生认为有变化，让他把任一段的两个端值相减。'],
  sp3:['位移响应的最大值在哪里','逐渐增加阻尼，正频率处的位移峰刚消失时，自由振动还能振荡吗？','让学生在同一数轴上标出阻尼比 1/√2 和 1，说明两个阈值各在判断什么。'],
  sp4:['从行波的叠加到振幅分布','弦不平直时，分处同一波节两侧、相邻两段上的质点，位移大小一定相等吗？','两点若分处相邻两段，振动反相。要比较振幅，还要看各点在波腹与波节之间的位置。'],
  sp5:['第一暗环与瑞利判据','用同一台仪器看同一对灯，距离加倍时，中心角距与暗环角半径之比怎样变？','保留远距离、小角度和同一波长。物方角距约减半，暗环角半径不变，比值约减半。'],
  sp6:['主极大方向与单缝暗纹','只把照亮的缝数加倍，原来缺掉的级次会重新出现吗？','要求同时写出单缝暗纹和光栅方程。缝距、缝宽不变时，两种方向的重合关系不变。'],
  sp7:['平均摩尔体积与相比例','把相同状态的样品加倍，气相摩尔分数和气相体积分数会怎样变？','温度和平均摩尔体积不变，两相的物质的量与体积都加倍。两个比例分别保持原值。'],
  sp8:['动量三角形与波长位移','光子沿原方向出射时，在自由电子静止模型中还能转移多少能量？','令散射角为零，波长位移为零。请从动量与能量两式各核对一次。'],
  'td-c01-s01':['由温度剖面判断热流','回到中点那支温度计。如果只能再测一个位置，你会把探头放在哪儿？为什么？','在本题的均匀稳态导热假设下，选远离中点的位置更易分辨温差。要求给出两次测量的间距。'],
  'td-c01-s02':['直线定标与示值误差','在两个端点各重复测十次，能否发现这支表的中间刻度偏差？','端点重复测量只能检查端点的稳定性，至少应补测中间温度。'],
  'td-c01-s03':['体积约束与响应系数','若锁住活塞后压强随温度升高而下降，稳定材料的定压膨胀系数是什么符号？','等温压缩系数取正，定容压强斜率与定压膨胀系数同号。'],
  'td-c01-s04':['随机游走的分布宽度','重新让每步独立、左右等可能，步长与步时不变。均方根位移增至三倍要用几倍时间？','独立无偏步进下，均方位移与时间成正比。时间增加到九倍。'],
  'td-c01-s05':['法向冲量与碰壁次数','回到数密度固定的原实验。入射角不变，速率减半。碰壁频率和压强各怎样变？','单位面积的碰壁频率和单次碰撞冲量各减半，压强贡献降至四分之一。'],
  'td-c01-s06':['用势能曲线确定力和稳定性','把分子从平衡间距拉远一点再松手，初始加速度指向哪里？上移势能后呢？','右侧切线斜率为正，分子相互吸引。势能整体平移，斜率与加速度都不变。'],
  'td-c02-s01':['粒子计数的两种尺度','回到左半箱计数。要让相对涨落由 10% 降到 5%，独立粒子总数要增加到几倍？','左半箱的相对涨落与总数的平方根成反比，需从 100 个增至 400 个，即四倍。'],
  'td-c02-s02':['从一条路径到一槽概率','回到图中的四排高尔顿板。若每次都向右偏，落槽编号还会有涨落吗？','取 p = 1，四排时全进 4 号槽，均值为 4，方差为零。'],
  'td-c02-s03':['选速窗口与条件平均','收窄速率窗口时，为什么只看峰高不能估算入选人数？','要求同时指出概率密度、窗口宽度和总粒子数。给出一个面积相同而峰高不同的例子。'],
  'td-c02-s04':['从速度体积元到速率密度','在三维速度空间，若球壳半径加倍而厚度不变，哪些因素影响壳内概率？','薄壳面积放大四倍，单位体积密度也会改变。两项须同时考虑。'],
  'td-c02-s05':['穿孔计数中的速率权重','若容器里只有同速率的分子，穿孔抽样还能改变速率分布吗？','所有粒子的速率权重相同。区分速率分布与穿孔方向分布。'],
  'td-c02-s06':['等温气柱中的组分分压','若两组分的摩尔质量相同，底部分压不同，分压比还随高度改变吗？','两者具有相同标高。分压按同一因子衰减，分压比不变。'],
  'td-c02-s07':['二次项的计数与摩尔热容','已知分子中有几个原子、怎样排列，为什么还不能直接写出定容摩尔热容？','要区分可用的运动坐标与实际参与热交换的自由度，并举出一个被冻结的振动模式。'],
  'td-c03-s01':['从管内速度剖面到流量','把中心流速乘截面积，得到的流量比真实层流流量大多少？','要求对圆环面积积分。在无滑移、充分发展层流下，中心流速是截面平均值的两倍。'],
  'td-c03-s02':['漂移、方差与扩散系数','初始粒子云已有宽度，至少需要什么读数，才能扣除它对扩散测量的影响？','两时刻测方差，取差后除以两倍时间间隔。每次都要先扣除质心漂移。'],
  'td-c03-s03':['串联热阻与界面温度','两板对调后，保持 100 °C 和 28 °C 的端温，再把两板面积同时加倍。界面温度和热流率怎样变？','两热阻同时减半，温降之比不变，界面仍为 52 °C。热流率加倍到 240 W，单位面积热流率不变。'],
  'td-c03-s04':['碰撞截面与计数对象','换回同种硬球，数密度加倍，直径和相对速率不变。单粒碰撞频率和单位体积碰撞率各变几倍？','跟踪单粒看见目标数加倍。统计整团时自身数也加倍，结果分别为两倍和四倍。'],
  'td-c03-s05':['从薄层存活到透过率','两层介质串联，每层都让到达它的粒子中有 60% 未碰撞通过。入射粒子中有多少能全程不碰撞？','第一层留下 60%，其中又有 60% 未碰撞通过第二层，总透过率为 36%。'],
  'td-c03-s06':['跨层交换与输运系数','为什么不能把稀薄气体热导率近似不变的结论直接外推到真空？','回到跨层交换模型的尺度要求。当自由程接近容器尺度，壁面作用不能忽略。'],
  'td-c03-s07':['间隙与自由程的尺度比较','同种气体保持温度不变，间隙由 2 μm 增至 4 μm，仍要 Kn = 0.5。压强要调到多少？','平均自由程由 1 μm 增至 2 μm，压强应从 7 kPa 减至 3.5 kPa。请按两种新间隙分别核对。'],
  'td-c04-s01':['负载曲线与摩擦耗散','同一行程再减速，让活塞速率趋近零。往返耗散趋近多少？过程能因此变得可逆吗？','黏滞阻力的贡献趋近零，干摩擦仍耗散 10 J。热量留在环境中，只把活塞移回起点不能复原环境。'],
  'td-c04-s02':['同端点路径的能量收支','选择两条不同的路径，能不能让外界所做的体积功相同？','不同路径也可有相同有向面积。让学生在两端点间画两条上下互补的曲线。'],
  'td-c04-s03':['焓变、传热与电功','若把电阻移到系统边界之外，首先要重画哪些跨界能量箭头？','先指定系统。电源对电阻做功，电阻向气体传热。要求学生解释跨界方式如何随系统改变。'],
  'td-c04-s04':['等内能约束与温度变化','只知道容器绝热，能否断定气体的内能不变？','先圈出系统。外壁绝热时，器壁与气体仍可交换热量。只取气体，要另查器壁传热和各项功。请用第 3 页的两条边界检验。'],
  'td-c04-s05':['多方指数与路径热容','单原子理想气体的可逆绝热线对应哪个多方指数？用相邻两个可调刻度能怎样检验？','令热量为零得 n = 5/3。仪表以 0.01 为步长，1.66 时仍吸热，1.67 时已放热，零点在两者之间。'],
  'td-c04-s06':['沿膨胀路径核算能量','再沿图中直线从 2 L 膨胀至 3 L。累计净热量为零，最后一小段是否绝热？','要求指出热量变化率在 3 L 附近为负。前面吸热与后面放热的抵消并不要求每段绝热。'],
  'td-c04-s07':['循环有向面积与热机效率','回到顺时针热机循环，每圈路径不变，每秒循环次数加倍。效率和平均功率怎样变？','每圈吸热和输出功不变，效率保持不变。单位时间输出功增加为两倍。'],
  'td-c04-s08':['稳流焓差与制冷系数','阀前比焓仍取 220 kJ/kg。若质量流量减半，各点比焓不变，热端功率和制冷系数怎样变？','热端功率从 4.4 kW 降至 2.2 kW。制冷功率和轴功率都减半，比值仍为 4.5。'],
  'td-c05-s01':['组合装置的净效果','回到图中冰箱。假想机每轮只输出 90 J，允许暂存机械能。两台机器最少各运行几轮，轴功恰好抵消？','假想机 4 轮输出 360 J，冰箱 3 轮恰耗 360 J。暂存功的装置复原，冷源净失 720 J，热源净得 720 J。'],
  'td-c05-s02':['两热源间的可逆效率上限','热源绝对温度同时加倍，卡诺效率有什么变化？','温度比保持不变。要求区分等比例升温与两端温度增加相同数值。'],
  'td-c05-s03':['可逆过程的温熵积分','在温熵图上，只知道某不可逆过程的两个端点，能直接读出实际热量吗？','熵是状态量，热量依赖路径。要求举出自由膨胀与同端点可逆等温膨胀的对照。'],
  'td-c05-s04':['金属块与孤立整体的熵变','若把起初的 300 K 和 400 K 都增加 100 K，接触后产生的总熵还一样吗？','温差仍为 100 K，平衡温度升到 450 K。总熵变为 100 ln[450²/(400 × 500)] J/K，约 1.24 J/K，小于原来的 2.06 J/K。'],
  'td-c05-s05':['负载得功与总熵产生','制动器把全部输出功变成热时，气体对外做的功和负载获得的功是否相同？','气体仍做等温膨胀功，负载不再得到机械功。请指出热源收到回热的大小。'],
  'td-c05-s06':['宏观约束与配置数','每套仍各有两枚在左。取消两枚 1 号必须同侧的限制，允许的配置数增至几倍？熵增加多少？','允许任意搭配后，配置数从 18 增至 36，熵增加 k ln 2。若算概率或熵，先说明允许的微观配置等可能。'],
  'td-c06-s01':['观察时间与结构弛豫','只看最初 3 s 的读数，能排除样品长期保有剪切刚度吗？还要怎样测？','继续保持形变，延长观察，检查模量是否趋近非零平台。短时曲线和单指数拟合都不足以排除更慢的过程。'],
  'td-c06-s02':['界面数目与曲率压差','两泡半径不变，小泡张力仍为 20 mN/m。大泡的张力调到多少，刚接通时才没有净流动？','外压相同，先令两泡的 σ/R 相等。大泡半径是小泡的两倍，每一面的张力应为 40 mN/m。图中固定张力的读数只能用来核对半径关系。'],
  'td-c06-s03':['表面代价与体积收益','改变参数前后，若都用各自的临界半径和势垒高度作图上单位，两条曲线还分得开吗？','两条曲线归一化后重合，峰始终在 (1, 1)。把纵坐标乘回各自的势垒高度，才能比较实际成核功。'],
  'td-c06-s04':['共存线的等面积条件','有向面积增大后就一定为正吗？读出 0.659 处的值，再判断下一步往哪边调。','面积从约 −0.02205 增至 −0.02040，仍小于零。继续降低试探压强，每次重求交点，再比较两块面积。'],
  'td-c06-s05':['共存线切线与体积差','从普通冰熔化改为水汽化，共存线斜率的符号由哪一项改变？','两种相变都吸热。普通冰熔化时体积减小，水汽化时体积增大。两种体积差都按终态减初态来算。'],
}

// Keep the controlling condition beside the measurements. Page 1 already
// contains the full problem, so the comparison can use the rest of the board.
export const recall:Record<string,string>={
  sp1:'绕竖轴的合外力矩为零。',
  sp2:'磁通量上升用 0.2 s，等量回落用 0.1 s。',
  sp3:'保持简谐驱动力的幅值不变，等到稳态再读数。',
  sp4:'等幅同频的反向行波叠加。原点是波腹。',
  sp5:'两点源等亮、互不相干，角距约 0.061 mrad，孔径 6 mm，波长 500 nm。',
  sp6:'垂直入射，波长 500 nm，缝距 4 μm。',
  sp7:'液、气两相的摩尔体积分别为 1 和 9 L/mol。',
  sp8:'电子起初静止，入射光子波长 50 pm。',
  'td-c01-s01':'两根均匀铜棒都已达到稳态，中点均为 40 °C。',
  'td-c01-s02':'电阻表在 0 °C 和 100 °C 定标，中间按电阻等分。',
  'td-c01-s03':'两筒都从 300 K、100 kPa 出发，一筒定容，一筒定压。',
  'td-c01-s04':'每步 0.5 μm，独立地向左或向右，概率各半。',
  'td-c01-s05':'分子速率与数密度不变，入射角从法线量起。',
  'td-c01-s06':'U/ε = x⁻¹² − 2x⁻⁶，x = r/r₀。',
  'td-c02-s01':'各粒子独立，每个粒子在左半箱的概率为 1/2。',
  'td-c02-s02':'独立偏转四次，槽号等于向右偏的次数。',
  'td-c02-s03':'取麦克斯韦分布，筛选范围为 0.5 ≤ v/vₚ ≤ b。',
  'td-c02-s04':'三维速度空间中，单位体积的概率密度正比于 exp(−u²)。',
  'td-c02-s05':'气体从小孔泻入真空，按穿孔次数取样。',
  'td-c02-s06':'底部分压相等，轻、重组分标高分别为 8 和 4 km。',
  'td-c02-s07':'平动与转动已激活，振动由冻结转为经典均分。',
  'td-c03-s01':'同一牛顿液体在等长直圆管中做充分发展的稳态层流。',
  'td-c03-s02':'一维点源扩散，水流速度为 2 μm/s。',
  'td-c03-s03':'两层等厚，端温为 80、20 °C，热侧热导率为 1 W/(m·K)。',
  'td-c03-s04':'只改硬球直径，数密度与平均相对速率不变。',
  'td-c03-s05':'首次碰撞距离服从指数分布，平均自由程为 2 mm。',
  'td-c03-s06':'同种气体等温降压，平均自由程仍远小于装置尺度。',
  'td-c03-s07':'间隙为 7 和 70 μm，100 kPa 时平均自由程为 70 nm。',
  'td-c04-s01':'等温往返，滑动摩擦力大小与速率无关。',
  'td-c04-s02':'两条路径都从 A 到 B，等压段都从 1 L 膨胀到 2 L。',
  'td-c04-s03':'系统含电阻。2 mol 气体恒压升温 10 K，定压摩尔热容 29 J/(mol·K)。',
  'td-c04-s04':'绝热自由膨胀，比较理想气体与有分子间吸引作用的气体。',
  'td-c04-s05':'单原子理想气体的热容比为 5/3，体积由 2 L 增至 4 L。',
  'td-c04-s06':'单原子理想气体沿直线从 2 L、100 kPa 膨胀到 2.5 L、75 kPa。',
  'td-c04-s07':'单原子理想气体，低压 100 kPa，体积 1 至 2 L。',
  'td-c04-s08':'压缩机入口和出口比焓分别为 400、440 kJ/kg。',
  'td-c05-s01':'冰箱每轮耗功 120 J，吸热 240 J，排热 360 J。',
  'td-c05-s02':'热库为 600 K、300 K。甲从热端取 1000 J，倒开的可逆机乙恰好送回。',
  'td-c05-s03':'可逆直线路径，初温 300 K，熵增加 2 J/K。',
  'td-c05-s04':'等热容金属块在绝热盒中直接接触。',
  'td-c05-s05':'两次都在 300 K 下等温膨胀，体积加倍。',
  'td-c05-s06':'四枚棋子独立等概率选边，K 是左侧枚数。',
  'td-c06-s01':'保持剪切形变，模量的弛豫时间为 10 s。',
  'td-c06-s02':'液滴、液中气泡和薄肥皂泡的表面张力均为 30 mN/m。',
  'td-c06-s03':'均匀成核，表面张力和体驱动力均为正且恒定。',
  'td-c06-s04':'同一条等温线，曲线上高于试探线的面积记正。',
  'td-c06-s05':'273 K 附近，摩尔熔化潜热 6.0 kJ/mol，液态减固态的摩尔体积差为 −1.6 cm³/mol。',
}

// Only include comparisons that the original model can actually perform.
// The lecturer can request the numbers after an answer, never on page entry.
type Comparison = [instruction:string, ...values:number[]]
const comparisons:Partial<Record<string,{transfer?:Comparison; oral?:Comparison}>> = {
  sp3:{transfer:['验证换条件后的位移峰',.5],oral:['在峰消失的两侧各取一点',.70,.71]},
  sp6:{transfer:['找出与单缝暗纹重合的主极大',7/3]},
  sp7:{transfer:['让两相体积相等，再看物质的量',1.8]},
  sp8:{transfer:['比较两个角度处的电子动能',90,180],oral:['核对沿原方向出射时的能量转移',0]},
  'td-c01-s02':{transfer:['用新的参照温度检查示值',20]},
  'td-c01-s04':{oral:['对照两次独立、无偏的游走',1,9]},
  'td-c01-s05':{transfer:['只比较单次冲量。图中压强按数密度不变计算',0,45]},
  'td-c01-s06':{transfer:['读原势能和力，再将势能加上 ε',.891,1],oral:['比较平衡点和它右侧的力',1,1.05]},
  'td-c02-s01':{transfer:['对照 100 粒时的半箱读数，另算五分之一箱',100]},
  'td-c02-s02':{oral:['核对四排全向右时的方差',1]},
  'td-c02-s03':{oral:['保持下限不变，缩窄窗口比较面积',1,.6]},
  'td-c03-s05':{transfer:['将 9 mm 处的存活概率除以 4 mm 处的值',4,9]},
  'td-c03-s06':{transfer:['读动力黏度比，再除以质量密度比',.4]},
  'td-c03-s07':{transfer:['只读平均自由程，按 2 μm 间隙重算 Kn',7],oral:['按 2 μm 和 4 μm 两种间隙核对自由程',7,3.5]},
  'td-c04-s01':{transfer:['只读干摩擦耗散，再从总量中扣除',25],oral:['核对趋近零速时仍有的干摩擦耗散',25]},
  'td-c04-s02':{transfer:['读 A 到 B 的功与热，再按回程换号',160]},
  'td-c04-s03':{transfer:['核对输入电功是否为吸热量的三倍',435]},
  'td-c04-s05':{transfer:['读等温膨胀到 4 L 的总热量，与题中热量比较',1],oral:['在绝热指数两侧检查热量的符号',1.66,1.67]},
  'td-c04-s06':{transfer:['两次均从 h 读累计热量，终点读数减去起点读数',2.8,2.5],oral:['比较末段与全程的热量',2.9,3]},
  'td-c04-s07':{transfer:['读顺时针净输出，再按逆时针核算外界功',225]},
  'td-c04-s08':{transfer:['核对阀前状态，再用冷凝器焓差计算',220],oral:['核对单位质量的制冷量和制冷系数',220]},
  'td-c05-s01':{oral:['只读单轮功，再算抵消所需的最少轮数',90]},
  'td-c05-s03':{transfer:['读水平段和斜线的热量，注意斜线反向',300,420]},
  'td-c05-s04':{transfer:['先核对第一次，第二次须同时换两个初温',400]},
  'td-c05-s05':{transfer:['按负载得功核对两次读数，比较回热和总熵产生',0,5],oral:['比较完全制动时的回热和负载得功',12]},
  'td-c05-s06':{transfer:['先数甲的配置，再固定甲的 1 号核对乙',2]},
  'td-c06-s01':{transfer:['核对原样品在 3 s 时的时间比与剩余比例',3]},
  'td-c06-s02':{oral:['保持张力相同，核对半径加倍时薄泡的压差比',1,2]},
  'td-c06-s03':{oral:['在归一化曲线上核对峰顶和右侧的读数',1,1.2]},
  'td-c06-s04':{transfer:['用后一次面积减去前一次，对照一阶估算',.66,.659],oral:['从新试探线移向等面积线',.659,.647]},
  'td-c06-s05':{transfer:['检查加压后普通冰的熔点改变量',1.37]},
}
export function comparison(id:string,build:number) {
  const values=comparisons[id]
  return build===1?values?.transfer:values?.oral
}
export function referenceValue({lesson,id}:Course, phase:number, build:number) {
  const {lab}=lesson
  if(phase===1)return lab.stops[0]
  if(phase===2||phase===3||phase===5)return proofSetting(id,lab,phase===2?build:4)
  return lab.stops[1]
}

export function teachingCase({lesson,id}:Course, phase:number) {
  const {predict,transfer,proof,action,lab,given,watch}=lesson
  const [board,exit,evidence]=discussions[id]
  const [x,y,z]=lab.stops
  const plans: [string, [string,string][]][] = [
    [lesson.topic, [
      [predict.question, given+'　板书已知量，再请学生单独画图或估计。准备投影、草稿纸和笔。学生作答前保留起始画面。'],
      ['用哪一个量支持你的选择？','给出选项后请学生各自选定一项并写下一句理由。分别听取两种不同的判断，再做演示。'],
    ]],
    ['观察与测量', [
      [action,'先说控制条件，再调节图示。起始读数为 '+readingLine(lab,x)+'。在每个标记处停下来，让学生记录以后再放出对照表。'],
      [id==='sp5'?'把整幅像放大与增大孔径，对长度比的影响一样吗？':'两次读数是否支持开头的判断？',
        readingLine(lab,y)+'。'+readingLine(lab,z)+'。'+(id==='sp5'?
          '固定 6 mm，先把草图上的两个长度都乘 2，核对比值仍是 0.6。表中两行只检验改孔径的效果。完整课第 16 页可切换三种仪器方案。':
          '请学生用自己的记录核对表中两行。')],
    ]],
    [board, proof.map(([label,eq,reason])=>[label,'$'+eq+'$。'+reason])],
    ['回到开场的判断', [
      [predict.question,recall[id]+'　先核对测量单位和变化方向，再让学生指出决定判断的那一个读数。'+watch],
      [proof[2][0],predict.reasons[predict.answer]],
    ]],
    ['改变条件，再作一次判断', [
      [exitQuestion(id,transfer.question),'请独立完成，先写理由再报选项。　提示　'+exitHints[id]+'　核对　'+transfer.reasons[transfer.answer]],
      ['哪项条件变了？原来的推理哪一步要重算？',transfer.reasons.map((s,i)=>'ABC'[i]+'　'+s).join('　')],
    ]],
    ['独立解释', [
      [exitQuestion(id,transfer.question),'先请同学在板书中指出所用的关系，再同桌互查。'+transfer.reasons[transfer.answer]],
      [exit,evidence],
    ]],
  ]
  return plans[phase]
}

// When one recorded sentence spans two or more reveals, provide a separate
// oral check for each pause. The last number is the source step ID.
export const oralChecks:Record<string,string>={
  'sp2/20/1':'把磁体停在线圈入口，问回路中有磁通量时是否一定有感应电动势。再让磁体从入口向内运动，使磁通量增大。请学生指出两次比较的关键。',
  'sp2/20/2':'同一段磁通量变化，所用时间减半，每匝平均电动势大小怎样变？若再把相同绕向的串联匝数加倍，总平均电动势大小变为起初的四倍。',
  'sp3/2/4':'请学生先选一个例子。到最后一段，再请他指出该例中改变的量和用来判断响应的量。',
  'sp3/15/3':'请在峰位公式中保留阻尼项，再让阻尼趋近于零。把“接近”和“相等”分开说。若阻尼比达到 0.8，图上还能找到正频率处的位移峰吗？',
  'sp3/19/3':'若计算预测峰高已下降，怎样验证？请学生在相同驱动幅值下比较加装前后的频响曲线，再指出长期监测还需记录哪些工况。',
  'sp3/20/3':'让学生指出图中转动的箭头代表什么。单个核有磁矩，许多核的贡献叠加成样品的净磁化。接着问射频场能改变哪个方向。',
  'sp3/21/3':'把主磁场加倍，同一种核的进动频率也加倍。追问调到这个频率后，能从机械振子的位移公式直接算出磁共振信号吗？还需考察磁化的进动和弛豫。',
  'sp3/22/3':'先遮住峰附近的数据，请学生说怎样用邻近区间估计本底。再问另一个衰变通道若在相近质量处也有超出，本底和不确定度还要怎样核查。',
  'sp4/2/4':'请保留开场的第一笔草图。课末重画同一根弦，再在图上标出哪两点的距离可以用来测波长。',
  'sp4/7/2':'挑一个理想波节，分别画两列传播方向相反的波在该处的位移。若其中一列振幅略小，抵消最充分时还剩多少振幅？',
  'sp4/22/4':'请学生在波腹处描述质点速度随时间的变化。再问理想驻波的平均净能流为零，微波炉里的食物为什么仍能升温？要计入外部持续供能与吸收。',
  'sp7/2/4':'请学生留下一个关于相变何时开始的猜想。讲完平台和成核，再用云室或泡室检查这句话需要补哪些条件。',
  'sp7/11/4':'恒温恒压下把少量物质从液相移到气相。若气相化学势更低，总吉布斯自由能怎样变？再反向试一次。平衡要求这两种微小转移都不能降低它。',
  'sp7/17/3':'两架飞机留下的尾迹持续时间不同，能否仅由这一点断定排出的水量不同？让学生说出周围空气的温度、湿度与冰晶生长的关系。',
  'sp7/18/3':'请学生沿着一条亮线，依次说出带电粒子经过、沿途电离、液滴形成和散射光进入眼睛。若整室都起雾，哪一步仍发生，哪一步难以辨认？',
  'sp7/19/3':'同一压强下把液体加热到高于沸点，为什么有时尚未出现汽泡？请学生比较洁净容器与含微小气穴的容器，指出成核条件改变了等待时间。',
  'sp7/20/3':'在黑板两栏分别写出云室与泡室的初始相和可见小滴或小泡。追问粒子沿途的能量沉积如何帮助形成第一批汽泡。',
  'sp7/21/3':'先用一句话解释云室亮线和周围背景的差别。再让学生在瓷砖旁标出表面温度和空气露点，用两者的大小关系预测凝结。',
  'sp7/23/3':'收尾时请学生指出自己画的等温线上哪段属于平衡共存，哪段只是延拓。带走一条自己还不能解释的成核现象，下次课先比较观察条件。',
}

export function fullTopic(course:Course,p:Page,index:number):Topic {
  const subs=course.recording.subtitles.filter(s=>s.slide===p.source.id)
  const row=thermalQuestions[p.key]
  const questions=course.recording.slides[index].studyPrompts
  // The original cover may have several recorded title cues. The projected
  // opening is one question and one picture, so it needs just one stop.
  const builds:Build[]=index===0 ? [[p.steps.map((_,i)=>i+1),p.prompt,p.teacher]] : p.steps.map(({id,start},i):Build=>{
    const stage=p.lines.filter(el=>el.step===id)
    const first=words(stage[0])
    const focus=stage[0]?.tex ? '$'+stage[0].tex+'$' : (/^0\d$/.test(first)?words(stage[1]):first) || p.title
    const end = p.steps[i+1]?.start ?? p.source.t_end
    const passage=subs.filter(s=>s.start>=start-.02 && s.start<end-.02).map(s=>s.text).join('')
    const note=(qualifications[p.key]?.revise(passage)??passage) || oralChecks[p.key+'/'+id] || p.teacher
    if(row){
      // The controller already shows the following cue under 下一步. Keep
      // each present question beside its own solution in both views.
      if(id===0)return [[i+1],'给出情境',note]
      if(id<=3)return [[i+1],row[id],questions![id-1].answer]
      return [[i+1],p.key==='td-c05-s05/29'?'留下猜想，暂不揭晓':'请学生用自己的话概括',note]
    }
    const cue=i===0 ? p.prompt : focus===note ? '请学生先解释这一步' : focus
    return [[i+1],cue,note]
  })
  const checks=course.recording.slides[index].interactions??[]
  const clue=p.source.bullets.find(b=>b.qa?.length)?.qa[0]
  const watch = index===0 ? '先听两种判断。把学生提到的条件写在一侧，留到小结时逐项核对。' :
    row ? row[0] : questions?.[0]?.followUp ? questions[0].hint+'　'+questions[0].answer :
      clue ? clue.q+'　'+clue.a : checks[0]?.explain ??
      (p.media.length ? '先指明要比较的对象。让学生说出一个保持不变的条件，再请他们预测图示将如何变化。' : course.lesson.watch)
  return {title:p.title,builds,watch,moves:{},checks,stages:[],study:[]}
}
export function focusTopic(course:Course, page:Page, phase:number):Topic {
  const {lesson}=course
  const [title,stops]=teachingCase(course, phase)
  const times=clock[course.id.startsWith('sp')?'special':'thermal']
  const builds:Build[]=stops.map(([cue,point],i)=>[
    [1+Math.round((page.steps.length-1)*i/Math.max(1,stops.length-1))],cue,point,
  ])
  const watch=[
    lesson.watch,
    '没有投影时，'+lesson.fallback,
    '每写一行，先问这一步用到了哪个条件。学生能复述前提后，再继续推下一行。',
    '若有学生改变了原判断，请他在图上指出促使他改变判断的证据。',
    '先收齐个人判断，再请选择不同选项的学生解释哪一条条件改变了。',
    '课后复测　'+lesson.revisit,
  ][phase]
  // The question overlay covers the board. Keep the experimental conditions
  // inside the question as well, so a group can work without closing it.
  const checks = phase===0 ? [{...asQuiz(lesson.predict),q:lesson.given+'　'+lesson.predict.question}] :
    phase===4 ? [{...asQuiz(lesson.transfer),q:exitQuestion(course.id,lesson.transfer.question),inquiryHint:exitHints[course.id]}] : []
  return {title,builds,period:[times[phase],times[phase+1]],watch,checks,moves:{},stages:[],study:[]}
}
