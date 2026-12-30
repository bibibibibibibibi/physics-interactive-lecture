// Mirror the University Physics collection in lecture_factory/export_slides.py.
// Store each deck once and load only the selected lesson into the common presenter.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { build } from 'vite'
import { buildSync } from 'esbuild'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { root, sample } from './thermodynamics-source.mjs'
import { figure, labBody, labCss, labScript } from './thermodynamics-media.mjs'

const read = file => readFileSync(resolve(root, file), 'utf8')
const json = file => JSON.parse(read(file))
const safe = value => JSON.stringify(value).replaceAll('<', '\\u003c')
const code = js => js.replace(/<\/script/ig, '<\\/script')
const { menu, periods, labs } = json('src/lib/thermodynamics-units.json')
const cards = json('public/thermodynamics/cards.json')
assert.ok(cards[sample].prediction)
const directory = [], data = []
const units = {}
for (const { id, c, count, lab } of menu) {
  const deck = json('public/weblec/' + id + '/weblec.json')
  assert.equal(deck.slides.length, count)
  assert(labs.some(item => item.id === lab))
  units[id] = lab
  const media = {}
  for (const el of deck.slides.flatMap(p => p.elements)) {
    if (el.type === 'img') {
      assert.match(el.src, /^[\w-]+\.svg$/)
      media[el.src] = 'data:image/svg+xml;base64,' +
        Buffer.from(read('public/weblec/' + id + '/' + el.src)).toString('base64')
    }
    if (el.type === 'html') {
      if (id === sample) assert.match(el.src, /^figure.html\?kind=\w+$/)
      else if (el.src.includes('embed=slide')) {
        const target = '../../labs/experiment-3d.html?lab=' + lab + '&embed=slide'
        const alternate = courseExperiments.find(e=>e.id===lab)?.stations?.some(([,key])=>key && el.src===target+'&setup='+key)
        assert.ok(el.src===target || alternate,el.src)
      }
      else assert.equal(el.src, '../../?thermal-plot=' + id)
    }
  }
  const [,number,title] = deck.title.match(/^(\d+-\d+)\s+(.+)$/)
  directory.push({ id, number, title, chapter: deck.footer, goal: cards[id].goal, pages: count })
  assert.equal(Number(number.split('-')[0]), c)
  data.push(`<script id="lesson-${id}" type="application/json">${safe({deck,media,lesson:{id,card:cards[id]}})}</script>`)
}

// Quantitative plots in the last frames use the actual React component,
// including dragging, the two readings and the live difference column.
const plot = buildSync({
  stdin: {
    contents: `import { createRoot } from 'react-dom/client'
      import ThermalPlot from './src/components/lecture/ThermalPlot'
      createRoot(document.getElementById('root')).render(<ThermalPlot id={document.documentElement.dataset.unit}/>)`,
    loader: 'tsx', resolveDir: root,
  },
  jsx: 'automatic', minify: true, bundle: true, write: false, target: 'es2022',
  alias: { '@': resolve(root, 'src') }, loader: { '.css': 'empty' },
  define: { 'process.env.NODE_ENV': '"production"' },
}).outputFiles[0].text
const plotPage = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0;border-width:0;border-style:solid}
  table{border-collapse:collapse;text-indent:0}button,input{font:inherit;color:inherit}button{cursor:pointer}
  ${read('src/components/lecture/exploration-plot.css')}
  ${read('src/components/lecture/thermal-plot.css')}
</style></head><body><div id="root"></div><script>${code(plot)}</script></body></html>`
const labPage = `<!doctype html><html lang="zh-CN" data-native-offline><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><style>${labCss}</style></head>
<body class="lab-3d experiment-body">${labBody}<script type="module">${code(labScript)}</script></body></html>`

const app = await build({ root, configFile:resolve(root,'vite.slides.config.ts'),
  logLevel:'error', build:{write:false} })
const entry = app.output.find(item => item.isEntry)
const css = app.output.find(item => item.fileName.endsWith('.css')).source
assert.equal(entry.imports.length + entry.dynamicImports.length, 0, 'Expected a standalone presenter')
assert.ok(entry.code.includes('__WEBLEC_LABS__'))
const weeks = Array.from({ length: 16 }, (_, i) => ({ week:i+1, periods:periods.filter(p => p.week===i+1) }))
const boot = `
const directory=window.__WEBLEC_DIRECTORY__=${safe(directory)}
const params=new URLSearchParams(location.search)
const labPage=${safe(labPage)}
const items=${safe(labs)}
const selected=directory.find(e => e.id===params.get('course'))
if (selected) {
  const item=JSON.parse(document.getElementById('lesson-'+selected.id).textContent)
  window.__WEBLEC__=item.deck
  window.__WEBLEC_LESSON__=item.lesson
  window.__WEBLEC_MEDIA__=item.media
  const back=new URLSearchParams()
  for(const k of ['mode','q','chapter']) if(params.has(k)) back.set(k,params.get(k))
  window.__WEBLEC_HOME__={href:'?'+back+'#'+selected.id,label:'放映目录'}
  const figure=${safe(figure)}
  const plotPage=${safe(plotPage)}
  for(const p of item.deck.slides) for(const el of p.elements) {
    if(el.type!=='html') continue
    const query=new URLSearchParams(el.src.split('?')[1])
    const kind=query.get('kind')
    const lab=items.find(l=>l.id===query.get('lab'))
    if(lab){
      const station=query.get('setup')
      const setup=station && /^[a-z]+$/.test(station)?'data-instrument-setup="'+station+'" ':''
      el.srcDoc=labPage.replace('<html ', '<html data-slide-instrument="'+lab.id+'" '+setup)
      continue
    }
    el.srcDoc=kind?figure.replace('<html ', '<html data-kind="'+kind+'" '):
      plotPage.replace('<html ', '<html data-unit="'+selected.id+'" ')
  }
}
window.__WEBLEC_LABS__={items,units:${safe(units)},weeks:${safe(weeks)},open(id,page){
  const item=items.find(lab=>lab.id===id)
  if(!item||document.querySelector('dialog[open]'))return
  const popup=document.createElement('dialog')
  popup.className='td-offline-lab'
  popup.setAttribute('aria-label',item.title)
  const frame=document.createElement('iframe')
  frame.title=item.title
  const show=key=>{
    const source=Number.isSafeInteger(page)&&page>0?' data-instrument-page="'+page+'"':''
    const setup=typeof key==='string'&&/^[a-z]+$/.test(key)?' data-instrument-setup="'+key+'"':''
    frame.srcdoc=labPage.replace('<html ', '<html data-presenter-lab="'+item.id+'"'+source+setup+' ')
  }
  show()
  popup.append(frame)
  const leave=e=>{
    if(e.source!==frame.contentWindow)return
    if(e.data==='close-thermodynamics-lab')popup.close()
    if(e.data?.type==='thermodynamics-setup')show(e.data.setup)
  }
  window.addEventListener('message',leave)
  popup.addEventListener('close',()=>{
    window.removeEventListener('message',leave)
    popup.remove()
  },{once:true})
  ;(document.fullscreenElement||document.body).append(popup)
  popup.showModal()
  frame.focus()
}}
`
const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,"><title>热力学 · 离线放映</title>
<style>${css}
.td-offline-lab{margin:0;padding:0;max-width:none;max-height:none;border:none;width:100%;height:100%;background:white}
.td-offline-lab iframe{display:block;border:0;width:100%;height:100%}
</style></head><body><div id="root"></div>
${data.join('\n')}
<script type="module">${code(boot)}</script>
<script type="module">${code(entry.code)}</script></body></html>`
const file = resolve(root,'../outputs/thermodynamics-slides.html')
mkdirSync(dirname(file),{recursive:true})
writeFileSync(file,html)
console.log(file, directory.length, 'lessons,', directory.reduce((a,l)=>a+l.pages,0),'slides,',labs.length,'instruments,',Buffer.byteLength(html),'bytes')

// Only a deliberately prepared local build advertises the downloadable copy.
if(process.argv.includes('--install')) {
  const location=resolve(root,'dist/thermodynamics')
  const index=resolve(location,'index.html')
  const page=readFileSync(index,'utf8')
  assert(page.includes('<html lang="zh-CN"'))
  writeFileSync(resolve(location,'thermodynamics-slides.html'),html)
  if(!page.includes('data-thermal-slides'))writeFileSync(index,page.replace('<html lang="zh-CN"','<html lang="zh-CN" data-thermal-slides'))
}
