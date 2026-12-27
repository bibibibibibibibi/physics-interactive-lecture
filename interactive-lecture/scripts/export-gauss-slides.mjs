// From interactive-lecture run: node scripts/export-gauss-slides.mjs
// Only the lecturer's board and the 5-3 activity card are embedded. This does
// not package a voice track, a student timeline, login state or classroom data.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { build } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const id = 'kin5-3'
const card = JSON.parse(readFileSync(resolve(root, 'public/learn/lesson-cards.json'), 'utf8'))[id]
assert.ok(card?.options?.[card.correct])
const result = await build({
  root, configFile: resolve(root, 'vite.slides.config.ts'), logLevel: 'error', build: { write: false },
})
const entry = result.output.find(item => item.isEntry)
const css = result.output.find(item => item.fileName.endsWith('.css')).source
assert.equal(entry.imports.length + entry.dynamicImports.length, 0)
assert.ok(entry.code.includes('data-gauss-classroom') && css.includes('.gt-slide'))
assert.doesNotMatch(css, /url\(\s*['"]?(?!data:|#|['"])[^)'"]+\.(?:woff2?|ttf)/i)
const data = JSON.stringify({ id, card }).replace(/</g, '\\u003c')
const code = entry.code.replace(/<\/script/gi, '<\\/script')
const html = [
  '<!doctype html><html lang="zh-CN" data-gauss-classroom><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1">',
  '<link rel="icon" href="data:,"><title>5-3 电场强度通量与高斯定理 · 授课幻灯片</title>',
  '<style>', css, '</style></head><body><div id="root"></div>',
  '<script>window.__WEBLEC_LESSON__=' + data + '</script>',
  '<script type="module">', code, '</script></body></html>',
].join('\n')
const directory = resolve(root, '../outputs')
mkdirSync(directory, { recursive: true })
const destination = resolve(directory, 'gauss-teaching.html')
writeFileSync(destination, html)
console.log(destination, Buffer.byteLength(html), 'bytes')
