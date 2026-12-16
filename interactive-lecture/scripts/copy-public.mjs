// 把 public/ 复制进 dist/，替代 Vite 内置的 copyPublicDir（已在 vite.config.ts 中关闭）。
//
// 为什么要绕开：public/learn/textbook 是一个被系统进程持有句柄的残留目录
// （拒绝访问、无法删除、无法改名），Vite 内置 copyDir 扫描到它就 EPERM 中断。
// 教材章节只复制公开教学内容，旧作业答案保留在作者源文件中。
// 该僵尸目录将来被释放删除后，本脚本行为不变（filter 找不到它，无害）。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPublicChapter } from './public-chapters.mjs'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const PUBLIC = path.join(ROOT, 'public')
const DIST = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'dist')

const chapters = path.join('learn', 'data', 'chapters')
const SKIP = new Set([path.join(PUBLIC, 'learn', 'textbook'), path.join(PUBLIC, chapters)].map(dir => dir.toLowerCase()))

let copied = 0
fs.cpSync(PUBLIC, DIST, {
  recursive: true,
  force: true,
  filter: (src) => {
    if (SKIP.has(path.resolve(src).toLowerCase())) return false
    copied += 1
    return true
  },
})
// Overwrite older builds in place, including copies made before homework was private.
fs.mkdirSync(path.join(DIST, chapters), { recursive: true })
for (const name of fs.readdirSync(path.join(PUBLIC, chapters))) {
  if (!/^ch\d+\.json$/.test(name)) continue
  const bytes = readPublicChapter(path.join(PUBLIC, chapters, name))
  fs.writeFileSync(path.join(DIST, chapters, name), bytes)
  copied += 1
}
console.log(`[copy-public] ${copied} public entries copied`)
