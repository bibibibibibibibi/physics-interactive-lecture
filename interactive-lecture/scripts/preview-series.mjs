// Build both editions away from the live service and its classroom database.
import { build } from 'vite'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { prepareSeries } from './prepare-series.mjs'
import { existsSync, readFileSync } from 'node:fs'

const root = fileURLToPath(new URL('../', import.meta.url))
const outDir = resolve(root, '../work/lecture-upgrade/series/site')
const args = process.argv.slice(2)
const specialEntry = 'weblec/courses_special.json'
const required = ['index.html','slides.html',specialEntry,'thermodynamics/course.json','thermodynamics/book-practice.js','thermodynamics/book-print.js',
  'thermodynamics/book-diagram.js','labs/book-stations.js','weblec/td-c01-s04/inquiry/p11-4-figure-model.svg',
  ...[2,3,4,5,6].flatMap(n=>['weblec.json','pronunciation.wav'].map(f=>'weblec/sp'+n+'/inquiry/'+f)),
  'weblec/sp5/inquiry/p9-0-airy-curve.svg','weblec/td-c04-s06/audio.mp3']

if (args.some(s=>!['--build','--serve','--code'].includes(s))) throw Error('请使用 --build、--serve 或 --code。')
if (!args.includes('--serve')) {
  await prepareSeries(outDir, {codeOnly:args.includes('--code'), review:true})
  await build({ root, mode:'inquiry', logLevel:'warn', build:{ outDir, emptyOutDir:false, copyPublicDir:false } })
  const {writeReview}=await import('./build-inquiry-review.mjs')
  writeReview()
  console.log('独立候选已构建到', outDir)
}
if (!args.includes('--build') && !args.includes('--code')) {
  for (const p of required)
    if(!existsSync(resolve(outDir,p))) throw Error('缺少 '+p+'，请先运行 node scripts/preview-series.mjs --build')
  const corrections=JSON.parse(readFileSync(resolve(root,'scripts/inquiry-pronunciation.json')))
  const log=resolve(outDir,'../evidence/pronunciation.json')
  const takes=existsSync(log)?JSON.parse(readFileSync(log)):{}
  for(const [id,row] of Object.entries(corrections)){
    const take=takes[id]
    if(!take || JSON.stringify(take.fixes)!==JSON.stringify(row.fixes) || take.recording!==row.recording ||
      !existsSync(resolve(outDir,'weblec',take.file))) throw Error(id+' 校音更新，请先运行 node scripts/preview-series.mjs --build')
  }
  process.env.CLASSROOM_SITE_DIR = outDir
  process.env.CLASSROOM_HOST = '127.0.0.1'
  process.env.CLASSROOM_PORT = process.env.INQUIRY_PORT || '8793'
  const port=Number(process.env.CLASSROOM_PORT)
  if(!Number.isSafeInteger(port) || port<1 || port>65535 || String(port)!==process.env.CLASSROOM_PORT)
    throw Error('请指定 1 至 65535 之间的本机端口。')
  process.env.CLASSROOM_DB = ':memory:'
  const origin = 'http://127.0.0.1:'+process.env.CLASSROOM_PORT
  console.log('热学　'+origin+'/?menu=thermodynamics&chapter=1\n教学节段专题　'+origin+'/?menu=special')
  await import('../server/main.mjs')
}
