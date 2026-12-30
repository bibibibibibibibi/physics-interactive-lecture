import { arrow, blue, dot, guide, ink, label, line, mint, muted, num, poly, red, rule, teal } from '../teaching/figures/kit'
import { series } from './graphs'
import type { Sketches } from './sketch'
import { flow } from './sketches-3a'
import { diffusion } from './sketches-3b'
import { conduction } from './sketches-3c'
import { collisions } from './sketches-3d'
import { flight } from './sketches-3e'
import { transport } from './sketches-3f'
import { vacuum } from './sketches-3g'
import { dimensions } from './sketches-3h'

// The three intervals share the same p(V) line. In this course W is work
// done ON the gas. With kPa and litres, areas are already in joules.
const endpoints = [1, 2, 2.5, 3]
const names = ['a', 'h', 'e', 'b']
const pressure = (v:number) => 200-50*v
function segment(i:number) {
  const a=endpoints[i], b=endpoints[i+1]
  const dU=1.5*(pressure(b)*b-pressure(a)*a)
  const W=-(pressure(a)+pressure(b))*(b-a)/2
  return {a,b,dU,W,Q:dU-W}
}
const joules = (n:number) => (n>0?'+':'')+num(n,5)+' J'
const interval = (i:number) => names[i]+' → '+names[i+1]

export const chapter3:Sketches={
  ...flow,
  ...diffusion,
  ...conduction,
  ...collisions,
  ...flight,
  ...transport,
  ...vacuum,
  ...dimensions,
  'td-c04-s06/18':{
    input:['膨胀段',''],range:[0,2,1],start:1,marks:[0,1,2],
    format:interval,
    drag:x=>x<431?0:x<514?1:2,
    draw(i,step){
      const {a,b,dU,W,Q}=segment(i)
      const X=(v:number)=>99+166*v, Y=(p:number)=>350-1.69*p
      return <>
        {label(79,42,'p / kPa',ink,25,'start')}
        {label(655,42,'单原子理想气体',muted,24,'end')}
        {[50,75,100,150].map(p=><g key={p}>
          {line(99,Y(p),665,Y(p),rule,1.6,'7 7')}
          {label(82,Y(p)+8,p,muted,23,'end')}
        </g>)}
        {step>=2 && poly([[X(a),350],[X(a),Y(pressure(a))],[X(b),Y(pressure(b))],[X(b),350]],mint)}
        {arrow(99,351,99,62,ink,2.5,16)}
        {arrow(99,350,687,350,ink,2.5,16)}
        {label(82,358,'0',muted,23,'end')}
        {label(675,388,'V / L',ink,23,'end')}
        {line(X(1),Y(150),X(3),Y(50),muted,3)}
        {arrow(X(a),Y(pressure(a)),X(b),Y(pressure(b)),blue,6,23)}
        {series(4,j=>{
          const v=endpoints[j], y=Y(pressure(v))
          const c=j===i||j===i+1?blue:muted
          return <>
            {guide(X(v),y,X(v),350,c)}
            {dot(X(v),y,8,c)}
            {label(X(v),y-20,names[j],c,27)}
            {label(X(v),388,v,c,24)}
          </>
        })}
        {step>0 && label(48,454,'ΔU = '+joules(dU),blue,25,'start')}
        {step>=2 && label(360,454,'W = '+joules(W),teal,25)}
        {step>=3 && label(670,454,'Q = '+joules(Q),Q>0?red:blue,25,'end')}
        {step===0 && label(360,454,'选一段，读出两端的压强和体积',ink,26)}
      </>
    },
    read(i,step){
      const {a,b,dU,W,Q}=segment(i)
      if(step===0)return interval(i)+'，体积从 '+a+' L 增至 '+b+' L'
      if(step===1)return '这一段的 Δ(pV) = '+joules(dU/1.5)
      if(step===2)return '阴影面积为气体对外做功 '+num(-W,5)+' J'
      if(step===3)return interval(i)+'，气体'+(Q>0?'吸热 ':'放热 ')+num(Math.abs(Q),5)+' J'
      return '三段合计，内能不变，净吸热 200 J'
    },
  },
}
