import { memo, useLayoutEffect, useRef, type ComponentProps } from 'react'
import katex from 'katex'
import { renderMath } from '@/lib/lecture'
import type { Sheet as GaussSheet } from '../gauss/teaching/Sheet'
import { Figure, type Lens } from './Figure'
import type { Seminar, Line } from './plan'
import '../gauss/teaching/teaching.css'
import '../gauss/teaching/motion.css'
import './seminar.css'

const subjects = ['数学预备','质点运动学','牛顿运动定律','动量与能量','刚体力学','静电场','导体与电介质',
  '稳恒磁场','电磁感应与电磁场','振动','波动','光学','气体动理论','热力学','相对论','量子物理','原子核与粒子物理']
const titleCuts: Record<string, number[]> = {
  '2-4':[5], '2-5':[4], '3-1':[6], '3-5':[8], '3-6':[4], '3-7':[6], '3-9':[2], '4-2':[7], '4-3':[3], '4-4':[4], '4-7':[2], '4-8':[5],
  '4-9':[7], '5-5':[4], '5-8':[5], '6-2':[5], '6-3':[3], '6-5':[6], '7-1':[2], '7-3':[3], '7-5':[4], '7-6':[3], '7-7':[3], '7-8':[3], '8-2':[5],'8-5':[4],
  '9-6':[5], '10-1':[4], '10-2':[6], '10-3':[4], '10-4':[6], '11-2':[6], '11-4':[6], '11-6':[4], '11-7':[4],
  '11-9':[5], '11-10':[3], '12-1':[3], '12-2':[7], '12-3':[5], '12-4':[6], '12-5':[6], '12-6':[4], '12-7':[6],
  '12-8':[8], '12-10':[5],
  '13-1':[6], '13-2':[7], '13-3':[5], '13-4':[5], '13-5':[4], '13-6':[7], '13-8':[5],
  '14-1':[5], '14-3':[10], '14-4':[5], '14-6':[6], '14-7':[4],
  '15-1':[4], '15-2':[4], '15-4':[4], '15-6':[5], '15-9':[4], '15-10':[5],
  '16-1':[4], '16-2':[7], '16-3':[7],
}
function coverLines(num:string,title:string) {
  const cuts=titleCuts[num]
  if (!cuts) return title
  return [...cuts,title.length].map((end,i)=><em key={i}>{title.slice(i?cuts[i-1]:0,end).trim()}</em>)
}
const Ink = memo(function Ink({line}: {line: Line}) {
  if (line.kind==='table') return <table className="ct-table"><tbody>{line.rows?.map((row,i) =>
    <tr key={i}>{row.map((cell,j) => <td key={j} dangerouslySetInnerHTML={{__html:renderMath(cell,true)}}/>)}</tr>)}</tbody></table>
  if (line.kind==='formula') return <div className="ct-eq" data-accent={!!line.accent}
    dangerouslySetInnerHTML={{__html:katex.renderToString(line.text,{
      displayMode:true, trust:false, throwOnError:false, strict:'ignore', output:'html',
    })}} />
  return <p className={line.kind==='lead'?'ct-lead':'ct-point'} data-accent={!!line.accent}
    dangerouslySetInnerHTML={{__html:renderMath(line.text,true)}}/>
})

// Fit the complete proof before the first reveal. Use the actual glyphs and
// device fonts. The build number never participates in measurement.
function compose(root: HTMLElement) {
  const area=root.querySelector<HTMLElement>('.ct-writing')!
  const copy=root.querySelector<HTMLElement>('.ct-copy')!
  const equations=[...copy.querySelectorAll<HTMLElement>('.ct-eq')]
  const header=root.querySelector<HTMLElement>('.ct-head h1')
  const tall=root.dataset.tall==='true'
  const wide=root.dataset.layout==='proof'
  const max=tall?(wide?79:67):(wide?55:46)
  if (header) {
    header.style.removeProperty('font-size')
    if (header.scrollWidth>header.clientWidth)
      header.style.fontSize=Math.floor(parseFloat(getComputedStyle(header).fontSize)*header.clientWidth/header.scrollWidth)+'px'
  }
  function set(px: number) {
    copy.style.fontSize=px+'px'
    for (const eq of equations) eq.style.removeProperty('font-size')
    const sizes=equations.map(eq => eq.scrollWidth>eq.clientWidth+1 ?
      Math.floor(parseFloat(getComputedStyle(eq).fontSize)*(eq.clientWidth-4)/eq.scrollWidth) : 0)
    equations.forEach((eq,i) => { if (sizes[i]) eq.style.fontSize=sizes[i]+'px' })
    return copy.offsetHeight<=area.offsetHeight && copy.scrollWidth<=area.clientWidth+2
  }
  if (!set(max)) {
    let lo=tall?46:32, hi=max-1
    while(lo<hi) {
      const m=Math.ceil((lo+hi)/2)
      if(set(m)) lo=m
      else hi=m-1
    }
    set(lo)
  }
}

type Props = ComponentProps<typeof GaussSheet> & { seminar: Seminar; lens: Lens }

export function Sheet({seminar,lens,page,build,folio,blocked,plotTarget,tall,animate}: Props) {
  const root=useRef<HTMLElement>(null)
  const topic=seminar.topics[page-1]
  const opening=page===1
  const subject=subjects[Number(seminar.number.split('-')[0])]
  const figure=build===topic.stages.length && topic.replacement || topic.figure
  useLayoutEffect(() => {
    const el=root.current!
    const fit=()=> { if(el.isConnected) compose(el) }
    fit()
    document.fonts.ready.then(fit)
    document.fonts.addEventListener('loadingdone',fit)
    return () => document.fonts.removeEventListener('loadingdone',fit)
  },[topic,tall])
  return <article ref={root} className="gt-slide ct-slide" inert={blocked}
    data-course={seminar.course} data-original={page} data-step={build} data-animate={animate}
    data-tall={tall} data-layout={opening?'opening':figure?'spread':'proof'} data-left={!!topic.side}>
    {!opening && <header className="ct-head">
      <h1>{topic.title}</h1><span>{seminar.number}<span className="ct-subject">{seminar.name.length<=7?seminar.name:subject}</span><b>{String(folio).padStart(2,'0')}</b></span>
    </header>}
    <div className="ct-content">
      <div className="ct-writing">
        <div className="ct-copy">
          {opening && <header className="ct-opening">
            <span>{seminar.number}&emsp;{subject}</span>
            <h1 data-size={seminar.name.length>15?'long':seminar.name.length>7?'medium':'short'}>{coverLines(seminar.number,seminar.name)}</h1>
          </header>}
          {topic.stages.map((lines,i) => <div className="ct-stage" key={i} aria-hidden={build<i+1}>
            {lines.map((line,j)=><Ink key={j} line={line}/>)}
          </div>)}
        </div>
      </div>
      {figure && <Figure key={figure} name={figure} course={seminar.course} build={build}
        moves={topic.moves} animate={!!animate} lens={lens} blocked={blocked} remote={plotTarget} title={opening?seminar.name:topic.title}/>}
    </div>
  </article>
}
