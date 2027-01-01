import { memo, useLayoutEffect, useRef, useCallback, useEffect, useMemo, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Atom, BookOpen, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react'
import { MathText } from '../harmonic/SpringParts'
import { Element } from '../SlideStage'
import type { WebElement } from '@/lib/weblec'
import { COURSE_BASE } from '@/lib/course'
import type { Course, Page } from './pages'
import { words } from './pages'
import { Picture } from './Instrument'
import { SketchBoard } from './SketchBoard'
import { VideoDetail } from './VideoDetail'
import { sketches } from './sketches'
import { OpeningPicture } from './OpeningPicture'
import { fitSpecialFrame } from './special-frames'
import { fitPlot } from './plot-frame'
import { PhaseRuler } from './Artwork'
import { annotateFigure, figureSrc, fixedFigure, mirrorReading, stationNotes, visibleAt } from './frame-guidance'
import { thermalGuides } from './thermal-guides'
import { introductions } from './opening'
import './paper.css'

const Opening = memo(OpeningPicture)

// These recordings name left/right positions. Keep the paired figures in
// that order even when the board itself changes aspect ratio. The two
// spacecraft photographs are introduced at top left and bottom left.
const pairs:Record<string,'across'|'left'>={
  'sp1/13':'left','sp2/3':'across','sp2/6':'across','sp2/7':'across',
  'sp3/4':'across','sp4/19':'across','sp5/3':'across',
}

interface Clock {
  time:number
  audio?:RefObject<HTMLAudioElement|null>
  playing?:boolean
  rate?:number
}
interface MediaProps {
  page:Page
  item:WebElement
  step:number
  clock?:Clock
  teacher:boolean
  blocked?:boolean
}

// Open precisely the current asset. Reading a scale on a phone should not
// require advancing the board, opening a new tab or finding the book page.
function StaticFigure({page,item,step,clock,teacher,blocked}:MediaProps) {
  const audio=clock?.audio
  const dialog=useRef<HTMLDialogElement>(null)
  const resume=useRef(false)
  const [mount,setMount]=useState<Element|null>(null)
  const [zoom,setZoom]=useState(false)
  const pan=useRef<[number,number,number,number]|null>(null)
  const ruler=page.key==='sp4/12' && step>=3
  const title=ruler?'两处探头的位置':item.label||page.title
  const picture=ruler?<PhaseRuler/>:<img src={figureSrc(page,item,step)} alt={title} className="iq-image" draggable={false}/>
  useLayoutEffect(()=>{if(mount&&!dialog.current?.open)dialog.current?.showModal()},[mount])
  function open(){
    if(blocked)return
    resume.current=!!audio?.current&&!audio.current.paused
    audio?.current?.pause()
    setMount(document.fullscreenElement??document.body)
  }
  function close(){
    setMount(null)
    setZoom(false)
    pan.current=null
    if(resume.current&&!blocked)void audio?.current?.play().catch(()=>{})
    resume.current=false
  }
  return <>
    {picture}
    <button type="button" className="iq-peek" aria-label={'放大图示　'+title} title="放大图示"
      aria-haspopup="dialog" disabled={blocked} onClick={e=>{e.stopPropagation();open()}}><ZoomIn/></button>
    {mount && createPortal(
      <dialog ref={dialog} className="iq-sketch-focus iq-detail" aria-label={title}
        onClose={close} onClick={e=>e.stopPropagation()} onContextMenu={e=>e.stopPropagation()}
        onKeyDown={e=>e.stopPropagation()}>
        <header><strong>{title}</strong>
          <button type="button" aria-pressed={zoom} onClick={()=>setZoom(was=>!was)}>
            {zoom?<ZoomOut/>:<ZoomIn/>}{zoom?'全图':'细看'}</button>
          <button type="button" onClick={()=>dialog.current?.close()}><X/>{teacher?'返回板书':'返回课堂'}</button>
        </header>
        <div className="iq-detail-view" tabIndex={0} role="region" aria-label="图示细节" data-zoom={zoom}
          onPointerDown={e=>{
            if(!zoom || e.pointerType==='touch' || !e.isPrimary || e.button!==0)return
            const box=e.currentTarget
            pan.current=[e.clientX,e.clientY,box.scrollLeft,box.scrollTop]
            box.setPointerCapture(e.pointerId)
          }}
          onPointerMove={e=>{
            const box=e.currentTarget
            if(!pan.current||!box.hasPointerCapture(e.pointerId))return
            const [x,y,l,t]=pan.current
            box.scrollTo(l+x-e.clientX,t+y-e.clientY)
          }}
          onLostPointerCapture={()=>{pan.current=null}}>{picture}</div>
      </dialog>,mount)}
  </>
}
const Media = memo(function Media({page,item,step,clock,teacher,blocked}:MediaProps) {
  const p=page.source
  const frame = useRef<HTMLIFrameElement|null>(null)
  const host = useRef<HTMLDivElement>(null)
  const meter = useRef<HTMLSpanElement>(null)
  const sent = useRef(-1)
  const {time,playing,rate,audio} = clock ?? {}
  const start = p.stepTimes[item.step]??p.t_start
  const film=item.src?.startsWith('synced-video.html')
  const guide=thermalGuides[page.key]
  const instrument=!!guide && page.key!=='td-c04-s06/16'
  const fixed=fixedFigure(page.key)
  const last=page.steps.at(-1)!.id
  const plot=!!page.plot
  const syncPlot=useCallback(()=>{
    const iframe=frame.current,dialog=iframe?.closest('dialog')
    const doc=iframe?.contentDocument
    if(plot && dialog && doc?.head)fitPlot(doc,dialog,!teacher && step===last)
  },[plot,teacher,step,last])
  useLayoutEffect(()=>{
    const dialog=frame.current?.closest('dialog')
    if(!plot || !dialog)return
    const observer=new MutationObserver(syncPlot)
    observer.observe(dialog,{attributes:true,attributeFilter:['open']})
    syncPlot()
    return ()=>observer.disconnect()
  },[plot,syncPlot])
  useLayoutEffect(()=>{
    const doc=frame.current?.contentDocument
    if(doc && fixed)annotateFigure(doc,page.key,step,last)
  },[page.key,fixed,step,last])
  const platform=item.src==='ai-platform-link.html'
  useLayoutEffect(()=>{
    if(!platform)return
    const box=frame.current?.closest('dialog')
    if(!box)return
    const flag=()=>frame.current?.contentDocument?.documentElement.toggleAttribute('data-expanded',box.open)
    const observer=new MutationObserver(flag)
    observer.observe(box,{attributes:true,attributeFilter:['open']})
    return ()=>observer.disconnect()
  },[platform])
  const simulation=item.type==='html' && /(?:^|\/)sim[-_]/.test(item.src??'')
  const largeAxes=/sim(?:_(?:aperture|grating|phase|standing)|-mri)\.html/.test(item.src??'')
  const basin=page.key==='sp4/19'&&simulation
  const [localVideo,setLocalVideo]=useState(false)
  useLayoutEffect(()=>{
    const iframe=frame.current,dialog=iframe?.closest('dialog')
    if(!iframe||!dialog)return
    const close=()=>{
      if(film) {
        iframe.contentDocument?.querySelector('video')?.pause()
        setLocalVideo(false)
      }
    }
    dialog.addEventListener('close',close)
    // Inline lab controls must not force a second row below the visible graph.
    // Keep one browsing context and restore its native layout in the dialog.
    const resize=()=>{
      if(!simulation&&!instrument)return
      const w=dialog.clientWidth
      const h=dialog.clientHeight-(dialog.querySelector<HTMLElement>('.lecture-experiment-head')?.offsetHeight??0)
      if(!w||!h)return
      const zoom=dialog.open?(largeAxes?Math.min(1,w/580):1):
        instrument?(dialog.closest('.paper-tall')?w/680:1):
        basin?Math.min(1,w/580,h/920):Math.min(1,w/1180,h/830)
      dialog.dataset.scaled=String(zoom!==1)
      dialog.style.setProperty('--lab-w',Math.floor(w/zoom)+'px')
      dialog.style.setProperty('--lab-h',Math.floor(h/zoom)+'px')
      dialog.style.setProperty('--lab-zoom',String(zoom))
    }
    const observer=new ResizeObserver(resize)
    if(simulation||instrument){observer.observe(dialog);resize()}
    return ()=>{observer.disconnect();dialog.removeEventListener('close',close)}
  },[simulation,film,largeAxes,instrument,basin])
  const update = useCallback(()=>{
    const receiver = frame.current?.contentWindow
    if (!receiver) return
    if (item.timelineSync) {
      receiver.postMessage({
        type:'lecture-state', mode:teacher||localVideo?'static':'interactive', pageId:p.id,
        step, playing:!teacher && !localVideo && !!playing,
        pageTime:Math.max(0,(time ?? p.stepTimes[step] ?? p.t_start)-p.t_start),
        steps:Object.fromEntries(Object.entries(p.stepTimes).map(([k,v])=>[k,v-p.t_start])),
      },location.origin)
    } else if (item.msgs && sent.current!==step) {
      for(const [k,msg] of Object.entries(item.msgs)) {
        if (+k<=step && (sent.current>step || +k>sent.current)) receiver.postMessage({type:msg},location.origin)
      }
      sent.current = step
    }
  },[item,p,playing,step,teacher,time,localVideo])
  useEffect(update,[update])
  function loaded() {
    sent.current=-1
    update()
    syncPlot()
    const doc=frame.current?.contentDocument
    if(doc)fitSpecialFrame(doc,item.src??'')
    if(doc && fixed)annotateFigure(doc,page.key,step,last)
    if(doc && guide)stationNotes(doc,page.key)
    if(doc && guide && meter.current)mirrorReading(doc,meter.current,page.key)
    if(frame.current)frame.current.dataset.ready='true'
    const pause=()=>audio?.current?.pause()
    doc?.addEventListener('pointerdown',pause,true)
    doc?.addEventListener('keydown',e=>{
      if (e.key==='Escape') frame.current?.closest<HTMLDialogElement>('dialog[open]')?.close()
      else if(e.key!=='Tab') pause()
    },true)
  }
  function enlarge() {
    audio?.current?.pause()
    if(film)setLocalVideo(true)
    host.current?.querySelector('dialog')?.showModal()
  }
  if(item.type==='img'||(page.key==='sp4/12'&&step>=3))
    return <StaticFigure page={page} item={item} step={step} clock={clock} teacher={teacher} blocked={blocked}/>
  const detail=item.type==='video'&&item.src&&<VideoDetail src={item.src} teacher={teacher} audio={audio} blocked={blocked}/>
  if(item.type==='video' && teacher) return <>
    <video src={COURSE_BASE+item.src} muted controls playsInline onClick={e=>e.stopPropagation()}/>{detail}
  </>
  const videoClock = {time:Math.max(0,(time??start)-start),playing:!!playing,rate:rate??1,
    readTime:()=>Math.max(0,(audio?.current?.currentTime??time??start)-start)}
  const title=plot?'记录与比较':film?'课堂视频':platform?'课后 AI 助教平台':fixed?'读图':guide?.[0]??'随堂实验'
  return <div ref={host} className="iq-media" data-type={item.type} data-lab={!!guide} data-fixed={fixed} onClick={e=>e.stopPropagation()}>
    <Element el={{...item,label:item.label||title,x:0,y:0,w:1,h:1,timelineSync:item.type==='video'||item.timelineSync}}
      t={time??0} videoClock={videoClock}
      iframeRef={node=>{frame.current=node}} onIframeLoad={loaded}
      experimentTitle={title}
      guide={guide && <details className="iq-guide">
        <summary>操作步骤与思考题</summary><p>{guide[1]}</p>
        {instrument && <p className="iq-narrow-tip">点「参数」精调，点「数据」查看完整读数。</p>}<p>{guide[2]}</p>
      </details>}
      experimentReturnLabel={teacher?'返回放映':'返回课堂'}/>
    {detail}
    {item.type==='html' && <button type="button" className="iq-enlarge" onClick={enlarge} aria-haspopup="dialog"
      aria-label={guide?'打开实验与步骤':undefined}>
      {guide && <span ref={meter} className="iq-meter"/>}<Maximize2/>
      <span>{plot?'放大并比较读数':film?'放大视频':platform?'查看课后平台':fixed?'放大图示':guide?'打开实验与步骤':item.timelineSync || item.msgs?'放大实验':'放大并手动实验'}</span></button>}
  </div>
})

// On narrow paper keep a number with its unit and move the second
// substitution to a new line. Leave the underlying editable TeX intact.
function calculation(tex:string) {
  if(tex.startsWith('T_{\\rm st}=80-60x/L,'))return [
    'T_{\\rm st}=(80-60x/L)\\,{}^\\circ\\mathrm C,',
    tex.slice(tex.indexOf('\\theta(')),
  ]
  const breakAt = tex.startsWith('x(t)=e^{-\\beta t}(C') ? '+A\\cos' :
    tex.startsWith('\\frac{u+v}{2}=') ? '\\cos(-kx)' :
    tex.startsWith('C(x)<0:') ? '=B\\cos' :
    tex.startsWith('M=m_A+m_B,') ? '\\boldsymbol V=' :
    tex.startsWith('n=2.4\\times10^{25}') ? '\\rho=' :
    tex.startsWith('[J_Q]=') ? '[\\kappa]' :
    tex.startsWith('[F]=MLT^{-2},') || tex.startsWith('\\alpha=1-q,') ? '\\Rightarrow' :
    tex.startsWith('F=\\eta av\\,\\Psi(\\mathrm{Re}/2),') ? '\\Psi(0)' :
    tex.startsWith('\\mathrm{Kn}=1:') ? 'P_0(1/2)' :
    tex.startsWith('N_s=5,') ? 'A_s=' :
    tex.startsWith('p=0.1\\,\\mathrm{Pa}:') ? '\\Delta T_' :
    tex.startsWith('D=12.15\\,') ? '\\eta' :
    tex.startsWith('c_V=5R/(2M)') ? '\\kappa' :
    tex.startsWith('B_j=-120') ? '=-\\frac' :
    tex.startsWith('T(L/2,\\tau_1)') ? '\\simeq35.95' :
    tex.startsWith('\\ln\\frac{p_2}{p_1}=-\\gamma') ? '\\Rightarrow' :
    tex.startsWith('P(A\\cup B)=P(A)+') ? '-P(A\\cap B)' :
    tex.startsWith('\\mathbb E\\sum_i(X_i-') ? '=N(2Dt)' :
    tex.startsWith('\\sum_i(X_i-\\bar X)^2=') ? '-N(\\bar X' :
    tex.startsWith('\\lambda_A^{-1}=\\frac') ? '=\\sqrt2' :
    tex.startsWith("\\int_0^\\infty x[-S'") ? '+\\int_0' :
    tex.startsWith('\\langle t_{\\rm 剩}') ? '\\simeq' :
    tex.startsWith('\\frac{d\\ln\\mathcal L}{dK}') ? '\\Rightarrow' :
    tex.startsWith('a(z\\pm h)=') ? '\\pm\\tfrac16' :
    tex.startsWith('a(z-h)-a(z+h)=') ? '=-2ha' :
    tex.startsWith('p\\lambda=p_0\\lambda_0=') ? '=100' :
    tex.startsWith('J_r=B_h-B_c=') ? '=\\epsilon_c' :
    tex.startsWith('(C_{n,m}-C_{V,m})Vdp') ? '+(C_{n,m}' :
    tex.startsWith('q\\simeq0,\\quad w_s=0') ? '\\Rightarrow' : null
  const i=breakAt?tex.indexOf(breakAt):-1
  return i>0 ? [tex.slice(0,i).replace(/\\(?:qquad|quad| )\s*$/,''),tex.slice(i)] : [tex]
}
const Line = memo(function Line({item}:{item:WebElement}) {
  if(item.tex) {
    const tex=item.tex
    const lines=calculation(tex)
    // Let adjacent givens wrap at the author's spacing, never inside a
    // number, unit, fraction, or aligned formula. Preserve the comma.
    const fields=lines.length===1 && !tex.includes('\\begin')
      ? tex.split(/(?<=,)\s*\\q?quad\s*/) : lines
    const wrap=fields.length>1 && lines.length===1 && fields.every(t=>
      t.length>0 && t.split('{').length===t.split('}').length &&
      (t.match(/\\left(?![a-z])/g)?.length??0)===(t.match(/\\right(?![a-z])/g)?.length??0))
    return <div className="iq-math" data-stack={/^(N_s=5,|T_\{\\rm st\}=80-60x\/L,)/.test(tex)} data-fields={wrap}>
      {(wrap?fields:lines).map((part,i)=>
        <span key={i} className="iq-calc"><MathText text={'$'+part+'$'}/></span>)}</div>
  }
  if(item.rows) return <table><tbody>{item.rows.map((r,i)=><tr key={i}>
    {r.map((t,k)=><td key={k}><MathText text={t}/></td>)}
  </tr>)}</tbody></table>
  return <p data-kind={item.type}><MathText text={words(item)}/></p>
})

// Keep all terms in the teacher's layout so manual reveals never displace
// ink. The student's reading window follows the voice one relation at a time.
function fit(root:HTMLElement) {
  const box=root.querySelector<HTMLElement>('.iq-area')
  const body=root.querySelector<HTMLElement>('.iq-writing')
  if (!body || !box || !box.clientWidth) return
  const tall=!!root.closest('.paper-tall')
  const sketch=tall?root.querySelector<HTMLElement>('.iq-layout[data-sketch=true]'):null
  const complete=tall&&body.dataset.manual==='false'?
    root.querySelector<HTMLElement>('.iq-layout[data-art=true][data-cover=false][data-plot=false]'):null
  sketch?.style.removeProperty('--sketch-writing')
  complete?.style.removeProperty('--whole-writing')
  body.removeAttribute('data-focus-step')
  const narrow=tall&&root.clientHeight<2620
  root.toggleAttribute('data-short-paper',narrow)
  const math = [...body.querySelectorAll<HTMLElement>('.iq-math')]
  const projector=root.dataset.mode==='teacher'
  const max=tall ? complete ? 82 : 88 : projector ? 54 : 49
  const min=tall ? 38 : 27
  function fits(n:number) {
    body!.style.fontSize=n+'px'
    math.forEach(el=>el.style.removeProperty('font-size'))
    const sizes = math.map(el=>el.scrollWidth>el.clientWidth+1 ?
      Math.floor(parseFloat(getComputedStyle(el).fontSize)*(el.clientWidth-6)/el.scrollWidth) : 0)
    math.forEach((el,i)=>{if(sizes[i])el.style.fontSize=sizes[i]+'px'})
    return body!.offsetHeight<=box!.clientHeight-3 && body!.scrollWidth<=box!.clientWidth+2
  }
  // On a portrait screen the current equation takes priority over
  // previously revealed lines. The reader and the complete board keep all
  // lines. Leave the fixed landscape coordinates for pen marks untouched.
  const canFocus=tall && body.dataset.manual==='true' && body.querySelector('.iq-line[data-current=true]')
  if(canFocus && (!fits(78) || (sketch&&narrow&&body.offsetHeight>511))) {
    body.dataset.focusStep='true'
  }
  let lo=min,hi=max
  if(!fits(max)){
    while(lo<hi){const n=Math.ceil((lo+hi)/2);if(fits(n))lo=n;else hi=n-1}
    fits(lo)
  }
  if(complete){
    // On a phone the whole-page mode retains every line. Let a long
    // derivation borrow some height while short boards keep a large figure.
    const section=complete.querySelector<HTMLElement>('.iq-main')!
    const padding=getComputedStyle(complete)
    const rows=complete.clientHeight-parseFloat(padding.paddingBlockStart)-parseFloat(padding.paddingBlockEnd)-parseFloat(padding.rowGap)
    const writing=section.offsetHeight-box.offsetHeight+body.offsetHeight+18
    complete.style.setProperty('--whole-writing',Math.ceil(Math.max(writing,rows-1570))+'px')
  }else if(sketch){
    // Portrait boards carry no pen layer. Set aside exactly the space needed
    // by this step, then use the spare height for the actual drawing.
    const section=sketch.querySelector<HTMLElement>('.iq-main')!
    const padding=getComputedStyle(sketch)
    const rows=sketch.clientHeight-parseFloat(padding.paddingBlockStart)-parseFloat(padding.paddingBlockEnd)-parseFloat(padding.rowGap)
    const writing=section.offsetHeight-box.offsetHeight+body.offsetHeight+22
    sketch.style.setProperty('--sketch-writing',Math.ceil(Math.max(writing,rows-1630))+'px')
  }
  const h=root.querySelector<HTMLElement>('.iq-band h1')
  if(h) {
    h.style.removeProperty('font-size')
    if(h.scrollWidth>h.clientWidth)h.style.fontSize=Math.floor(parseFloat(getComputedStyle(h).fontSize)*(h.clientWidth-5)/h.scrollWidth)+'px'
  }
}
function usePaper(key:string, onStage?:(node:HTMLElement)=>void) {
  const root=useRef<HTMLDivElement>(null)
  const attach=useCallback((node:HTMLDivElement|null)=>{
    root.current=node
    if(node&&onStage)onStage(node.closest<HTMLElement>('.lecture-stage')??document.body)
  },[onStage])
  useLayoutEffect(()=>{
    const node=root.current
    if(!node)return
    let live=true
    const resize=()=>{if(live) fit(node)}
    resize()
    const observer=new ResizeObserver(resize)
    observer.observe(node)
    document.fonts.ready.then(resize)
    return ()=>{live=false;observer.disconnect()}
  },[key])
  return attach
}

function layoutOf(page:Page,group:WebElement[],special:boolean){
  if(!special) return
  if(page.source.id===2 && /^0\d$/.test(words(group[0]))) return 'agenda'
  if(page.title==='平动转动')return group.length===2?'table-head':'table-row'
  if(page.key==='sp1/7'&&group.length>=3)return group.length===3?'translation':'rotation'
  if(page.key==='sp1/10'&&group.length===5)return 'analogies'
  if(group.length>=4&&group.every((e,i)=>!!e.tex===!!(i%2))) return 'pairs'
  if(group.length>=4&&words(group[1]).startsWith('A')) return 'answers'
}

const Writing = memo(function Writing({page,step,special,teacher,whole}:{
  page:Page; step:number; special:boolean; teacher:boolean; whole:boolean
}){
  const {lines,steps,plot}=page
  const opening = !lines.some(e=>e.step===0) && (special||!page.media.some(e=>e.step===0))
  const stages=steps.filter(s=>s.id<=step && lines.some(e=>e.step===s.id))
  const windowed=!teacher && (!special || page.source.id!==2) && page.title!=='平动转动'
  const recent=stages.at(-2)?.id??0
  const first=windowed?recent:0
  const intro=opening && (!stages.length || teacher && !whole)
  return <div className="iq-area"><div className="iq-writing" data-special={special} data-windowed={windowed}
    data-manual={!whole} data-follow={teacher && !whole && (!special || !!sketches[page.key])}>
    {plot && <div className="iq-plot-task">
      <p>{plot.model}</p>
      {(!stages.length || whole) && <><strong>{plot.question}</strong><p>{plot.instruction}</p></>}
    </div>}
    {intro && <div className="iq-lead" hidden={teacher && stages.length>0}><MathText text={page.prompt}/></div>}
    {steps.map(({id},i)=>{
      const group=lines.filter(e=>e.step===id)
      if(!group.length) return null
      const summary=group.length===1 && group[0].type==='box' && !group[0].tex
      const hidden=id>step||id<first
      return <div key={id} className="iq-line" data-current={step===id} data-step={id} data-layout={layoutOf(page,group,special)}
        data-recent={id>=recent && id<=step}
        data-role={summary?'result':i===0?'given':'term'}
        style={{visibility:hidden?'hidden':'visible',display:!teacher&&hidden?'none':undefined}} aria-hidden={hidden}>
        {!special && i>0 && !summary && <b>{i}</b>}
        <div>{group.map((e,k)=><Line key={k} item={e}/>)}</div>
      </div>
    })}
    {teacher && !lines.length && !intro && <p>{page.prompt}</p>}
  </div></div>
})

// An unscaled transcript of the revealed board, including the original
// mathematical markup. It never displays a future answer or restarts a clip.
function Reading({page,step,audio}:{page:Page;step:number;audio?:Clock['audio']}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const resume=useRef(false)
  const [expanded,setExpanded]=useState(false)
  const groups=page.steps.filter(f=>f.id<=step).map(f=>page.readingLines.filter(e=>e.step===f.id)).filter(g=>g.length)
  const imgs=page.media.filter(e=>e.type==='img' && visibleAt(page,e,step))
  if(!groups.length&&!imgs.length)return null
  return <>
    <button className="iq-read" type="button" aria-haspopup="dialog" onClick={e=>{
      e.stopPropagation()
      resume.current=!!audio?.current&&!audio.current.paused
      audio?.current?.pause()
      setExpanded(true)
      dialog.current?.showModal()
      if(dialog.current)dialog.current.scrollTop=0
    }}><BookOpen/>回看板书</button>
    {createPortal(<dialog ref={dialog} className="iq-reader" aria-label="回看已讲板书"
      onClick={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}
      onClose={()=>{setExpanded(false);if(resume.current)void audio?.current?.play().catch(()=>{});resume.current=false}}>
      <header><strong>{page.title}</strong><button type="button" onClick={()=>dialog.current?.close()}><X/>返回课堂</button></header>
      {expanded && <div>
        {groups.map((g,i)=><section key={i}>
          {g.map((item,k)=><Line key={k} item={item}/>)}
        </section>)}
        {imgs.map((e,i)=><img key={i} src={figureSrc(page,e,step)} alt={e.label||page.title}/>)}
      </div>}
    </dialog>,document.fullscreenElement??document.body)}
  </>
}

function Caption({text,ask}:{text:string;ask?:()=>void}) {
  const ref=useRef<HTMLButtonElement>(null)
  useLayoutEffect(()=>{
    const b=ref.current
    if(!b||!text)return
    b.style.removeProperty('font-size')
    let sz=parseFloat(getComputedStyle(b).fontSize)
    while(b.scrollHeight>b.clientHeight+1 && sz>23){sz-=1;b.style.fontSize=sz+'px'}
  },[text])
  return <div className="iq-caption">{text && <button ref={ref} type="button" onClick={ask} title="就这一句提问">{text}</button>}</div>
}

export function Material({course,index,stage,teacher=false,whole=false,caption,ask,clock,open,fullScreenLab,onStage,plotTarget,blocked,mount}:{
  course:Course; index:number; stage:number; teacher?:boolean; whole?:boolean; caption?:string; ask?:()=>void; clock?:Clock; open?:()=>void
  fullScreenLab?:boolean; onStage?:(node:HTMLElement)=>void
  plotTarget?:HTMLElement|null; blocked?:boolean; mount?:HTMLElement|null
}) {
  const {lesson,number,name,pages,id}=course
  const page=pages[index]
  const step=page.steps[stage]?.id??0
  const cover=index===0
  const sketch=cover||page.media.length ? undefined : sketches[page.key]
  const hasArt=cover||!!sketch||page.media.some(e=>visibleAt(page,e,step))
  // Static drawings and manually operated apparatus follow the current
  // board step. Only films and timed simulations need the media clock.
  const audio=clock?.audio
  const stationary=useMemo(()=>({time:0,audio}),[audio])
  const recorded = teacher || !!clock?.playing || (clock?.time??0) > .02
  const root=usePaper(index+'|'+(caption!==undefined)+'|'+(cover && recorded)+'|'+whole+'|'+step,onStage)
  const special=id.startsWith('sp')
  return <div className="iq-paper" ref={root} data-mode={teacher?'teacher':'student'}
    data-cc={caption!==undefined} data-whole={whole} data-lesson={id} data-page={index+1} data-stage={stage+1}>
    <header className="iq-band">
      {teacher?<h1>{cover?name:page.title}</h1>:<><Atom/><strong>{number}{'　'}{name}</strong>
        {sketch&&!fullScreenLab&&<strong className="iq-page-name">{page.title}</strong>}</>}
      <span>{teacher?number:!cover?<Reading page={page} step={step} audio={clock?.audio}/>:recorded?'开场':'探究'}</span>
      {fullScreenLab && open && (!cover || recorded) &&
        <button type="button" className="iq-project-lab" aria-label="自主探究" aria-haspopup="dialog"
          onClick={e=>{e.stopPropagation();open()}}>探究</button>}
      <b>{String(index+1).padStart(2,'0')}{!teacher && ' / '+pages.length}</b>
    </header>
    <div className="iq-layout" data-pair={pairs[page.key]} data-art={hasArt} data-cover={cover} data-plot={!!page.plot} data-sketch={!!sketch}>
      {cover && recorded?<div className="iq-area"><div className="iq-writing iq-opening">
        <small>开场观察</small>
        <p className="iq-premise">{introductions[id][0]}</p>
        <h2><MathText text={page.prompt}/></h2>
      </div></div>:cover?<div className="iq-area"><div className="iq-writing iq-opening">
        <small>{lesson.topic}</small>
        <h2>{lesson.predict.question}</h2>
        <p><MathText text={lesson.given}/></p>
        {open && <button type="button" className="iq-begin" onClick={open}>{'先做预测　→'}</button>}
      </div></div>:
      <section className="iq-main">
        {!teacher && <h2>{page.title}</h2>}
        <Writing page={page} step={step} special={special} teacher={teacher} whole={whole}/>
      </section>}
      {cover && recorded?<Opening course={course}/>:cover?<figure className="iq-cover">
        <Picture lab={lesson.lab} value={lesson.lab.stops[0]} reveal={false} caption={lesson.topic}/>
        <figcaption>{lesson.lab.input[0]}{'　'}{lesson.lab.format?.(lesson.lab.stops[0]) ?? lesson.lab.stops[0]+' '+lesson.lab.input[1]}</figcaption>
      </figure>:sketch?<SketchBoard key={page.key+'-'+step} model={sketch} step={step} title={page.title}
        teacher={teacher} audio={audio} mount={mount} target={plotTarget} blocked={blocked}/>:
        hasArt?<figure className="iq-art" data-count={page.media.length}>
        {page.media.map((item,i)=><div className="iq-object" key={index+'-'+i}>
          {visibleAt(page,item,step) && <Media page={page} item={item} step={step}
            clock={item.timelineSync || item.type==='video' ? clock : stationary} teacher={teacher} blocked={blocked}/>}
        </div>)}
      </figure>:null}
    </div>
    {caption!==undefined && <Caption text={caption} ask={ask}/>}
  </div>
}
