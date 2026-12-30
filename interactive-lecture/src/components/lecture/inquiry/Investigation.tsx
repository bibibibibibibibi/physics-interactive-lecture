import { memo, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, Check, X } from 'lucide-react'
import { MathText } from '../harmonic/SpringParts'
import { Instrument, Picture } from './Instrument'
import { proofSetting, setting, readings, type Check as Question, type Lesson } from './model'
import type { Practice } from './practice'

function Choices({test, selected, select, graded}:{
  test:Question; selected:number|null; select:(n:number)=>void; graded?:boolean
}) {
  return <div role="group" aria-label={graded?'换条件作答':'先选一个判断'} className="iq-answers">
    {test.options.map((o,i)=><button type="button" key={o} aria-pressed={selected===i}
      data-correct={graded && selected===i ? selected===test.answer : undefined}
      onClick={()=>select(i)}><b>{'ABC'[i]}</b><MathText text={o}/></button>)}
    {graded && selected!=null && <p role="status" className="iq-feedback">
      <strong>{selected===test.answer?'判断正确。':'再想一步。'}</strong><MathText text={test.reasons[selected]}/></p>}
  </div>
}
const labels = ['先预测','读图比较','逐步推导','换条件检验']
function initialState(lesson:Lesson) {
  return {step:0, pick:null as number|null, result:null as number|null,
    choice:0, x:lesson.lab.stops[0], trial:lesson.lab.stops[0], records:[] as number[], shown:1, example:false}
}
// This experiment has its own controls. The lecture clock must not run the
// model on every frame behind a closed dialog. Keep the two trials on return.
export const Investigation = memo(function Investigation({id,lesson,exercise,dialog,finish,mount}:{
  id:string; lesson:Lesson; exercise:Practice; dialog:RefObject<HTMLDialogElement|null>; finish:()=>void; mount:Element
}) {
  const {given,predict,lab,proof,action}=lesson
  const [state,set]=useState(()=>initialState(lesson))
  const {step,pick,result,x,records,shown,example}=state
  function update(patch:Partial<typeof state>) {set(s=>({...s,...patch}))}
  const top=useRef<HTMLHeadingElement>(null)
  const proofList=useRef<HTMLOListElement>(null)
  useLayoutEffect(()=>{
    if(!dialog.current?.open)return
    dialog.current.scrollTo({top:0})
    top.current?.focus({preventScroll:true})
  },[dialog,step])
  useLayoutEffect(()=>{
    if(step!==2 || shown===1 || !dialog.current?.open) return
    proofList.current?.lastElementChild?.scrollIntoView({block:'nearest'})
  },[dialog,step,shown])
  const reference=proofSetting(id,lab,shown)
  function reveal(line:number) {
    update({step:2,shown:line,x:proofSetting(id,lab,line)})
  }
  function go(to:number) {
    if(to===2)reveal(step===3?3:1)
    else if(to===1 && step===2)update({step:1,x:state.trial})
    else update({step:to})
    if(to===step){
      dialog.current?.scrollTo({top:0})
      top.current?.focus({preventScroll:true})
    }
  }
  const pair=records.length===2
  const different=pair&&!lab.stops.slice(1).every(v=>records.some(r=>Math.abs(r-v)<lab.range[2]/100))
  const observation=(v:number)=><tr key={v}>
    <td><button type="button" onClick={()=>update({x:v,choice:state.choice+1})}>{setting(lab,v)}</button></td>
    {readings(lab,v).map((r,i)=><td key={i}>{r}</td>)}
  </tr>
  const heading=<thead><tr><th>{lab.input[0]}</th>{lab.outputs.map(([name])=><th key={name}>{name}</th>)}</tr></thead>
  useLayoutEffect(()=>{
    const box=dialog.current
    if(!box?.open || !((step===1 && pair) || (step===3 && result!==null)))return
    box.querySelector('.iq-log [role="status"], .iq-feedback')?.scrollIntoView({block:'nearest'})
  },[dialog,pair,step,result])
  const correct=result===exercise.answer
  const canAdvance = [pick!==null,pair,true,correct][step]
  function record() {
    update({records:[...(example?[]:records.filter(v=>v!==x).slice(-1)),x],example:false})
  }
  function next(){
    if(step===2 && shown<3) reveal(shown+1)
    else if(step<3) {
      // Save the last measurement independently of the worked example.
      if(step===1) update({trial:x})
      go(step+1)
    }
    else dialog.current?.close()
  }
  return createPortal(<dialog className="iq-lab" ref={dialog} aria-label={lesson.topic+' · 自主探究'}
    onClose={finish} onKeyDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
    <header><div className="iq-progress">{labels.map((s,i)=><span key={s} aria-current={i===step?'step':undefined}>{s}</span>)}</div>
      <button type="button" className="iq-exit" onClick={()=>dialog.current?.close()}><X/>返回课堂</button></header>
    <div className="iq-task" data-stage={step}>
      <section>
        <small>{lesson.topic}</small>
        <h2 tabIndex={-1} ref={top}>{[predict.question,'两次读数有什么不同？','从读数到关系式',exercise.question][step]}</h2>
        {step===0 && <><p><MathText text={given}/></p>
          <Choices test={predict} selected={pick} select={n=>update({pick:n})}/></>}
        {step===1 && <>
          <p><MathText text={action}/></p>
          <p className="iq-first">我的预测{'　'}{pick!==null && <MathText text={predict.options[pick]}/>}</p>
          <div className="iq-log">
            <div><strong>{example?'示例读数':'我的读数'}{'　'}{records.length}/2</strong>
              <button type="button" onClick={record} disabled={!example && records.includes(x)}>记录当前值</button></div>
            {records.length>0 && <table>{heading}<tbody>{records.map(observation)}</tbody></table>}
            {pair ? <div className="iq-revisit" role="status">
              {different&&<details>
                <summary>自选读数与指定条件不同，点此对照</summary>
                <table aria-label="指定条件的示例读数">{heading}<tbody>{lab.stops.slice(1).map(observation)}</tbody></table>
              </details>}
              <p><strong>回到开场题&emsp;</strong><MathText text={predict.question}/></p>
              <p><MathText text={predict.reasons[pick!]}/></p>
            </div>
              : <p>调到两个不同的值，分别记录。也可以<button type="button" className="iq-link" onClick={()=>update({
                records:lab.stops.slice(1),example:true,x:lab.stops[2],choice:state.choice+1})}>查看两组示例</button>。</p>}
          </div>
        </>}
        {step===2 && <ol className="iq-proof" ref={proofList}>
          {proof.slice(0,shown).map(([title,eq,reason],i)=><li key={title} aria-current={i+1===shown?'step':undefined}>
            <strong>{i+1}{'　'}{title}</strong>
            <div><MathText text={'$'+eq+'$'}/></div>
            <p><MathText text={reason}/></p>
            {i+1===shown && <p className="iq-proof-setting">
              本步图示{'　'}{lab.input[0]} {setting(lab,reference)}
              {Math.abs(reference-x)>lab.range[2]/100 && '　已手调，点复位可还原'}
            </p>}
          </li>)}
        </ol>}
        {step===3 && <>
          <p><MathText text={exercise.setup}/></p>
          <Choices test={exercise} selected={result} select={n=>update({result:n})} graded/>
        </>}
      </section>
      {step===1 || step===2 ? <Instrument key={step===2?'proof-'+shown:'trial-'+state.choice}
          lab={lab} value={x} resetValue={step===2?reference:undefined} onChange={v=>update({x:v})}>
        {step===2 && shown===3 && lab.check && <details className="iq-check" onToggle={e=>{
          if(e.currentTarget.open)e.currentTarget.scrollIntoView({block:'nearest'})
        }}>
          <summary>用当前读数验算</summary>
          <div><MathText text={'$'+lab.check(x)+'$'}/></div>
        </details>}
      </Instrument> :
        <figure className="iq-still">
          <Picture lab={lab} value={lab.stops[0]} caption={lesson.topic} reveal={false}/>
          <figcaption>{step===3?'原情境示意　请按新条件判断':lesson.topic}</figcaption>
        </figure>}
    </div>
    <footer>
      <button type="button" className="iq-link" onClick={()=>{set(initialState(lesson));go(0)}}>重新探究</button>
      {step>0 && <button type="button" className="iq-back" onClick={()=>{
        if(step===2 && shown>1) reveal(shown-1)
        else go(step-1)
      }}>上一步</button>}
      <button type="button" className="iq-next" disabled={!canAdvance} onClick={next}>
        {step===3?<><Check/>完成并返回</>:<>{['检验预测','看推导',shown<3?'再推一步':'换条件检验'][step]}<ArrowRight/></>}
      </button>
    </footer>
  </dialog>, mount)
})
