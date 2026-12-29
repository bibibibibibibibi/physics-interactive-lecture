import {blue, red, teal, ink, muted, rule, label, rect, line, arrow, repeat, dot, type Point} from '../teaching/figures/kit'
import {scene, horizontal, fmt, type Instrument, type Paint} from '../kinematics/instruments'
import {paper, keys, gauges} from '../dynamics/apparatus'

// Student motion keys and manual presets are coordinates in the same physical variable.
export function lab(action:string, question:string, assumption:string, control:string, unit:string,
  range:[number,number,number,number], stops:number[], paint:Paint, read:NonNullable<Instrument['reading']>,
  options:NonNullable<Parameters<typeof scene>[9]>={}) {
  return scene(action,question,assumption,control,unit,range,stops,paint,read,
    {drag:horizontal(68,584,range[0],range[1]),...options})
}

export type Series=[title:string,color:string,fn:(x:number)=>number]
export const plotDrag=([x]:Point)=> (x-110)/480
export function chart(v:number,xs:number[],ys:number[],xt:string,yt:string,series:Series[]) {
  const p=paper(xs[xs.length-1],ys[ys.length-1],ys[0],xs[0],[110,112,480,222])
  return <>{keys(...series.map(([t,c]):[string,string]=>[t,c]))}
    {p.grid(xs,ys,xt,yt)}
    {series.map(([,c,f],i)=><g key={i}>{p.graph(f,c)}</g>)}
    {p.cursor(v,...series.map(([,c,f]):[number,string]=>[f(v),c]))}
    {gauges(...series.map(([t,c,f]):[string,string,string]=>[t,fmt(f(v),3),c]))}</>
}
export const axisDrag=(a:number,b:number)=> (point:Point)=>a+(b-a)*plotDrag(point)
export function bar(y:number,name:string,x:number,text:string,c=blue) {
  return <>{label(135,y+7,name,ink,23,'end')}
    {rect(153,y-14,378,28,'#edf3fa',rule,8,1)}
    {rect(153,y-14,378*x,28,c,'none',6)}
    {label(550,y+8,text,c,24,'start')}</>
}
export function plate(x:number,y:number,w:number,q:number) {
  const c=q>0?red:q<0?blue:muted
  return <>{rect(x,y-11,w,22,c,'none',4)}
    {q!==0&&repeat(8,i=>{
      const a=x+w*(i+.5)/8
      return <>{line(a-5,y,a+5,y,'white',2.5)}{q>0&&line(a,y-5,a,y+5,'white',2.5)}</>
    })}</>
}
export function field(x:number,y:number,w:number,h:number,e:number) {
  return repeat(5,i=>{
    const a=x+(i+.5)*w/5,b=y+h/2,l=(h/2-16)*e
    return Math.abs(l)>3?arrow(a,b-l,a,b+l,teal,4,Math.min(14,Math.abs(l))):dot(a,b,2,teal)
  })
}
export function frame(x:number,y:number,w:number,h:number) {
  return <rect x={x} y={y} width={w} height={h} fill="#08796b08" stroke={teal} strokeWidth="3" strokeDasharray="10 7" rx="6"/>
}
export const percent=(n:number)=>fmt(n*100,1)+'%'
