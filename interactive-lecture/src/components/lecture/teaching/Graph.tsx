import { memo, useMemo } from 'react'
import { xTicks, yScale } from '../exploration-scale'
import { plotArea, fraction, blue, dot, guide, ink, label, line, muted, num, path, repeat, ring, teal, type Model } from './figures/kit'

const { left, width, top, height } = plotArea

function scales(d: Model) {
  const {min,max,step,discrete,fn,compare} = d
  const n = Math.round((max-min)/step)
  const count = discrete ? n : Math.max(n, 560)
  const series = [fn, ...(compare ? [compare] : [])].map(f =>
    Array.from({length:count+1},(_,i) => f(+(min+(max-min)*i/count).toPrecision(12))))
  const { low, high, labels } = yScale(
    Math.min(d.yRange?.[0] ?? 0, ...series.flat()), Math.max(d.yRange?.[1] ?? 0, ...series.flat()), !!d.yRange)
  const px = (v: number) => left + width*fraction(d,v)
  const py = (v: number) => top + height*(high-v)/(high-low || 1)
  const colors = d.colors ?? [blue,teal]
  const ticks = xTicks(d)
  const distinguish = (n: number) => {
    if (Math.abs(n)<1e-11) return '0'
    return String(Number(n.toPrecision(7))).replace(/-/g,'−')
  }
  const graph = <>
    {label(38,36,d.y,ink,26,'start')}
    {labels.map(v => <g key={v}>
      {line(left,py(v),left+width,py(v),v===0 ? muted : '#d6e1ee',v===0 ? 2.4 : 1.6)}
      {label(left-14,py(v)+8,distinguish(v),muted,23,'end')}
    </g>)}
    {line(left,top-6,left,top+height,muted,2.5)}
    {line(left,top+height,left+width,top+height,muted,2.5)}
    {ticks.map((v,i) => <g key={v}>
      {line(px(v),top+height,px(v),top+height+7,muted,2.3)}
      {(ticks.length<=10 || i%2===0) && label(px(v),top+height+39,distinguish(v),muted,23,i===0?'start':i===ticks.length-1?'end':'middle')}
    </g>)}
    {label(left+width/2,439,d.x,muted,25)}
    {series.map((values,j) => <g key={j}>
      {discrete ? repeat(count+1,i => <>{line(left+width*i/count,py(Math.max(0,low)),left+width*i/count,py(values[i]),colors[j],2.2)}
        {dot(left+width*i/count,py(values[i]),5,colors[j],colors[j],0)}</>)
        : path(values.map((v,i) => (i?'L':'M') + (left+width*i/count).toFixed(2) + ' ' + py(v).toFixed(2)).join(' '),
          colors[j],4.3,'none',j?'12 7':undefined)}
    </g>)}
  </>
  return {px,py,colors,graph}
}

export const Graph = memo(function Graph({model: d, value, mark}: {model: Model; value: number; mark?: number}) {
  const {px,py,colors,graph} = useMemo(() => scales(d),[d])
  const from = [d.fn, ...(d.compare ? [d.compare] : [])]
  return <>
    {graph}
    {mark !== undefined && <g>
      {guide(px(mark),top,px(mark),top+height)}
      {from.map((f,i) => <g key={i}>{ring(px(mark),py(f(mark)),10,colors[i],'white')}</g>)}
    </g>}
    {guide(px(value),top,px(value),top+height,ink)}
    {from.map((f,i) => <g key={i}>
      {dot(px(value),py(f(value)),i ? 7 : 10,colors[i])}
      {label(from.length===1 ? 360 : 180+i*360,486,(d.legend?.[i] ?? '读数')+'  '+num(f(value),5),colors[i],26)}
    </g>)}
  </>
})
