import { createServer } from 'node:http'
import { createReadStream, readFileSync, realpathSync, statSync } from 'node:fs'
import { extname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPublicChapter } from '../scripts/public-chapters.mjs'
import { addTeacher, createApi } from './api.mjs'
import { openStore } from './store.mjs'
import { createTutor, topics } from './tutor.mjs'
import { additionalAssignmentGroups, loadExerciseBank, loadLessons } from './lessons.mjs'

const app = fileURLToPath(new URL('../', import.meta.url))
const root = resolve(app, '..')
const env = process.env
const host = env.CLASSROOM_HOST || '127.0.0.1'
const port = Number(env.CLASSROOM_PORT || 8787)
const publicOrigin = env.CLASSROOM_PUBLIC_ORIGIN?.trim() || undefined
const secureCookies = Boolean(publicOrigin?.startsWith('https://'))
if (publicOrigin && new URL(publicOrigin).origin !== publicOrigin) throw new Error('CLASSROOM_PUBLIC_ORIGIN 必须是完整来源，末尾不带斜杠。')
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('CLASSROOM_PORT 无效。')

const database = env.CLASSROOM_DB || resolve(root, 'work/classroom/classroom.sqlite')
const db = openStore(database === ':memory:' ? database : resolve(database))
if (process.argv[2] === 'add-teacher') {
  await addTeacher(db, {
    username: env.CLASSROOM_TEACHER_USERNAME || 'teacher',
    name: env.CLASSROOM_TEACHER_NAME,
    password: env.CLASSROOM_TEACHER_PASSWORD,
  })
  console.log('教师账号可登录。已有同名教师时会继续使用原密码。')
  db.close()
} else {
  const siteDir = resolve(env.CLASSROOM_SITE_DIR || resolve(app, 'dist'))
  try {
    statSync(resolve(siteDir, 'index.html'))
    statSync(resolve(siteDir, 'classroom/index.html'))
  } catch {
    throw new Error('找不到网站构建，请在 interactive-lecture 中运行 npm run build，再启动教学服务。')
  }
  const site = realpathSync(siteDir)
  const chapterData = JSON.parse(readFileSync(resolve(site, 'learn/reading/index.json'), 'utf8'))
  const chapters = Object.entries(chapterData).map(([id, data]) => ({
    id, title: data.title, sections: (data.sections ?? []).map(section => ({ id: String(section.sec), title: section.title })),
  }))
  const library = JSON.parse(readFileSync(resolve(app, 'server/exercises.json'), 'utf8'))
  const lessons = loadLessons(site, app, library.documents)
  library.bank = loadExerciseBank(app, lessons)
  const handleApi = await createApi({
    db, chapters, topics, library, tutor: createTutor(env), secureCookies, publicOrigin,
    lessons, additionalAssignmentGroups,
    bankSolutions: JSON.parse(readFileSync(resolve(app, 'server/exercise-solutions.json'), 'utf8')),
    courseworkSolutions: JSON.parse(readFileSync(resolve(app, 'server/coursework-solutions.json'), 'utf8')),
    scanRoot: resolve(env.CLASSROOM_SCAN_DIR || resolve(root, '习题')),
    bankMediaRoot: resolve(app, 'server/exercise-media'),
  })

  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'same-origin')
    res.setHeader('X-Frame-Options', 'SAMEORIGIN')
    if (!req.url?.startsWith('/') || req.url.startsWith('//')) {
      res.writeHead(400).end()
      return
    }
    const url = new URL(req.url, 'http://localhost')
    if (url.pathname === '/api/classroom' || url.pathname.startsWith('/api/classroom/')) {
      await handleApi(req, res, url.pathname)
      return
    }
    if (url.pathname.startsWith('/api/')) {
      res.writeHead(404).end()
      return
    }
    sendSite(site, req, res, url)
  })
  server.requestTimeout = 120_000
  server.headersTimeout = 15_000
  server.listen(port, host, () => {
    const urlHost = host.includes(':') ? '[' + host + ']' : host
    console.log(`物理课堂 http://${urlHost}:${server.address().port}/`)
  })
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => db.close()))
  }
}

function sendSite(site, req, res, url) {
  const types = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
    '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
    '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4',
    '.wav': 'audio/wav', '.vtt': 'text/vtt; charset=utf-8', '.pdf': 'application/pdf',
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  let filepath
  let stat
  let chapter
  try {
    const pathname = decodeURIComponent(url.pathname)
    if (pathname.split('/').some(part => part.startsWith('.')) || pathname.includes('\\')) throw new Error()
    filepath = realpathSync(resolve(site, '.' + pathname))
    stat = statSync(filepath)
    if (stat.isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(308, { Location: url.pathname + '/' + url.search }).end()
        return
      }
      filepath = realpathSync(resolve(filepath, 'index.html'))
      stat = statSync(filepath)
    }
    const rel = relative(site, filepath)
    if (rel === '..' || rel.startsWith('..' + sep) || !stat.isFile()) throw new Error()
    if (rel.toLowerCase().split(sep).slice(0, 3).join('/') === 'learn/data/chapters') {
      if (!/^ch\d+\.json$/i.test(rel.split(sep).slice(3).join('/'))) throw new Error()
      chapter = readPublicChapter(filepath)
    }
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('页面或文件不存在。')
    return
  }

  const headers = {
    'Content-Type': types[extname(filepath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'Accept-Ranges': 'bytes',
  }
  const range = req.headers.range
  let start = 0
  const size = chapter?.length ?? stat.size
  let end = size - 1
  if (range) {
    const match = range.match(/^bytes=(\d*)-(\d*)$/)
    if (match?.[1]) {
      start = Number(match[1])
      end = match[2] ? Math.min(Number(match[2]), end) : end
    } else if (match?.[2]) {
      start = Math.max(size - Number(match[2]), 0)
    }
    if (!match || (!match[1] && !match[2]) || start > end) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` }).end()
      return
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`
  }
  headers['Content-Length'] = end - start + 1
  if (filepath.startsWith(resolve(site, 'classroom') + sep)) {
    headers['Content-Security-Policy'] = "default-src 'self'; img-src 'self' blob:; frame-ancestors 'self'; object-src 'none'; form-action 'self'; base-uri 'none'"
  }
  res.writeHead(range ? 206 : 200, headers)
  if (req.method === 'HEAD' || size === 0) {
    res.end()
  } else {
    if (chapter) {
      res.end(chapter.subarray(start, end + 1))
      return
    }
    const stream = createReadStream(filepath, { start, end })
    res.once('close', () => stream.destroy())
    stream.on('error', error => res.destroy(error)).pipe(res)
  }
}
