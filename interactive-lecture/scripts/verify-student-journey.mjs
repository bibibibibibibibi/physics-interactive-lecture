// Walk from the first page to the last using only classroom controls. Requires
// the local course server on 8787. Optional lecture IDs restrict the walk.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { projectLecture } from './lecture-layouts.mjs'
import ts from 'typescript'

const app = fileURLToPath(new URL('../', import.meta.url))
const output = join(app, '../work/lecture-layout')
const origin = process.env.LECTURE_ORIGIN || 'http://127.0.0.1:8787'
const build = process.env.LECTURE_BUILD
const read = file => JSON.parse(readFileSync(join(app, 'public', file)))
const cards = read('learn/lesson-cards.json')
const { lessons } = read('learn/study-plan.json')
const requested = process.argv.slice(2)
const ids = requested.length ? requested : Object.keys(cards)
if (!ids.every(id => Object.hasOwn(cards, id))) throw Error('Unknown lesson')
const {outputText} = ts.transpileModule(readFileSync(join(app, 'src/lib/lecture-steps.ts'), 'utf8'),
  {compilerOptions:{target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.ESNext}})
const {revealSteps} = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(outputText))

// Build the expected sequence independently of the player's navigation.
// Two groups revealed simultaneously by narration share one screen state.
function expected(id) {
  const live = lessons[id]?.edition === 'live'
  const deck = live ? read('weblec/' + id + '/live/weblec.json') :
    projectLecture(id, read('weblec/' + id + '/weblec.json'))
  const gauss = live && id === 'kin5-3'
  const pages = gauss ? JSON.parse(readFileSync(join(app,'src/components/lecture/gauss/timeline.json'))) : deck.studio
  const card = cards[id]
  const attached = deck.slides.some(p => p.interactions?.length)
  return deck.slides.flatMap((p, i) => {
    const blocks = live ? pages[i].blocks : undefined
    const steps = live ? blocks.map((_,j) => j+1) : revealSteps(p, i, true)
    const times = live ? blocks.map(b=>b.start + (gauss ? pages[i].start : 0)) :
      steps.map((s, j) => j === 0 ? p.t_start : p.stepTimes[s])
    const quizzes = attached ? p.interactions || [] : i === card.page - 1
      ? [{t:p.t_start + .1, answer:card.correct, options:card.options}] : []
    return [...new Set([...times, ...quizzes.map(q => q.t)])].sort((a,b) => a-b).map(time => {
      const step = steps[times.findLastIndex(t => t <= time)]
      const quiz = quizzes.find(q => q.t === time)
      if (quiz && !quiz.options && /^[A-Z](?:[、,，\s]+[A-Z])*$/i.test(String(quiz.answer)))
        throw Error(id + ' page ' + (i+1) + ' has a lettered answer without selectable choices')
      return {
        page:i+1, time, reveals:times.filter(t => t === time).length,
        passage:blocks?.[step-1]?.key,
        elements:live || p.heading === '封面' ? [] : p.elements.flatMap((e,k) => e.step <= step ? [k] : []),
        picks:quiz ? (quiz.options ? [quiz.answer].flat() : []) : null,
        options:quiz?.options?.length ?? 0,
      }
    })
  })
}

async function walk(cues) {
  const q = s => document.querySelector(s)
  const audio = q('audio')
  const number = () => parseInt(q('.transport-number').textContent,10)
  const count = {pages:0, steps:0, questions:0, stops:0, options:0}
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
  const check = (ok, message) => { if (!ok) throw Error(message + ' at page ' + number() + ', time ' + audio.currentTime) }
  async function wait(fn, message) {
    const end = performance.now() + 4500
    while (!fn() && performance.now() < end) await delay(12)
    check(fn(), message)
  }
  const control = label => q('.lecture-transport [aria-label="' + label + '"]')
  async function click(el, scroll = true) {
    check(el && !el.disabled, 'Unavailable ' + (el?.ariaLabel || el?.textContent))
    if (scroll) el.scrollIntoView({block:'nearest', behavior:'instant'})
    const b = el.getBoundingClientRect()
    const hit = document.elementFromPoint(b.x+b.width/2, b.y+b.height/2)
    check(el.contains(hit), 'Covered ' + (el.ariaLabel || el.textContent) + ' by ' + hit?.className)
    el.click()
    await delay(0)
  }
  try {
    for (const [i, cue] of cues.entries()) {
      if (i) await click(control('下一步'))
      await wait(() => number() === cue.page && Math.abs(audio.currentTime - cue.time) < .09,
        'Expected ' + cue.page + ' at ' + cue.time)
      if (cue.picks) await wait(() => q('.quiz-card') && audio.paused, 'Question missing')
      if (cue.passage) await wait(() =>
        (q('.hs-studio')?.dataset.card ?? q('.gauss-board')?.dataset.step) === cue.passage,
        'Missing illustrated passage ' + cue.passage)
      const elements = [...document.querySelectorAll('.lecture-paper [data-elidx]')].map(el => +el.dataset.elidx)
      check(elements.length === cue.elements.length && cue.elements.every(k => elements.includes(k)), 'Wrong revealed elements')
      count.pages = cue.page
      count.steps += cue.reveals
      count.stops++
      if (cue.picks) {
        const options = [...document.querySelectorAll('.quiz-card [data-quiz-option]')]
        check(options.length === cue.options, 'Missing choices')
        if (options.length) {
          const multi = q('.quiz-next').textContent.includes('提交选择')
          const distractors = [...options.keys()].filter(k => !cue.picks.includes(k))
          for (const k of distractors.concat(cue.picks)) {
            await click(options[k])
            check(options[k].getAttribute('aria-pressed') === 'true', 'Selection missed')
            count.options++
            if (multi && distractors.includes(k)) {
              await click(options[k])
              check(options[k].getAttribute('aria-pressed') === 'false', 'Cannot deselect')
            }
          }
          if (multi) await click(q('.quiz-next'), false)
          check(q('.quiz-card [role=status]')?.textContent.includes('回答正确'), 'Answer mismatch')
        } else await click(q('.quiz-body button'))
        await click(q('.quiz-next'), false)
        await wait(() => !q('.quiz-card') && !audio.paused, 'Continue failed')
        await click(q('.transport-play'))
        await wait(() => audio.paused, 'Pause after question failed')
        count.questions++
      }
      check(!q('.quiz-card'), 'Unexpected quiz')
      check(control('上一步').disabled === (i === 0), 'Wrong previous-step availability')
    }
    check(control('下一步').disabled && control('下一页').disabled, 'Last step still active')
    await click(control('上一步'))
    await click(control('下一步'))
    check(number() === count.pages && !q('.quiz-card'), 'Cannot revisit end')
    return count
  } catch (e) { return {...count, error:e.message} }
}

const browser = await chromium.launch({executablePath: process.env.LECTURE_BROWSER_EXECUTABLE || process.env.CHROMIUM_PATH || undefined})
const report = {}
async function worker(list) {
  const page = await browser.newPage({viewport:{width:1366,height:768}, reducedMotion:'reduce'})
  page.setDefaultTimeout(8500)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || !['GET','HEAD'].includes(route.request().method())) return route.abort()
    if (url.pathname.startsWith('/api/')) return route.fulfill({json:{user:null}})
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
    if (build && /^weblec\/[\w-]+\/(?:live\/)?weblec\.json$/.test(file))
      return route.fulfill({path:join(app,'public',file)})
    if (build && /^(index\.html|assets\/[\w-]+-[\w-]{8}\.(?:css|js))$/.test(file))
      return route.fulfill({path:join(build,file)})
    return route.continue()
  })
  for (const id of list) {
    try {
      await page.goto(origin + '/?course=' + id, {waitUntil:'domcontentloaded'})
      await page.waitForFunction(() => document.querySelector('audio')?.readyState >= 2 && document.querySelector('.transport-play'))
      await page.evaluate(() => document.fonts.ready.then(() => true))
      report[id] = await page.evaluate(walk, expected(id))
    } catch (e) { report[id] = {error: String(e).slice(0,200)} }
    if (errors.length) report[id].error = errors.splice(0).join(' ')
    if (report[id].error) console.log(id, report[id].error)
  }
}
try {
  await Promise.all([0,1,2,3].map(i => worker(ids.filter((_,j) => j%4===i))))
} finally {
  await browser.close()
  const totals = Object.fromEntries(['pages','steps','questions','stops','options'].map(k =>
    [k,Object.values(report).reduce((n,r) => n+(r[k]||0),0)]))
  const failed = Object.values(report).filter(r => r.error).length
  console.log({lectures:Object.keys(report).length, ...totals, failed})
  mkdirSync(output,{recursive:true})
  const suffix = (build ? 'stage' : 'live') + (requested.length ? '-sample' : '')
  writeFileSync(join(output,'student-journey-' + suffix + '.json'), JSON.stringify({totals,failed,report},null,2))
  if (failed || Object.keys(report).length !== ids.length) process.exitCode = 1
}
