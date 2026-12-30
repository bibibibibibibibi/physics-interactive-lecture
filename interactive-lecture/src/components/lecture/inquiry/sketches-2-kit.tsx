import {
  arrow, blue, dot, guide, ink, label, line, muted, num, path, rule, trace, type Point,
} from '../teaching/figures/kit'

export const fmt = (x:number, digits=3) => num(x,digits)
export const percent = (p:number) => p>=0 && p<1e-14?'0%':p>0 && p<1e-5?'＜0.001%':p>.99949 && p<1?'＞99.9%':fmt(100*p)+'%'
export const title = (s:string, color=ink) => label(360,43,s,color,27)
export const foot = (s:string, color=muted) => label(360,477,s,color,25)

type Axis = {name:string, ticks:number[], text?:(x:number)=>string}
type Bounds = {left?:number,right?:number,top?:number,bottom?:number}

// Axis endpoints are the first and last ticks. The same maps place the
// cursor, the area and the tick marks, even when the origin lies inside.
export function chart(horizontal:Axis,vertical:Axis,bounds:Bounds={}) {
  const {left=94,right=651,top=95,bottom=391}=bounds
  const {ticks:xs}=horizontal, {ticks:ys}=vertical
  const a=xs[0],b=xs[xs.length-1],c=ys[0],d=ys[ys.length-1]
  const X=(x:number)=>left+(right-left)*(x-a)/(b-a)
  const Y=(y:number)=>bottom-(bottom-top)*(y-c)/(d-c)
  const base=Y(Math.min(Math.max(0,c),d))
  const axes=<>
    {label(left-15,46,vertical.name,ink,25,'start')}
    {label(right+26,46,horizontal.name,muted,25,'end')}
    {ys.map(t=><g key={t}>
      {line(left,Y(t),right,Y(t),rule,1.6,'6 7')}
      {label(left-12,Y(t)+8,vertical.text?.(t)??fmt(t),muted,23,'end')}
    </g>)}
    {arrow(left,bottom,left,top-25,ink,2.5,15)}
    {arrow(left,base,right+28,base,ink,2.5,15)}
    {base!==bottom && line(left,bottom,right,bottom,muted,1.8)}
    {xs.filter(t=>horizontal.text?.(t)!=='').map(t=><g key={t}>
      {line(X(t),bottom,X(t),bottom+7,ink,2)}
      {label(X(t),bottom+41,horizontal.text?.(t)??fmt(t),muted,23)}
    </g>)}
  </>
  const at=(f:(x:number)=>number)=>(x:number):Point=>[X(x),Y(f(x))]
  const stroke=(f:(x:number)=>number,color=blue,x0=a,x1=b,dash?:string)=>
    path(trace(at(f),x0,x1,240),color,4.2,'none',dash)
  const area=(f:(x:number)=>number,x0:number,x1:number,color=blue)=>
    x1>x0 && <path d={trace(at(f),x0,x1)+' L'+X(x1)+' '+base+' L'+X(x0)+' '+base+' Z'}
      fill={color} fillOpacity={.19}/>
  const cursor=(x:number,y:number,color=blue)=><>
    {guide(X(x),base,X(x),Y(y),color)}
    {dot(X(x),Y(y),8,color)}
  </>
  return {axes,X,Y,stroke,area,cursor,drag:(x:number)=>a+(x-left)*(b-a)/(right-left)}
}

// Composite Simpson quadrature for smooth, dimensionless densities.
export function integral(f:(x:number)=>number,a:number,b:number) {
  const h=(b-a)/192
  let s=f(a)+f(b)
  for(let i=1;i<192;i++)s+=(i%2?4:2)*f(a+i*h)
  return s*h/3
}

export const maxwell=(u:number)=>4/Math.sqrt(Math.PI)*u**2*Math.exp(-u*u)
export const fluxSpeed=(u:number)=>2*u**3*Math.exp(-u*u)
export const gauss=(u:number)=>Math.exp(-u*u)/Math.sqrt(Math.PI)

// Harmonic oscillator, t = kT/Δ.
// Invert the ground-state population P₀ = 1 − exp(−1/t). Dragging
// beyond the probability axis saturates at the corresponding end stop.
export function thermalRatio(p:number,lo:number,hi:number) {
  if(p<=0)return hi
  if(p>=1)return lo
  return Math.min(hi,Math.max(lo,-1/Math.log1p(-p)))
}

// E/(kT) excludes the ground-state energy. The capacity is C/R.
export const meanEnergy=(t:number)=>1/(t*Math.expm1(1/t))
export const heatCapacity=(t:number)=>Math.exp(1/t)*meanEnergy(t)**2
