import { arrow, ink, label, line, muted, num, rule, type Point } from '../teaching/figures/kit'
import { along } from './graphs'

// Curves, probes, and the inverse mapping for dragging use the same scale.
// A truncated vertical axis starts at the first labelled tick, not at zero.
export function axes(xTitle:string, xs:number[], yTitle:string, ys:number[], note='', bottom=387) {
  const [x0,x1] = [xs[0],xs.at(-1)!], [y0,y1] = [ys[0],ys.at(-1)!]
  const X = (x:number)=>108+540*(x-x0)/(x1-x0)
  const Y = (y:number)=>bottom-(bottom-97)*(y-y0)/(y1-y0)
  const pt = (x:number,y:number):Point=>[X(x),Y(y)]
  const base = <>
    {label(79,46,yTitle,ink,25,'start')}
    {label(678,46,note,muted,24,'end')}
    {ys.map(y=><g key={y}>
      {line(108,Y(y),650,Y(y),rule,1.6,'7 7')}
      {label(91,Y(y)+8,num(y),muted,23,'end')}
    </g>)}
    {xs.map(x=><g key={x}>
      {line(X(x),bottom,X(x),bottom+8,ink,2)}
      {label(X(x),bottom+44,num(x),muted,23)}
    </g>)}
    {arrow(108,bottom,108,69,ink,2.7,14)}
    {arrow(108,bottom,680,bottom,ink,2.7,14)}
    {label(677,bottom+83,xTitle,ink,24,'end')}
  </>
  return { X,Y,pt,base,drag:along(x0,x1,108,648) }
}

export const signed = (x:number,n=4)=>(x>1e-11?'+':'')+num(x,n)
export const nA=6.02214076e23
export const kB=1.380649e-23

// Low-discrepancy points for reproducible *schematic* gas samples. Counts
// encode relative amounts only where a legend specifies their weights.
export function scatter(i:number,base:number) {
  let n=i+1,v=0,d=1
  while(n>0) {
    d*=base
    v+=(n%base)/d
    n=Math.floor(n/base)
  }
  return v
}
