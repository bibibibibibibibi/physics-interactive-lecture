import type { ReactNode } from 'react'
import { arrow, blue, curve, dot, guide, ink, label, line, muted, path, rect, rule, teal } from '../teaching/figures/kit'
import { showValue, type Check, type Experiment } from './model'

export const q = (question:string,options:Check['options'],answer:Check['answer'],...reasons:Check['reasons']):Check=>
  ({question,options,answer,reasons})
export const lerp = (a:number,b:number,f:number)=>a+(b-a)*f
export const series = (n:number,fn:(i:number)=>ReactNode) =>
  Array.from({length:n},(_,i)=><g key={i}>{fn(i)}</g>)
export const along = (a:number,b:number,x0=94,x1=656) => (x:number)=>lerp(a,b,(x-x0)/(x1-x0))
export const degree = Math.PI/180
export const tick = (v:number)=>showValue(+v.toPrecision(3))
export const texNumber = (x:number) => showValue(x).replaceAll('−','-').replace(/e([+-]?\d+)$/, ' \\times 10^{$1}')

type Range = [number,number]
export interface LinePlot {
  axes:[string,string]
  x: Range
  y: Range
  xticks?: number[]
  yticks?: number[]
  graph: [f:(x:number)=>number, color:string, name:string][]
  labelX?: (v:number)=>string
  labelY?: (v:number)=>string
  caption?: string
  marks?: number[]
  fixed?: boolean
  shade?: [from:number,to:number]
  invite?: string
}
const ticks = ([a,b]:Range)=>[a,(a+b)/2,b]
export function plot(spec:LinePlot, v:number, reveal:boolean) {
  const [a,b]=spec.x,[l,h]=spec.y
  const X=(x:number)=>94+562*(x-a)/(b-a)
  const Y=(y:number)=>395-297*(y-l)/(h-l)
  const origin=Y(Math.max(l,Math.min(0,h)))
  const active = reveal || spec.fixed
  return <>
    {label(74,51,spec.axes[1],ink,25,'start')}
    {label(667,481,spec.axes[0],ink,24,'end')}
    {(spec.yticks??ticks(spec.y)).map(t=><g key={t}>
      {line(94,Y(t),658,Y(t),rule,1.4,'6 6')}
      {label(79,Y(t)+7,(spec.labelY??tick)(t),muted,21,'end')}
    </g>)}
    {arrow(94,396,94,72,ink,2.6,15)}
    {arrow(93,origin,690,origin,ink,2.6,15)}
    {(spec.xticks??ticks(spec.x)).map(t=><g key={t}>
      {line(X(t),395,X(t),402,ink,2)}
      {label(X(t),431,(spec.labelX??tick)(t),muted,22)}
    </g>)}
    {spec.caption && label(651,52,spec.caption,muted,22,'end')}
    {active && spec.shade && <path fill="#508cea" fillOpacity={.19}
      d={`M${X(spec.shade[0])} ${origin} `+Array.from({length:161},(_,k)=>{
        const x=lerp(spec.shade![0],spec.shade![1],k/160)
        return 'L'+X(x)+' '+Y(spec.graph[0][0](x))
      }).join(' ')+` L${X(spec.shade[1])} ${origin}Z`}/>}
    {active && spec.marks?.map((z,i)=><g key={i}>{guide(X(z),98,X(z),395)}</g>)}
    {active && spec.graph.map(([f,c,name],i)=><g key={i}>
      {i===0?curve(x=>[X(x),Y(f(x))],a,b,c,4.5,260):
        path(Array.from({length:261},(_,k)=>{const x=lerp(a,b,k/260);return (k?'L':'M')+X(x)+' '+Y(f(x))}).join(' '),c,3.7,'none','10 6')}
      {v>=a&&v<=b&&dot(X(v),Y(f(v)),8,c)}
      {name && label(115+210*i,481,(i===0?'━ ':'┄ ')+name,c,22,'start')}
    </g>)}
    {!active && <>{rect(170,187,405,101, '#edf4ff','none',18)}
      {label(373,250,spec.invite??'先画出你预计的曲线',blue,27)}</>}
    {v>=a&&v<=b&&guide(X(v),96,X(v),395,teal)}
  </>
}
export function lineLab(spec:Omit<Experiment,'draw'>,config:LinePlot):Experiment {
  return {drag:along(...config.x),...spec,draw:(x,r)=>plot(config,x,r)}
}
export function bars(x:number,y:number,width:number,height:number,values:number[],names:string[],max:number,colours:string[]) {
  const w=width/values.length
  return <>
    {line(x,y,x+width,y,ink,2.5)}
    {series(values.length,i=><>
      {rect(x+(i+.18)*w,y-values[i]/max*height,w*.64,values[i]/max*height,colours[i%colours.length],'none',3)}
      {label(x+(i+.5)*w,y+31,names[i],ink,22)}
      {label(x+(i+.5)*w,y-values[i]/max*height-14,tick(values[i]),colours[i%colours.length],22)}
    </>)}
  </>
}
