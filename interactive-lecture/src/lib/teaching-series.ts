import catalogue from './thermodynamics-units.json'
import university from './textbook-map.json'

export interface CourseEntry {
  id: string
  title: string
  desc?: string
  lectureAvailable?: boolean
  guideUrl?: string
  lectureUrl?: string
  slidesUrl?: string
  textbookUrl?: string
  selfCheckUrl?: string
  experimentUrl?: string
}

export interface CourseChapter {
  title?: string
  src?: string
  courses?: CourseEntry[]
  planned?: boolean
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
  englishTitle: string
  tagline: string
  navLabel?: string
  description: string
  groups: CourseSubject[]
  studyLink?: { href: string; prefix: string; label: string }
  resources?: { href: string; label: string }[]
  collection?: boolean
}

// 独立课使用自己的讲义、实验和练习，不按课节编号关联大学物理的教材或作业。
export const thermalCourseTitle = '热学'
const sampleId = 'td-c04-s06'
const sampleUrl = `/thermodynamics/${sampleId}/index.html`
export const thermodynamicsSample = {
  id: sampleId,
  title: '4-6 第一定律对气体的应用',
  desc: '第四章　热力学第一定律 · 30 页 · 22 分 55 秒 · 第 6 周 第 9 节',
  experimentUrl: thermalLabUrl(sampleId, 16, 'menu'),
  guideUrl: sampleUrl + '?mode=read#guide',
  textbookUrl: sampleUrl + '?mode=read',
  selfCheckUrl: sampleUrl + '?mode=quiz',
}

const studyPath = '/thermodynamics/index.html?mode='
export const thermodynamicsCourses = catalogue.menu.map(({ id, c, count, seconds, week, title }) => {
  if (id === sampleId) return thermodynamicsSample
  const textbookUrl = studyPath + 'read&id=' + id
  const time = Math.floor(seconds / 60) + ' 分 ' + (seconds % 60) + ' 秒'
  const later = catalogue.periods.find(p => p.recap?.id === id)
  const term = week ? '第 ' + week + (later ? '、' + later.week : '') + ' 周' : '按章自学'
  return { id, title, textbookUrl, experimentUrl: thermalLabUrl(id,1,'menu'), guideUrl: textbookUrl + '#guide', selfCheckUrl: studyPath + 'quiz&id=' + id,
    desc: [catalogue.titles[c - 1], count + ' 页', time, term].join(' · ') }
})
export const thermodynamicsLesson = (id?: string | null) => thermodynamicsCourses.find(c => c.id === id)

export function presenterLabel(id?: string | null) {
  return id && (Object.hasOwn(university, id) || thermodynamicsLesson(id)) ? '授课幻灯片' : '静态幻灯片'
}

// A class can stop partway through a lesson. Include the short Week 14
// return to section 2.7 here, without counting it as a separate period.
const stages = catalogue.periods.flatMap(p => {
  const section = { id: p.id, week: p.week, number: p.number, first: p.first, last: p.last, focus: p.focus }
  return p.recap ? [section, { week: p.week, number: p.number, ...p.recap }] : [section]
})

export function weeklyStart(id: string) {
  return stages.find(p => p.id === id)?.first
}
export function weeklyNeighbors(id: string, page: number) {
  let index = stages.findIndex(p => p.id === id && page >= p.first && page <= p.last)
  // Review pages preceding section 4.6 and optional extensions belong with the
  // nearest scheduled block. They remain accessible via explicit page links.
  if (index < 0) {
    const matches = stages.filter(p => p.id === id)
    if (!matches.length) return null
    index = stages.indexOf(page < matches[0].first ? matches[0] : matches[matches.length - 1])
  }
  function at(i: number): CourseEntry | null {
    const p = stages[i]
    if (!p) return null
    return { id: p.id, title: `第 ${p.week} 周 · 第 ${p.number} 节\u3000${p.focus}`,
      lectureUrl: `/?course=${p.id}&derive=${p.first}&route=week` }
  }
  return { prev: at(index - 1), next: at(index + 1) }
}

// The same lesson may span several teaching periods. Keep the last slide of
// one period visible for the experiment or board work before advancing.
export function thermalPeriod(id: string, page: number) {
  const period = stages.find(p => p.id === id && page >= p.first && page <= p.last)
  return period && {
    ...period, label: '第 ' + period.week + ' 周 · 第 ' + period.number + ' 节',
    href: studyPath + 'meeting&week=' + period.week + '&route=week#period-' + period.number,
  }
}
export function directThermalLab(id: string) {
  return catalogue.menu.find(c => c.id === id)?.directLab
}
export function thermalLabUrl(id: string, page: number, source: 'class' | 'slides' | 'menu') {
  const unit = catalogue.menu.find(c => c.id === id)!
  return '/labs/experiment-3d.html?lab=' + unit.lab + '&unit=' + id + (source === 'menu' ? '' : '&page=' + page + '&from=' + source)
}
const thermalChapters = catalogue.titles.map((title, i) => ({
  title, courses: thermodynamicsCourses.filter((_, k) => catalogue.menu[k].c === i + 1),
  labs: [
    { href: '/labs/index.html?menu=thermodynamics&chapter='+(i+1), label: '3D 实验 · 本章 '+catalogue.labs.filter(lab=>lab.section.startsWith((i+1)+'.')).length+' 项' },
    i===2 ? { href: studyPath + 'study', label: '分组自学 · 三组任务' } :
    { href: '/thermodynamics/index.html?mode=plan#week-'+(i===5 ? 15 : i===4 ? 8 : i ? 4 : 1), label: i===5 ? '第 15、16 周 · 课堂安排' : i===4 ? '第 8、9、11 周 · 课堂安排' : i===3 ? '第 4–7 周 · 课堂安排' : i ? '第 4、11–14 周 · 课堂安排' : '第 1–3 周 · 课堂安排' },
    { href: studyPath+'worksheets&chapter='+(i+1), label: '本章讲义' },
  ],
}))

export const teachingSeries: TeachingSeries[] = [
  {
    id: 'physics', title: '大学物理', navLabel: '大学物理课程',
    englishTitle: 'University Physics', tagline: '从经典力学到近代物理',
    description: '从质点运动到电磁场、光和量子现象。按章节看课、阅读教材、做实验和作业。',
    studyLink: { href: '/learn/study.html', prefix: '学习', label: '计划' },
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
    englishTitle: 'Analytical Mechanics', tagline: '从约束到拉格朗日方程',
    description: '从约束、虚功和广义坐标出发，理解拉格朗日方程是怎样建立的。',
    groups: [{ name: '拉格朗日力学', src: '/weblec/courses_analytical.json' }],
  },
  {
    id: 'thermodynamics', title: thermalCourseTitle,
    englishTitle: 'Thermal Physics', tagline: '从分子运动到熵与相变',
    description: '从气体压强的微观起源出发，研究热、功与熵，理解物态变化。可按章自学，也可跟随教学周历。',
    studyLink: { href: studyPath + 'plan', prefix: '学习', label: '计划' },
    resources: [
      { href: '/labs/index.html?menu=thermodynamics', label: '交互实验' },
      { href: '/learn/formulas.html?menu=thermodynamics', label: '公式速查' },
      { href: '/learn/knowledge-map.html?menu=thermodynamics', label: '知识图谱' },
      { href: studyPath + 'notebook', label: '我的复习本' },
    ],
    groups: [{ name: thermalCourseTitle, chapters: thermalChapters }],
  },
  {
    id: 'special', title: '教学节段专题', description: '跨篇选讲。每讲围绕一个独立主题，可作为课堂补充。',
    englishTitle: 'Selected Lectures', tagline: '精选课堂演示与专题讲解',
    collection: true, groups: [{ name: '示范课节段', src: '/weblec/courses_special.json' }],
  },
]

export function seriesHref(id: string) {
  return '/?menu=' + encodeURIComponent(id)
}

export function hasStudyMenu(id: string) {
  return id === 'physics' || id === 'thermodynamics'
}

export function menuNav(current: string) {
  if (hasStudyMenu(current)) return []
  return teachingSeries.map(series => ({
    href: seriesHref(series.id), label: series.navLabel ?? series.title, current: current === series.id,
  }))
}
