import { useLayoutEffect, useRef, type ReactNode, type ComponentProps, type PointerEvent } from 'react'
import { Atom, SlidersHorizontal, RotateCcw, MessagesSquare, Presentation } from 'lucide-react'
import { MathText } from './harmonic/SpringParts'
import type { WebLec } from '@/lib/weblec'
import { isSpringFile, isSpringPreview, type GaussBoard } from './harmonic/preview'
import { type Model, clamp, num } from './teaching/figures/kit'
import styles from './gauss/layout.css?raw'
import './harmonic/studio.css'

interface Passage {
  key:string; title:string; step:number; start:number; end:number; first:number; count:number
}
interface Page { id:number; title:string; blocks:Passage[] }

function at<T extends {start:number}>(parts:T[],t:number) {
  let j=parts.length-1
  while(j>0 && parts[j].start>t+.000001)j--
  return j
}
const heading=(n:number)=>String(n).padStart(2,'0')
export interface StudioCard {
  heading: string
  paragraphs: string[]
  equation: string
  revealAt?: number
}

export interface IllustratedLesson {
  course: string
  title: string
  cards: Map<string, StudioCard>
  steps: number[][]
  questions: NonNullable<GaussBoard['studyPrompts']>
  modelAt: (index: number) => Model
  animated: (key: string, z: number, progress: number) => [ReactNode, string]
  readout: (index: number, value: number) => string
  labLabel: (index: number) => string
  labTitle: (index: number) => string
}

function atGrid(d: Model, x: number) {
  return clamp(+(d.min+Math.round((x-d.min)/d.step)*d.step).toPrecision(10),d.min,d.max)
}

// The transport, caption, controls and classroom link must behave identically
// across narrated lessons. Only the physical models and the script differ.
export function illustratedBoard(material: WebLec, spec: IllustratedLesson): GaussBoard {
  const { course, title, cards, steps, questions, animated, modelAt, readout, labLabel, labTitle } = spec
  const pages=(material as WebLec&{studio:Page[]}).studio
  if (!pages || pages.length!==steps.length || pages.some((p,i)=>p.blocks.length!==steps[i].length || p.blocks.some((b,j)=>!cards.has(b.key)||steps[i][j]!==b.step))) throw Error(course + ' recording and illustrated scenes do not match')
  const stopsFor=(i:number)=>pages[i]?.blocks.map(b=>b.start)??[]
  const stepStart=(page:number,step:number)=>stopsFor(page-1)[step-1]
  const outlineTitle=(i:number)=>pages[i]?.title
  const part=(i:number,t:number)=>{
    const blocks=pages[i].blocks
    return at(blocks,t)
  }

  function LectureHeader({index,time,question,outline,openHelp,expanded,helpRef}:ComponentProps<GaussBoard['LectureHeader']>){
    const j=part(index,time),cur=pages[index].blocks[j]
    const url=(isSpringFile?'?present=1&':'/slides.html?')+'course='+encodeURIComponent(course)+'&mode=step'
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
    function set(v:number) { if(!locked) change({index,value:atGrid(d,v),sign:1}) }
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
          <SlidersHorizontal size={16}/><span>{labLabel(index)}</span></button>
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
    const elapsed=clamp((time-cues[0].start)/(cues[cues.length-1].end-cues[0].start),0,1)
    const d=modelAt(i)
    const caption=time>=cue.start && time<cue.end?cue.text:''
    const [image,legend]=manual
      ? [d.draw!(manual.value,d,4),readout(i,manual.value)]
      : animated(b.key,z,elapsed)
    const eq=manual?d.reading?.(manual.value,4)??readout(i,manual.value):card.equation
    function visit(e:PointerEvent<SVGSVGElement>) {
      const mat=e.currentTarget.getScreenCTM()
      if(!manual||!adjust||!mat)return
      const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(mat.inverse())
      const value=d.drag?.([q.x,q.y],manual.value)??(d.min+(q.x-65)/590*(d.max-d.min))
      adjust({index:i,value:atGrid(d,value),sign:1})
    }
    return <div className="hs-studio" data-course={course} data-card={b.key} data-lab={!!manual} data-cc={show&&!manual} role="group" aria-label={pg.title}>
      <div className="hs-band"><Atom/><strong>{title}</strong><span>AI 配音</span><b>{heading(pg.id)} / {pages.length}</b></div>
      <div className="hs-body">
        <div className="hs-lesson" key={manual?'lab':b.key}>
          <div className="hs-kicker">{manual?'自主探究':b.title}</div>
          <h2><MathText text={manual?labTitle(i):card.heading}/></h2>
          {manual?<p>{d.model}</p>:card.paragraphs.map((ln,k)=><p key={k}><MathText text={ln}/></p>)}
          <div className="hs-eq" style={{visibility: !manual && z < (card.revealAt ?? 0) ? 'hidden' : 'visible'}} data-formula={eq.startsWith('$')}><MathText text={eq}/></div>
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
    ...questions[i][j],start:b.start,
  })))
  return {sheetHeight:2972.16,studyPrompts,stepStart,stopsFor,outlineTitle,LiveBoard,Sections,LectureHeader}
}
