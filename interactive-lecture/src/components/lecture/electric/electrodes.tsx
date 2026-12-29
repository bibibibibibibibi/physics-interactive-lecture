import {blue, red, teal, ink, muted, rule, label, ring, dot, line, arrow, repeat, rect, guide, type Point} from '../teaching/figures/kit'
import {fmt} from '../kinematics/instruments'

export function ion(x:number,y:number,q:number,r=21) {
  const c=q===0?muted:q>0?red:blue
  return <g transform={`translate(${x},${y})`}>
    {ring(0,0,r+4,c+'26',c+'0a',3)}
    {dot(0,0,r,c)}{dot(-r*.35,-r*.46,r*.29,'#fff4','none')}
    {q!==0 && line(-.43*r,0,.43*r,0,'white',r*.16)}
    {q>0 && line(0,-.43*r,0,.43*r,'white',r*.16)}
  </g>
}
export const sign=(q:number,n=2)=>(+q.toFixed(n)>0?'+':'')+fmt(q,n)
export function ruler(x:number,y:number,end:number,title:string,c=muted) {
  return <>{line(x,y,end,y,c,2)}{[x,end].map((a,i)=><g key={i}>{line(a,y-7,a,y+7,c,2)}</g>)}
    {label((x+end)/2,y+7,title,c,21)}</>
}
export function span(x:number,y:number,u:number,v:number,c=teal) {
  return Math.hypot(u,v)<.01 ? ring(x,y,6,c,'white',3) : arrow(x,y,x+u,y-v,c,5,18)
}
export function projection([x,y]:Point,u:number,v:number,c=muted) {
  return <>{guide(x+u,y,x+u,y-v,c)}{guide(x,y-v,x+u,y-v,c)}</>
}
export function plates(x:number,y:number,w:number,h:number,down=true,on=true) {
  return <>{[0,1].map(i=>{
    const yy=y+i*h, positive=down===(i===0),c=on?(positive?red:blue):muted
    return <g key={i}>{rect(x,yy-12,w,24,c,'none',5)}
      {on&&repeat(10,j=>{
        const a=x+w*(j+.5)/10
        return <>{line(a-5,yy,a+5,yy,'white',2)}{positive&&line(a,yy-5,a,yy+5,'white',2)}</>
      })}
    </g>
  })}{on&&repeat(8,i=>{
    const a=x+w*(i+.5)/8
    return arrow(a,y+(down?17:h-17),a,y+(down?h-17:17),rule,2,13)
  })}</>
}
export function axis(y:number,x=52,end=668,name='x') {
  return <>{arrow(x,y,end,y,muted,2,14)}{label(end+15,y+6,name,ink,21)}</>
}
