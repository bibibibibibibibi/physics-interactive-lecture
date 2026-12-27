// Start the local classroom on 8787. Optionally set LECTURE_BUILD to check
// a pending production bundle against the same locally served audio.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const origin = process.env.LECTURE_ORIGIN || 'http://127.0.0.1:8787'
const read = file => JSON.parse(readFileSync(new URL('../public/' + file, import.meta.url)))
const { lessons } = read('learn/study-plan.json')
const track = id => read('weblec/' + id + (lessons[id]?.edition === 'live' ? '/live' : '') + '/weblec.json')
const deck = track('kin1-1')
const index = deck.slides.findIndex(page => page.interactions?.some(q => q.q.includes('抛射角使射程最大')))
const question = deck.slides[index].interactions.find(q => q.q.includes('抛射角使射程最大'))
const browser = await chromium.launch({ executablePath: process.env.LECTURE_BROWSER_EXECUTABLE || process.env.CHROMIUM_PATH || undefined })
const errors = []

// locator.click() scrolls controls into view, masking clipped quiz actions.
// Use the same screen position as a student and check the hit target first.
async function press(page, button, touch) {
  const { x, y, visible } = await button.evaluate(el => {
    const r = el.getBoundingClientRect()
    const x = r.x + r.width / 2, y = r.y + r.height / 2
    return { x, y, visible: r.top >= 0 && r.bottom <= innerHeight && !el.disabled &&
      el.contains(document.elementFromPoint(x, y)) }
  })
  assert.ok(visible, 'Unreachable control ' + await button.innerText())
  if (touch) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
}

async function createPage(width, height, touch) {
  const page = await browser.newPage({ viewport: {width, height}, hasTouch: touch, reducedMotion: 'reduce' })
  page.setDefaultTimeout(7000)
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || !['GET', 'HEAD'].includes(route.request().method())) return route.abort()
    if (url.pathname.startsWith('/api/')) return route.fulfill({json: {user: null}})
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
    if (process.env.LECTURE_BUILD && /^weblec\/[\w-]+\/(?:live\/)?weblec\.json$/.test(file))
      return route.fulfill({path: fileURLToPath(new URL('../public/' + file, import.meta.url))})
    if (process.env.LECTURE_BUILD && /^(?:index\.html|slides\.html|assets\/[\w-]+-[\w-]{8}\.(?:css|js))$/.test(file))
      return route.fulfill({path: join(process.env.LECTURE_BUILD, file)})
    return route.continue()
  })
  return page
}

async function test(width, height, method, full = false) {
  const touch = method === 'touch'
  const page = await createPage(width, height, touch)
  await page.goto(origin + '/?course=kin1-1&derive=' + (index + 1))
  await page.waitForFunction(start => {
    const audio = document.querySelector('audio')
    return audio?.readyState >= 2 && !audio.seeking && Math.abs(audio.currentTime - start) < .1
  }, deck.slides[index].t_start)
  if (full) {
    await page.keyboard.press('f')
    await page.locator('.lecture-stage:fullscreen').waitFor()
  }
  await page.evaluate(({t, play}) => {
    const audio = document.querySelector('audio')
    audio.currentTime = play ? t - .4 : t + .1
    if (play) return audio.play()
  }, {t: question.t, play: method === 'mouse' || full})
  const panel = page.getByRole('dialog', {name: question.q})
  await panel.waitFor()
  const time = await page.locator('audio').evaluate(a => a.paused && a.currentTime)
  assert.ok(time >= question.t)
  const next = panel.getByRole('button', {name: '继续课堂'})
  assert.ok(await next.isDisabled())
  if (method === 'skip') await press(page, panel.getByRole('button', {name: '跳过本题'}), false)
  else {
    for (const i of [3, 0, 2, 1]) {
      const answer = panel.locator('[data-quiz-option]').nth(i)
      if (method === 'keyboard') await page.keyboard.press(String.fromCharCode(97 + i))
      else await press(page, answer, touch)
      await panel.locator('[data-quiz-option][aria-pressed="true"]').filter({hasText: question.options[i]}).waitFor()
      assert.equal(await panel.locator('[aria-pressed="true"]').count(), 1)
      assert.equal(await page.locator('[title="按 B 或点击恢复"]').count(), 0)
      assert.ok(await next.isEnabled())
      assert.ok(await page.locator('audio').evaluate(a => a.paused))
    }
    if (method === 'keyboard') await page.keyboard.press('Enter')
    else await press(page, next, touch)
  }
  await panel.waitFor({state: 'detached'})
  await page.waitForFunction(start => {
    const a = document.querySelector('audio')
    return !a.paused && a.currentTime > start + 1.5
  }, time)
  await page.evaluate(t => { document.querySelector('audio').currentTime = t - .2 }, question.t)
  await page.waitForFunction(t => document.querySelector('audio').currentTime > t + .15, question.t)
  assert.equal(await panel.count(), 0)
  await page.close()
  console.log(width, height, method, full ? 'fullscreen' : 'window', 'OK')
}

// After a seek and pause WebKit can report the pre-question time again.
// Reproduce that order independently of any particular browser's timing.
async function testPausedTimeRollback() {
  const page = await createPage(390, 844, true)
  try {
    await page.goto(origin + '/?course=kin1-1&derive=' + (index+1))
    await page.waitForFunction(() => {
      const a = document.querySelector('audio')
      return a?.readyState >= 2 && !a.seeking
    })
    const audio = page.locator('audio')
    const at = question.t + .1
    await audio.evaluate((a,t) => { a.currentTime = t }, at)
    const panel = page.getByRole('dialog', {name:question.q})
    const answer = panel.locator('[data-quiz-option]').nth(question.answer)
    await answer.waitFor()
    await press(page, answer, true)
    await panel.locator('[aria-pressed="true"]').waitFor()
    await page.setViewportSize({width:844, height:390})
    await audio.evaluate(async (a,t) => {
      const seek = new Promise(resolve => a.addEventListener('seeked',resolve,{once:true}))
      a.currentTime = t
      await seek
      a.dispatchEvent(new Event('timeupdate'))
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      a.addEventListener('play', () => { a.dataset.resumedAt = String(a.currentTime) }, {once:true})
    }, question.t-.39)
    assert.ok(await panel.isVisible(), 'A late pause update dismissed the open quiz')
    assert.equal(await answer.getAttribute('aria-pressed'), 'true')
    assert.ok(await audio.evaluate(a => a.paused))
    await press(page, panel.locator('.quiz-next'), true)
    await panel.waitFor({state:'detached'})
    await page.waitForFunction(t => {
      const a = document.querySelector('audio')
      return !a.paused && a.currentTime > t + .3
    }, at)
    assert.ok(Number(await audio.getAttribute('data-resumed-at')) >= at-.02)
    console.log('Paused time rollback preserved the selected answer and resume point')
  } finally {
    await page.close()
  }
}

// Drag across earlier questions while the audio request is still waiting.
// The start-page bookmark must not override a choice made in the meantime.
async function testSlowSeek() {
  const page = await createPage(1366, 768, false)
  let release
  const delayed = new Promise(resolve => { release = resolve })
  await page.route('**/audio.mp3*', async route => { await delayed; await route.fallback() })
  try {
    await page.goto(origin + '/?course=kin1-1&derive=' + (index+1), {waitUntil:'domcontentloaded'})
    const track = page.locator('[aria-label="讲解进度"]')
    await track.waitFor()
    await page.evaluate(() => document.fonts.ready.then(() => true))
    await track.scrollIntoViewIfNeeded()
    const {x,y,width,height} = await track.boundingBox()
    const target = question.t + 2
    const thumb = 15
    await page.mouse.move(x+thumb/2, y+height/2)
    await page.mouse.down()
    await page.mouse.move(x+thumb/2+(width-thumb)*target/deck.duration, y+height/2, {steps:52})
    assert.equal(await page.locator('.quiz-card').count(), 0)
    await page.mouse.up()
    const panel = page.getByRole('dialog', {name:question.q})
    const choice = panel.locator('[data-quiz-option]').nth(question.answer)
    await choice.waitFor()
    await press(page, choice, false)
    const chosenAt = await page.locator('audio').evaluate(a => a.currentTime)
    release()
    await page.waitForFunction(() => {
      const a = document.querySelector('audio')
      return a.readyState >= 2 && !a.seeking
    })
    assert.ok(Math.abs(await page.locator('audio').evaluate(a => a.currentTime) - chosenAt) < .1)
    assert.equal(await choice.getAttribute('aria-pressed'), 'true')
    await press(page, panel.locator('.quiz-next'), false)
    await page.waitForFunction(t => document.querySelector('audio').currentTime > t + .3, chosenAt)
    console.log('Drag and delayed audio preserved the selected answer')
  } finally {
    release()
    await page.close()
  }
}

// Enter a passage after an unanswered question, switch to the teacher view
// and back, then rewind. The question must still be available when replayed.
async function checkPassageReturn(id, touch) {
  const page = await createPage(touch ? 390 : 1366, touch ? 844 : 768, touch)
  const { slides } = track(id)
  const card = read('learn/lesson-cards.json')[id]
  const focus = slides[card.page - 1]
  const slide = focus?.interactions?.length ? focus : slides.find(s => s.interactions?.length) ?? focus
  const cue = slide.interactions?.[0]?.t ?? slide.t_start + .1
  const at = cue + 1
  const panel = page.locator('.quiz-card')
  const ready = () => page.waitForFunction(t => {
    const a = document.querySelector('audio')
    return a?.readyState >= 2 && !a.seeking && Math.abs(a.currentTime - t) < .1
  }, at)
  try {
    await page.goto(origin + '/?course=' + id + '&derive=' + slide.id + '&at=' + at)
    await ready()
    assert.equal(await panel.count(), 0, id + ' passage is obscured by an earlier question')
    const use = locator => touch ? locator.tap() : locator.click()
    await use(page.locator('.live-head a[href*="slides.html"]'))
    await page.locator('.gt-slide, .ct-slide').waitFor()
    assert.equal(await page.locator('audio, .hs-caption, .live-subtitle').count(), 0)
    await use(page.locator('a.presenter-back'))
    await ready()
    assert.equal(await panel.count(), 0, id + ' return from teaching view')
    await page.locator('audio').evaluate((a, t) => { a.currentTime = t - .8 }, cue)
    await page.waitForFunction(t => document.querySelector('audio').currentTime < t - .3, cue)
    await page.locator('audio').evaluate(a => a.play())
    await panel.waitFor()
    assert.ok(await page.locator('audio').evaluate(a => a.paused))
    await press(page, panel.locator('[data-quiz-option]').first(), touch)
    if (Array.isArray(slide.interactions?.[0]?.answer)) await press(page, panel.locator('.quiz-next'), touch)
    await press(page, panel.locator('.quiz-next'), touch)
    await panel.waitFor({state:'detached'})
    await page.waitForFunction(t => {
      const a = document.querySelector('audio')
      return !a.paused && a.currentTime > t + .2
    }, cue)
    console.log(id, touch ? 'touch' : 'mouse', 'passage, teaching view, rewind and continue passed')
  } finally {
    await page.close()
  }
}

// Exercise a paused seek, an intentionally wrong selection, and a real page
// turn after every prompt. These checks also cover the second prompt on sp7/21.
async function testAll() {
  const cards = read('learn/lesson-cards.json')
  const ids = [...Object.keys(cards), 'analytical-mechanics', ...read('weblec/courses_special.json').map(c => c.id)]
  let checked = 0
  async function worker(list) {
    const page = await createPage(1366, 768, false)
    const audio = page.locator('audio').first()
    const panel = page.locator('.quiz-card')
    const next = panel.locator('.quiz-next')
    for (const id of list) {
      const {slides} = track(id)
      const cues = slides.flatMap((s, i) => (s.interactions ?? []).map(q => ({...q, i})))
      const c = cards[id]
      if (!cues.length && c) cues.push({ i:c.page-1, t:slides[c.page-1].t_start + .1, options:c.options, answer:c.correct })
      assert.ok(cues.length, id)
      await page.goto(origin + '/?course=' + id, {waitUntil:'domcontentloaded'})
      await page.waitForFunction(() => document.querySelector('audio')?.readyState >= 2)
      for (const {i, t, options, answer, type} of cues) {
        const where = id + ' p' + (i+1) + ' at ' + t
        try {
          await audio.evaluate((a, t) => { a.pause(); a.currentTime = t + .04 }, t)
          await panel.waitFor()
          const choices = panel.locator('[data-quiz-option]')
          assert.ok(options?.length, 'Expected a selectable question')
          assert.equal(await choices.count(), options.length)
          const wrong = options.findIndex((_, k) => ![answer].flat().includes(k))
          assert.ok(wrong >= 0)
          await page.keyboard.press(String.fromCharCode(65 + wrong))
          if (Array.isArray(answer)) await page.keyboard.press('Enter')
          if (type === 'activity') {
            await page.getByRole('button', {name:/开始操作/}).click()
            await page.getByRole('button', {name:'已完成操作，查看解释'}).click()
          }
          await panel.getByRole('status').filter({hasText:'正确答案'}).waitFor()
          assert.ok(await audio.evaluate(a => a.paused))
          if (type === 'activity') await press(page, next, false)
          else await page.keyboard.press('Enter')
          await panel.waitFor({state:'detached'})
          await page.waitForFunction(t => {
            const a = document.querySelector('audio')
            return !a.paused && a.currentTime > t + .25
          }, t)
          await audio.evaluate(a => a.pause())
          // Revisit the answered timestamp. It must stay unlocked.
          await audio.evaluate((a, t) => { a.currentTime = t + .01 }, t)
          await page.waitForFunction(() => !document.querySelector('audio').seeking)
          const dir = i + 1 < slides.length ? 1 : -1
          const name = dir > 0 ? '下一页' : '上一页'
          await page.locator(cards[id] ? '.lecture-transport [aria-label="' + name + '"]' : '.lesson-player-controls [title^="' + name + '"]').click()
          await page.waitForFunction(t => Math.abs(document.querySelector('audio').currentTime-t) < .1, slides[i+dir].t_start)
          assert.equal(await panel.count(), 0)
          checked++
        } catch (error) {
          throw new Error(where + ' ' + error.message, {cause:error})
        }
      }
    }
    await page.close()
  }
  await Promise.all([0,1,2,3].map(k => worker(ids.filter((_,i) => i%4 === k))))
  console.log(ids.length, 'lectures,', checked, 'paused quizzes resumed and navigation unlocked')
}

try {
  await testPausedTimeRollback()
  await test(1120, 620, 'mouse')
  await test(1024, 550, 'touch')
  await test(390, 764, 'touch')
  await test(1366, 768, 'mouse', true)
  await test(1120, 620, 'keyboard', true)
  await test(1120, 620, 'skip')
  await testSlowSeek()
  for (const id of Object.keys(lessons).filter(id => lessons[id].edition === 'live')) {
    await checkPassageReturn(id, false)
    await checkPassageReturn(id, true)
  }
  await testAll()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
