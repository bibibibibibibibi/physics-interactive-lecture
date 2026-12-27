import { useLayoutEffect, useRef, type ComponentProps, type PointerEvent } from 'react'
import { Atom, SlidersHorizontal, RotateCcw, MessagesSquare, Presentation } from 'lucide-react'
import { MathText } from './SpringParts'
import type { WebLec } from '@/lib/weblec'
import { isSpringFile, isSpringPreview, type GaussBoard } from './preview'
import { clamp, num } from '../teaching/figures/kit'
import { animated, controls, modelAt } from './scenes'
import { springReveals } from './links'
import { springPrompts } from './discussion'
import raw from './cards.txt?raw'
import styles from '../gauss/layout.css?raw'
import './studio.css'

interface Passage {
  key:string; title:string; step:number; start:number; end:number; first:number; count:number
}
interface Page { id:number; title:string; blocks:Passage[] }

const cards = new Map(raw.trim().split(/\r?\n/).map(line=>{
  const [heading,body,...equation]=line.split('|')
  const key=heading.slice(0,5)
  const paragraphs=body.split(/\/(?=(?:[^$]*\$[^$]*\$)*[^$]*$)/g)
  return [key,{heading:heading.slice(6),paragraphs,equation:equation.join('|')}]
}))

function at<T extends {start:number}>(parts:T[],t:number) {
  let j=parts.length-1
  while(j>0 && parts[j].start>t+.000001)j--
  return j
}
const heading=(n:number)=>String(n).padStart(2,'0')
const tabs = ['看同一位置的速度','改变三倍频分量的振幅','拖动小球，观察位移','比较速度和合力','比较力和位移',
  '从同一位置向两侧出发','沿曲线移动切线','同一时刻，三个物理量','只改变振幅','移动起点，比较两端状态',
  '试着改变振幅','改变每分钟的次数','比较振翅的快慢','沿圆周转动相位角','初速度反向会怎样？','把第一次过零当作起点']

function readout(i:number,v:number) {
  const d=modelAt(i)
  const text=['t','A₂/A₁','t','t','x','|φ|','t','t','A','起点 t','A','心跳','频率','Φ','v₀','t'][i]
  const unit=[' s','',' s',' s',' cm','°',' s','',' cm',' s',' cm',' 次/分',' Hz','°',' cm/s',' s'][i]
  return text+' = '+(d.format?.(v)??num(v,5))+unit
}
function atGrid(i:number,x:number) {
  const d=modelAt(i)
  return clamp(+(d.min+Math.round((x-d.min)/d.step)*d.step).toPrecision(10),d.min,d.max)
}

export function harmonicBoard(material:WebLec):GaussBoard {
  const pages=(material as WebLec&{studio:Page[]}).studio
  if (!pages || pages.length!==16 || pages.some((p,i)=>p.blocks.length!==springReveals[i].length || p.blocks.some((b,j)=>!cards.has(b.key)||springReveals[i][j]!==b.step))) throw Error('9-1 recording and illustrated scenes do not match')
  const stopsFor=(i:number)=>pages[i]?.blocks.map(b=>b.start)??[]
  const stepStart=(page:number,step:number)=>stopsFor(page-1)[step-1]
  const outlineTitle=(i:number)=>pages[i]?.title
  const part=(i:number,t:number)=>{
    const blocks=pages[i].blocks
    return at(blocks,t)
  }

  function LectureHeader({index,time,question,outline,openHelp,expanded,helpRef}:ComponentProps<GaussBoard['LectureHeader']>){
    const j=part(index,time),cur=pages[index].blocks[j]
    const url=(isSpringFile?'?present=1&':'/slides.html?')+'course=shm&mode=step'
      +(isSpringPreview?'&studio=1':'')+'&page='+(index+1)+'&step='+cur.step+'&fromBlock='+(j+1)+'&at='+time.toFixed(3)
    return <div className="live-head">
      <style>{styles}</style>
      <div className="live-head-left">{outline}<span>{outlineTitle(index)}</span></div>
      <div className="live-head-right">
        {question}
        <button ref={helpRef} className="live-help" type="button" aria-pressed={expanded} onClick={openHelp}>
          <MessagesSquare size={17}/><span>字幕与答疑</span>
        </button>
        <a href={url} title="在教师幻灯片查看这一步"><Presentation size={18}/><span>幻灯片</span></a>
      </div>
    </div>
  }

  function Sections({index,time,locked,seek,change,manual}:ComponentProps<GaussBoard['Sections']>){
    const j=part(index,time),p=pages[index]
    const rail=useRef<HTMLDivElement>(null)
    const input=useRef<HTMLInputElement>(null)
    const toggle=useRef<HTMLButtonElement>(null)
    const opened=useRef(false)
    const d=modelAt(index),current=manual?.value??d.start
    const presets=d.presets??[d.min,d.start,d.max].filter((x,i,arr)=>arr.indexOf(x)===i).map(v=>[v,num(v,3)] as [number,string])
    function set(v:number) { if(!locked) change({index,value:atGrid(index,v),sign:1}) }
    useLayoutEffect(()=>{
      const el=rail.current, button=el?.querySelector<HTMLButtonElement>('[aria-current="step"]')
      if(el&&button) {
        const a=el.getBoundingClientRect(),b=button.getBoundingClientRect()
        if(b.x<a.x||b.right>a.right) el.scrollLeft+=b.x-a.x-10
      }
      if (manual&&!opened.current){
        input.current?.focus({preventScroll:true})
        input.current?.closest('.live-parameters')?.scrollIntoView({block:'nearest'})
      }else if(!manual&&opened.current)toggle.current?.focus({preventScroll:true})
      opened.current=!!manual
    },[manual,j,index])
    return <div className="live-section">
      <nav className="live-nav" hidden={!!manual} aria-label="本页讲解分段">
        <span className="live-nav-label">本页</span>
        <select className="live-jump" aria-label="本页讲解分段" value={j} disabled={locked}
          onChange={e=>{seek(p.blocks[+e.target.value].start+.003);e.currentTarget.blur()}}>
          {p.blocks.map((b,k)=><option value={k} key={b.key}>{k+1} / {p.blocks.length}&emsp;{b.title}</option>)}
        </select>
        <div className="live-rail" ref={rail}>{p.blocks.map((b,k)=><button type="button" data-part={b.key}
          key={b.key} aria-current={j===k?'step':undefined} disabled={locked} onClick={()=>seek(b.start+.003)}>{b.title}</button>)}</div>
        <button type="button" ref={toggle} className="live-lab" aria-expanded={!!manual} disabled={locked} onClick={()=>set(d.start)}>
          <SlidersHorizontal size={16}/><span>{controls[index][1]}</span></button>
      </nav>
      {manual&&<div className="live-parameters" role="group" aria-label="自主探究"
        onKeyDown={e=>{if(e.key==='Escape')change(null)}}>
        <input ref={input} type="range" min={d.min} max={d.max} step={d.step} value={current} aria-label={d.x}
          aria-valuetext={readout(index,current)} onChange={e=>set(e.currentTarget.valueAsNumber)}/>
        <output>{readout(index,current)}</output>
        <div className="live-presets">{presets.map(([x,txt])=><button key={x} type="button" aria-pressed={current===x}
          onClick={()=>set(x)}>{txt}</button>)}</div>
        <button type="button" className="live-return" onClick={()=>change(null)}><RotateCcw size={16}/>回到讲解</button>
      </div>}
    </div>
  }

  function LiveBoard({pageIndex:i,time,show,manual,ask,adjust}:ComponentProps<GaussBoard['LiveBoard']>){
    const pg=pages[i],b=pg.blocks[part(i,time)],card=cards.get(b.key)!
    const cues=material.subtitles.slice(b.first,b.first+b.count)
    const j=at(cues,time)
    const cue=cues[j],z=j+clamp((time-cue.start)/Math.max(cue.end-cue.start,.01),0,1)
    const d=modelAt(i)
    const caption=time>=cue.start && time<cue.end?cue.text:''
    const [image,legend]=manual
      ? [d.draw!(manual.value,d,4),readout(i,manual.value)]
      : animated(b.key,z)
    const eq=manual?d.reading?.(manual.value,4)??readout(i,manual.value):card.equation
    function visit(e:PointerEvent<SVGSVGElement>) {
      const mat=e.currentTarget.getScreenCTM()
      if(!manual||!adjust||!mat)return
      const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(mat.inverse())
      const value=d.drag?.([q.x,q.y],manual.value)??(d.min+(q.x-65)/590*(d.max-d.min))
      adjust({index:i,value:atGrid(i,value),sign:1})
    }
    return <div className="hs-studio" data-card={b.key} data-lab={!!manual} data-cc={show&&!manual} role="group" aria-label={pg.title}>
      <div className="hs-band"><Atom/><strong>9-1&emsp;简谐振动</strong><span>AI 配音</span><b>{heading(pg.id)} / 16</b></div>
      <div className="hs-body">
        <div className="hs-lesson" key={manual?'lab':b.key}>
          <div className="hs-kicker">{manual?'自主探究':b.title}</div>
          <h2><MathText text={manual?tabs[i]:card.heading}/></h2>
          {manual?<p>{d.model}</p>:card.paragraphs.map((ln,k)=><p key={k}><MathText text={ln}/></p>)}
          <div className="hs-eq" data-formula={eq.startsWith('$')}><MathText text={eq}/></div>
        </div>
        <figure>
          <svg role="img" aria-label={legend} viewBox="0 0 720 502"
            onPointerDown={e=>{if(!manual||!adjust||e.button!==0||!e.isPrimary)return;e.currentTarget.setPointerCapture(e.pointerId);visit(e)}}
            onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))visit(e)}}>
            {image}
          </svg>
          <figcaption>{legend}</figcaption>
        </figure>
      </div>
      {show&&!manual&&<div className="hs-caption">
        {caption&&<button type="button" onClick={ask} title="就这一句提问">{caption}</button>}
      </div>}
    </div>
  }
  const studyPrompts=pages.map((p,i)=>p.blocks.map((b,j)=>({
    ...springPrompts[i][j],start:b.start,
  })))
  return {sheetHeight:2972.16,studyPrompts,stepStart,stopsFor,outlineTitle,LiveBoard,Sections,LectureHeader}
}
