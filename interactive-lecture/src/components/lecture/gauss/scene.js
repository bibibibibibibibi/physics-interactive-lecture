// This module is loaded only for 5-3. All HTML/TeX sources are local
// teaching materials. The lecture clock supplies the only playback time.
import katex from 'katex'
import mathCss from 'katex/dist/katex.min.css?raw'
import sceneCss from './scene.css?raw'
import template from './scene.html?raw'
import content from './cards.txt?raw'
import lesson from './timeline.json'
import { makeIllustrations } from './illustrations'
import { sphereClock } from './sphere'
import { solidAngleGeometry } from './solid-angle.js'

const render = (text) =>
  text.replace(/«([^»]+)»/g, (_, tex) =>
    katex.renderToString(tex, {
      strict: 'error',
      trust: false,
      throwOnError: true,
      output: 'htmlAndMathml',
    })
  )
const cards = Object.create(null)
for (const line of content.trim().split('\n').filter(Boolean)) {
  const bits = line.slice(6).split('|')
  const parts = [bits[0], bits[1], bits.slice(2).join('|')]
  cards[line.slice(0, 5)] = [...parts.map(render), /^«[^»]+»$/.test(parts[2])]
}
const signedFlux = ['-', '+'].map((sign) =>
  render('«\\Phi_E=' + sign + '\\lvert q\\rvert /\\varepsilon_0»')
)
// The application loads the fonts. Only selectors need to cross the shadow boundary.
const markup =
  '<style>' + mathCss.replace(/@font-face\s*{[^}]*}/g, '') + '\n' + sceneCss + '</style>' + render(template)

function lastIndex(list, test) {
  let i = list.length - 1
  while (i > 0 && !test(list[i])) i--
  return i
}
function oldTime(p, sec) {
  if (!p.clock) return sec
  const i = Math.min(
    p.clock.length - 2,
    lastIndex(p.clock, (k) => k[0] <= sec)
  )
  const [l, a] = p.clock[i],
    [r, b] = p.clock[i + 1]
  return a + ((sec - l) * (b - a)) / Math.max(0.000001, r - l)
}

export function install(host) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' })
  root.innerHTML = markup
  const by = (id) => root.getElementById(id)
  const set = (id, t) => {
    if (by(id).textContent !== t) by(id).textContent = t
  }
  const abs = Math.abs
  function normal(p, b) {
    const a = cards[b.key],
      em = a[2].trim().startsWith('<span class="katex">') && a[2].endsWith('</span>') && a[3]
    set('step', b.title)
    by('headline').innerHTML = a[0]
    by('keypoint').innerHTML = a[1]
    by('equation').innerHTML = a[2]
    by('equation').classList.toggle('form', em)
  }
  function practice(p, num, distance) {
    if (p === 5) {
      const { relative } = solidAngleGeometry(num, distance)
      const exact =
        num === 60
          ? '\\tfrac{1}{' + 2 * distance ** 2 + '}'
          : num === 0
            ? distance === 1
              ? '1'
              : '\\tfrac14'
            : num === 90
              ? '0'
              : ''
      const ratio = exact ? '=' + exact : '\\approx ' + relative.toFixed(3)
      set('step', '动手试一试')
      set('headline', num === 90 ? '沿着面元看过去' : num === 0 ? '面元正对视线' : '倾斜后占多少视野？')
      by('keypoint').innerHTML = render(
        '以距离 «r_0» 处正对视线的面元为基准。<br>保持面积不变，现在 «r=' +
          (distance === 1 ? '' : '2') +
          'r_0»。'
      )
      by('equation').innerHTML = render(
        '«\\displaystyle \\frac{\\mathrm d\\Omega}{\\mathrm d\\Omega_0}=\\frac{\\cos\\theta}{(r/r_0)^2}' +
          ratio +
          '»'
      )
      by('equation').classList.add('form')
      return
    }
    let heading = '',
      explain = '',
      math = ''
    if (p === 1) {
      heading = abs(num) < 1 ? '电荷仍在球内' : '电荷已在球外'
      explain =
        abs(num) < 1
          ? '比较球面最左端和最右端的场强。净通量仍由球内的电荷决定。'
          : '电场在球面上仍然存在。穿入与穿出的通量相互抵消。'
      math = abs(num) < 1 ? 'Φ = q / ε₀' : 'Φ = 0'
    } else if (p === 3) {
      heading = num === 90 ? '框面平行于电场' : num < 90 ? '电场沿正向穿过' : '电场沿负向穿过'
      explain = '保持电场和面积不变。改变法线和电场的夹角，观察通量的大小和符号。'
      math =
        'Φ / (E S) = ' +
        (abs(Math.cos((num * Math.PI) / 180)) < 0.00001 ? 0 : Math.cos((num * Math.PI) / 180)).toFixed(2)
    } else {
      const inside = num < 1,
        shell = p === 10
      heading =
        (shell ? '均匀带电球壳' : '均匀带电实心球') + (inside ? '内部' : num === 1 ? '表面' : '外部')
      explain = inside
        ? shell
          ? '高斯面没有包围电荷。结合球对称性，场强为零。'
          : '半径增大时，面内电荷按三次方增大，场强按一次方增大。'
        : '全部电荷都被包围。固定球的半径，改变高斯面的半径。'
      math = 'E / E₀ = ' + (inside ? (shell ? 0 : num) : num ** -2).toFixed(2) + '　（E₀ 为表面外侧场强）'
    }
    set('step', '动手试一试')
    set('headline', heading)
    set('keypoint', explain)
    set('equation', math)
    by('equation').classList.remove('form')
  }
  const { drawOriginal, probeSphere } = sphereClock(root)
  const illustration = makeIllustrations(by('viz'))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const caption = by('caption').parentElement
  const setText = (node, v) => {
    if (node.textContent !== v) node.textContent = v
  }
  const setData = (key, value) => {
    if (host.dataset[key] !== String(value)) host.dataset[key] = value
  }
  let previous = '',
    previousInfo = '',
    pending = null
  caption.addEventListener('click', () => pending?.())
  const probe = document.createElement('div')
  probe.id = 'probe'
  probe.innerHTML =
    '<div class="tag">改变高斯球的半径</div><h2>半径变了，通量呢？</h2><div class="probe-row"><div>场强大小<strong id="field"></strong></div><div>球面面积<strong id="area"></strong></div></div><div class="balance"><span id="signE"></span><span id="fixed"></span></div>'
  by('original').querySelector('.story').append(probe)
  function interactiveSeven(v, sign) {
    probeSphere(v, sign)
    set('field', '× ' + (1 / (v * v)).toFixed(3))
    set('area', '× ' + (v * v).toFixed(3))
    const f = by('signE')
    if (f.dataset.sign !== String(sign)) {
      f.innerHTML = signedFlux[sign > 0 ? 1 : 0]
      f.dataset.sign = String(sign)
    }
    set('fixed', sign > 0 ? '净通量为正' : '净通量为负')
  }
  return function update({ time, pageIndex, show = true, teacher = false, manual = null, ask = null }) {
    const p = lesson[pageIndex]
    if (!p) return
    const local = Math.max(0, Math.min(p.duration, Math.round((time - p.start) * 1e8) / 1e8))
    const index = lastIndex(p.blocks, (b) => b.start <= local + 0.000001)
    const b = p.blocks[index]
    const phase = Math.max(0, Math.min(1, (local - b.start) / (b.end - b.start)))
    const activeLine = lastIndex(p.cues, (cue) => cue[0] <= local)
    const cue = p.cues[activeLine]
    const phrase = Math.max(0, Math.min(b.count - 1, activeLine - b.first))
    const demo = manual != null,
      v = manual?.value,
      sign = manual?.sign ?? 1
    const seven = p.id === 7
    setData('step', b.key)
    setData('page', p.id)
    setData('display', teacher ? 'teacher' : 'student')
    by('newFrame').hidden = seven
    by('original').hidden = !seven
    probe.hidden = !demo || !seven
    const distance = manual?.distance ?? 1
    const view = b.key + (demo ? '-' + v + '-' + sign + '-' + distance : '')
    if (seven) {
      if (!demo) {
        drawOriginal(oldTime(p, local))
        if (phase < 0.06) {
          const node = root.querySelector('#original .scene[style*="visible"]')
          if (
            node &&
            ((teacher && phase < 0.0001) || host.closest('.lecture-stage')?.querySelector('audio')?.paused)
          )
            node.style.opacity = '1'
        }
      } else if (view !== previous) interactiveSeven(v, sign)
    } else {
      if (view !== previous) {
        if (!demo) normal(p, b)
        else {
          practice(p.id, v, distance)
          if (p.id === 1) {
            set('headline', v === 0 ? '电荷位于球心' : v < 1 ? '电荷仍在球内' : '电荷已在球外')
            set(
              'keypoint',
              v === 0
                ? '各点到电荷的距离相同，场强大小相等。'
                : v < 1
                  ? '球面上电场的分布改变了。只要电荷还在球内，净通量就不变。'
                  : '球面上的电场不为零。穿入与穿出的通量相互抵消。'
            )
            set('equation', v < 1 ? 'Φ = q / ε₀' : 'Φ = 0')
          }
          if (p.id === 3) {
            const c = Math.cos((v * Math.PI) / 180)
            set('equation', 'dΦ / (E dS) = ' + (abs(c) < 1e-8 ? 0 : c).toFixed(3))
          }
        }
      }
      illustration(p.id, index, reduced.matches ? 1 : phase, phrase, demo ? v : null, distance)
    }
    previous = view
    const retake = seven && p.repairs.find((q) => local >= q.start && local < q.end)
    const note = teacher
      ? b.title
      : demo
        ? '自主探究'
        : seven
          ? retake
            ? 'AI 补录'
            : '教师原声'
          : 'AI 配音'
    if (previousInfo !== p.id + '/' + note) {
      set('counter', String(p.id).padStart(2, '0') + ' / ' + lesson.length)
      set('kind', note)
      by('kind').classList.toggle('real', demo || (seven && !retake && !teacher))
      by('kind').title = demo
        ? '讲解已暂停'
        : teacher
          ? '课堂演示'
          : retake
            ? retake.label + ' · AI 补录'
            : seven
              ? '教师本人录音'
              : '教师本人授权音色合成'
      previousInfo = p.id + '/' + note
    }
    const visible = local >= cue[0] && (local < cue[1] || time >= lesson.at(-1).end - 0.001)
    const line = demo
      ? seven
        ? '固定电荷量时，改变半径不影响净电通量。'
        : p.id === 5
          ? v === 90
            ? '此时面元侧对视线，投影缩成一条线。'
            : '保持倾角不变，比较两个距离下的立体角。'
          : '播放时将回到刚才的讲解位置。'
      : teacher
        ? cue[2]
        : visible
          ? cue[2]
          : ''
    pending = !teacher && show && !demo && visible ? ask : null
    caption.disabled = !pending
    caption.hidden = !show && !demo
    caption.title = pending ? '点击这句字幕提问' : ''
    setText(by('caption'), line)
    by('bar').style.transform = 'scaleX(' + local / p.duration + ')'
  }
}
