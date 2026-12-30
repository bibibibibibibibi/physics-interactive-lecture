import { useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import { MathText } from '../harmonic/SpringParts'
import { readings, setting, snap, type Lesson } from './model'
import type { Course } from './pages'
import { exitHints, exitQuestion, referenceCaption } from './context'
import { Instrument, Picture } from './Instrument'
import { comparison, discussions, recall, referenceValue, teachingCase } from './projection-plan'
import './projection.css'
import speakerStyle from './projection.css?raw'

// A value and its unit should share a line, even on a portrait projector.
// Leave the source and everything inside KaTeX untouched.
function BoardText({text}:{text:string}){
  const line=text.split('$').map((part,i)=>i%2?part:part.replace(/(\d) (?=[A-Za-zμΩ°℃%])/g,'$1\u00a0')).join('$')
  return <MathText text={line}/>
}

function demoKeys(e:KeyboardEvent<HTMLDialogElement>){
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const key=e.key.toLowerCase()
  if(key!=='r'&&key!=='m')return
  e.preventDefault()
  e.stopPropagation()
  if(!e.repeat)e.currentTarget.querySelector<HTMLButtonElement>(key==='r'?'[data-motion-reset]':'[data-motion-toggle]')?.click()
}

function Records({lesson,hidden=false}:{lesson:Lesson;hidden?:boolean}) {
  const {lab}=lesson
  return <table className="iq-results" data-wait={hidden}><thead><tr><th>{lab.input[0]}</th>
    {lab.outputs.map(([name])=><th key={name}>{name}</th>)}</tr></thead><tbody>
    {lab.stops.slice(1).map(x=><tr key={x}><td>{setting(lab,x)}</td>
      {readings(lab,x).map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table>
}

// Measure the whole blackboard including unrevealed rows. The equation a
// teacher circled on the previous step must not move on the next one.
function useBoardLayout() {
  const ref=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const root=ref.current
    if(!root)return
    const text=root.querySelector('section')!
    const head=root.parentElement!.querySelector('h1')!
    const eqs=[...text.querySelectorAll<HTMLElement>('.iq-equation')]
    const arrange=()=>{
      if(!root.isConnected || !text.clientWidth)return
      const tall=!!root.closest('.paper-tall')
      const pad=getComputedStyle(root)
      const limit=root.clientHeight-parseFloat(pad.paddingTop)-parseFloat(pad.paddingBottom)
      const rows=limit-parseFloat(pad.rowGap)
      const pictureOnly=!!root.querySelector('.iq-cover')
      const available=tall ? (pictureOnly ? Math.min(1560,rows-1390) : Math.min(1320,rows/2.35)) : limit
      head.style.removeProperty('font-size')
      if(head.scrollWidth>head.clientWidth+2)
        head.style.fontSize=Math.floor(parseFloat(getComputedStyle(head).fontSize)*(head.clientWidth-6)/head.scrollWidth)+'px'
      const fit=(n:number)=>{
        text.style.fontSize=n+'px'
        for(const box of eqs) {
          box.style.removeProperty('font-size')
          if(box.scrollWidth>box.clientWidth)
            box.style.fontSize=parseFloat(getComputedStyle(box).fontSize)*(box.clientWidth-5)/box.scrollWidth+'px'
        }
        return text.offsetHeight<=available && text.scrollWidth<=text.clientWidth+1
      }
      let high=tall?78:43, low=tall?48:30
      if(!fit(high)){
        while(low<high) {
          const n=Math.ceil((low+high)/2)
          if(fit(n))low=n
          else high=n-1
        }
        fit(low)
      }
      // The same rows (including hidden work) are measured on each step.
      // Give unused space to the diagram up to the full width of the sheet.
      if(tall){
        const wanted=pictureOnly?1430:1990
        const writing=Math.min(available, Math.max(text.offsetHeight+66,rows-wanted))
        root.style.setProperty('--iq-writing-height',Math.floor(writing)+'px')
      } else root.style.removeProperty('--iq-writing-height')
    }
    arrange()
    const obs=new ResizeObserver(arrange)
    obs.observe(root)
    document.fonts.ready.then(arrange)
    return ()=>obs.disconnect()
  },[])
  return ref
}
export function Segment({course, phase, build, target, blocked}:{
  course:Course; phase:number; build:number; target:HTMLElement|null; blocked:boolean
}){
  const {lesson}=course
  const {predict,transfer,lab,proof,given,action}=lesson
  const [manual,adjust]=useState<number|null>(null)
  const enlarged=useRef<HTMLDialogElement>(null)
  const [reading,setReading]=useState(false)
  const [reset,resetMotion]=useState(0)
  const reference=referenceValue(course,phase,build)
  const v=manual??reference
  const test=phase===0?predict:transfer
  const conditions=phase===0?given:phase===3?recall[course.id]:phase>=4?exitQuestion(course.id,''):''
  const check=phase===5?comparison(course.id,build):undefined
  const [instruction,...values]=check??['']
  function select(value:number|null){
    adjust(value)
    resetMotion(n=>n+1)
  }
  const [title]=teachingCase(course,phase)
  const layout=useBoardLayout()
  const hasInstrument=phase!==0 && phase!==4
  return <div className="iq-paper iq-segment" data-mode="teacher" data-phase={phase} data-stage={build}>
    <header className="iq-band"><h1>{title}</h1><span>{course.number}</span>
      {hasInstrument&&<button className="iq-project-lab iq-plot-open" type="button" aria-haspopup="dialog" disabled={blocked}
        onClick={()=>{setReading(true);enlarged.current?.showModal()}}>放大图</button>}
      <b>0{phase+1}</b>
    </header>
    <div className="iq-scene" ref={layout}>
      <section>
        {(phase===0||phase===4) && <>
          {conditions && <p><BoardText text={conditions}/></p>}
          <h2><BoardText text={test.question}/></h2>
          <ol data-wait={build<2}>{test.options.map((o,i)=><li key={o}><b>{'ABC'[i]}</b><BoardText text={o}/></li>)}</ol>
        </>}
        {phase===1 && <><h2>{lesson.topic}</h2><p><BoardText text={action}/></p><Records lesson={lesson} hidden={build<2}/></>}
        {phase===2 && <>
          {proof.map(([label,eq],i)=><div className="iq-derivation" key={label} data-current={i+1===build} data-wait={i>=build}>
            <p>{label}</p>
            <div className="iq-equation"><MathText text={'$\\displaystyle '+eq+'$'}/></div>
          </div>)}
          <div className="iq-board-note">
            {proof.map(([label,,argument],i)=><p key={label} data-wait={i+1!==build}><BoardText text={argument}/></p>)}
          </div>
        </>}
        {phase===3 && <><p className="iq-given"><BoardText text={conditions}/></p>
          <h2><BoardText text={predict.question}/></h2><Records lesson={lesson}/>
          <p className="iq-conclusion" data-wait={build<2}><BoardText text={predict.reasons[predict.answer]}/></p></>}
        {phase===5 && <>{conditions && <p><BoardText text={conditions}/></p>}
          <h2><BoardText text={transfer.question}/></h2>
          <div className="iq-board-note">
            <p data-wait={build!==1}><b>先想一想&emsp;</b><BoardText text={exitHints[course.id]}/></p>
            <p className="iq-conclusion" data-wait={build<2}><BoardText text={discussions[course.id][1]}/></p>
          </div></>}
      </section>
      {!hasInstrument?<figure className="iq-cover">
        <Picture lab={lab} value={lab.stops[0]} reveal={false} caption={lesson.topic}/>
        <figcaption>{phase===4?<><b>原图&emsp;</b><BoardText text={referenceCaption[course.id]}/><br/></>:'初始条件　'}
          {lab.input[0]} {setting(lab,lab.stops[0])}</figcaption>
      </figure>:<Instrument key={reset+'-'+Number(blocked||reading)} lab={lab} value={v} onChange={adjust} disabled={blocked||reading} target={target}>
        {phase===5&&<figcaption className="iq-reference"><b>原图&emsp;</b><BoardText text={referenceCaption[course.id]}/></figcaption>}
      </Instrument>}
    </div>
    {hasInstrument&&createPortal(<dialog className="iq-lab iq-plot-focus" ref={enlarged} aria-label={lesson.topic}
      onClose={()=>setReading(false)} onKeyDown={demoKeys} onClick={e=>e.stopPropagation()}>
      <header><strong>{lesson.topic}</strong><button type="button" className="iq-exit" onClick={()=>enlarged.current?.close()}><X/>返回板书</button></header>
      {reading&&<Instrument lab={lab} value={v} onChange={adjust}>
        {phase===5&&<figcaption className="iq-reference"><b>原图&emsp;</b><BoardText text={referenceCaption[course.id]}/></figcaption>}
      </Instrument>}
    </dialog>,document.body)}
    {target && hasInstrument && createPortal(<>
      <style>{speakerStyle}</style>
      <div className="iq-speaker-readouts" aria-label="当前图示读数">
        {readings(lab,v).map((value,i)=><span key={i}>{lab.outputs[i][0]}<strong>{value}</strong></span>)}
      </div>
      {instruction && <div className="iq-verify">
        <p>作答后核验{'　'}{instruction}</p>
        <div>{values.map(n=>{
          const x=snap(lab,n)
          return <button type="button" key={n} aria-pressed={Math.abs(v-x)<1e-8} onClick={()=>select(x)}>{setting(lab,x)}</button>
        })}</div>
      </div>}
      {(phase===2||phase===3||phase===5)&&<button className="iq-recall" type="button" disabled={manual===null}
        onClick={()=>select(null)}>{phase===5?'恢复对照条件':'回到板书条件'}{'　'}{lab.input[0]} {setting(lab,reference)}</button>}
    </>,target)}
  </div>
}

export function Demonstration({course,buttonRef}:{course:Course;buttonRef:RefObject<HTMLButtonElement|null>}) {
  const {lesson}=course
  const dialog=useRef<HTMLDialogElement>(null)
  const [x,setX]=useState(lesson.lab.stops[0])
  const [active,setActive]=useState(false)
  return <>
    <button type="button" ref={buttonRef} title={lesson.topic+'（P）'} aria-haspopup="dialog" aria-label="物理演示"
      onClick={()=>{setActive(true);dialog.current?.showModal()}}><SlidersHorizontal/><span className="presenter-wide">演示</span></button>
    {createPortal(<dialog className="iq-lab iq-demo" ref={dialog} aria-label={lesson.topic} onClose={()=>setActive(false)} onKeyDown={demoKeys}>
      <header><strong>{lesson.topic}</strong><button type="button" className="iq-exit" onClick={()=>dialog.current?.close()}><X/>返回放映</button></header>
      <div className="iq-task"><section><h2><MathText text={lesson.predict.question}/></h2><p><MathText text={lesson.given}/></p>
        <p><MathText text={lesson.action}/></p></section>
        {active && <Instrument lab={lesson.lab} value={x} onChange={setX}/>}</div>
    </dialog>,document.body)}
  </>
}
