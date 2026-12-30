import {setup,range,mode,row,fallback} from './td-instruments.js'
import {marks} from './td-kinetics.js'
import {tube} from './td-transport-bench.js'
import {camera,keys,base,barrel,controller,manometer,move,tap,clean,j,line} from './td-first-law-bench.js'

const pressure=v=>200/v
export function loadState({v,drag,speed,direction,n}){
  const p=pressure(v),r=drag+20*speed
  const down=p+r,up=p-r,load=direction==='up'?up:down
  const target=200*Math.LN2
  if(!n)return {p,r,load,up,down,loss:2*r,force:5*r,out:target-r,back:target+r,target}
  // No intermediate equilibrium curve is assumed during a finite step.
  const depart=[[1,200]],returning=[[1,200]]
  let out=0,back=0
  for(let k=1;k<=n;k++){
    const a=1+(k-1)/n,b=1+k/n
    out+=pressure(b)/n;back+=pressure(a)/n
    depart.push([a,pressure(b)],[b,pressure(b)])
    returning.push([b,pressure(a)],[b,pressure(b)])
  }
  const index=Math.min(n,Math.max(1,Math.ceil((v-1)*n-1e-9)))
  const right=pressure(1+index/n),left=pressure(1+(index-1)/n)
  return {p,depart,returning,load:direction==='up'?right:left,up:right,down:left,loss:back-out,out,back,target}
}

const direction=mode('direction','读数方向',[['up','向外膨胀'],['down','压回原位']])
const position=range('v','活塞处体积',1,2,.01,1.5,'L',2)
const change=v=>({direction:v.direction==='up'?'down':'up'})
const standard={v:1.5,direction:'up',drag:5,speed:0}
function makeRig(b,steps){
  const {box,cylinder,brass,steel,chrome,group,dark,ring}=b
  base(b,-.78,-1.23,0,2.16,1.66)
  const gas=barrel(b,{x:-.91,y:-1.08,r:.574,h:1.814,ticks:['0','0.5','1','1.5','2']})
  cylinder(.106,.298,0,.209,0,chrome,'y',gas.piston)
  cylinder(.544,.085,0,.361,0,dark,'y',gas.piston)
  const stack=group('负载砝码',gas.piston)
  const weights=Array.from({length:9},(_,i)=>{
    const disk=cylinder(.459,.058,0,.443+i*.064,0,i%3===2?steel:brass,'y',stack)
    return disk
  })
  const block=group('摩擦夹块')
  for(const d of [-1,1]){
    box(.24,.246,.505,-.91+d*.699,.115,.013,b.paint(0xbe4828),block)
    cylinder(.052,.258,-.91+d*.92,.115,0,chrome,'x',block)
    cylinder(.109,.064,-.91+d*1.03,.115,0,brass,'x',block,6)
    b.bolt(-.91+d*.729,.113,.269,block)
  }
  block.visible=!steps
  b.support(1.14,1.05,-.513,.089)
  const needle=manometer(b,1.14,.715,.085,240,'kPa',.489)
  tube(b,[[1.14,.124,0],[1.14,.054,-.439],[.547,-.31,-.59],[-.231,-.759,-.475],[-.432,-.76,-.239]],brass,.042)
  const screen=b.display(1.14,-.29,.39,1.172,.462)
  const dial=controller(b,1.14,-1,.34,steps?'级数 N':'干摩擦')
  marks(b,'负载压强',1.14,1.398,.04,.86,.183)
  const stop=ring(.565,.036,-.91,.738,0,chrome,'y')
  return {
    connect(api){
      move(api,gas.piston,'v','活塞','沿刻度升降活塞',true)
      move(api,dial,steps?'n':'drag','调节轮',steps?'改变阶跃数':'改变干摩擦压强')
      tap(api,stop,'上止挡','切换负载方向',change)
    },
    set(v,s){
      gas.set(v.v/2)
      block.position.y=gas.piston.position.y-.024
      weights.forEach((w,i)=>{w.visible=i<Math.round(s.load/26)})
      dial.rotation.z=steps?-v.n*.18:-v.drag*.5
      screen('负载 / kPa',clean(s.load))
      needle(s.load)
    },frame:gas.frame,
  }
}
function make(steps){
  return setup({
    id:'td-loading',title:'活塞负载与往返耗散',camera,
    task:steps?'依次卸载 1、2、10 次，记录膨胀功与复原功之差。沿阶梯移动活塞，对照等温极限。':'在 1.5 L 切换膨胀和压缩，用负载压强差反求摩擦力。再以两种速率往返，外推零速耗散。',
    model:'同温平衡端点满足 pV = 200 kPa·L。'+(steps?
      '每一级等体积增量，在下一平衡位置对应的恒定负载下完成，随后充分弛豫。阶梯只表示外载，分界处读左侧平台，初端读第一阶。':
      '活塞面积 50 cm²，行程 0.20 m。忽略惯性，气体压强为 200/V。负载压强与气体压强相差干摩擦项和 20u kPa，u 用 m/s。零速表示滑动速率趋零。')+'砝码、行程与示踪粒子按示意比例显示。',
    legend:keys('恒温气体','负载砝码',steps?'仪表指针':'摩擦夹块'),
    controls:[position,direction,...(steps?[range('n','等体积阶跃数',1,40,1,2,'次',0)]:
      [range('drag','干摩擦等效压强',0,12,.5,5,'kPa',1),range('speed','滑动速率 u',0,.15,.005,0,'m/s',3)])],
    calculate:loadState,
    read:(v,s)=>[row('往返净耗散',j(s.loss),true),row('膨胀负载',clean(s.up)+' kPa'),
      row('压缩负载',clean(s.down)+' kPa'),row('负载所得功',j(s.out)),row('压回复原功',j(s.back)),
      row('无摩擦可逆输出',j(s.target)),...(steps?[row('每级体积差',clean(1/v.n,3)+' L'),row('耗散 × 级数',j(s.loss*v.n))]:
        [row('气体压强',clean(s.p)+' kPa'),row('阻力大小',clean(s.force,1)+' N'),row('干摩擦耗散',j(2*v.drag))])],
    chart:{title:steps?'分级负载的往返面积':'同一体积的两次负载',xTicks:[1,1.25,1.5,1.75,2],yTicks:[0,60,120,180,240],
      xLabel:'体积 / L',yLabel:'负载压强 / kPa',legend:['膨胀','压缩'],
      note:steps?'每一级宽度为 1/N 升。两个阶梯之间的总面积是 100/N 焦耳。':'两线间距的一半乘活塞面积，得到阻力。曲线形状来自气体压强，间距来自阻力。'},
    labels:['膨胀输出 / J','压回输入 / J','耗散 / J'],
    equation:steps?'E = W回 − W出 = 100 / N':'E = 2 (p干 + 20u) ΔV',
    hint:steps?'拖动活塞沿阶梯读负载，旋钮改变级数':'拖动活塞读负载，旋钮改变干摩擦',
    presets:steps?[1,2,10,40].map(n=>[n+' 级',{n,v:1.5,direction:'up'}]):
      [['光滑',{...standard,drag:0}],['干摩擦',standard],['0.05 m/s',{...standard,speed:.05}],['0.10 m/s',{...standard,speed:.1}]],
    slider:{max:100,step:1,title:'体积位置',move:t=>({v:1+t/100})},action:['换向',change],
    dial:(v,s)=>({indicators:[s.out,s.back,s.loss].map(n=>clean(n)),
      detail:(v.direction==='up'?'膨胀':'压缩')+'负载 '+clean(s.load)+' kPa',
      offset:(v.v-1)*100,position:clean(v.v)+' L',x:v.v,cursor:clean(s.load)+' kPa',
      curves:steps?[line(s.depart,s.up),line(s.returning,s.down)]:[x=>pressure(x)-s.r,x=>pressure(x)+s.r]}),
    create:b=>makeRig(b,steps),
  })
}
const experiment=make(false),stairs=make(true)
export const arrange=key=>key==='steps'?stairs:experiment
export default experiment
export const showFallback=(element,key)=>fallback(element,arrange(key))
