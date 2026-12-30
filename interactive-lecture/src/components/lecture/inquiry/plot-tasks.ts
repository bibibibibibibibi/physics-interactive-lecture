import { thermalCourse } from '../explorations/thermodynamics'
import type { Exploration } from '../explorations/types'

export const mayerInstruction='横轴读温升，纵轴读吸热量。温升取 10 K 和 20 K，各读一次定压线与定容线的纵向间距。'

// A full reading should resolve the comparison even when an individual
// word or number in the narration depends on the legend beside it.
export const shortReadings: Record<string,string> = {
  'td-c05-s01/28':'送回 400 J，冷端净得为零。若搬热无需做功，每轮就能把从单一热源吸收的 200 J 热量全部转化为功。这违反热力学第二定律。',
  'td-c05-s02/31':'每轮至少输出 500 J，效率就要达到 5/9。由 1 − 300/Tₕ ≥ 5/9 得 Tₕ ≥ 675 K。取等号时热机必须可逆。',
  'td-c01-s01/33':'中点都为 40 ℃。沿程降温的棒有向右的热流，处处等温的棒净热流为零。请按图例区分两根棒。',
  'td-c02-s01/20':'总数变成原来的 100 倍，左半箱计数的标准差只变成 10 倍。相对涨落从 5/50 = 10% 降至 50/5000 = 1%。',
  'td-c03-s06/26':'数密度减半，平均自由程加倍，扩散系数约加倍。黏度和热导率都含有数密度与自由程的乘积，各自近似不变。',
  'td-c06-s01/31':'经历各自的平均等待时间，两组都有约 36.8% 保留原近邻。用 1 减去它，约有 63.2% 已至少重排一次。',
  'td-c06-s04/36':'试探压强比为 0.600 时面积差为正，0.700 时为负，约在 0.647 处过零。求气相摩尔分数还要知道样品的平均摩尔体积。',
}

// Keep the visible result brief. The larger two-reading table, the book and
// the question panel give the argument and the extra comparison.
const extra:Record<string,string>={
  'td-c01-s01/33':'从 0 到 1 m，第一条线从 60 ℃ 降至 20 ℃，第二条线的温度一直是 40 ℃。先前两个猜想的编号与这里的曲线顺序相反。',
  'td-c02-s01/20':'左半箱粒子数的均值是 N/2，标准差是 √N/2。相除得到 1/√N。',
  'td-c03-s06/26':'重合的是黏度和热导率各自除以初值后的曲线。两个物理量的单位不同。',
  'td-c05-s01/28':'送回 200 J 时，热端净失 400 J，冷端净得 200 J。无论送回多少，热端净失减冷端净得都是 200 J。若改用两热库的能量变化量，两者之和为 −200 J。',
  'td-c05-s02/31':'冷端固定在 300 K，每轮吸热 900 J。若有熵产生，就要提高热端温度才能达到同样的设计值。',
  'td-c06-s01/31':'要让两组都经历一次平均等待时间，应分别取 0.1 s 和 2 s。短曝光很难区分重排很慢与暂时没有重排。',
  'td-c06-s04/36':'共存时两个外侧交点的约化摩尔体积约为 0.603 和 2.349。若样品的平均约化摩尔体积为 1，气相摩尔分数为 (1 − 0.603)/(2.349 − 0.603) ≈ 0.227。若平均值移到两端的中点，两相各占一半。',
}
export const experimentReadings:Record<string,string>=Object.fromEntries(
  Object.entries(shortReadings).map(([k,line])=>[k,line+extra[k]]),
)
const byId = new Map(Object.entries(experimentReadings).map(([k,text])=>[k.split('/')[0],text]))

// Very small survival probabilities are non-zero. Suppress roundoff at
// known right angles locally instead of dropping all small measurements.
export function measurement(v:number,digits=4) {
  if(v===0 || Math.abs(v)>=.001)return String(+v.toPrecision(digits)).replace('-','−')
  const [m,e]=Number(v.toPrecision(digits)).toExponential().split('e-')
  return m.replace('-','−')+'×10⁻'+Array.from(e,n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+n]).join('')
}

// In the dew-point lesson the temperature is the unknown students find.
export function plotTask(id:string):(Exploration & {measurement:typeof measurement})|undefined{
  if(!Object.hasOwn(thermalCourse,id))return
  const d=thermalCourse[id]
  const normalProjection=(fn:Exploration['fn'])=>(v:number)=>v===90?0:fn(v)
  return {...d,explain:byId.get(id)??d.explain,measurement,
    ...(id==='td-c01-s05'||id==='td-c06-s02'?{
      fn:normalProjection(d.fn),compare:d.compare&&normalProjection(d.compare),
    }:{}),
    ...(id==='td-c02-s01'?{question:'气箱中的粒子总数从 100 增至 10 000，左半箱的相对涨落缩小多少？'}:{}),
    ...(id==='td-c04-s04'?{instruction:mayerInstruction}:{}),
    ...(id==='td-c04-s08'?{model:'反向卡诺循环。每次实验中两热库各自保持恒温。',instruction:'热端保持 300 K，比较冷端取 270 K 和 250 K 时的读数。'}:{}),
    ...(id==='td-c05-s01'?{instruction:'分别送回 200 J、400 J，比较热端净失和冷端净得。'}:{}),
    ...(id==='td-c06-s03'?{model:'水汽分压 2.064 kPa，取水的摩尔汽化热为 44 kJ/mol。'}:{}),
  }
}
