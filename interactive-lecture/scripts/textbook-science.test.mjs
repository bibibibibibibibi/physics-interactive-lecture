import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import katex from '../public/vendor/katex/katex.mjs'
import { inquiryFor } from '../public/learn/js/textbook-exploration.js'
import { energyAt, fluxAt, walking } from '../public/learn/js/inquiry-models.js'

const read = file => readFileSync(new URL(file,import.meta.url),'utf8')
const book = file => JSON.parse(read('../public/learn/'+file+'.json'))
const index = book('reading/index')
const log = read('../../docs/textbook-science.md')
const sections = log.split(/^### /m).slice(1)

// Count occurrences, including inline math in table cells, captions and solutions.
// Delimiters follow the textbook renderer. Check these before HTML tokenization.
function checkMath(value, where, key) {
  if (typeof value === 'string') {
    const typeset = (tex, displayMode) => {
      if (key !== 'latex') assert.doesNotMatch(tex,/<[A-Za-z]/,where+' HTML tag in '+tex)
      assert.doesNotThrow(() => katex.renderToString(tex,{
        displayMode, output:'mathml', trust:false, strict:'error', throwOnError:true
      }),where+' '+tex)
    }
    if (key === 'latex') {
      typeset(value,true)
      return 1
    }
    let count=0
    const left = value.replace(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g,
      (_,a,b,c,d) => {
        typeset(a||b||c||d,!!(a||c))
        count++
        return ''
      })
    assert.doesNotMatch(left,/\$|\\(?:\(|\[|frac|times|sum|sin|alpha|lambda|omega|nu\b|mathbf|mathit|mathrm)/,where)
    return count
  }
  if (!value || typeof value !== 'object') return 0
  return Object.entries(value).reduce((sum,[k,v]) => sum+checkMath(v,where+'.'+k,k),0)
}

test('review ledger covers every textbook section, mathematical expression and worked solution', () => {
  let slot=0
  const total=Array(7).fill(0)
  const changed=[]
  for (const [ch,chapter] of Object.entries(index)) {
    const blocks=book('data/chapters/'+ch).blocks
    const groups=new Map()
    let current
    for (const block of blocks) {
      if (block.type==='section') {
        assert(!groups.has(block.number))
        current=[]
        groups.set(block.number,current)
      }
      if (current && block.type!=='homework') current.push(block)
    }
    assert.deepEqual([...groups.keys()],chapter.sections.map(item=>item.sec))
    const counts=Array(7).fill(0)
    for (const {sec,title} of chapter.sections) {
      const record=sections[slot++]
      const slug=sec.replace('.','-')
      const file='../public/learn/reading/'+ch+'/'+slug+'.json'
      const raw=read(file)
      const slice=JSON.parse(raw)
      const source=groups.get(sec)
      assert.equal(slice.sec,sec)
      assert.equal(slice.secTitle,title)
      // Asset URLs are rewritten at build time. All other teaching content must survive.
      const canonical=blocks=>JSON.parse(JSON.stringify(blocks)
        .replaceAll('/learn/assets/','assets/').replaceAll('/labs/','assets/interactives/'))
      assert.deepEqual(canonical(slice.blocks),canonical(source),sec+' stale reading file, run build-textbook')
      const math=checkMath(source,sec)
      const formulas=source.filter(b=>b.type==='formula').length
      const ratios=slice.figureRatios ?? []
      assert.equal(ratios.length,source.filter(b=>b.type==='figure').length,sec)
      assert(ratios.every(x=>Number.isFinite(x) && x>0),sec+' missing figure dimensions')
      const examples=source.filter(b=>b.type==='example')
      let steps=0
      assert(record.startsWith('['+slug+'　'+title+'](http://127.0.0.1:8787/learn/textbook.html?ch='+ch+'&sec='+sec+')'),sec)
      for (const label of ['物理核对','自学修订','配套导学']) assert(record.includes('**'+label+'**　'),sec)
      const answers=Array.from(record.matchAll(/^- \*\*例 (\d+)\*\*　(.+)$/gm))
      assert.equal(answers.length,examples.length,sec)
      for (const [i,e] of examples.entries()) {
        assert.equal(+answers[i][1],i+1,sec)
        assert(e.problem.trim() && e.solution_steps.length && e.solution_steps.every(s=>s.trim()),sec)
        steps+=e.solution_steps.length
      }
      const status=record.match(/^(复查|补审) · 数学表达 (\d+) 处 · 独立公式块 (\d+) 个 · 教材例题 (\d+) 道 · 解题步骤 (\d+) 步 · 修订 (\d+) 块/m)
      assert(status && +status[6]>0,sec)
      assert.deepEqual(status.slice(2,6).map(Number),[math,formulas,examples.length,steps],sec)
      const digest=createHash('sha256').update(raw).digest('hex').slice(0,16)
      if (!record.includes('<!-- review '+sec+' '+digest+' -->')) changed.push([sec,digest])
      const values=[1,Number(status[1]==='补审'),math,formulas,examples.length,steps,+status[6]]
      values.forEach((v,i)=>{counts[i]+=v;total[i]+=v})
    }
    assert(log.includes('](#chapter-'+ch+') | '+counts.join(' | ')+' |'),ch)
  }
  assert.equal(slot,135)
  assert.equal(sections.length,slot)
  assert.equal(total[1],95)
  assert(log.includes('| **合计** | '+total.join(' | ')+' |'))
  assert.deepEqual(changed,[],'Review changed sections and update docs/textbook-science.md after checking the new content')
})

function near(x,y,eps=1e-8) {
  assert.ok(Math.abs(x-y)<=eps,JSON.stringify({x,y,eps}))
}

test('sign, symmetry and energy checks for the three model sections', () => {
  const turn=walking(6)
  near(turn.velocity,0)
  near(turn.speed,3)
  near(fluxAt(0).net,fluxAt(1.95).net)
  near(fluxAt(3).net,0)
  assert.equal(fluxAt(2),null)
  const {u,qa,qb,a,b}=energyAt(450)
  near(u,467.7,0.1)
  near(Math.abs(a-b),0.25*8.314462618*150*Math.log(1.5),0.001)
  near(qa-a,qb-b)
})

test('spectra, probabilities and the numerical tables agree with the stated models', async () => {
  const f=async sec=>(await inquiryFor(sec)).fn
  const wien=(await f('15.1'))(6000)
  near(wien,483,0.1)
  const z=4.96511423
  near(5*(1-Math.exp(-z)),z)
  const shift=await f('15.3')
  near(shift(0),0)
  near(shift(180),2*shift(90))
  near(1239.842*(1/.100-1/(.100+shift(90)/1000)),294,1)
  const threshold=await f('15.5')
  near(threshold(9.8),.5)
  const well=await f('15.8'), radial=await f('15.9')
  // Midpoint quadrature. The hydrogen graph stops at six Bohr radii.
  let integral=0, mass=0
  for (let i=0;i<12000;i++) {
    const x=(i+.5)/12000
    integral+=well(x)/12000
    mass+=6*radial(6*x)/12000
  }
  near(integral,1)
  near(mass+85*Math.exp(-12),1)
  const nano=book('reading/ch15/15-15').blocks.find(b=>b.type==='table')
  const fraction=await f('15.15')
  for (const [D,N,percent] of nano.rows) {
    assert.equal(+N,Math.round(60*Math.PI*D**3/6))
    const expected=100*(1-((D-.6)/D)**3)
    near(expected,parseFloat(percent),.051)
    near(fraction(D/2),expected)
  }
})
