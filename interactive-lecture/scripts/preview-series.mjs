// Build both editions away from the live service and its classroom database.
import { build } from 'vite'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const root = fileURLToPath(new URL('../', import.meta.url))
const outDir = resolve(root, '../work/lecture-upgrade/series/site')
const windows = process.platform === 'win32'
const venv = resolve(root, windows ? '../.venv/Scripts/python.exe' : '../.venv/bin/python')
const python = existsSync(venv) ? venv : windows ? 'python' : 'python3'
const pythonOptions = {stdio:'inherit', env:{...process.env, PYTHONUTF8:'1'}}
const args = process.argv.slice(2)
const specialEntry = 'weblec/courses_special.json'
const required = ['index.html','slides.html',specialEntry,'thermodynamics/course.json','thermodynamics/book-practice.js','thermodynamics/book-print.js',
  'thermodynamics/book-diagram.js','labs/book-stations.js','weblec/td-c01-s04/inquiry/p11-4-figure-model.svg',
  ...[2,3,4,5,6].flatMap(n=>['weblec.json','pronunciation.wav'].map(f=>'weblec/sp'+n+'/inquiry/'+f)),
  'weblec/sp5/inquiry/p9-0-airy-curve.svg','weblec/td-c04-s06/audio.mp3']

// Read running times from the files actually selected for this edition.
// The local navigation is independent of the former public review status.
function specialMenu(){
  const focus=['比较收臂前后的转速与动能','用磁通量的变化判断感应电流','调节阻尼，比较共振峰',
    '移动探头，判断波节两侧的相位','让一个像的中心落到另一个像的第一暗环上',
    '改变缝数，测量主峰的宽度','用等面积条件确定共存压强','由光子能量变化反推散射角']
  const menu=JSON.parse(readFileSync(resolve(root,'public',specialEntry)))
  if(menu.length!==8||new Set(menu.map(c=>c.id)).size!==8)throw Error('请复核专题目录')
  for(const entry of menu) {
    if(!/^sp[1-8]$/.test(entry.id))throw Error('请核对专题讲号')
    const folder=/^sp[2-6]$/.test(entry.id)?'inquiry':''
    const {slides,duration}=JSON.parse(readFileSync(resolve(outDir,'weblec',entry.id,folder,'weblec.json')))
    const seconds=Math.floor(duration)
    entry.desc='专题 · '+slides.length+' 页 · '+Math.floor(seconds/60)+' 分 '+seconds%60+' 秒 · '+focus[Number(entry.id.slice(2))-1]
    entry.slidesUrl='/slides.html?course='+entry.id+'&mode=step'
  }
  writeFileSync(resolve(outDir,specialEntry), JSON.stringify(menu,null,2)+'\n')
}
if (args.some(s=>!['--build','--serve','--code'].includes(s))) throw Error('请使用 --build、--serve 或 --code。')
if (!args.includes('--serve')) {
  if (!args.includes('--code')) {
    execFileSync(process.execPath,[resolve(root,'scripts/copy-public.mjs'),outDir],{stdio:'inherit'})
    for (const task of ['audio','figures','print']) {
      execFileSync(python,['-B',resolve(root,'scripts/prepare_inquiry_'+task+'.py')],pythonOptions)
    }
  }
  const {prepareCompanions}=await import('./prepare-inquiry-companions.mjs')
  prepareCompanions(outDir)
  execFileSync(python,['-B',resolve(root,'scripts/prepare_inquiry_pronunciation.py')],pythonOptions)
  specialMenu()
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
