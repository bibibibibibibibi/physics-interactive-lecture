import {setup,fallback,range,row,signed} from './td-instruments.js'

export function rod({left,right,position,area}) {
  const gradient=right-left // 1 m
  const flux=-400*gradient
  return {temperature:left+gradient*position,gradient,flux,power:flux*area*1e-4}
}
const experiment=setup({
  id:'td-rod',title:'双棒稳态导热仪',
  numericTask: '把探头移至 0.25 m 与 0.75 m，各记录一次。用两点温差算出斜率，再对调热源。中点温度和热流方向各有什么变化？',
  task:'两根棒中点都读 40 ℃。将金色探头移到 0.25 m 和 0.75 m，分别记录两次。再对调热源，检验热流的方向。',
  model:'上棒两端温度可调，下棒两端恒为 40 ℃。等截面、侧面隔热、无内热源，棒长 1 m，热导率取 400 W/(m·K)。每次调节直接给出新的稳态。热流向右为正，颜色表示温度，箭头只标方向，截面放大示意。',
  legend:[{label:'热端',color:'#f07539'},{label:'冷端',color:'#338bea'},{label:'热流方向',color:'#fff5ca'}],
  controls:[range('position','探头位置',0,1,.01,.5,'m',2),range('left','左端温度',0,80,1,60,'℃'),
    range('right','右端温度',0,80,1,20,'℃'),range('area','上棒截面积',.5,3,.5,1,'cm²',1)],
  calculate:rod,
  read:(_,s)=>[row('上棒温度',s.temperature.toFixed(1)+' ℃',true),row('下棒温度','40.0 ℃'),
    row('温度梯度',signed(s.gradient,0)+' K/m'),row('热流密度',signed(s.flux,0)+' W/m²'),row('上棒热流率',signed(s.power)+' W'),row('下棒热流率','0 W')],
  chart:{title:'两棒的温度剖面',xLabel:'距左端 / m',yLabel:'温度 / ℃',xTicks:[0,.25,.5,.75,1],yTicks:[0,20,40,60,80],
    legend:['上棒','下棒'],note:'同一位置的读数可以相同。用两点间的温差除以距离，比较两条曲线的斜率。'},
  labels:['上棒 / ℃','下棒 / ℃','热流率 / W'],equation:'Q̇ = −κA ΔT / L',hint:'左右拖动金色探头',
  presets:[['中点',{position:.5,left:60,right:20}],['左侧测温',{position:.25}],['右侧测温',{position:.75}],['同温',{left:40,right:40}]],
  slider:{max:100,step:1,title:'探头位置',move:v=>({position:v/100})},
  action:['对调热源',v=>({left:v.right,right:v.left})],
  dial:(v,s)=>({indicators:[s.temperature.toFixed(1),'40.0',signed(s.power)],detail:v.left+' → '+v.right+' ℃',x:v.position,
    offset:v.position*100,position:'位置 '+v.position.toFixed(2)+' m',cursor:s.temperature.toFixed(1)+' ℃',curves:[x=>v.left+s.gradient*x,()=>40]}),
  create(b){
    const {T,group,box,cylinder,ring,steel,chrome,brass,ivory,enamel,mesh,paint,support,display,scale,bolt}=b
    const grip=group('双点温度探头')
    const bars=[],stations=[],meters=[],arrows=[]
    const color=t=>new T.Color('#0865ff').lerp(new T.Color('#ffe9ac'),Math.max(0,Math.min(1,(t-20)/20))).lerp(new T.Color('#ff3809'),Math.max(0,Math.min(1,(t-40)/20)))
    for (const side of [-1,1]){
      const x=1.845*side
      for(const z of [-.44,.44])support(x,.34,z)
      box(.51,1.98,1.23,x,-.12,0,enamel)
      box(.53,.08,1.25,x,.90,0,chrome)
      box(.53,.10,1.25,x,-1.15,0,steel)
      for(let i=0;i<3;i++)box(.38,.045,.06,x,-.13+i*.119,.62,brass)
      for(const d of [-1,1])bolt(x+d*.18,.76,.626)
      for(const y of [.46,-.66]){
        const paintEnd=paint(0xbdbdbd)
        cylinder(.246,.56,x,y,0,paintEnd,'x')
        box(.414,.28,.047,x,y,.632,paintEnd)
        for(let i=0;i<4;i++)cylinder(.252,.02,x+side*(.09+i*.049),y,0,steel,'x')
        ring(.186,.031,side*1.574,y,0,brass,'x')
        stations.push({side,y,paintEnd})
      }
      support(1.04*side,-1.31,.62,.072)
      meters.push(display(side*1.04,-1.236,.98,1.25,.396))
    }
    for (const y of [.46,-.66]){
      const geometry=new T.CylinderGeometry(.14,.14,3.2,48,40)
      const p=geometry.getAttribute('position'), colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
      geometry.setAttribute('color',colors)
      const bar=mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.25}),0,y,0)
      bar.rotation.z=-Math.PI/2
      bars.push({bar,p,colors,y})
      ring(.263,.033,0,y,0,brass,'x',grip)
      cylinder(.265,.048,0,y,0,brass,'x',grip)
      cylinder(.049,.30,0,y,.224,chrome,'z',grip)
    }
    scale(0,.006,.49,3.49,.212,['0','0.25','0.50','0.75','1'],5)
    cylinder(.046,3.78,0,1.16,0,chrome,'x')
    for(const x of [-1.847,1.847])cylinder(.072,.306,x,1.056,0,brass)
    cylinder(.058,1.85,0,.247,.37,brass,'y',grip)
    const index=mesh(new T.ConeGeometry(.071,.116,12),b.paint(0xba260a),0,.141,.51,grip)
    index.rotation.z=Math.PI
    box(.196,.221,.55,0,1.155,.183,brass,grip)
    cylinder(.125,.211,0,1.155,.519,b.rubber,'z',grip)
    const fill=new T.MeshBasicMaterial({color:0xfff4c6})
    for(let i=0;i<5;i++){
      const a=mesh(new T.ConeGeometry(.061,.155,12),fill,0,.46,.155)
      arrows.push(a)
    }
    return {
      connect(api){api.instrument({name:'测温探头',object:grip,key:'position',pixels:()=>api.canvas.clientWidth*.46,hint:'沿刻度移动两支探头'})},
      set(v,s) {
        grip.position.x=3.12*(v.position-.5)
        meters[0]('上棒 / ℃',s.temperature.toFixed(1));meters[1]('下棒 / ℃','40.0')
        for(const {side,y,paintEnd} of stations)paintEnd.color.copy(color(y<0?40:side<0?v.left:v.right))
        for(const {bar,p,colors,y} of bars) {
          const r=y<0?1:Math.sqrt(v.area)
          bar.scale.set(r,1,r)
          for(let i=0;i<p.count;i++){
            const c=color(y<0?40:v.left+s.gradient*(p.getY(i)/3.2+.5))
            colors.setXYZ(i,c.r,c.g,c.b)
          }
          colors.needsUpdate=true
        }
        for(const a of arrows){
          a.visible=s.power!==0
          a.rotation.z=-Math.sign(s.power)*Math.PI/2
          a.position.z=.148*Math.sqrt(v.area)
        }
      },
      frame(dt,t,v){
        if(v.left===v.right)return false
        arrows.forEach((a,i)=>{a.position.x=Math.sign(v.left-v.right)*(-1.4+((i+t*.55)%5)*.56)})
      },
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

