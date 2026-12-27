import { hasRecordedScenes } from '@/lib/illustrated-courses'
export interface CourseChapter {
  title?: string
  src?: string
  note?: string
  labs?: { href: string; label: string }[]
}

export interface CourseSubject {
  name: string
  chapters?: CourseChapter[]
  src?: string
  note?: string
}

export interface TeachingSeries {
  id: string
  title: string
  navLabel?: string
  description: string
  groups: CourseSubject[]
  resources?: { href: string; label: string }[]
  collection?: boolean
}

export const teachingSeries: TeachingSeries[] = [
  {
    id: 'physics', title: '大学物理', navLabel: '大学物理课程',
    description: '从质点运动到电磁场、光和量子现象。按章节看课、阅读教材、做实验和作业。',
    resources: [
      { href: '/labs/index.html', label: '交互实验' },
      { href: '/learn/formulas.html', label: '公式速查' },
      { href: '/learn/knowledge-map.html', label: '知识图谱' },
    ],
    groups: [
      { name: '力学', chapters: [
        { title: '第一章　质点运动学', src: '/weblec/courses_mechanics.json' },
        { title: '第二章　牛顿定律', src: '/weblec/courses_newton.json' },
        { title: '第三章　动量守恒定律和能量守恒定律', src: '/weblec/courses_momentum.json' },
        { title: '第四章　刚体转动和流体运动', src: '/weblec/courses_rotation.json',
          labs: [{ href: '/labs/experiment-3d.html?lab=angular-momentum-conservation', label: '角动量守恒 · 测量转台（3D）' }] },
      ] },
      { name: '电磁学', chapters: [
        { title: '第五章　静电场', src: '/weblec/courses_electric.json' },
        { title: '第六章　导体与电介质', src: '/weblec/courses_conductor.json' },
        { title: '第七章　恒定磁场', src: '/weblec/courses_magnetic.json' },
        { title: '第八章　电磁感应', src: '/weblec/courses_induction.json',
          labs: [{ href: '/labs/electromagnetic-induction-lab.html', label: '电磁感应实验' }] },
      ] },
      { name: '振动与波', chapters: [
        { title: '第九章　振动', src: '/weblec/courses.json' },
        { title: '第十章　波动', src: '/weblec/courses_wave.json',
          labs: [{ href: '/labs/standing-wave-lab.html', label: '驻波配套动画' }] },
      ] },
      { name: '光学', chapters: [
        { title: '第十一章　光学', src: '/weblec/courses_optics.json', labs: [
          { href: '/labs/circular-aperture-diffraction-principles.html', label: '圆孔衍射原理' },
          { href: '/labs/circular-aperture-diffraction-3d.html', label: '圆孔衍射 · 艾里图样（3D）' },
          { href: '/labs/diffraction-grating-lab.html', label: '衍射光栅实验' },
        ] },
      ] },
      { name: '热学', chapters: [
        { title: '第十二章　气体动理论', src: '/weblec/courses_thermal.json' },
        { title: '第十三章　热力学基础', src: '/weblec/courses_thermo.json', labs: [
          { href: '/labs/experiment-3d.html?lab=thermodynamic-first-law', label: '热力学第一定律 · 活塞实验' },
          { href: '/labs/experiment-3d.html?lab=andrews-isotherms', label: '安德鲁斯等温压缩实验' },
        ] },
      ] },
      { name: '相对论', chapters: [{ title: '第十四章　相对论', src: '/weblec/courses_relativity.json' }] },
      { name: '量子与粒子物理', chapters: [
        { title: '第十五章　量子物理', src: '/weblec/courses_quantum.json',
          labs: [{ href: '/labs/compton-scattering-collision.html', label: '康普顿散射演示' }] },
        { title: '第十六章　原子核与粒子物理', src: '/weblec/courses_nuclear.json' },
      ] },
      { name: '数学基础（预备）', chapters: [{ title: '第零章　矢量代数', src: '/weblec/courses_foundation.json' }] },
    ],
  },
  {
    id: 'analysis', title: '分析力学',
    description: '从约束、虚功和广义坐标出发，理解拉格朗日方程是怎样建立的。',
    groups: [{ name: '拉格朗日力学', src: '/weblec/courses_analytical.json' }],
  },
  {
    id: 'special', title: '教学节段专题', description: '跨篇选讲。每讲围绕一个独立主题，可作为课堂补充。',
    collection: true, groups: [{ name: '示范课节段', src: '/weblec/courses_special.json' }],
  },
]

export function seriesHref(id: string) {
  return '/?menu=' + encodeURIComponent(id)
}

export function presenterLabel(id?: string | null) {
  return id === 'kin5-3' || hasRecordedScenes(id) ? '授课幻灯片' : '静态幻灯片'
}

export function menuNav(current: string) {
  if (current === 'physics') return []
  return teachingSeries.map(series => ({
    href: seriesHref(series.id), label: series.navLabel ?? series.title, current: current === series.id,
  }))
}
