import katex from 'katex'
import 'katex/dist/katex.min.css'

export interface LaserMark { bullet: number; start: number; end: number }
export interface SlideTime { id: number; duration: number; laser: LaserMark[]; t_start: number; t_end: number }
export interface Timeline {
  slides: SlideTime[]
  bullet_layout?: { x: number; y_top: number; dy: number }
}
export interface QA { q: string; a: string }
export interface Bullet { text: string; x: number; y: number; qa: QA[]; hotspot?: boolean; important?: boolean }
export interface Slide { id: number; kind: string; heading: string; narration: string; bullets: Bullet[] }
export interface Sub { slide: number; start: number; end: number; text: string; textOnly?: boolean }
export interface Lecture {
  title: string
  slides: Slide[]
  subtitles: Sub[]
  characters?: { id: string; name: string }[]
  character?: string
}
export interface Msg { role: 'user' | 'ai'; text: string; source?: { href: string; label: string } }
export type Active =
  | { kind: 'bullet'; slide: Slide; bullet: Bullet; bulletIdx: number }
  | { kind: 'subtitle'; slide: Slide; sub: Sub }

export const VIDEO_W = 1920
export const VIDEO_H = 1080
export const RATES = [1, 1.5, 2, 2.5]

export type Pose = 'wave' | 'explain' | 'laser' | 'emphasis' | 'think' | 'point_up' | 'nod' | 'shrug' | 'write'

/** 小人立绘清单：9 个基础姿态 + 激光笔 7 个方位/距离变体。
    激光变体选择规则见 Teacher.tsx 的 laserVariant（按方位距离 + 目标下标确定性轮换） */
export const TEACHER_IMGS = [
  'wave', 'explain', 'emphasis', 'think', 'point_up', 'nod', 'shrug', 'write',
  'laser', 'laser_up', 'laser_down', 'laser_high', 'laser_low', 'laser_far', 'laser_lean', 'laser_circle',
] as const
export type TeacherImg = typeof TEACHER_IMGS[number]

/** 激光点指向目标（视频像素坐标）与要点下标；elapsed=该次指点已持续秒数（驱动画圈变体） */
export interface LaserTarget { x: number; y: number; idx: number; elapsed?: number }

// Browser dictionaries can split 冲量, 质心 or even a name like 夫琅禾费.
// Reserve short technical terms first. Leave the space *between* terms
// available to the line balancer, particularly alongside wide figures.
const chineseWords = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('zh-CN', { granularity: 'word' })
  : null
const physicsTerms = new RegExp('(' + [
  '切向加速度', '法向加速度', '角加速度', '加速度', '角速度', '冲量', '动量', '恒力', '质心',
  '滑动摩擦', '静摩擦', '滑动', '摆球', '轴对称', '孔心', '横?截面积?', '平均自由程',
  '电荷元', '外场', '安培环路', '长直导线', '焦耳热', '热源', '等焓', '等温线', '回环',
  '升温', '吸热', '反号', '绝对值', '线偏振光?', '圆偏振光?', '单色光', '自然光', '暗纹',
  '亮斑', '亮纹', '屏距', '间距', '相移', '子波源?', '光轴', '入射面', '斜入射', '正入射', '出射光',
  '透光缝', '衍射角', '主波束', '布儒斯特角', '夫琅禾费', '开普勒', '椭球面', '全反射',
  '前?焦平面', '像点', '探测器', '量级', '双螺旋', '非零', '齐次', '内侧', '互不相干', '点源', '初相', '明视距离', '透射率', '快轴', '慢轴', '物距', '像距', '物高', '像高', '镜前', '镜后', '球面镜', '球心', '折射率', '有序性', '苯甲酸胆甾醇酯', '取正', '取负', '重叠区', '透光轴', '受力', '等质量', '热力学温度',
].join('|') + ')')

const unbroken = (s: string) => '<span class="paper-word">' + s + '</span>'

function groupWords(text: string) {
  return text.replace(/[\u3400-\u9fff]{2,}/g, phrase =>
    phrase.split(physicsTerms).map((part, index) => {
      if (index % 2) return unbroken(part)
      if (!chineseWords || part.length < 2) return part
      return Array.from(chineseWords.segment(part), ({ segment }) =>
        segment.length > 1 && segment.length <= 6 ? unbroken(segment) : segment
      ).join('')
    }).join(''))
}

/** 把文本里的 $...$ 渲染成公式，其余保持纯文本并转义，换行转 <br>，返回 HTML */
export function renderMath(text: string, slide = false): string {
  return text.split(/(\$[^$]+\$)/g).map((part, i, parts) => {
    if (part.startsWith('$') && part.endsWith('$')) {
      const math = katex.renderToString(part.slice(1, -1), { throwOnError: false, output: 'html' })
      // A display of inline maths is an atomic box. In Chinese slides the
      // following punctuation belongs to its last line, even with balancing.
      const suffix = slide && parts[i+1]?.match(/^[，。；：、？！．）】]+/)?.[0]
      if (suffix) {
        parts[i+1] = parts[i+1].slice(suffix.length)
        return '<span style="white-space:nowrap">' + math + suffix + '</span>'
      }
      return math
    }
    const escaped = part.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>')
    return slide ? groupWords(escaped) : escaped
  }).join('')
}

export function stripMath(text: string): string {
  return text.replace(/\$([^$]+)\$/g, '$1')
}

/** 估算要点文字渲染宽度(px)，与视频模板 build.py 的 est_text_width 保持一致 */
export function estTextWidth(text: string): number {
  const plain = text.replace(/\$[^$]+\$/g, m => '　'.repeat(Math.max(Math.floor(m.length / 3), 2)))
  let cjk = 0
  for (const ch of plain) if (ch.codePointAt(0)! > 0x2e80) cjk++
  return Math.min(Math.max(cjk * 38 + (plain.length - cjk) * 19, 60), 1000)
}

export function bigrams(s: string): Set<string> {
  const clean = stripMath(s).replace(/[\s\p{P}]/gu, '')
  const set = new Set<string>()
  for (let i = 0; i < clean.length - 1; i++) set.add(clean.slice(i, i + 2))
  return set
}

export function overlap(a: Set<string>, b: Set<string>): number {
  let n = 0
  a.forEach(x => { if (b.has(x)) n++ })
  return n
}

/** 实测元素内容的墨迹边框盒（屏幕 px）。三部分并集：
    1) 逐文本节点的 Range（必须按文本节点走：「文字+行内公式」混排的 run span
       因为有子元素（.katex）不是叶子，只看叶子 span 会把裸文本节点丢掉导致虚窄；
       .katex-mathml 是屏幕阅读器用的隐藏 MathML 源文本，跳过）；
    2) 无文本但有面积的 span——KaTeX 用 CSS 画的分式线/根号线/上划线；
    3) 内嵌 SVG（如 \\vec 箭头）。
    不取 .katex-display 边框盒（带 1em 外边距，用于重叠判定会虚报相撞）。 */
export function measureContentRect(outer: Element) {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
  const add = (rc: DOMRect) => {
    l = Math.min(l, rc.left); t = Math.min(t, rc.top)
    r = Math.max(r, rc.right); b = Math.max(b, rc.bottom)
  }
  const walker = document.createTreeWalker(outer, NodeFilter.SHOW_TEXT)
  let node: Node | null
  while ((node = walker.nextNode())) {
    if (!node.textContent || !node.textContent.trim()) continue
    if ((node as Text).parentElement?.closest('.katex-mathml')) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const rc = range.getBoundingClientRect()
    if (rc.width < 0.5 && rc.height < 0.5) continue
    add(rc)
  }
  outer.querySelectorAll('span').forEach(s => {
    if ((s.textContent ?? '').trim()) return
    if (s.classList.contains('strut') || s.classList.contains('pstrut')) return  // KaTeX 撑行杆不是墨迹
    const rc = s.getBoundingClientRect()
    if (rc.width >= 0.5 && rc.height >= 0.5) add(rc)
  })
  outer.querySelectorAll('svg').forEach(g => add(g.getBoundingClientRect()))
  if (r <= l) {
    const range = document.createRange()
    range.selectNodeContents(outer)
    add(range.getBoundingClientRect())
  }
  if (r <= l) return null
  return { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t }
}
