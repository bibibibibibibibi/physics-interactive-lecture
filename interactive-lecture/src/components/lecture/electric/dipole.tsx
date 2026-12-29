import { blue, teal, red, ink, muted, ice, rule, PI, cos, sin, deg, hypot, arrow, dot, ring, line, guide, label, repeat } from '../teaching/figures/kit'
import { type Instrument, scene, horizontal, fmt, result } from '../kinematics/instruments'
import { paper, gauges, keys } from '../dynamics/apparatus'
import { ion, sign, span } from './electrodes'

export const torque=(angle:number)=>-sin(angle*deg)
export const energy=(angle:number)=>-cos(angle*deg)

// Time unit sqrt(I/pE). For a release at pi/2 the period is
// 4 K(1/sqrt(2)) = 2 pi / AGM(1,1/sqrt(2)).
function period() {
  let a=1,b=Math.SQRT1_2
  for(let i=0;i<6;i++) [a,b]=[(a+b)/2, Math.sqrt(a*b)]
  return 2*PI/a
}
const T=period()
export function releaseAt(fraction:number) {
  const steps=512,h=fraction*T/steps
  let a=PI/2,w=0
  for(let i=0;i<steps;i++){
    const k1=-sin(a),v2=w+h*k1/2,k2=-sin(a+h*w/2)
    const v3=w+h*k2/2,k3=-sin(a+h*v2/2)
    const v4=w+h*k3,k4=-sin(a+h*v3)
    a+=h*(w+2*v2+2*v3+v4)/6
    w+=h*(k1+2*k2+2*k3+k4)/6
  }
  return {angle:a/deg,omega:w}
}
function rotor(a:number,arm=false) {
  const x=116*cos(a*deg),y=116*sin(a*deg)
  return <>{repeat(5,i=>arrow(56,103+58*i,664,103+58*i,rule,2,12))}
    {line(360-x,219+y,360+x,219-y,ink,8)}
    {span(360-x,219+y,1.68*x,1.68*y,teal)}
    {arm&&<>{guide(360+x,219-y,635,219-y)}{guide(360-x,219+y,635,219+y)}
      {line(635,219-y,635,219+y,ink,4)}{label(661,227,'d',ink,23)}</>}
    {span(360+x,219-y,99,0,red)}{span(360-x,219+y,-99,0,blue)}
    {ion(360+x,219-y,1,18)}{ion(360-x,219+y,-1,18)}{dot(360,219,6,ink)}
  </>
}
function turning(page:number) {
  const lo=page===3?-180:page===5?-20:0,hi=page===5?200:180
  const presets=page===3?[-90,0,90,180]:page===5?[-10,10,170,190]:[0,60,90,180]
  return scene('转动正端','从哪个方向偏离平衡？','右向匀强场，从电场方向逆时针量角，力矩与势能均以 pE 为单位。','角度','°',
    [lo,hi,1,page===5?0:90],presets,(a,s)=><>
      {keys(['正端受力',red],['负端受力',blue],['场向右',muted])}
      {rotor(a,page===2&&s>1)}
      {gauges(['合力','0',ink],page===2?['力臂 / 杆长',fmt(Math.abs(torque(a)),3),teal]:['势能',sign(energy(a),3),teal],
        ['轴向力矩',page===3&&s<3?'用右手':sign(torque(a),3),blue])}
    </>,a=>result('夹角',a,'°'),{drag:([x,y],last)=>{
      if(hypot(x-360,y-219)<10)return last
      const u=Math.atan2(219-y,x-360)/deg
      if(page===5&&u< -90)return 360+u
      if(lo===0&&y>219)return x>=360?0:180
      return u
    }})
}
const anglePlot=paper(180,1,-1,0,[99,111,493,211])
export const dipole:Instrument[]=[
  turning(1),turning(2),turning(3),
  scene('转动偶极子','势能下降时做了多少功？','取 p = 2 × 10⁻⁸ C·m，E = 500 N/C。垂直时势能取零。','角度','°',[0,180,1,90],[0,60,90,180],(a,s)=><>
    {keys(['势能',blue],['力矩',teal])}
    {anglePlot.grid([0,45,90,135,180],[-1,-.5,0,.5,1],'°','除以 pE 后')}
    {s>=3&&anglePlot.graph(energy)}{anglePlot.graph(torque,teal)}
    {anglePlot.cursor(a,[torque(a),teal])}{s>=3&&dot(...anglePlot.point(a,energy(a)),8,blue)}
    {gauges(['势能',sign(10*energy(a))+' μJ'],['从同向起算的增量',fmt(10*(1+energy(a)))+' μJ',ink])}
  </>,a=>result('M / (pE)',torque(a)),{drag:anglePlot.drag}),
  turning(5),
  scene('改变轴向梯度','哪一端的力更大？','取场的相对变化 gℓ/E₀。用 qE₀ 作力的单位。','相对变化','',[0,1,.01,.5],[0,.25,.5,1],v=><>
    {keys(['正端受力',red],['负端受力',blue],['合力',teal])}
    {repeat(5,i=>span(76+114*i,119,73*(1+v*(i-2)/4),0,muted))}
    {line(246,228,474,228,ink,6)}{span(474,228,108*(1+v/2),0,red)}{span(246,228,-108*(1-v/2),0,blue)}
    {ion(246,228,-1)}{ion(474,228,1)}{span(360,322,v*108,0)}
    {gauges(['左端',sign(-1+v/2,3)],['右端',sign(1+v/2,3),red],['合力',sign(v),teal])}
  </>,v=>result('相对合力',v),{drag:horizontal(95,525)}),
  scene('改变外场','取向和形变有何区别？','上排为永久偶极子取向示意，下排示意电荷中心分离。非材料的定量响应曲线。','相对场强','',[0,1,.05,0],[0,.25,.5,1],(v,s)=>{
    const angles=[12,-168,-51,129,79,-101,147,-33].map(a=>a*deg*(1-.69*v))
    const x=angles.reduce((z,a)=>z+cos(a),0)/angles.length
    return <>{keys(['取向',teal],['感应',blue])}
      {span(95,91,465*v,0,ink)}
      {angles.map((a,i)=>{
        const u=90+76*i,r=23*cos(a),h=23*sin(a)
        return <g key={i}>{span(u-r,174+h,2*r,2*h)}{ion(u-r,174+h,-1,10)}{ion(u+r,174-h,1,10)}
          {s>1&&<>{ring(u-9*v,304,26,blue,ice,2)}{dot(u+10*v,304,9,red)}</>}</g>
      })}
      {gauges(['上排平均水平分量',fmt(x,3)+' p',teal],['下排中心距 / 最大值',s>1?fmt(v):'待观察'])}</>
  },v=>result('相对场强',v),{drag:horizontal(95,465)}),
  scene('推进释放后的时间','力矩为零时，杆在静止吗？','从直角静止释放。转速按 √(pE/I) 归一化，能量单位取 pE。','时间 / 周期','',[0,1,.005,0],[0,.25,.5,.75],v=>{
    const {angle,omega}=releaseAt(v)
    return <>{keys(['正端受力',red],['负端受力',blue],['场向右',ink])}{rotor(angle)}
      {gauges(['夹角',sign(angle,1)+'°',ink],['角速度',sign(omega,3),blue],['转动动能',fmt(.5*omega**2,3),teal])}</>
  },v=>result('力矩 / (pE)',torque(releaseAt(v).angle),'',3),{drag:horizontal(68,585),tourSeconds:14}),
]
