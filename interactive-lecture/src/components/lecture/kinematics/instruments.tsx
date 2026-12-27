import type { ReactNode } from 'react'
import {
  type Model, type Point, cos, sin, deg, atan2, blue, teal, red, ink, muted, rule, ice,
  label, path, line, rect, dot, ring, repeat, poly, arrow,
} from '../teaching/figures/kit'

export type Paint = (x:number, build:number, passage:number, phrase:number) => ReactNode
export type Instrument = Model & { action:string; paint:Paint; caption:(v:number)=>string }
type Settings = Partial<Model> & { numbers?:string[] }
type Scale = [min:number,max:number,step:number,start:number]
export function scene(action:string, question:string, model:string, variable:string, unit:string, scale:Scale,
  stops:number[], paint:Paint, reading:(v:number,build:number)=>string, settings:Settings={}): Instrument {
  const [min,max,step,start]=scale
  const format=settings.format ?? ((x:number)=>fmt(x,Math.max(0,-Math.floor(Math.log10(step)))))
  const x=variable+(unit?' / '+unit:'')
  const caption=(v:number)=>variable+'　'+format(+v.toFixed(4))+(unit?('°%'.includes(unit)?'':' ')+unit:'')
  return {
    question, model, instruction:action, action, explain:model, x, y:'', min, max, step, start,
    sceneOnly: !settings.fn, fn:v=>v, stops, pauseAt:stops, tourSeconds:9, forwardOnly:true,
    paint, caption, reading, format,
    presets: stops.length<=4 ? stops.map((v,i)=>[v,settings.numbers?.[i]??format(v)]):undefined,
    draw:(v,_d,s)=>paint(v,s,0,0), ...settings,
  }
}
export const horizontal=(left=65,width=590,min=0,max=1)=>([x]:Point)=>min+(max-min)*(x-left)/width
export const polar=(cx:number,cy:number,scale=1,offset=0)=>([x,y]:Point,last:number)=>{
  if (Math.hypot(x-cx,y-cy)<9) return last
  const a=(atan2(cy-y,x-cx)/deg-offset+720)%360
  return (a<.5 && last*scale>270 ? 360 : a)/scale
}
export const fmt=(x:number,n=2)=>String(+x.toFixed(n)).replace(/-/g,'−')
export const result=(name:string,value:number,unit:string='',digits=2)=>name+' = '+fmt(value,digits)+(unit?' '+unit:'')
export const timeControl=['调节时间','时间 t','s'] as const
export function tag(x:number,y:number,title:string,color=ink) {
  return <g>{dot(x,y-8,6,color,color)}{label(x+17,y,title,color,25,'start')}</g>
}
export function meter(x:number,y:number,name:string,value:string,color=blue,w=220) {
  return <g>{rect(x-w/2,y-42,w,82,'#fff','#d9e5f3',14,2)}
    {label(x,y-12,name,muted,21)}{label(x,y+22,value,color,27)}</g>
}
export function ball(x:number,y:number,r=12,c=blue) {
  return <g>{dot(x,y,r+2,c,'#fff',3)}{dot(x-r*.28,y-r*.34,r*.35,'#fff9','none',0)}</g>
}
export function cart(x:number,y:number,a:number=0,color=blue) {
  return <g transform={`translate(${x} ${y}) rotate(${a})`}>
    {rect(-32,-20,58,39,'#b9cfe7','none',9)}
    {[-20,11].map(k=><g key={k}>{rect(k,-24,13,48,ink,'none',4)}</g>)}
    {rect(-32,-19,64,38,color,'white',11,2.2)}{rect(-16,-15,30,30,'#dfedff',ink,5,1.5)}
    {rect(-11,-15,15,30,color)}{line(22,-10,22,-5,'white',4)}{line(22,5,22,10,'white',4)}
  </g>
}
export function rail(x:number,y:number,w:number) {
  return <g>{repeat(Math.floor(w/20),i=>line(x+20*i,y+13,x+20*i+12,y+1,rule,2.5))}
    {line(x,y,x+w,y,muted,4)}</g>
}
export function train(x:number,y:number,w:number=230) {
  return <g transform={`translate(${x-w} ${y})`}>
    {[w*.16,w*.72].map(k=><g key={k}>{ring(k,-10,10,ink,muted,3)}{dot(k,-10,3,ice,'none')}</g>)}
    {path(`M0 -18V-84Q0 -96 15 -96 H${w-55}Q${w-27} -96 ${w-4} -48Q${w+8} -20 ${w-18} -18Z`,blue,3,'#eff6ff')}
    {path(`M${w-59} -86L${w-45} -85 Q${w-30} -82 ${w-15} -57 H${w-50}Z`,ink,2,ink)}
    {line(0,-41,w-5,-41,blue,7)}
    {repeat(Math.floor((w-60)/40),i=>rect(9+40*i,-82,30,29,'#b7d4fc',muted,5,1.5))}
  </g>
}
export function frame(x:number,y:number,t:string,color=blue,w=156) {
  return <g>{rect(x,y,w,43,color===teal?'#e0f3ef':'#e9f0ff','none',10)}{label(x+w/2,y+30,t,color,23)}</g>
}
export const atAngle=(x:number,y:number,r:number,a:number):Point=>[x+r*cos(a),y-r*sin(a)]
export function ground(x:number,y:number,w:number,h=16) {
  return <g>{rect(x,y,w,h,'#d8e4ed')}{line(x,y,x+w,y,muted,3)}</g>
}
export function compass(x:number,y:number) {
  return <g>{arrow(x,y,x+60,y,muted,2)}{arrow(x,y,x,y-60,muted,2)}
    {label(x+70,y+8,'东',muted,21,'start')}{label(x,y-68,'北',muted,21)}</g>
}
export function vectorKey(y=40) {
  return <>{tag(48,y,'初矢量',teal)}{tag(292,y,'末矢量',blue)}{tag(523,y,'变化量',red)}</>
}
export function bicycle(x:number,y:number,a:number) {
  return <g transform={`translate(${x} ${y}) rotate(${a})`}>
    {rect(-34,-4,24,8,ink,'white',4,1)}{rect(16,-4,21,8,ink,'white',4,1)}
    {line(17,-12,17,12,ink,4)}
    {path('M15 -12 L-5 -14 L-10 0 L-5 14 L15 12',teal,6)}
    {poly([[-20,0],[-9,-12],[6,-10],[6,10],[-9,12]],'#14a997',teal,2)}
    {dot(5,0,10,ink,'white',2)}{line(3,-6,8,-3,rule,2)}
  </g>
}
