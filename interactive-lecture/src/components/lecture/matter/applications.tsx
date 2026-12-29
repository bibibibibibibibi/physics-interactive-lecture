import {blue,teal,red,ink,muted,ice,rule,repeat,rect,line,label,arrow,curve,dot,PI,type Point} from '../teaching/figures/kit'
import {ion} from '../electric/electrodes'
import {keys, gauges, select} from '../dynamics/apparatus'
import {fmt, type Instrument} from '../kinematics/instruments'
import {lab, chart, axisDrag} from './bench'

// E in kV/m, r in μm. Convert the terminal speed from m/s to mm/s.
export const drift=(E:number,r:number)=>1e-16*E*1e6/(6*PI*1.8e-5*r*1e-6)
export function collector(speed:number) {
  const time=1/speed,offset=.06/speed
  return {time,offset,hit:speed<=.06/.04,end:Math.min(1,speed*.04/.06)}
}
const stages=['充电','曝光','显影','转印']
export const applications:Instrument[]=[
  lab('让两颗小球随气流前进','同样时间内谁更靠近右壁？','纵向速度相同，横向已达终速。两条轨迹共用水平起点。','经过时间','s',[0,1,.01,0],[0,.5,1],(v,s)=>
    <>{keys(['5 μm',blue],['10 μm',teal],['外电场',red])}
      {arrow(133,82,574,82,red)}{arrow(122,121,122,345,muted)}{label(79,235,'气流',muted,20)}
      {line(606,109,606,355,ink,7)}
      {[blue,teal].map((c,i)=>{
        const end=392/(i+1)
        return <g key={i}>{line(199,120,199+end*v,120+221*v,c,3,'8 5')}
          {repeat(Math.floor(v*10)+1,j=>dot(199+j*end/10,120+j*22.1,4,c))}
          {dot(199+v*end,120+221*v,10+7*i,c,'white',2)}</g>
      })}
      {gauges(['小球偏移',s===1?'先预测':fmt(v*drift(40,5))+' mm'],['大球偏移',s===1?'先预测':fmt(v*drift(40,10))+' mm',teal])}</>,
    v=>'同一气流中经过 '+fmt(v)+' 秒'),
  lab('调节向右的气流速度','能否在出口前碰到正极板？','横向漂移速率 6 cm/s，板长 1 m，出发点距正板 4 cm。','气流速度','m/s',[.5,3,.01,1],[.5,1,1.5,2],v=>{
    const {time,offset,hit,end}=collector(v)
    return <>{keys(['负尘粒',blue],['正极板',red],['气流',teal])}
      {arrow(115,88,115+112*v,88,teal)}{rect(102,133,517,190,ice)}
      {line(102,133,619,133,muted,2,'7 5')}{line(619,133,619,323,muted,3,'6 5')}
      {line(102,323,619,323,red,8)}{arrow(66,304,66,158,ink)}{label(66,132,'E',ink,23)}
      {line(102,133,102+517*end,133+190*Math.min(1,offset/.04),blue,4)}
      {repeat(7,i=>ion(102+517*end*i/6,133+190*Math.min(1,offset/.04)*i/6,-1,10))}
      {label(360,365,'有效长度 1 m',muted,22)}{label(658,226,'4 cm',muted,21)}
      {gauges(['通过时间 L/u',fmt(time)+' s'],['可偏移',fmt(offset*100)+' cm',teal],['结果',hit?'到达极板':'随气流离开',ink])}</>
  },v=>collector(v).hit?'颗粒到达收尘极':'到达出口时还未触板'),
  lab('跟踪一束雾滴','雾滴的路径等同于电场线吗？','示意可能的运动路径，不作覆盖率定量预测。','喷涂进程','',[0,1,.01,0],[0,.5,1],v=>
    <>{keys(['负雾滴',blue],['感应正电荷',red],['接地工件',muted])}
      {rect(50,193,99,55,ink,muted,8)}{rect(138,204,44,33,muted)}
      {rect(493,131,104,178,ice,muted,33)}
      {line(564,309,564,355,muted)}{repeat(3,i=>line(541+7*i,355+9*i,587-7*i,355+9*i,muted))}
      {repeat(7,i=>{
        const j=i-3,a=Math.abs(j)===3
        const p=(t:number):Point=>[181+(a?355:311)*t,220+(a?Math.sign(j)*(89*t+66*Math.sin(PI*t)):j*(28*t+14*Math.sin(PI*t)))]
        return <>{curve(p,0,v,blue,2.5,100)}{ion(...p(v),-1,8)}
          <g opacity={v}>{ion(a?536:510,a?220+Math.sign(j)*73:220+28*j,1,9)}</g></>
      })}
      {gauges(['工件电势','0 V',muted],['雾滴间作用','排斥',blue],['路径','示意',teal])}</>,()=> '雾滴的受力与运动方向可以不同'),
  lab('逐步查看复印过程','暗区怎样留下字迹？','以带正电的鼓面与负墨粉为例。','工序','',[0,3,1,0],[0,1,2,3],v=>
    <>{keys(['鼓面正电荷',red],['负墨粉',blue],[v===3?'纸张':'光导鼓',muted])}
      {rect(66,265,588,64,ice,rule,7)}{label(360,306,'光导鼓表面',muted,24)}
      {v===3&&rect(66,87,588,54,'#f7f1e1',rule,5)}
      {repeat(12,i=>{
        const dark=[1,2,5,6,7,10].includes(i),x=96+48*i
        return <>{(v===0||dark)&&ion(x,253,1,11)}
          {v===1&&(dark?rect(x-23,151,46,10,ink):arrow(x,151,x,229,teal,3,13))}
          {v>=2&&dark&&ion(x,v===2?226:127,-1,11)}</>
      })}
      {gauges(['阶段',stages[v]],['暗区',v?'保留正电':'均匀带电',red],['墨粉',v<2?'未显影':v===2?'吸附在鼓面':'已转到纸上',teal])}</>,
    v=>'当前工序为'+stages[Math.round(v)],select(stages,0)),
  lab('同时改变两组电压','电压相同，储能可以相差多少？','两组均已换算为毫焦耳。','电压','kV',[1,6,.01,1],[1,2,3,6],v=>
    chart(v,[1,2,3,4,5,6],[0,.5,1,1.5,2],'U / kV','W / mJ',[['10 pF',blue,x=>.005*x*x],['100 pF',teal,x=>.05*x*x]]),
    v=>'储能相差 '+fmt(.045*v*v,3)+' mJ',{drag:axisDrag(1,6)}),
  lab('移动到四十千伏每米','半径减半，两条直线斜率之比是多少？','同电量、小雷诺数、横向已达终速，忽略颗粒之间的相互作用。','场强','kV/m',[0,80,.1,0],[0,20,40,80],v=>
    chart(v,[0,20,40,60,80],[0,1,2,3,4,5],'kV/m','终速 / (mm/s)',[['5 μm',blue,x=>drift(x,5)],['10 μm',teal,x=>drift(x,10)]]),
    v=>'小球 '+fmt(drift(v,5))+' mm/s，大球 '+fmt(drift(v,10))+' mm/s',{drag:axisDrag(0,80)}),
]
