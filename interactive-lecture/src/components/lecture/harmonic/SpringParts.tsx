import { memo, useId } from 'react'
import { renderMath } from '@/lib/lecture'
import { type Point, cos, sin, PI, curve, path, repeat, muted } from '../teaching/figures/kit'

export const MathText = memo(function MathText({text}:{text:string}){
  return <span dangerouslySetInnerHTML={{__html:renderMath(text,true)}}/>
})
export function Globe({x,y,r,mark}:{x:number;y:number;r:number;mark?:boolean}) {
  const k='mass'+useId().replaceAll(':','')
  return <g transform={'translate('+x+' '+y+')'}>
    <defs><radialGradient id={k} cx=".32" cy=".22" r=".82">
      <stop stopColor="#f0faff"/><stop offset=".28" stopColor="#a0cafa"/><stop offset=".72" stopColor="#4b86df"/>
      <stop offset=".92" stopColor="#2b61b8"/><stop offset="1" stopColor="#3468ad"/>
    </radialGradient></defs>
    <circle r={r} fill={'url(#'+k+')'} stroke="#2455a2" strokeWidth={2.7}/>
    <path d={'M'+(-.78*r)+' '+(-.3*r)+' Q'+(-.56*r)+' '+(-.85*r)+' '+(-.03*r)+' '+(-.83*r)}
      stroke="#fff" strokeWidth={2.1} strokeLinecap="round" fill="none" opacity=".78"/>
    {mark&&<text y={r*.27} textAnchor="middle" fill="#102e57" fontStyle="italic" fontSize={r*.94} fontFamily="KaTeX_Main, serif">m</text>}
  </g>
}

// Orthographic projection of a finite helix. Draw the rear halves first,
// so the turns keep their handedness as the spring is compressed.
export const Coil=memo(function Coil({a,b,y}:{a:number;b:number;y:number}){
  const n=11, pitch=(b-a-32)/n, r=23, skew=Math.min(12,pitch*.57)
  const back=(t:number):Point=>[a+16+pitch*t-skew*sin(2*PI*t),y-r*cos(2*PI*t)]
  return <g>
    {path('M'+a+' '+y+' h9 q7 0 7 -23',muted,4)}
    {repeat(n,i=>curve(back,i,i+.5,'#93aacb',4,19))}
    {repeat(n,i=>curve(back,i+.5,i+1,'#35567e',4.7,19))}
    {path('M'+(b-16)+' '+(y-r)+' q0 23 7 23 h9',muted,4)}
  </g>
})
