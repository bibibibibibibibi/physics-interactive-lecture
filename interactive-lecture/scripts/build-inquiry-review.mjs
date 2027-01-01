// Local-only teacher copy. It is a sibling of the served site, so student
// routes cannot expose the notes, alternate recordings or transcript index.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import katex from 'katex'
import { lessons, practice, previewRoot, previewData, prepare, recordedLine } from './inquiry-test-kit.mjs'

const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const read=file=>readFileSync(resolve(previewRoot,file))
const template=new URL('inquiry-review.html',import.meta.url)
const here=fileURLToPath(import.meta.url)

// Keep the teacher prompts readable in a local file with no fonts or network.
// Only KaTeX-generated MathML is interpreted as markup in the review page.
function notation(s) {
  const pieces=s.split('$')
  assert.ok(pieces.length%2===1,s)
  return pieces.map((v,i)=>i%2===0?v:{math:katex.renderToString(v,{
    output:'mathml',throwOnError:true,trust:false,
  })})
}

function entry(id,log,root){
  const raw=previewData(id)
  const {lesson,name,number,recording}=prepare(id,raw)
  const separate=/^sp[2-6]$/.test(id)
  const folder='weblec/'+id+'/'+(separate?'inquiry/':'')
  const source=folder+(log?.flac?'pronunciation.wav':separate?'audio.wav':'audio.mp3')
  const audio=recording.inquiryTake?folder+'pronunciation.wav':source
  const original=read(source)
  assert.ok(original.length,id)
  assert.equal(log?.pcm,recording.inquiryTake,id+' 校音版与讲稿不一致')
  if(log){
    assert.equal('weblec/'+log.file,audio,id)
    if(!log.flac)assert.equal(sha(original),log.recording,id+' 回听底本已变')
    // prepare_inquiry_pronunciation.py emits uncompressed mono s16 WAV.
    const wave=read(audio)
    assert.equal(wave.toString('ascii',36,40),'data')
    assert.equal(wave.length,44+log.samples*2)
    assert.equal(sha(wave.subarray(44)),log.pcm,id+' 预览音轨已变')
  }
  const fixes=log?.fixes??[]
  const sentences=recording.subtitles.map((s,i)=>{
    const page=s.slide, slide=recording.slides[page-1]
    const old=raw.subtitles[i].text
    const caption=recordedLine(id,page,s.text)
    assert.ok(slide&&caption.endsWith(s.text)&&s.start<s.end,id+' 第 '+(i+1)+' 句')
    const edits=fixes.filter(f=>f.cue===i+1).map(f=>{
      const [a,b]=f.target
      assert.ok(f.page===page&&s.start-.14<=a&&a<b&&b<=s.end+.14,id+' 校音位置 '+(i+1))
      return {term:f.term,read:f.reading,a,b}
    })
    return {n:i+1,page,head:slide.heading??'',a:s.start,b:s.end,p:slide.t_start,
      text:s.text,old:old!==s.text?old:'',explain:caption.slice(0,-s.text.length),edits}
  })
  assert.equal(sentences.flatMap(s=>s.edits).length,fixes.length,id+' 校音句号超出范围')
  const teacher=root+'slides.html?course='+id+'&mode=step'
  const exit=recording.slides.at(-1).interactions.at(-1).q
  const {setup,question}=practice[id]
  return {id,name,no:number,source:'site/'+source,audio:'site/'+audio,
    given:notation(lesson.given),question:notation(lesson.predict.question),do:notation(lesson.action),
    exit:notation(exit),watch:notation(lesson.watch),fallback:notation(lesson.fallback),
    independent:notation(setup+' '+question),
    slides:recording.slides.length,urls:{student:root+'?course='+id,teacher,short:teacher+'&segment=1'},
    seconds:recording.duration,anchors:lesson.pages,edits:fixes.length,sentences}
}

export function writeReview(){
  const port=process.env.INQUIRY_PORT||'8793'
  assert.ok(/^[1-9]\d{0,4}$/.test(port)&&Number(port)<=65535,'请指定有效端口')
  const root='http://127.0.0.1:'+port+'/'
  const log=JSON.parse(read('../evidence/pronunciation.json'))
  const plan=JSON.parse(readFileSync(new URL('inquiry-pronunciation.json',import.meta.url)))
  assert.deepEqual(Object.keys(log).sort(),Object.keys(plan).sort())
  for(const [id,item] of Object.entries(plan)){
    assert.ok(Object.hasOwn(lessons,id))
    assert.equal(item.recording,log[id].recording,id)
    assert.deepEqual(item.fixes,log[id].fixes,id)
  }
  const ids=Object.keys(lessons).sort((a,b)=>Number(a.startsWith('sp'))-Number(b.startsWith('sp'))||a.localeCompare(b))
  const shelf=ids.map(id=>entry(id,log[id],root))
  const tracks=shelf.map(c=>log[c.id]?.pcm??sha(read('../'+c.source)))
  const hash=sha(JSON.stringify([sha(read('index.html')),shelf,tracks])).slice(0,12)
  const data=JSON.stringify({root,hash,shelf})
    .replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029')
  const html=readFileSync(template,'utf8').replaceAll('http://127.0.0.1:8793/',root)
  assert.equal(html.split('/*DATA*/').length,2)
  const output=resolve(previewRoot,'../teacher-review.html')
  writeFileSync(output,html.replace('/*DATA*/',()=>data))
  console.log('教师备课与回听',shelf.length,'讲，',shelf.flatMap(c=>c.sentences).length,'句。',output)
}

if(resolve(process.argv[1]??'')===here)writeReview()
