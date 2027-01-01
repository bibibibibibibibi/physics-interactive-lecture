import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const root = fileURLToPath(new URL('../', import.meta.url))
const windows = process.platform === 'win32'
const venv = resolve(root, windows ? '../.venv/Scripts/python.exe' : '../.venv/bin/python')
const python = existsSync(venv) ? venv : windows ? 'python' : 'python3'
const specialEntry = 'weblec/courses_special.json'
// Read running times from the files actually selected for this edition.
function specialMenu(outDir){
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
    // Bookmarks to the old standalone teacher decks retain page and segment.
    writeFileSync(resolve(outDir,'weblec',entry.id,'slides-preview.html'),`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>专题 ${entry.id.slice(2)} · 授课幻灯片</title>
<script>const u=new URL(location.href);u.pathname="/slides.html";u.searchParams.set("course","${entry.id}");if(!u.searchParams.has("mode"))u.searchParams.set("mode","step");location.replace(u.href)</script></head>
<body><a href="/slides.html?course=${entry.id}&amp;mode=step">打开授课幻灯片</a></body></html>`)
  }
  writeFileSync(resolve(outDir,specialEntry), JSON.stringify(menu,null,2)+'\n')
}

// Keep preparation reports outside the HTTP root, separate for each build.
export function seriesEvidence(outDir) {
  const key = createHash('sha256').update(outDir).digest('hex').slice(0,16)
  return resolve(root,'../work/series-build',key)
}

export async function prepareSeries(outDir, {codeOnly=false, review=false}={}) {
  const evidence = review ? resolve(outDir,'../evidence') : seriesEvidence(outDir)
  const env = {...process.env, PYTHONUTF8:'1', INQUIRY_SITE_DIR:outDir, INQUIRY_EVIDENCE_DIR:evidence}
  if(!review) env.INQUIRY_AUTHOR='0'
  const run = task => execFileSync(python,['-B',resolve(root,'scripts/prepare_inquiry_'+task+'.py')],{stdio:'inherit',env})
  if(!codeOnly) {
    execFileSync(process.execPath,[resolve(root,'scripts/copy-public.mjs'),outDir],{stdio:'inherit'})
    for(const task of ['audio','figures','print'])run(task)
  }
  const {prepareCompanions}=await import('./prepare-inquiry-companions.mjs')
  prepareCompanions(outDir,evidence)
  run('pronunciation')
  specialMenu(outDir)
  if(!review) {
    // The deploy checker verifies both sides of each intentional transformation.
    const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex')
    const transformed = [specialEntry, ...Array.from({length:8},(_,i)=>'weblec/sp'+(i+1)+'/weblec.json')]
    const hashes = Object.fromEntries(transformed.map(name=>[name,{
      source:digest(resolve(root,'public',name)), output:digest(resolve(outDir,name)),
    }]))
    writeFileSync(resolve(outDir,'series-manifest.json'),JSON.stringify(hashes,null,2)+'\n')
  }
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const target=process.argv[2]
  await prepareSeries(target==='--dev' ? resolve(root,'../work/series-dev/site') : resolve(target||resolve(root,'dist')))
}
