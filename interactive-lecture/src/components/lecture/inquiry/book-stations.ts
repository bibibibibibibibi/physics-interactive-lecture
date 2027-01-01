// A reading may reuse a rig from a different chapter or page. Match all
// three identifiers before applying a task. Direct visits, the live slide,
// the catalog and ordinary laboratory work keep the rig's own controls.
type Value = number | string
type Station = {lab:string; summary:string; task:string; values?:Record<string,Value>}

export const bookStations: Record<string, Station> = {
  'td-c03-s02/21': {
    lab:'td-brownian', values:{time:1,drift:0},
    summary:'用方差的增长率求出扩散系数，有限样本能复现题给的方差吗？',
    task:'先用第 1 秒和第 4 秒的方差 2 和 8 μm² 求 D，再把「扩散系数 D」调到计算值。两次都读「扣漂移后均方偏差」，换样本再比一次。',
  },
  'td-c03-s02/24': {
    lab:'td-tracer', values:{size:'64'},
    summary:'质心离原点近，能说明这批轨迹的测量误差小吗？',
    task:'先选「64 颗」，再选「静水 2 s」恢复到 1024 颗。比较两次的「质心标准误」。换一组轨迹，观察样本质心和标准误各有什么变化。',
  },
  'td-c03-s03/3': {
    lab:'td-rod', values:{position:.25},
    summary:'交换测点的名字和交换热源，哪种操作会使热流反向？',
    task:'用上棒同一支探头依次选「左侧测温」「右侧测温」，把两次的位置和温度记作 A、B。对调两行记录重算斜率，再对调两端温度复测。',
  },
  'td-c03-s03/18': {
    lab:'td-layers', values:{contact:.1},
    summary:'同一位置有两个界面温度，两层中的热流率还相等吗？',
    task:'选「接触不良」，接触热阻为 0.10 K/W。探头停在 2 cm，依次选「取左面」「取右面」。用两次读数的温差和热阻算热流率，与仪表对照。',
  },
  'td-c03-s04/25': {
    lab:'td-collision', values:{offset:.42,gas:'trace'},
    summary:'单次碰撞的偏折角能告诉我们分子平均飞多远吗？',
    task:'固定碰撞参数 b 为 0.42 nm，选「痕量 A」。从直径 0.35 nm 开始，依次选「只改 A」「密度减半」。三次都记录相对速度偏折、平均自由程和单粒子碰撞频率。',
  },
  'td-c03-s05/3': {
    lab:'td-survival',
    summary:'两处探测面之间，多少粒子经历了首次碰撞？',
    task:'保留同一束粒子，依次选「x=2 · λ=2」「x=4 · λ=2」。记录两处的幸存数和共同的入射数，算出首次碰撞落在这一段内的比例。',
  },
  'td-c03-s05/16': {
    lab:'td-survival',
    summary:'把探测距离和平均自由程同时加倍，还会是原来那批粒子到达吗？',
    task:'在同一束粒子上选「x=2 · λ=2」和「x=4 · λ=4」。比较两次的幸存数和理论透过率。保持后一组距离，换一束再读数。',
  },
  'td-c03-s06/23': {
    lab:'td-exchange',
    summary:'从密度和扩散系数出发，怎样核对黏度和热导率的单位？',
    task:'选「初始值」，保持 300 K、直径 0.35 nm、间隙 20 μm。先读扩散系数和质量密度，换成国际单位，算出黏度和热导率，再与数据栏核对。',
  },
  'td-c03-s06/25': {
    lab:'td-exchange', values:{density:1.2},
    summary:'板间隙缩小时，哪一个读数首先提醒你要考虑壁面？',
    task:'选「密度减半」，保持 300 K。只调「板间隙 L」，从 20 μm 降到 1 μm，再到 0.1 μm。三次都看平均自由程、克努森数 Kn 和「斜率 2D」。',
  },
}

export function stationFor(lab:string, search = globalThis.location?.search) {
  const query = new URLSearchParams(search)
  if (query.get('from') !== 'page' || query.get('lab') !== lab) return
  const station = bookStations[query.get('unit')+'/'+query.get('page')]
  return station?.lab === lab ? station : undefined
}

// The WebGL and numeric instruments both take their initial and reset values
// from the same control descriptors. Never mutate a shared preset or rig.
export function withBookStation(spec:{id:string;controls:{key:string;value:Value}[]}, search?:string) {
  const station = stationFor(spec.id, search)
  if (!station) return spec
  const controls = spec.controls.map(c => {
    const value = station.values?.[c.key]
    return value === undefined ? c : {...c,value}
  })
  return {...spec, controls, task:station.task, numericTask:station.task}
}
