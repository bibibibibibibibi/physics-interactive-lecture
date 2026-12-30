// The lesson keeps its original equations and sign convention. Both players
// read the same WebLec output and use the same measured narration cues.
import assert from 'node:assert/strict'
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { pages } from '../public/thermodynamics/td-c04-s06/slides.js'
import { between } from '../public/thermodynamics/td-c04-s06/physics.js'

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const card = read('../src/lib/thermodynamics-card.json')
const timing = read('../../work/thermodynamics-preview/audio/timing.json')
const out = new URL('../public/weblec/td-c04-s06/weblec.json', import.meta.url)
assert.equal(timing.length, pages.length)

// Each equation has a projected explanation and a question for on-demand Q&A.
const derivations = [
  [],
  [ // 2 · joule
    ['真空一侧外压为零，外壁不动', '为什么体积增大却不做功？'],
    ['水浴温度无可测变化', '水浴的读数说明了什么？'],
    ['理想气体的内能只随温度改变', '哪一步用到了理想气体假设？'],
  ],
  [ // 3 · work
    ['内能增量等于吸热量与外界做功之和', '怎样区分状态量和过程量？'],
    ['膨胀时，外界对气体做负功', '膨胀时，外界做的功为什么为负？'],
    ['无摩擦的准静态过程', '什么时候能用气体压强代替外压？'],
    ['对理想气体物态方程求微分', '怎样通过压强和体积算出温度变化？'],
  ],
  [ // 4 · state
    ['定容时，吸热量等于内能增量', '锁住活塞后，热量去了哪里？'],
    ['定容摩尔热容的定义', '如何测量定容摩尔热容？'],
    ['理想气体沿任意路径的内能变化', '松开活塞后，内能还只随温度变吗？'],
    ['热容随温度变化时，按温度积分', '热容随温度变时怎样求内能变化？'],
  ],
  [ // 5 · mayer
    ['焓的定义', '怎样定义焓？'],
    ['定压时，吸热量等于焓变', '为什么定压吸热量等于焓变？'],
    ['定压加热还要供给膨胀功', '定压多吸收的热量用在何处？'],
    ['迈耶关系', '两种摩尔热容相差多少？'],
  ],
  [ // 6 · const
    ['等容过程没有体积功', '等容线下的面积有多大？'],
    ['等压线下的矩形面积等于对外功', '等压时，外界做功是多少？'],
    ['相同温升下，两条路径的内能增量相同', '相同温升为何需要不同的热量？'],
  ],
  [ // 7 · iso
    ['温度不变，压强与体积成反比', '为什么等温线是一条双曲线？'],
    ['沿等温线积分求功', '外界做功的对数项从哪里来？'],
    ['吸热量恰好补偿对外功', '内能不变，热量去了哪里？'],
  ],
  [ // 8 · ad
    ['绝热时，热交换为零', '绝热条件消去了哪一项？'],
    ['由物态方程消去温度微分', '怎样消去温度微分？'],
    ['用迈耶关系合并同类项', '何处用到迈耶关系？'],
    ['分离压强和体积两个变量', '怎样把两个变量分开？'],
    ['热容比为常量时，在初末态间积分', '热容比为常量时，积分得到什么？'],
  ],
  [ // 9 · ad
    ['可逆绝热膨胀时，温度随体积增大而降低', '绝热膨胀为何降温？'],
    ['在同一状态比较两条曲线的斜率', '怎样比较交点的两条切线？'],
    ['绝热时，外界做功等于内能增量', '如何从端点求出绝热功？'],
  ],
  [ // 10 · poly
    ['沿多方路径积分求功', '如何写出多方过程的功？'],
    ['指数不等于 1 时的积分结果', '为什么要单独处理 n = 1？'],
    ['由第一定律求路径摩尔热容', '如何由第一定律求路径热容？'],
    ['当 1 < n < γ 时，路径热容为负', '什么条件下路径热容为负？'],
  ],
  [],
  [ // 12 · up
    ['直线过原点，压强与体积成正比', '直线过原点给了什么条件？'],
    ['梯形面积等于两个三角形的面积之差', '如何用两个三角形求功？'],
    ['刚性双原子气体有五个自由度', '为何内能变化中有系数 5/2？'],
    ['由内能增量与外界做功求吸热量', '可用哪个多方指数复算？'],
  ],
  [ // 13 · exp
    ['沿指数曲线积分求对外功', '对外功的正负号如何确定？'],
    ['由路径方程求温度变化', '温度变化怎样随体积改变？'],
    ['路径摩尔热容随体积改变', '如何求路径摩尔热容？'],
  ],
  [ // 14 · temp
    ['用无量纲坐标读图，单位面积为 10 J', '约化坐标中，单位面积代表多少焦耳？'],
    ['温度是体积的二次函数', '如何写出温度随体积的关系？'],
    ['令温度的导数为零，确定最高温度点 h', '哪个状态的温度最高？'],
  ],
  [ // 15 · heat
    ['单原子理想气体的内能变化率', '内能随体积怎样变化？'],
    ['沿膨胀方向，气体对外做正功', '气体何时在对外做正功？'],
    ['令热量微元为零，确定吸放热分界点 e', '热量方向在哪里改变？'],
    ['从 h 到 e，内能减少，气体仍在吸热', '为什么降温时还能吸热？'],
  ],
  [],
  [ // 17 · touch
    ['单原子理想气体的可逆绝热线斜率', '如何写出绝热线的斜率？'],
    ['切点处，绝热线和直线斜率相等', '在 e 点，两条切线满足什么条件？'],
    ['路径热容在 e 点为零，在 h 点发散', '两个特殊点的路径热容有何区别？'],
  ],
  [ // 18 · summary
    ['由两端的压强和体积求内能变化', '从两次读数怎样求内能变化？'],
    ['外界做功取梯形面积的负值', '外界对气体做了多少功？'],
    ['对外功超过内能减少量，气体吸热', '这段膨胀吸收了多少热量？'],
  ],
]

const activities = {
  compare: [
    ['等容与等压', '拖动滑块，比较外界做功。', '哪条路径上外界做功始终为零？', '等容过程中活塞不动。定压膨胀时，外界对气体做负功。'],
    ['等温与可逆绝热', '膨胀到 2 L，比较曲线下面积。', '都膨胀到 2 L，哪条曲线下的面积更大？', '等温线在可逆绝热线的上方，气体等温膨胀时对外做的功更多。'],
    ['多方过程', '取 n = 1.3，观察 ΔU 与 Q 的符号。', '指数为 1.3 时，内能和吸热量怎样变化？', '内能减少，气体却仍在吸热。此时对外功大于吸热量。'],
  ],
  lab: [
    ['第一组读数', '选单原子，在 h 点记录起点。', '在 h 点，体积和压强各是多少？', '体积为 2 L 时，压强为 100 kPa，温度最高。'],
    ['第二组读数', '移到 e 点，记录压强和温度。', '从 h 移到 e，压强与温度怎样变化？', '体积为 2.5 L 时，压强为 75 kPa。温度从约 24.05 K 降至约 22.55 K。'],
    ['区间能量', '比较内能减少量与对外功。', '内能减少量与对外功，哪一个更大？', '对外做功 43.75 J，超过内能减少量 18.75 J。差额 25 J 来自气体吸收的热量。'],
  ],
}

const thought = {
  2: ['隔热壁和真空各自保证了什么？', '隔热壁切断热交换，真空一侧的外压为零。这两个条件分别保证 Q 和 W 为零。'],
  3: ['如果改用气体对外做功为正，第一定律怎样写？', '记气体对外做功为 $W\'=-W$，就有 $\\Delta U=Q-W\'$。两种约定给出相同的内能变化。'],
  4: ['知道两端温度就能算出热量吗？', '对给定量的理想气体，可先求出内能变化。要算热量，还必须知道这一过程中的功。'],
  5: ['真实气体的两种摩尔热容之差也总是 R 吗？', '推导用到了理想气体物态方程和内能仅依赖温度的性质，不能直接推广到真实气体。'],
  6: ['如果把物质的量加倍，热量差怎样变化？', '保持温升相同，热量差 $\\nu R\\Delta T$ 随物质的量加倍。'],
  7: ['等温膨胀与绝热自由膨胀能有相同的端点吗？', '可以。理想气体在这两种过程中初末温度都相等，但等温准静态膨胀需要吸热，自由膨胀不需要。'],
  8: ['绝热自由膨胀能否套用可逆绝热方程？', '不能。气体没有经历一系列力学平衡态，不能用气体压强沿可逆绝热线算功。'],
  9: ['两次膨胀到相同末体积，哪次对外做功少？', '可逆绝热膨胀的压强下降更快，曲线下的面积更小。'],
  10: ['负的路径热容是否意味着定容热容也为负？', '路径热容还取决于气体对外做的功。这里定容热容仍为正，负值来自所选路径。'],
  12: ['把直线向上平移，吸热量公式还成立吗？', '不再成立。压强多了常数项，计算对外做功时还要加上这项与体积增量的乘积。'],
  13: ['在 KV = 1 处，为什么不能用有限热容描述？', '温度的一阶变化为零，气体仍需吸热来提供膨胀功。用热量微元除以温度微分会发散。'],
  14: ['温度最高是否等于吸热结束？', '在 h 点内能的一阶变化为零，气体还在对外做功，仍需要从外界吸热。'],
  15: ['恰好在 e 点，做功所需的能量由谁提供？', '这一点热量的一阶变化为零，气体对外做功所需的能量由内能减少提供。'],
  16: ['换成刚性双原子理想气体后，两个转折点会怎样移动？', '同一路径上的最高温度点仍在 2 L。定容热容增大，降温时释放的内能更多，吸放热分界点提前到 7/3 L。'],
  17: ['直线与绝热线相切，是否表示整段过程绝热？', '相切只给出了切点的斜率。离开切点后两条曲线分开，热量的一阶变化一般不再为零。'],
  18: ['为何初末态内能相等，净吸热却不为零？', '两个端点的 pV 相等，温度相同。全程对外做功 200 J，净吸热也为 200 J。'],
}

function text(step, x, y, w, h, t, size, color = '#111111', b = false) {
  return { type: 'text', step, x, y, w, h, paras: [[{ t, size, color, b }]] }
}
function energyTable() {
  const value = x => x > 0 ? '+' + x : String(x).replace('-', '−')
  const rows = [[1, 2], [2, 2.5], [2.5, 3], [1, 3]].map(([a, b]) => {
    const { u, w, q } = between(a, b, 3)
    return [a + ' → ' + b, value(u), value(w), value(q)]
  })
  return { type: 'table', step: 0, x: 170, y: 364, w: 725, h: 395, size: 33, rowh: 79,
    rows: [['V / L', 'ΔU / J', 'W / J', 'Q / J'], ...rows] }
}

const round = n => Math.round(n * 1000) / 1000
const slides = pages.map((p, index) => {
  const id = index + 1
  const { start, end, segments } = timing[index]
  const steps = {}
  // Step zero is visible from t_start and is implicit in the WebLec format.
  for (const s of segments) if (s.step > 0) steps[s.step] ??= s.start
  const slide = {
    id, heading: index ? p.title : '封面', kind: p.kind, source: p.source,
    narration: segments.map(s => s.text).join(''), elements: [], bullets: [], laser: [],
    t_start: start, t_end: end, duration: round(end - start), stepTimes: steps,
  }
  if (index === 0) return slide
  const activity = activities[p.kind]
  const count = activity?.length ?? p.rows.length
  assert.equal(Object.keys(steps).length, count + 1, 'Narration mismatch on page ' + id)
  const prompts = derivations[index] ?? p.questions
  if (!activity) assert.equal(prompts.length, count)
  const { elements, bullets, laser } = slide
  function hotspot(el, step, label, question, answer) {
    const cues = segments.filter(s => s.step === step)
    const from = round(cues[0].start + .42)
    const until = round(Math.min(cues.at(-1).end - .1, from + 3.8))
    assert.ok(until > from)
    laser.push({ bullet: bullets.length, start: from, end: until })
    const qa = [{ q: question, a: answer }]
    if (step === 1 && thought[id]) qa.unshift({ q: thought[id][0], a: thought[id][1] })
    bullets.push({ elIdx: elements.indexOf(el), x: el.x + el.w / 2, y: el.y + el.h, text: label,
      qa, hotspot: true, important: step === count })
  }
  elements.push({ ...text(0, 170, 137, 1580, 75, slide.heading, 56, '#111111', true), paperHeading: true })
  elements.push(text(0, 170, 215, 1580, 96, p.lead, 40))
  if (p.kind === 'summary') elements.push(energyTable())
  else elements.push({
    type: 'html', step: 0, x: 170, y: activity ? 285 : 335,
    w: activity ? 880 : 650, h: activity ? 595 : 500,
    src: 'figure.html?kind=' + p.kind, label: slide.heading,
    ...(!activity && p.kind !== 'joule' && { msgs: {} }),
  })
  if (activity) {
    activity.forEach(([label, action, question, answer], i) => {
      const step = i + 1
      const y = 306 + i * 186
      const instruction = text(step, 1100, y + 58, 650, 112, action, 40)
      elements.push(text(step, 1100, y, 650, 54, label, 40, '#0000CD', true), instruction)
      hotspot(instruction, step, label, question, answer)
    })
  } else {
    const x = p.kind === 'summary' ? 930 : 866
    const rowHeight = Math.floor(552 / count)
    p.rows.forEach(([tex, answer], i) => {
      const step = i + 1
      const y = 315 + rowHeight * i
      const [label, question] = prompts[i]
      const equation = { type: 'tex', step, x, y: y + 56, w: 1750 - x, h: rowHeight - 64,
        size: 42, color: i === count - 1 ? '#006f66' : '#0000CD', tex }
      elements.push(text(step, x, y, 1750 - x, 50, label, 38, '#111111', true), equation)
      hotspot(equation, step, label, question, '$' + tex + '$。' + answer)
    })
  }
  const conclusion = p.kind === 'summary'
    ? '初末态内能相等，全程净吸热 200 J。从 h 到 e，气体降温却仍吸热 25 J。'
    : p.conclusion
  // Centre short conclusions with a full line of padding around the text.
  const line = Array.from(conclusion).reduce((width, ch) => width + (ch.charCodeAt(0) < 128 ? 19 : 38), 0)
  const width = Math.min(1580, Math.max(1120, line + 96))
  elements.push({ ...text(count + 1, (1920 - width) / 2, 891, width, 102, conclusion, 38, '#006f66', true),
    type: 'box', fill: '#CCFFCC', align: 'center' })
  if (id === card.page) {
    // Ask once, after locating h but before interpreting the heat flow.
    slide.interactions = [{ type: 'choice', t: round(steps[count + 1] - .15),
      q: card.prediction, options: card.options, answer: card.correct, feedbackPerOption: card.feedback }]
  }
  return slide
})
const subtitles = timing.flatMap(({ segments }, index) =>
  segments.map(({ start, end, text }) => ({ slide: index + 1, start, end, text })))
const title = '4-6 ' + pages[0].title
const lecture = {
  title, nav: title, logoScale: .67, footer: '第四章　热力学第一定律', theme: 'wave',
  character: 'aqiang', characters: [{ id: 'aqiang', name: '阿强' }, { id: 'professor', name: '博士讲师' }, { id: 'zhongshan', name: '中山装先生' }],
  duration: slides.at(-1).t_end, slides, subtitles,
}
copyFileSync(new URL('../../lecture_factory/assets/logo_gewu.png', import.meta.url), new URL('logo.png', out))
writeFileSync(out, JSON.stringify(lecture, null, 1) + '\n')
console.log(out.pathname, slides.length, 'pages,', subtitles.length, 'cues,', lecture.duration, 'seconds')
