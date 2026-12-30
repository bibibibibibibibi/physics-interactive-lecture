// Bundle the course menu, classroom, presenter and supporting material for
// file:// use. Reuse the site components and the WebLec media injection API.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'
import { bundle, figure, labBody, labCss, labScript } from './thermodynamics-media.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const id = 'td-c04-s06'
const resources = resolve(root, 'public/thermodynamics', id)
const assets = resolve(root, 'public/weblec', id)
const read = name => readFileSync(name, 'utf8')
const base64 = name => readFileSync(name).toString('base64')
const script = js => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>'
const literal = data => JSON.stringify(data).replaceAll('<', '\\u003c')

const [app] = await build({
  root, configFile: false, publicDir: false, plugins: [react()], logLevel: 'error',
  resolve: { alias: { '@': resolve(root, 'src') } },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { write: false, target: 'es2022', lib: { entry: resolve(root, 'scripts/thermodynamics-offline.tsx'),
    formats: ['iife'], name: 'Thermodynamics' } },
})
const code = app.output.find(item => item.isEntry).code
const css = app.output.find(item => item.fileName.endsWith('.css')).source
const lecture = JSON.parse(read(resolve(assets, 'weblec.json')))
const card = JSON.parse(read(resolve(root, 'public/thermodynamics/cards.json')))[id]
const media = { 'audio.mp3': 'data:audio/mpeg;base64,' + base64(resolve(assets, 'audio.mp3')) }
for (const { id: character } of lecture.characters) {
  const dir = resolve(root, 'public/poses', character)
  for (const name of readdirSync(dir).filter(name => /^pose_.*\.png$/.test(name)))
    media[character + '/' + name] = 'data:image/png;base64,' + base64(resolve(dir, name))
}

const supplement = read(resolve(resources, 'index.html')).split('<body>')[1].split('<script')[0]
const localStyles = read(resolve(root, 'public/assets/site-header.css'))
const lessonCss = read(resolve(resources, 'lesson.css'))
// The supplementary pages use KaTeX without React. Only their own styles
// are active on those pages, so the site reset cannot affect the textbook.
const katex = resolve(root, 'public/learn/vendor/katex')
const mathCss = read(resolve(katex, 'katex.min.css')).replace(/url\(fonts\/([^)]+)\.woff2\) format\("woff2"\)[^;}]*/g,
  (_, name) => 'url(data:font/woff2;base64,' + base64(resolve(katex, 'fonts/' + name + '.woff2')) + ') format("woff2")')
if (/url\(fonts\//.test(mathCss) || /url\(["']?\.\//.test(css)) throw Error('External font')

const html = `<!DOCTYPE html><html lang="zh-CN" data-native-offline><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>热力学 · 物含妙理</title></head>
<body><div id="root"></div>
${script(`
const params = new URLSearchParams(location.search)
const mode = params.get('mode')
const isLab = params.get('lab') === '${id}'
const supplement = ['read', 'guide', 'quiz'].includes(mode)
window.__WEBLEC_LESSON__ = ${literal({ id, card })}
if (!isLab && mode === 'lab') location.replace('?lab=${id}')
// Keep bookmarks made by the earlier standalone lesson.
if (!isLab && !supplement && !params.has('course') && (mode === 'slides' || mode === 'lesson' || params.has('page'))) {
  const page = Math.max(1, Math.min(${lecture.slides.length}, parseInt(params.get('page'), 10) || 1))
  location.replace('?course=${id}&' + (mode === 'slides' ? 'present=1&page=' : 'derive=') + page)
}
const style = document.createElement('style')
style.textContent = isLab ? ${literal(labCss)} : supplement ? ${literal(mathCss + lessonCss)} : ${literal(localStyles + css)}
document.head.append(style)
if (isLab) {
  document.body.className = 'lab-3d experiment-body'
  document.getElementById('root').outerHTML = ${literal(labBody)}
  const module = document.createElement('script')
  module.type = 'module'
  module.textContent = ${literal(labScript)}
  document.body.append(module)
} else if (supplement) {
  document.getElementById('root').outerHTML = ${literal(supplement)}
} else if (params.get('course') === '${id}') {
  window.__WEBLEC__ = ${literal(lecture)}
  if (!params.has('present')) window.__WEBLEC_MEDIA__ = ${literal(media)}
  const figure = ${literal(figure)}
  for (const page of window.__WEBLEC__.slides) for (const el of page.elements) {
    if (el.type !== 'html') continue
    const kind = new URL(el.src, location.href).searchParams.get('kind')
    el.srcDoc = figure.replace('<html ', '<html data-kind="' + kind + '" ')
  }
}`)}
${script('if (supplement) {\n' + read(resolve(katex, 'katex.min.js')) + '\n' + bundle(resolve(resources, 'lesson.js')) + '\n} else if (!isLab) {\n' + code + '\n}')}
</body></html>`
const file = resolve(root, '../outputs/thermodynamics-week06.html')
mkdirSync(dirname(file), { recursive: true })
writeFileSync(file, html)
console.log(file, Buffer.byteLength(html), 'bytes')
