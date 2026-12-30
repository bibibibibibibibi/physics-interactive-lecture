import { createRef, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { MessagesSquare, Presentation, SlidersHorizontal } from 'lucide-react'
import type { GaussBoard } from '../harmonic/preview'
import type { WebLec } from '@/lib/weblec'
import { Investigation } from './Investigation'
import { practice } from './practice'
import { Material } from './Material'
import { frameAt, prepare } from './pages'
import { recordedLine } from './qualifications'
import styles from '../gauss/layout.css?raw'

export function classroom(id:string, data:WebLec):GaussBoard {
  const course=prepare(id,data)
  const {lesson,pages,recording}=course
  const launch=createRef<null|(()=>void)>()
  const route=new URLSearchParams(location.search).get('route')==='week'?'&route=week':''
  const stopsFor=(i:number)=>pages[i]?.steps.map(s=>s.start)??[]
  const outlineTitle=(i:number)=>pages[i]?.title
  const stepStart=(page:number,step:number)=>pages[page-1]?.steps[step-1]?.start
  const reviewLines=recording.subtitles.map(s=>({...s,text:recordedLine(id,s.slide,s.text)}))
  const captionGroups=pages.map(p=>reviewLines.filter(s=>s.slide===p.source.id))
  const LiveBoard:GaussBoard['LiveBoard']=({pageIndex,time,show,ask,audio,playing,rate,locked,projecting})=>{
    const dialog=useRef<HTMLDialogElement>(null)
    const resume=useRef(false)
    // Keep the same modal, inputs and current selection when the browser
    // enters or leaves fullscreen with a measurement in progress.
    const [mount,setMount]=useState<HTMLElement|null>(null)
    const page=pages[pageIndex]
    const stage=frameAt(page,time)
    const line=captionGroups[pageIndex].find(s=>s.start<=time && time<s.end)
    const open=useCallback(()=>{
      if(locked||dialog.current?.open)return
      resume.current=!!audio?.current&&!audio.current.paused
      audio?.current?.pause()
      dialog.current?.showModal()
    },[audio,locked])
    const finish=useCallback(()=>{
      if(resume.current && !locked && audio) void audio.current?.play().catch(()=>{})
      resume.current=false
    },[audio,locked])
    useLayoutEffect(()=>{launch.current=open;return ()=>{launch.current=null}},[open])
    return <>
      <Material course={course} index={pageIndex} stage={stage} ask={ask} onStage={setMount}
        caption={show ? line?.text??'' : undefined} clock={{audio,time,playing,rate}} open={open}
        mount={mount} blocked={locked} fullScreenLab={projecting && !locked}/>
      {mount && <Investigation id={id} dialog={dialog} lesson={lesson} exercise={practice[id]} finish={finish} mount={mount}/>}
    </>
  }
  const LectureHeader:GaussBoard['LectureHeader']=({index,time,outline,question,helpRef,openHelp,expanded})=>{
    const page=pages[index]
    const step=frameAt(page,time)+1
    const at=Math.min(page.source.t_end-.001,Math.max(page.source.t_start,time))
    const url='/slides.html?course='+id+'&mode=step&page='+(index+1)+'&step='+step+'&fromBlock='+step+'&at='+at.toFixed(3)+route
    return <div className="live-head">
      <style>{styles}</style>
      <div className="live-head-left">{outline}<span>{outlineTitle(index)}</span></div>
      <div className="live-head-right">
        {index!==0 && question}
        <button ref={helpRef} type="button" className="live-help" aria-label="字幕与答疑" aria-pressed={expanded} onClick={openHelp}>
          <MessagesSquare size={17}/><span>字幕与答疑</span>
        </button>
        <a href={url} aria-label="幻灯片" title="从这一步进入教师放映"><Presentation size={18}/><span>幻灯片</span></a>
      </div>
    </div>
  }
  const Sections:GaussBoard['Sections']=({index,time,locked,seek})=>{
    const p=pages[index]
    const stage=frameAt(p,time)
    const rail=useRef<HTMLDivElement>(null)
    useLayoutEffect(()=>{
      const el=rail.current,active=el?.querySelector<HTMLElement>('[aria-current="step"]')
      if(!el||!active)return
      const view=el.getBoundingClientRect(),rect=active.getBoundingClientRect()
      if(index>=0 && stage===0)el.scrollLeft=0
      else if(rect.left<view.left || rect.right>view.right) el.scrollLeft+=rect.left-view.left-12
    },[stage,index])
    return <div className="live-section">
      <nav className="live-nav" aria-label="本页讲解分段">
        <span className="live-nav-label">本页</span>
        <select className="live-jump" aria-label="本页讲解分段" value={stage} disabled={locked}
          onChange={e=>{seek(p.steps[Number(e.target.value)].start+.003);e.currentTarget.blur()}}>
          {p.steps.map((s,i)=><option value={i} key={i}>{i+1} / {p.steps.length}{'　'}{s.label}</option>)}
        </select>
        <div className="live-rail" ref={rail}>{p.steps.map((s,i)=>
          <button key={s.id} type="button" disabled={locked} aria-current={stage===i?'step':undefined}
            onClick={()=>seek(s.start+.003)}>{s.label}</button>)}</div>
        <button type="button" className="live-lab" aria-haspopup="dialog" onClick={()=>launch.current?.()} disabled={locked}>
          <SlidersHorizontal size={16}/><span>自主探究</span>
        </button>
      </nav>
    </div>
  }
  return {sheetHeight:2972.16, recording, reviewLines, stepStart, stopsFor, outlineTitle, LiveBoard, LectureHeader, Sections}
}
