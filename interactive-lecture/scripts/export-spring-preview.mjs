// Private local review only. Run manually with the directory containing the
// approved 9-1 weblec.json and audio.mp3. Nothing is added to public/ or dist/.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = process.argv[2]
assert(source, 'Pass the local 9-1 recording directory as the first argument.')
const read = name => readFileSync(name, 'utf8')
const speaker = JSON.parse(read(resolve(source, 'weblec.json')))
assert.equal(speaker.studio?.length, 16)
assert.equal(speaker.studio.flatMap(p => p.blocks).length, 86)
assert.equal(speaker.slides?.length, 16)
assert(speaker.subtitles?.length && speaker.duration > 0)
const audio = readFileSync(resolve(source, 'audio.mp3')).toString('base64')
const material = JSON.parse(read(resolve(root, 'public/weblec/shm/weblec.json')))
const card = JSON.parse(read(resolve(root, 'public/learn/lesson-cards.json'))).shm
const entry = resolve(root, 'scripts/harmonic-preview.entry.tsx')
const [result] = await build({
  root, configFile: false, publicDir: false, logLevel: 'error',
  resolve: { alias: { '@': resolve(root, 'src') } }, esbuild: { jsx: 'automatic' },
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_LECTURE_ASK': 'false' },
  plugins: [{
    name: 'private-harmonic-class',
    resolveId(name) { if (name === entry) return entry },
    load(name) {
      if (name === entry) return `
        import {createRoot} from 'react-dom/client'
        import {useEffect} from 'react'
        import '../src/index.css'
        import Home from '../src/pages/Home'
        import SlidesOnly from '../src/pages/SlidesOnly'
        function Lesson() {
          useEffect(() => {
            const brand = document.querySelector('a.site-brand')
            if (brand) {
              brand.href = '?course=shm&studio=1&derive=1'
              brand.setAttribute('aria-label', '从头播放简谐振动')
            }
          }, [])
          return new URLSearchParams(location.search).has('present') ? <SlidesOnly /> : <Home />
        }
        createRoot(document.getElementById('root')).render(<Lesson />)`
    },
  }],
  build: {
    write: false, target: 'es2022', lib: { entry, formats: ['es'] },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const bundle = result.output.find(f => f.isEntry)
const css = result.output.find(f => f.fileName.endsWith('.css')).source
assert.equal(bundle.imports.length + bundle.dynamicImports.length, 0)
assert(css.includes('.hs-studio') && css.includes('.ct-slide'))
const data = obj => JSON.stringify(obj).replace(/</g, '\\u003c')
const html = [
  '<!doctype html><html lang="zh-CN" data-native-offline data-spring-preview><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1">',
  '<link rel="icon" href="data:,"><title>9-1 简谐振动 · AI 配音试听</title>',
  '<style>', css, read(resolve(root, 'public/assets/site-header.css')), '</style></head><body><div id="root"></div>',
  '<script>window.__WEBLEC_LESSON__=' + data({id:'shm',card}) + ';',
  'if(new URLSearchParams(location.search).has("present")){window.__WEBLEC__=' + data(material) + '}else{',
  'window.__WEBLEC__=' + data(speaker) + ';',
  'window.__WEBLEC_MEDIA__={"audio.mp3":"data:audio/mpeg;base64,' + audio + '"}}<\/script>',
  '<script type="module">', bundle.code.replace(/<\/script/gi, '<\\/script'), '</script></body></html>',
].join('\n')
const dest = resolve(root, '../outputs/narration-preview')
mkdirSync(dest, { recursive:true })
// Keep re-recording cues, spoken text and a standard caption track with the
// private preview. The separate semester projection never reads these files.
const time = seconds => new Date(Math.round(seconds * 1000)).toISOString().slice(11,23)
const mmss = seconds => time(seconds).slice(3,8)
const reading = [
  '物含妙理　｜　9-1　简谐振动',
  '教师跟读稿　　16 页　·　86 段　·　' + mmss(speaker.duration),
  '',
  '本稿对应 shm-interactive.html 中的 AI 合成讲解。录音时只读正文，标题和时间用于定位。',
  '每段开头有页码和段号。分段补录时保留编号，便于重新对齐动画、公式和字幕。',
  '讲稿中的 2π 读作「二派」，π/2 读作「二分之派」。',
]
const captions = ['WEBVTT','','NOTE','物含妙理 9-1 · 本机 AI 合成讲解。','']
let index = 0, at = 0
for (const page of speaker.studio) {
  reading.push('', '────────────────────────────────', '第 ' + page.id + ' 页　' + page.title, '')
  for (const block of page.blocks) {
    assert.equal(block.first,index)
    assert(block.count > 0 && block.end > block.start)
    const lines = speaker.subtitles.slice(index,index + block.count)
    for (const line of lines) {
      assert.equal(line.slide,page.id)
      assert(line.text && line.end > line.start && line.start >= at && line.end <= speaker.duration, block.key)
      assert(line.start >= block.start && line.end <= block.end,block.key)
      captions.push(time(line.start) + ' --> ' + time(line.end),line.text,'')
      at=line.end
    }
    index += block.count
    reading.push(block.key + '　' + block.title + '　　' + mmss(block.start) + '–' + mmss(block.end),
      lines.map(line=>line.text).join(''),'')
  }
}
assert.equal(index,speaker.subtitles.length)
writeFileSync(resolve(dest,'shm-reading.txt'),reading.join('\n'),{mode:0o600})
writeFileSync(resolve(dest,'shm.vtt'),captions.join('\n'),{mode:0o600})
const name = resolve(dest, 'shm-interactive.html')
writeFileSync(name, html, { mode:0o600 })
console.log(name, Buffer.byteLength(html), 'bytes')
