export const labExperiments = [
  {
    id: 'angular-momentum-conservation', subject: 'mechanics', section: '4.3',
    focus: '角动量 L',
    title: '角动量守恒',
    summary: '观察花滑运动员收臂加速，再用配重转台和光电门测量同一规律。',
    load: () => import('./angular-momentum-conservation.js'),
  },
  {
    id: 'gauss-law', subject: 'electromagnetism', section: '5.3',
    focus: '净通量',
    title: '电通量与高斯定理',
    summary: '点选闭合面上的面元，比较电场与外法向的夹角、局部通量和整个面的净通量。',
  },
  {
    id: 'magnetic-helix', subject: 'electromagnetism', section: '7.7',
    focus: '运动形态',
    title: '带电粒子的螺旋运动',
    summary: '让粒子前进四分之一圈，从端面观察速度与磁力，再从侧面量出轴向位移。',
  },
  {
    id: 'geomagnetic-mirror', subject: 'electromagnetism', section: '7.7', related: ['14.7'],
    focus: '轨道状态',
    title: '地磁磁镜与粒子捕获',
    summary: '追踪远区来流，观察哪些粒子被俘获，哪些粒子沉降进入大气。',
  },
  {
    id: 'gyroscope-precession', subject: 'mechanics', section: '4.6',
    focus: '进动角速度 Ω',
    title: '陀螺进动',
    summary: '测量转轴进动 90° 的用时，反转自转方向，再看重力矩如何改变角动量。',
  },
  {
    id: 'michelson-interferometer', subject: 'optics', section: '11.4',
    focus: '中心条纹移动周期数',
    title: '迈克耳孙干涉仪',
    summary: '沿双臂追踪分光与合束，微调反射镜，在直条纹和等倾圆环上测量光强。',
  },
  {
    id: 'polarization-waveplates', subject: 'optics', section: '11.9', related: ['11.12'],
    focus: '检偏器透射强度',
    title: '偏振与波片',
    summary: '旋转波片，读取检偏器两个正交方向的光强及整条角度曲线。',
  },
  {
    id: 'hydrogen-orbitals', subject: 'quantum', section: '15.9',
    focus: '轨道节点',
    title: '氢原子的概率云与节点',
    summary: '剖开 1s、2s 和 2p 概率云，在截面上取点测量密度、寻找节点。',
  },
  {
    id: 'displacement-current', subject: 'electromagnetism', section: '8.6',
    focus: '总电流 I + I_d',
    title: '位移电流与安培回路',
    summary: '改变板间安培回路的半径，测量它包围的位移电流与回路上的磁场。',
  },
  {
    id: 'equipotential-surfaces', subject: 'electromagnetism', section: '5.7',
    focus: '探针电势 V',
    title: '等势面与电场方向',
    summary: '改变电荷分布，剖切等势面，在空间中测量电势与电场。',
  },
  {
    id: 'electrostatic-induction', subject: 'electromagnetism', section: '6.1',
    focus: '导体 N 净电荷',
    title: '静电感应与接地',
    summary: '习题 6-2 · 移动带负电的 M，给导体 N 接地，观察电子的流向。',
  },
  {
    id: 'birefringence', subject: 'optics', section: '11.11',
    focus: '屏上两斑间距',
    title: '双折射',
    summary: '在屏上标记非普通光的位置，转动晶体后测量光斑的位移。',
  },
  {
    id: 'doppler-mach-cone', subject: 'waves', section: '10.6',
    focus: '马赫锥半角 μ',
    title: '多普勒效应与马赫锥',
    summary: '移动地面观察者，对比飞机原声与飞越时的音调，观察马赫锥何时扫过人耳。',
  },
  {
    id: 'foucault-pendulum', subject: 'mechanics', section: '2.5',
    focus: '相对地面角速度',
    title: '非惯性系与傅科摆',
    summary: '在地球上点选摆的位置，俯视刻度盘，比较相同时间内南北半球的偏转。',
  },
  {
    id: 'thermodynamic-zeroth-law', subject: 'thermal', section: '12.1',
    focus: '温度计 C',
    title: '热力学第零定律',
    summary: '用同一支温度计分别测量 A 和 B，再接通导热桥，检验两者是否处于热平衡。',
    load: () => import('./thermodynamic-zeroth-law.js'),
  },
  {
    id: 'gas-kinetic-theory', subject: 'thermal', section: '12.3', related: ['12.6'],
    focus: '碰壁测得压强',
    title: '气体压强与速率分布',
    summary: '跟踪单个分子怎样给端壁传递冲量，再用大量碰撞测量气体压强。',
  },
  {
    id: 'molecular-speed-distribution', subject: 'thermal', section: '12.6',
    focus: '选中速率',
    title: '分子速率分布的测量实验',
    summary: '调节双圆盘的转速，记录各档转速下到达接收屏的铊原子数，重建炉内的速率分布。',
  },
  {
    id: 'thermodynamic-first-law', subject: 'thermal', section: '13.2', related: ['13.1', '13.3', '13.4'],
    focus: '内能变化 ΔE',
    title: '热力学第一定律',
    summary: '加热或压缩活塞气缸中的气体，记录热量、功和内能，比较到达同一终态的两条路径。',
  },
  {
    id: 'carnot-heat-engine', subject: 'thermal', section: '13.5', related: ['13.6'],
    focus: '累计对外做功 W',
    title: '热机与卡诺循环',
    summary: '逐段运行活塞热机，对照冷热源、压强–体积曲线和一周净功，比较热效率。',
    load: () => import('./carnot-heat-engine.js'),
  },
  {
    id: 'andrews-isotherms', subject: 'thermal', section: '13.7', related: ['13.8', '12.10'],
    sectionViews: { '13.7': 'pv', '13.8': 'maxwell' },
    focus: '体系压强',
    title: '安德鲁斯等温压缩实验',
    summary: '在不同温度下压缩二氧化碳，对照管内液面与压强–体积曲线，观察气液共存平台怎样随升温缩短。',
  },
];

export function experimentUrl(id, view) {
  const query = new URLSearchParams({ lab:id });
  if (view) query.set('view',view);
  return '/labs/experiment-3d.html?' + query;
}
