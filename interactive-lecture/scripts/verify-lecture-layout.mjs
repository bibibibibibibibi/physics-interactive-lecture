// Run from interactive-lecture after a production build. This serves no ports,
// requests no accounts, and checks only the local build and public course files.
import { chromium } from 'playwright'
import { projectLecture } from './lecture-layouts.mjs'
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'

const app = fileURLToPath(new URL('../',import.meta.url))
const assets = resolve(process.env.LECTURE_BUILD || join(app,'dist'))
const resources = join(app,'public')
const output = resolve(app,'../work/lecture-layout/teaching')
const read = path => JSON.parse(readFileSync(join(resources,path),'utf8'))
const ids = Object.keys(read('learn/lesson-cards.json'))
// --projector uses a 4:3 display. --motion samples the entire slider.
// --ink also checks SVG paths crossing letters. --fullscreen tests the top
// and bottom toolbars as well as the unobstructed sheet. IDs are optional.
const args = process.argv.slice(2)
const projector = args.includes('--projector')
const fullscreen = args.includes('--fullscreen')
const motion = args.includes('--motion')
const ink = args.includes('--ink')
const requested = args.filter(arg => !['--projector','--motion','--ink','--fullscreen'].includes(arg))
const lessons = requested.length ? requested : ids
if (!lessons.every(id=>ids.includes(id))) throw Error('Unknown lecture')
// These pairs looked wrong even when no rectangles intersected. A lead-in
// belongs beside its equation, and choices A/B and C/D share a baseline.
const pairedRows = {
  'kin1-1': { 13: [[4,5]], 25: [[1,2],[4,5],[7,8],[9,10]] },
  'kin2-2': { 5: [[1,2],[2,3],[4,5],[5,6],[7,8],[8,9]], 9: [[1,2],[3,4],[5,6]] },
  'kin4-2': { 23: [[5,6],[7,8]] },
  'kin5-1': { 10: [[3,6],[4,7],[5,8]] },
  'kin5-3': { 11: [[7,8]] },
  'kin8-4': { 9: [[1,5],[3,7],[4,8]] },
  'kin8-5': { 9: [[4,5]] },
  'shm': { 6: [[1,2],[3,4],[6,7]] },
  'pendulum': { 2: [[1,2]], 7: [[1,2]] },
  'energy': { 8: [[0,5]] },
  'kin10-1': { 12: [[16,15]] },
  'kin10-5': { 10: [[2,3],[6,7]] },
  'opt11-1': { 14: [[1,4]] },
  'opt11-4': { 3: [[2,5],[3,6],[4,7]] },
  'kin13-5': { 6: [[4,8]], 13: [[2,4],[3,5],[6,8],[7,9]] },
  'kin13-6': { 13: [[1,5],[3,7],[4,8],[10,9]] },
  'kin13-7': { 11: [[2,6],[3,7],[4,8]] },
  'kin13-9': { 10: [[1,5],[3,7],[4,8],[10,9]] },
  'kin15-8': { 4: [[3,5],[4,6]] },
}
// Scrubbing through a single cycle misses a stuck clock after 24 s. Start
// near that boundary, then check what a teacher sees after a browser reload.
async function checkPlayback(tab) {
  const url = 'https://classroom.invalid/slides.html?course='
  const wait = predicate => tab.waitForFunction(predicate, undefined, {timeout:5000})
  if (await tab.locator('.gt-slide').count()) {
    await tab.goto(url + 'shm&page=8&mode=step&step=4')
    await wait(() => document.querySelector('.ct-slide')?.dataset.step === '4')
    const slider = tab.locator('.ct-controls:not([hidden]) input')
    await slider.press('Home')
    await tab.keyboard.press('m')
    await wait(() => {
      const el = document.querySelector('.ct-controls input')
      return el && +el.value > +el.min
    })
    await tab.keyboard.press('r')
    await wait(() => document.querySelector('[data-motion-toggle]')?.ariaPressed === 'false')
    // Opening with P from the keyboard can leave the return button focused
    // in a closed dialog. The next key must operate the projector again.
    await slider.focus()
    await tab.keyboard.press('z')
    await tab.locator('[data-slide-pan]').waitFor()
    await tab.keyboard.press('Escape')
    await tab.locator('[data-slide-pan]').waitFor({state:'detached'})
    await slider.blur()
    await tab.keyboard.press('p')
    await tab.locator('dialog.ct-lens[open] button[aria-label="返回幻灯片"]').click()
    await tab.keyboard.press('z')
    await tab.locator('[data-slide-pan]').waitFor()
    await tab.keyboard.press('Escape')
    await tab.keyboard.press('Shift+PageDown')
    await wait(() => document.querySelector('.ct-slide')?.dataset.original === '9')
    await tab.keyboard.press('PageDown')
    await wait(() => new URLSearchParams(location.search).get('step') === '2')
    await tab.reload()
    await wait(() => document.querySelector('.ct-slide')?.dataset.original === '9' &&
      document.querySelector('.ct-slide')?.dataset.step === '2')
    return
  }
  await tab.goto(url + 'rotvec&page=4&mode=full&frame=23.95')
  await wait(() => document.querySelector('.presenter-anim input')?.value === '23.95')
  await tab.keyboard.press('p')
  await wait(() => Number(document.querySelector('.presenter-anim input')?.value) > 24 &&
    parseFloat(document.querySelector('.presenter-anim output')?.textContent) > 24)
  await tab.reload()
  await wait(() => document.querySelector('.presenter-anim button')?.textContent === '暂停动画')

  await tab.goto(url + 'kin1-1&page=20&mode=step')
  await tab.locator('.presenter-steps').waitFor({timeout:5000})
  await tab.keyboard.press('PageDown')
  await wait(() => document.querySelector('.presenter-jump select')?.value === '20')
  await tab.keyboard.press('ArrowRight')
  await wait(() => new URLSearchParams(location.search).get('step') === '2')
  await tab.reload()
  await wait(() => document.querySelector('.presenter-jump select')?.value === '20' &&
    parseInt(document.querySelector('.presenter-steps [aria-live]')?.textContent,10) === 2)
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
const report = {}
try {
  const worker = async subset => {
    const viewport = projector ? {width:1024, height:768} :
      fullscreen ? {width:1366, height:768} : {width:1440, height:960}
    const tab = await browser.newPage({viewport, reducedMotion:'reduce'})
    const errors = []
    tab.on('pageerror',e=>errors.push(e.message))
    await tab.route('**/*',route=>{
      const url = new URL(route.request().url())
      if (url.origin !== 'https://classroom.invalid') return route.abort()
      if (url.pathname.startsWith('/api/')) return route.fulfill({json:{user:null}})
      const path = decodeURIComponent(url.pathname.slice(1))
      const base = /^(assets\/|slides\.html$)/.test(path) ? assets : resources
      const file = resolve(base,path)
      return file.startsWith(base+'/') && existsSync(file) ? route.fulfill({path:file}) : route.abort()
    })
    for (const id of subset) {
      const deck = projectLecture(id, read('weblec/'+id+'/weblec.json'))
      const pages = deck.slides.map(p=>({cover:p.heading==='封面', elements:p.elements.map(e=>({
        backdrop: e.decorative && !e.tex && !e.paras?.length, overlay:e.overlay, type:e.type
      }))}))
      await tab.goto('https://classroom.invalid/slides.html?course='+id+'&mode=step')
      await tab.locator('.presenter-steps').waitFor({timeout:8000})
      if (fullscreen) {
        await tab.keyboard.press('f')
        await tab.locator('.presenter[data-fullscreen=true]').waitFor({timeout:5000})
      }
      report[id] = await tab.evaluate(async ({pages,pairs,motion,ink,fullscreen})=>{
        const result = { pages:0, steps:0, checked:0, issues:[], exceptions:0, rows:0, animations:0, frames:0 }
        const query = sel=>document.querySelector(sel)
        const next = () => query('.presenter-steps [aria-label="下一步"]')
        const rect = el=>el.getBoundingClientRect()
        // SVG text bounds cannot tell us if a curve cuts through the text.
        // Rasterise the same frozen frame twice, at its design resolution.
        // Keep labels printed inside solid objects (magnet poles, bars, etc.)
        // separate for visual review. A narrow line crosses only part of a glyph.
        const canvas = document.createElement('canvas')
        const ctx = ink && canvas.getContext('2d',{willReadFrequently:true})
        const image = new Image()
        const xml = new XMLSerializer()
        if (ink) result.ink = { diagrams:0, labels:0, onFills:[] }
        async function checkInk(svg,scale,n,flag) {
          const frame = rect(svg)
          const w=Math.round(frame.width/scale), h=Math.round(frame.height/scale)
          if (!w || !h) return
          const labels = [...svg.querySelectorAll('text')].map(node => ({
            name:node.textContent.trim(), box:rect(node)
          })).filter(label=>label.name)
          if (!labels.length) return
          result.ink.diagrams++
          const copy = svg.cloneNode(true)
          copy.style.width=w+'px'
          copy.style.height=h+'px'
          copy.setAttribute('width',String(w))
          copy.setAttribute('height',String(h))
          copy.style.fontFamily=getComputedStyle(svg).fontFamily
          copy.style.fontSize=getComputedStyle(svg).fontSize
          // An SVG snapshot loses the external CSS of the mounted classroom.
          // Preserve computed lettering and the knockout stroke on math labels.
          const original=[...svg.querySelectorAll('text,tspan')]
          copy.querySelectorAll('text,tspan').forEach((el,i)=>{
            const css=getComputedStyle(original[i])
            for(const name of ['font-family','font-size','font-style','font-weight','text-anchor',
              'letter-spacing','stroke','stroke-width','stroke-linecap','stroke-linejoin','paint-order'])
              el.style.setProperty(name,css.getPropertyValue(name))
            if(css.stroke==='rgb(255, 255, 255)' && parseFloat(css.strokeWidth)>0)
              el.setAttribute('data-light-stroke','')
          })
          const style=document.createElementNS('http://www.w3.org/2000/svg','style')
          copy.appendChild(style)
          canvas.width=w
          canvas.height=h
          async function layer(css, paper) {
            style.textContent=css
            const url=URL.createObjectURL(new Blob([xml.serializeToString(copy)],{type:'image/svg+xml'}))
            try {
              image.src=url
              await image.decode()
              ctx.clearRect(0,0,w,h)
              if (paper) {
                ctx.fillStyle='#f8fafd'
                ctx.fillRect(0,0,w,h)
              }
              ctx.drawImage(image,0,0)
              return ctx.getImageData(0,0,w,h).data
            } finally { URL.revokeObjectURL(url) }
          }
          const text = await layer('circle,path,rect,polyline,polygon,line,ellipse,image,foreignObject,use{display:none!important} text,tspan{fill:black!important;stroke:none!important}',false)
          // Keep the actual white outline where it protects labels over curves.
          const art = await layer('text,tspan{fill:none!important} [data-light-stroke]{fill:white!important}',true)
          for (const {box,name} of labels) {
            const left=Math.max(0,Math.floor((box.left-frame.left)*w/frame.width)-1)
            const right=Math.min(w,Math.ceil((box.right-frame.left)*w/frame.width)+1)
            const top=Math.max(0,Math.floor((box.top-frame.top)*h/frame.height)-1)
            const bottom=Math.min(h,Math.ceil((box.bottom-frame.top)*h/frame.height)+1)
            let pixels=0,hit=0
            for (let y=top;y<bottom;y++) for (let x=left;x<right;x++) {
              const p=(y*w+x)*4
              if (text[p+3]<96) continue
              pixels++
              if (.25*art[p]+.53*art[p+1]+.22*art[p+2]<=204) hit++
            }
            if (!pixels) continue
            result.ink.labels++
            if (hit>.75*pixels) result.ink.onFills.push([n+1,name])
            else if (hit>=2) flag('diagram stroke through label',name,hit)
          }
        }
        const margin = (a,b) => [Math.min(a.right,b.right)-Math.max(a.left,b.left),
          Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)]
        // A click commits a React discrete update. Wait for the next task
        // before inspecting the resulting reveal, including embedded cues.
        const channel = new MessageChannel()
        function tick() {
          return new Promise(resolve=>{
            channel.port1.onmessage = resolve
            channel.port2.postMessage(null)
          })
        }
        // Point at a diagram, then open each control bar, and return to the
        // diagram. Include the animation slider and the page's specific UI.
        async function checkBars(state, issue) {
          const y = state==='top' ? 2 : state==='bottom' ? innerHeight-2 : innerHeight/2
          const view = query('.presenter-view')
          view.dispatchEvent(new PointerEvent('pointermove',{
            bubbles:true, pointerType:'mouse', clientX:innerWidth/2, clientY:y
          }))
          const head=query('.presenter-head'), tools=query('.presenter-tools')
          // React lays out the controls, then ResizeObserver fits the sheet.
          for (let i=0;i<15;i++) {
            await new Promise(requestAnimationFrame)
            const r=rect(view), s=rect(query('.presenter-sheet'))
            if (query('.presenter').dataset.controls!==state ||
              Math.abs(s.width-Math.min(r.width,r.height*16/9))>1) continue
            for (const [bar,side] of [[head,'top'],[tools,'bottom']]) {
              const visible = Number(getComputedStyle(bar).opacity)>0
              if (visible!==(side===state)) issue('toolbar visibility',side,state)
              if (!visible) continue
              const b=rect(bar)
              if ((side==='top'? b.bottom-s.top : s.bottom-b.top)>1) issue('toolbar covers slide',side)
              if (bar.scrollWidth>bar.clientWidth+1 || b.left < -1 || b.right>innerWidth+1 ||
                b.top < -1 || b.bottom>innerHeight+1) issue('toolbar outside viewport',side)
            }
            return
          }
          issue('toolbar did not settle',state)
        }
        for (const [n,p] of pages.entries()) {
          const issue = (...info) => result.issues.push([n+1,...info])
          // The live instructor edition has its own reveal order. Its text,
          // table and figure positions do not use the student element indices.
          if (query('.gt-slide')) {
            const count=Number(query('.presenter-steps [aria-live]').textContent.split('/')[1].match(/\d+/)[0])
            const items=sel=>Array.from(document.querySelectorAll(sel))
            const fits=(node,area)=> {
              const a=rect(node),b=rect(area)
              return Math.max(a.right-b.right,a.bottom-b.bottom,b.top-a.top,b.left-a.left)<1.6
            }
            const visibleControls='.gt-slide .gt-plot-controls:not([hidden]) input'
            const inspectFigure=(slide,step)=>{
              const svg=slide.querySelector('.ct-art>svg,.ct-svg>svg,.gt-moving-art svg')
              if (!svg) {
                if (slide.querySelector('.ct-figure')) issue('missing diagram',step)
                return
              }
              if (!fits(svg,slide) || rect(svg).height<25) issue('diagram outside slide',step)
              if (svg.querySelector('[d*="NaN"],[cx*="NaN"],[cy*="NaN"],[d*="Infinity"]') ||
                /NaN|Infinity/.test(slide.innerText)) issue('non-finite diagram or reading',step)
            }
            result.pages++
            for (let step=1;step<=count;step++) {
              await document.fonts.ready
              const slide=query('.gt-slide')
              result.steps++
              if (Number(slide.dataset.original || slide.dataset.page)!==n+1 ||
                Number(slide.dataset.step || slide.dataset.build)!==step) issue('incorrect reveal',step)
              if (query('.katex-error,.slide-reading,.presenter-transcript,.paper-utterance,audio,video'))
                issue('typesetting or unexpected narration',step)
              if (query('.ct-slide')) {
                if (!fits(query('.ct-copy'),query('.ct-writing'))) issue('copy overflow',step)
                if (items('.ct-stage[aria-hidden=false]').length!==step) issue('step visibility',step)
                for (const el of items('.ct-stage[aria-hidden=false] > *, .ct-head h1,.ct-opening h1,.ct-reading')) {
                  if (el.clientWidth && el.scrollWidth>el.clientWidth+3) issue('line overflow',step,el.textContent.slice(0,32))
                  if (!fits(el,slide)) issue('outside sheet',step,el.textContent.slice(0,32))
                  result.checked++
                }
              } else result.checked+=slide.querySelectorAll('p, .katex, svg').length
              inspectFigure(slide,step)
              const slider=query(visibleControls)
              if (step===count && slider && rect(slider).width) {
                result.animations++
                if (motion) {
                  const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set
                  const home=slider.value
                  const samples=Math.min(160,Math.round((slider.max-slider.min)/slider.step))
                  for(let j=0;j<=samples;j++) {
                    setter.call(slider,+slider.min+(slider.max-slider.min)*j/samples)
                    slider.dispatchEvent(new Event('input',{bubbles:true}))
                    await Promise.resolve()
                    inspectFigure(slide,step)
                    result.frames++
                  }
                  setter.call(slider,home)
                  slider.dispatchEvent(new Event('input',{bubbles:true}))
                  await tick()
                }
              }
              if (step===count && ink) {
                for (const svg of items('.ct-art>svg, .ct-svg>svg, .gt-moving-art svg')) {
                  await checkInk(svg,rect(slide).width/1920,n,issue)
                }
              }
              if (fullscreen && step===count)
                for (const state of ['top','bottom','none']) await checkBars(state,issue)
              if (step<count || n+1<pages.length) { next().click(); await tick() }
              else if (!next().disabled) issue('next step enabled on last page')
            }
            continue
          }
          const paper = query('.lecture-paper')
          // The presenter may resize when an animation toolbar appears.
          // Compare positions in the page plane, independently of that scale.
          const local = r => {
            const page = rect(paper)
            const scale = page.width/1920
            return {left:(r.left-page.left)/scale,right:(r.right-page.left)/scale,
              top:(r.top-page.top)/scale,bottom:(r.bottom-page.top)/scale}
          }
          async function checkDiagram(el, i, t = null) {
            const flag=(message,...detail)=>issue(message,i,...detail,...(t===null ? [] : [t+' s']))
            // Measure transformed text in the slide plane, including
            // subscripts drawn in smaller nested SVG text spans.
            const labels=[]
            const scale=rect(paper).width/1920
            for (const label of el.querySelectorAll('svg text,svg tspan')) {
              if (!label.textContent.trim() || +getComputedStyle(label).opacity === 0) continue
              const box=local(rect(label)), matrix=label.getScreenCTM()
              if (!matrix || box.right-box.left<1 || box.bottom-box.top<1) continue
              const size=Math.round(parseFloat(getComputedStyle(label).fontSize)*Math.hypot(matrix.c,matrix.d)/scale)
              const name=label.textContent.slice(0,32)
              if (size<20) flag('small diagram label',name,size)
              if (label.localName==='tspan') continue
              const svg=label.ownerSVGElement, frame=local(rect(svg))
              if (getComputedStyle(svg).overflow!=='visible' &&
                Math.max(frame.left-box.left,frame.top-box.top,box.right-frame.right,box.bottom-frame.bottom)>4)
                flag('clipped diagram label',name)
              for (const prev of labels) {
                const [w,h]=margin(prev.box,box)
                if (w>5 && h>5) flag('diagram labels overlap',prev.name,name)
              }
              labels.push({box,name})
            }
            if (ink) for (const svg of el.querySelectorAll('svg')) await checkInk(svg,scale,n,flag)
          }
          const frame = rect(paper)
          if (frame.left < -1 || frame.top < -1 || frame.right > innerWidth+1 || frame.bottom > innerHeight+1)
            issue('sheet outside viewport')
          if (document.documentElement.scrollWidth>innerWidth+2 || document.documentElement.scrollHeight>innerHeight+2)
            issue('viewport overflow')
          const bounds = local(frame)
          const top = paper.querySelector('.paper-running')
          const bottom = paper.querySelector('.paper-progress')
          const edge = top ? local(rect(top)).bottom : bounds.top
          const limit = bottom ? local(rect(bottom)).top : bounds.bottom
          if (+query('.presenter-jump select').value !== n) throw Error('Presenter stalled on page '+n)
          if (top && (top.scrollHeight > top.clientHeight+1 || top.scrollWidth > top.clientWidth+1))
            issue('header')
          if (p.cover && !query('.paper-feature input[type=range]')) issue('missing activity')
          if (!p.cover && !query('.paper-prompt-trigger')) issue('missing check')
          const positions = new Map()
          const count = +query('.presenter-steps span[aria-live]').innerText.match(/\d+/g)[1]
          result.pages++
          for (let step=1;step<=count;step++) {
            result.steps++
            if (+query('.presenter-steps span[aria-live]').innerText.match(/\d+/)[0] !== step)
              throw Error('Presenter stalled on step '+step+' of page '+n)
            await document.fonts.ready
            await tick()
            const nodes = [...paper.querySelectorAll('[data-elidx]')]
            if (!p.cover && !nodes.length) issue('blank',step)
            if (step===count && !p.cover && nodes.length!==p.elements.length) issue('missing element')
            const seen = []
            for (const host of nodes) {
              const i=+host.dataset.elidx, el=host.firstElementChild, data=p.elements[i]
              if (!el) { issue('empty',i); continue }
              const r=local(rect(el))
              if (positions.has(i)) {
                const prev=positions.get(i)
                if (Math.max(Math.abs(r.top-prev.top),Math.abs(r.left-prev.left))>1) issue('shift',step,i)
              } else {
                positions.set(i,r)
                result.checked++
                if (r.left < bounds.left-1 || r.right > bounds.right+1 || r.top<edge-1 || r.bottom>limit+1)
                  issue('outside',i)
                if (el.querySelector('.katex-error')) issue('math',i)
                if (el.classList.contains('paper-heading') && r.top > edge + 51) issue('late heading',i)
                for (const run of el.querySelectorAll('.paper-run,.paper-equation,.paper-cell')) {
                  const size=parseFloat(getComputedStyle(run).fontSize)
                  if (size<32) issue('small text',i,size)
                }
                for (const part of el.querySelectorAll('.paper-run .katex-html'))
                  if (part.getClientRects().length > 1) issue('broken inline formula',i)
                if (data.type === 'diagram') await checkDiagram(el,i)
                for (const cell of el.querySelectorAll('.paper-cell'))
                  if (cell.scrollWidth>cell.clientWidth+2 || cell.scrollHeight>cell.clientHeight+2) issue('table',i)
                for (const part of el.querySelectorAll('.paper-equation, .katex-html > .base')) {
                  const box=local(rect(part))
                  if (box.left<r.left-3 || box.right>r.right+3 || box.top<r.top-3 || box.bottom>r.bottom+3)
                    issue('formula bounds',i)
                }
              }
              for (const other of seen) {
                const [w,h]=margin(r,other.r)
                if (w>3 && h>3) {
                  if (data.backdrop || data.overlay || other.data.backdrop || other.data.overlay) {
                    if (step===count) result.exceptions++
                  } else if (step===count) issue('collision',other.i,i)
                }
              }
              seen.push({r,i,data})
            }
            if (step===count) for (const [a,b] of pairs[n+1] ?? []) {
              const left=positions.get(a), right=positions.get(b)
              result.rows++
              if (!left || !right || left.right>right.left || margin(left,right)[1]<=0 ||
                Math.abs((left.top+left.bottom-right.top-right.bottom)/2)>14)
                issue('misaligned row',a,b)
            }
            // Drive the actual player, including its clock and React state.
            // A fresh page begins at t=0. Scrubbing stops the animation.
            const slider=motion && step===count && query('.presenter-anim input[type=range]')
            if (slider) {
              const setValue=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set
              const hosts=nodes.filter(host=>p.elements[+host.dataset.elidx].type==='diagram')
              result.animations++
              // Start at the far end so the first input always changes the value.
              for (let t=Number(slider.max);t>=0;t-=.25) {
                setValue.call(slider,String(t))
                slider.dispatchEvent(new Event('input',{bubbles:true}))
                await tick()
                if (Math.abs(parseFloat(query('.presenter-anim output').textContent)-t)>.06)
                  issue('animation seek',t)
                for (const host of hosts) await checkDiagram(host.firstElementChild,+host.dataset.elidx,t)
                result.frames++
              }
            }
            if (fullscreen && step===count)
              for (const state of ['top','bottom','none']) await checkBars(state,issue)
            if (n < pages.length-1 || step < count) {
              next().click()
              await tick()
            }
          }
        }
        channel.port1.close()
        channel.port2.close()
        return result
      },{pages,pairs:pairedRows[id] ?? {},motion,ink,fullscreen})
      if (fullscreen) {
        await tab.keyboard.press('f')
        await tab.locator('.presenter[data-fullscreen=false]').waitFor({timeout:5000})
      }
      if (motion && id === 'rotvec') await checkPlayback(tab)
      if (errors.length) report[id].issues.push(...errors.splice(0))
      if (report[id].issues.length) console.log(id,report[id].issues.slice(0,5))
    }
  }
  await Promise.all([0,1,2].map(n=>worker(lessons.filter((_,i)=>i%3===n))))
} finally {
  await browser.close()
  mkdirSync(output,{recursive:true})
  const totals = { lessons:Object.keys(report).length, issues:0, pages:0, steps:0, checked:0, exceptions:0, rows:0, animations:0, frames:0 }
  for (const item of Object.values(report))
    for (const key of ['pages','steps','checked','issues','exceptions','rows','animations','frames']) totals[key]+=key==='issues'?item.issues.length:item[key]
  console.log(totals)
  if (ink) {
    const checks=Object.values(report).map(item=>item.ink)
    console.log('SVG samples',checks.reduce((n,c)=>n+c.diagrams,0),
      'labels',checks.reduce((n,c)=>n+c.labels,0),'on fills',checks.reduce((n,c)=>n+c.onFills.length,0))
  }
  const name = requested.length ? 'sample.json' :
    fullscreen ? projector ? 'projector-fullscreen.json' : 'fullscreen.json' :
      projector ? 'projector.json' : 'report.json'
  writeFileSync(join(output,name),JSON.stringify({totals,report},null,2)+'\n')
  if (totals.issues || totals.lessons!==lessons.length) process.exitCode=1
}
