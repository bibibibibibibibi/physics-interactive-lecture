// Rehearse the teacher's 17 pages in order, letting every animation finish.
// Run after npm run classroom. Use --offline for the standalone file, or
// --collection to check the same presentation inside the semester export.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const collection = process.argv.includes('--collection')
const offline = collection || process.argv.includes('--offline')
const start = 'page=1&step=1&mode=step&route=all'
const url = offline
  ? new URL('../../outputs/' + (collection ? 'lecture-slides.html?course=kin5-3&' : 'gauss-teaching.html#') + start, import.meta.url)
  : new URL('/slides.html?course=kin5-3&' + start, process.env.LECTURE_ORIGIN || 'http://127.0.0.1:8787')
const builds = [2, 2, 3, 3, 4, 3, 3, 4, 3, 4, 6, 3, 3, 3, 3, 4, 3]
const animations = {
  '2-2': 92, '3-2': 60, '5-2': 60, '6-3': 200, '7-3': 200, '8-2': 91, '8-3': 91, '9-3': 100,
  '10-3': 145, '10-4': 100, '11-5': 145, '11-6': 100, '12-2': 145, '12-3': 100,
  '13-3': 100, '15-2': 57, '16-3': 145, '16-4': 100, '17-3': 50,
}
const browser = await chromium.launch({ executablePath: process.env.LECTURE_BROWSER_EXECUTABLE })
const errors = []
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' })
page.setDefaultTimeout(6000)
page.on('pageerror', error => errors.push(error.message))
page.on('response', r => { if (r.status() >= 400) errors.push([r.status(), r.url()]) })
if (offline) await page.route(/^https?:/, route => {
  errors.push('Unexpected request from portable file ' + route.request().url())
  return route.abort()
})

async function checkSlide(n, step) {
  const key = n + '-' + step
  const root = page.locator('.gt-slide[data-page="' + n + '"][data-build="' + step + '"]')
  await root.waitFor()
  const data = await root.evaluate(async el => {
    const art = el.querySelector('.gt-moving-art')
    const controls = el.querySelector('.gt-plot-controls')
    const moving = () => controls.dataset.playing === 'true'
    const auto = moving()
    const start = performance.now()
    const values = new Set()
    const boundary = []
    const rect = art.getBoundingClientRect()
    let drift = 0, tracing = false
    do {
      const now = performance.now()
      const v = +art.dataset.value
      if (v === 100) boundary.push(now)
      values.add(v)
      tracing ||= art.dataset.tracing === 'true'
      const box = art.getBoundingClientRect()
      drift = Math.max(drift, Math.abs(rect.height - box.height), Math.abs(rect.top - box.top))
      if (!moving()) break
      if (now - start > 12000) throw new Error('Diagram failed to stop')
      await new Promise(resolve => requestAnimationFrame(resolve))
    } while (el.isConnected)
    return {
      auto, tracing, drift, count: values.size, stop: +art.dataset.value,
      hold: boundary.length ? boundary.at(-1) - boundary[0] : 0,
      stayed: el.isConnected && !moving(),
    }
  })
  assert(data.stayed, key + ' advanced without the teacher')
  assert.equal(data.auto, key in animations, key + ' unexpected initial playback')
  assert.ok(data.drift < 1.5, key + ' changed diagram bounds by ' + data.drift)
  if (data.auto) {
    assert.equal(data.stop, animations[key], key)
    assert(data.count >= 8, key + ' hardly moved')
    if (['6-3', '10-3', '10-4', '12-2', '12-3', '17-3'].includes(key)) {
      assert(data.hold >= 500, key + ' skipped the boundary')
    }
    assert.equal(data.tracing, ['10-4', '11-6', '12-3', '16-4'].includes(key), key)
  }
  assert.equal(await root.locator('.gt-plot-controls input').count(), 1)
  assert.equal(await page.locator('.katex-error, audio, video, .live-caption, .presenter-transcript').count(), 0)
}

async function dragCurve() {
  await page.locator('[aria-label="跳转到指定页"]').selectOption('10')
  await page.getByRole('button', { name: '整页', exact: true }).click()
  const graph = page.locator('[data-figure="solidGraph"]')
  const point = await graph.evaluate(svg => {
    const xy = (x, y) => {
      const pt = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM())
      return [pt.x, pt.y]
    }
    return [xy(-10, -135), xy(-112.5, -2.5)]
  })
  await page.mouse.move(...point[0])
  await page.mouse.down()
  await page.mouse.move(...point[1], { steps: 6 })
  await page.mouse.up()
  await page.locator('[data-motion-plot="11"][data-value="50"]').waitFor()
  assert.match(await page.locator('.gt-plot-reading').textContent(), /0\.50/)
  await page.keyboard.press('p')
  const demo = page.locator('dialog.gt-experiment[open]')
  assert.equal(await demo.locator('input').inputValue(), '50')
  await demo.getByRole('button', { name: '2 R', exact: true }).click()
  await page.keyboard.press('Escape')
  await page.locator('[data-motion-plot="11"][data-value="50"]').waitFor()
  await page.keyboard.press('m')
  await page.locator('.gt-plot-controls[data-playing=true]').waitFor()
  await page.keyboard.press('m')
  await page.locator('.gt-plot-controls[data-playing=false]').waitFor()
  await page.keyboard.press('r')
  await page.locator('[data-motion-plot="11"][data-value="100"]').waitFor()
}

try {
  await page.goto(url.href)
  await page.locator('.gt-slide').waitFor()
  await page.evaluate(() => document.fonts.ready.then(() => true))
  for (const [i, stops] of builds.entries()) {
    for (let k = 1; k <= stops; k++) {
      if (i || k > 1) await page.keyboard.press('PageDown')
      await checkSlide(i + 1, k)
    }
    console.log('Page', i + 1, 'checked', stops, 'steps')
  }
  await dragCurve()
  assert.deepEqual(errors, [])
  console.log(offline ? 'Offline' : 'Website', 'passed 56 steps, 19 animations, chart drag, expanded view and playback keys.')
} finally {
  await browser.close()
}
