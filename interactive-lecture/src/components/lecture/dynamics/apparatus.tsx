import {
  type Point, blue, teal, red, ink, muted, ice, rule, mint, PI, cos, sin, atan2,
  arrow, dot, ring, line, guide, label, path, curve, trace, rect, poly, repeat, measure, clamp,
} from '../teaching/figures/kit'
import { fmt, meter, tag } from '../kinematics/instruments'

// Coordinates shared by the axes, traces, pointer and measurement cursors.
// Screen ordinates increase downward. All callers supply physical ordinates.
export function paper(xMax:number,yMax:number,yMin=0,xMin=0,box=[92,90,560,252]) {
  const [left,top,w,h]=box,right=left+w,bottom=top+h
  const x=(u:number)=>left+(u-xMin)*w/(xMax-xMin)
  const y=(v:number)=>bottom-(v-yMin)*h/(yMax-yMin)
  const point=(u:number,v:number):Point=>[x(u),y(v)]
  const grid=(xs:number[],ys:number[],xTitle:string,yTitle:string)=> <>
    {rect(left,top,w,h,'#f5f8fd','none',5)}
    {xs.map(v=><g key={v}>{line(x(v),top,x(v),bottom,v===0?muted:rule,v===0?2:1)}
      {label(x(v),bottom+30,fmt(v),muted,21)}</g>)}
    {ys.map(v=><g key={v}>{line(left,y(v),right,y(v),v===0?muted:rule,v===0?2:1)}
      {label(left-12,y(v)+7,fmt(v),muted,21,'end')}</g>)}
    {label(left-8,top-17,yTitle,muted,22,'start')}
    {label(right+21,bottom+30,xTitle,ink,21,'start')}
  </>
  const graph=(f:(u:number)=>number,c=blue,a=xMin,b=xMax,dashed=false)=>{
    const d=trace(u=>point(u,f(u)),a,b)
    return path(d,c,4.5,'none',dashed?'7 9':undefined)
  }
  const area=(f:(u:number)=>number,a:number,b:number,c=ice)=>
    path(trace(u=>point(u,f(u)),a,b)+`L${x(b)} ${y(0)} L${x(a)} ${y(0)}Z`,'none',0,c)
  const cursor=(u:number,...readings:[number,string][]) => <>
    {guide(x(u),top,x(u),bottom,ink)}
    {readings.map(([v,c],i)=><g key={i}>{guide(left,y(v),x(u),y(v),c)}{dot(x(u),y(v),8,c)}</g>)}
  </>
  const drag=([u]:Point)=>xMin+(u-left)*(xMax-xMin)/w
  return {x,y,point,grid,graph,area,cursor,drag}
}

type Reading = [name:string,value:string,color?:string]
export function gauges(...values:Reading[]) {
  const w=664/values.length
  return <>{values.map(([name,value,color],i)=><g key={i}>{meter(28+w*(i+.5),439,name,value,color,w-14)}</g>)}</>
}
export function keys(...values:[string,string][]) {
  return <>{values.map(([name,color],i)=><g key={i}>{tag(50+(630/values.length)*i,42,name,color)}</g>)}</>
}
export function select(choices:string[],first=1) {
  return {
    discrete:true, numbers:choices, format:(v:number)=>choices[Math.round(clamp(v-first,0,choices.length-1))],
    drag:([x]:Point)=>first+Math.floor(clamp(x/720,0,.99999)*choices.length),
  }
}
export function tabs(v:number,choices:string[],first=1) {
  const w=660/choices.length
  return <>{choices.map((name,i)=>{
    const on=Math.round(v)===i+first,x=30+i*w
    return <g key={i}>{rect(x,17,w-10,48,on?ink:'#ecf2fa','none',12)}
      {label(x+w/2-5,49,name,on?'white':muted,23,'middle',false)}</g>
  })}</>
}
export function frame(x:number,y:number,w:number,h:number,c=blue) {
  return <rect x={x} y={y} width={w} height={h} rx={18} fill={c+'09'} stroke={c} strokeWidth={3} strokeDasharray="10 8"/>
}
export function ticks(x:number,y:number,w:number,n:number,title:string,start=0,step=1) {
  return <g>
    {line(x,y,x+w,y,muted,2)}{repeat(n+1,i=><>
      {line(x+w*i/n,y-9,x+w*i/n,y+9,muted,2)}
      {label(x+w*i/n,y+36,fmt(start+step*i,Math.abs(step)<.01?3:2),muted,21)}
    </>)}{label(x+w+22,y+8,title,ink,21,'start')}
  </g>
}
export function bench(x:number,y:number,w:number) {
  return <g>{rect(x,y,w,17,'#bfcee1',muted,6,2.5)}
    {rect(x+8,y+3,w-16,3,'white','none',2)}
    {repeat(2,i=><>{rect(x+18+(w-61)*i,y+17,25,32,muted,'none',3)}
      {rect(x+10+(w-61)*i,y+45,41,9,ink,'none',3)}</>)}
  </g>
}
export function trolley(x:number,y:number,c=blue) {
  return <g transform={`translate(${x},${y})`}>
    {rect(-43,-52,86,39,ice,c,8)}
    {rect(-39,-44,78,9,c,'none',3)}{line(-43,-14,43,-14,ink,5)}
    {[-26,26].map(x=><g key={x}>{ring(x,-10,9,ink,'#fff')}{dot(x,-10,4,muted,'none')}</g>)}
  </g>
}
export function globe(x:number,y:number,r:number) {
  return <g>{ring(x,y,r,blue,ice,3)}
    {[-.65,0,.65].map(k=><g key={k}>{curve(t=>[x+k*r*cos(t),y+r*sin(t)],-PI/2,PI/2,'#7ca1d6',1.7)}</g>)}
    {[-.5,0,.5].map(k=><g key={k}>{line(x-r*cos(k),y+r*sin(k),x+r*cos(k),y+r*sin(k),'#7ca1d6',1.7)}</g>)}
    {dot(x,y,4,blue)}
  </g>
}
export function bob(x:number,y:number,r=18,c=blue) {
  return <g>
    <ellipse cx={x} cy={y+1} rx={r+2} ry={r+1} fill={ink}/>
    {dot(x,y-1,r,c,'white',2)}
    {path(`M${x-r*.78},${y} q${r*.04} ${-r*.66} ${r*.74} ${-r*.75}`,'#ffffff9c',r*.19)}
    {dot(x-r*.36,y-r*.51,r*.16,'white','none')}
  </g>
}
export function weight(x:number,y:number,name:string,c=blue) {
  return <g>
    {ring(x,y-30,8,ink,'white',3)}
    {rect(x-43,y-26,86,54,c===teal?mint:ice,c,8,3)}
    {line(x-36,y+19,x+36,y+19,c,3)}
    {label(x,y+6,name,c,24,'middle',false)}
  </g>
}
export const gripAngle=(cx:number,cy:number)=>([x,y]:Point,old:number)=>{
  if(Math.hypot(x-cx,y-cy)<14)return old
  return atan2(x-cx,y-cy)*180/PI
}
export function vector(x:number,y:number,dx:number,dy:number,name:string,c=red,dxText=0,dyText=0) {
  const l=Math.hypot(dx,dy)
  return l<3?null:<g>{arrow(x,y,x+dx,y+dy,c,5)}
    {label(x+dx+dxText,y+dy+dyText,name,c,25)}</g>
}
export function tube(x:number,y:number,w:number,h:number) {
  return <g>{rect(x,y,w,h,'#f4f8fc',rule,18)}
    {rect(x+4,y+27,w-8,h-30,'#d9eeff','none',13)}
    {line(x+5,y+34,x+w-5,y+34,blue,2)}
    {repeat(11,i=>line(x+w-(i%5===0?26:15),y+45+i*(h-65)/10,x+w-5,y+45+i*(h-65)/10,muted,2))}
    {line(x+15,y+48,x+15,y+h-25,'#ffffffb0',7)}</g>
}
export function incline(x:number,y:number,l:number,a:number) {
  const u=x+l*cos(a),v=y-l*sin(a)
  return <g>{poly([[x,y],[u,v],[u,y]],'#e8eff7',muted,2)}{line(x,y,u,v,muted,5)}
    {line(x-18,y,x+l+12,y,ink,3)}{line(x,y+7,x+l,y+7,rule,2)}</g>
}
export function cord(x:number,y:number,u:number,v:number) {
  return <g>{line(x,y,u,v,ink,5)}{line(x,y,u,v,'#93aec8',1.7,'2 7')}</g>
}
export function aperture(x:number,y:number,r:number,a:number,name:string) {
  return <g>{guide(x,y,x,y+r+22)}{curve(t=>[x+r*sin(t),y+r*cos(t)],0,a,red,3)}
    {label(x+(r+26)*sin(a*.5),y+(r+26)*cos(a*.5)+9,name,red,22)}</g>
}
export function movingOrigin(t:number,stage:number) {
  const x=36*t*t
  return <>
    {keys(['地面系',blue],['车厢系',teal])}
    {[0,1].map(k=>{
      const X=201+(1-k)*x,Y=200+k*158,u=360-k*x
      return <g key={k} opacity={k===1&&stage<2?.26:1}>
        {label(80,Y-55,k?'车内':'地面',k?teal:blue,25)}
        {line(144,Y+20,670,Y+20,rule,3)}
        {rect(X,Y-82,300,80,'#f3f7fc',muted,6)}
        {line(X+4,Y-6,X+295,Y-6,k?teal:blue,5)}
        {guide(360,Y-105,360,Y+9)}
        {bob(u,Y-26,17,k?teal:blue)}
        {x>26&&(k?measure(u,360,Y-95,'',teal):arrow(201,100,X,100,blue,4))}
      </g>
    })}
    {gauges(['球的对地位移','0 m',blue],['球相对车的位移',stage<2?'？':fmt(-t*t)+' m',teal])}
  </>
}
