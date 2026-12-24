import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { inquiryFor, plot } from '../public/learn/js/textbook-exploration.js'

const asset = name => new URL('../public/learn/' + name, import.meta.url)
const read = name => readFileSync(asset(name),'utf8')
const source = name => readFileSync(new URL('../../docs/textbook-figures/'+name,import.meta.url),'utf8')
const ledger = source('review.md')
const index = JSON.parse(read('reading/index.json'))

test('each textbook image has a reviewed placement, a readable label and unchanged bytes',()=>{
  const records = ledger.split(/^### /m).slice(1)
  let section = 0, images = 0, media = 0
  for (const [ch,{sections}] of Object.entries(index)) {
    for (const {sec,title} of sections) {
      const entry = records[section++]
      const slug = sec.replace('.','-')
      assert(entry.startsWith('['+slug+'　'+title+']'),sec)
      assert(entry.includes('**探究图**　'),sec)
      const {blocks} = JSON.parse(read('reading/'+ch+'/'+slug+'.json'))
      const markers = [...entry.matchAll(/<!-- figure ([\d.]+@\d+) ([a-f0-9]{16}) -->/g)]
      let n = 0
      for (const b of blocks) {
        if (['interactive-3d','animation','simulation','embed'].includes(b.type)) {
          assert(entry.includes('**'+b.title+'**'),sec+' '+b.title)
          media++
        }
        if (b.type==='figure') assert.ok(b.caption.trim(),b.src)
        const raw = JSON.stringify(b).replaceAll('\\"','"')
        for (const tag of raw.matchAll(/<img\b[^>]*>/gi)) {
          assert.match(tag[0],/\balt=['"][^'"]+['"]/,sec)
        }
        for (const m of raw.matchAll(/\/learn\/(assets\/images\/[^"'\\<>\s]+?\.(?:svg|png|jpe?g|webp))/g)) {
          const bytes = readFileSync(asset(m[1]))
          const hash = createHash('sha256').update(bytes).digest('hex').slice(0,16)
          const record = markers[n++]
          assert.ok(record,sec+' '+m[1])
          assert.equal(record[1],sec+'@'+n)
          assert.equal(record[2],hash,'Review the changed image before updating the record for '+m[1])
          assert(entry.includes('/'+encodeURI(m[1])+')'),m[1])
          if (m[1].endsWith('.svg')) {
            const svg = bytes.toString('utf8')
            const box = svg.match(/\bviewBox\s*=\s*["']([^"']+)["']/)
            assert.ok(box,m[1])
            const [,,w,h] = box[1].split(/[\s,]+/).map(Number)
            assert(w>0 && h>0,m[1])
            assert.doesNotMatch(svg,/<script\b|<image\b[^>]*\bhref\s*=\s*['"]https?:/i,m[1])
          }
        }
      }
      assert.equal(n,markers.length,sec)
      images+=n
    }
  }
  assert.equal(section,135)
  assert.equal(records.length,section)
  assert.equal(images,610)
  assert.equal(media,26)
})

const close = (a,b,delta=1e-5)=>assert(Math.abs(a-b)<delta,a+' vs '+b)
function points(name) {
  const data=source(name+'.tex').split('coordinates').at(-1).split('};')[0]
  const result=[...data.matchAll(/\(([-\d.]+),([-\d.]+)\)/g)].map(m=>[+m[1],+m[2]])
  assert(result.length>100,name)
  return result
}

test('Debye diagram samples match the heat capacity integral, not a metal-specific fit',()=>{
  // Independent midpoint integration in the variable z = hν/(kT).
  for (const [t,c] of points('ch13/lattice-heat-capacity')) {
    if (!t) {assert.equal(c,0);continue}
    const dz=1/(t*3000)
    let integral=0
    for(let i=0;i<3000;i++){
      const z=(i+0.5)*dz, q=Math.exp(-z)
      integral+=z**4*q/(1-q)**2*dz
    }
    close(c,9*t**3*integral,2e-6)
  }
})

test('tunneling plot is matched at both interfaces and the diode plot crosses zero',()=>{
  const wave=points('ch15/matched-transmission')
  for (const [x,y] of wave){
    const u=x/10, a=1.5
    const exact=u<0 ? Math.cosh(a)*Math.cos(u)-Math.sinh(a)*Math.sin(u)
      : u<a ? Math.cosh(a-u) : Math.cos(u-a)
    close(y/5,exact,1.1e-6)
  }
  const curve=points('ch15/diode-rectification')
  assert(curve.some(([x,y])=>x===0 && y===0))
  for(const [x,y] of curve) close(y/6,Math.expm1(x/13),1e-6)
})

test('every selectable inquiry value has a finite marker and the wave minima land on zero',async()=>{
  for (const {sections} of Object.values(index)) for (const {sec} of sections) {
    const m=await inquiryFor(sec)
    const render=m.render || plot(m)
    const [lo,hi,step]=m.range
    for(let i=0;i<=Math.round((hi-lo)/step);i++){
      const x=+(lo+step*i).toPrecision(12)
      const {svg}=render(x)
      assert.doesNotMatch(svg,/NaN|Infinity|undefined/,sec+' at '+x)
    }
  }
  const model=await inquiryFor('10.4')
  const {svg}=plot(model)(-.25)
  assert.match(svg,/class="tick" style="text-anchor:end">0<\/text>/)
  for(const x of [-.25,.75]) close(model.fn(x),0)
})

// Exercise the actual readouts without a DOM or a timer. Geometry is checked separately in a browser.
function simulator(name) {
  const nodes = new Map()
  const get = id=>{
    if(!nodes.has(id)) nodes.set(id,{addEventListener(k,fn){this[k]=fn}})
    return nodes.get(id)
  }
  const canvas=get('canvas')
  canvas.style={}
  canvas.getContext=()=>new Proxy({}, {get:(o,k)=>o[k]??(()=>{})})
  const scope={window:{},document:{createElement:()=>canvas,getElementById:get}}
  runInNewContext(read('js/sims/'+name+'.js'),scope)
  scope.window.Sims[name].init({canvasHost:{appendChild(){}},panelHost:{querySelector:key=>get(key.slice(1))}})
  return {get,set(id,x){const el=get(id);el.value=x;el.input({target:el})}}
}

test('photoelectric threshold and relativistic readouts agree with the graph ranges',()=>{
  const pe=simulator('pe-lab')
  pe.get('pe-m-pt').click()
  assert.match(pe.get('pe-u0').textContent,/无光电子/)
  pe.set('pe-nu',20)
  assert.match(pe.get('pe-u0').textContent,/1\.92 V/)
  const relat=simulator('relat-lab')
  relat.set('rl-beta',.99)
  assert.match(relat.get('rl-gamma').textContent,/7\.09/)
  assert.match(relat.get('rl-l').textContent,/0\.141/)
  const gas=simulator('pv-diagram')
  close(parseFloat(gas.get('pv-ta').textContent),600/8.314,0.051)
  close(parseFloat(gas.get('pv-w').textContent),600*Math.log(3.2/1.5),0.051)
})
