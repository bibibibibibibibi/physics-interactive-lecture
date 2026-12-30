import {setup,range,mode,row,fallback} from './td-instruments.js'
import {marks,dialKnob} from './td-kinetics.js'
import {tube} from './td-transport-bench.js'
import {camera,keys,base,barrel,coil,move,tap,clean,j,line,choose} from './td-first-law-bench.js'

const paths=[['poly','多方'],['isoV','定容'],['isoP','定压'],['isoT','等温'],['adiabatic','可逆绝热']]
const gamma=5/3
const pressure=(v,n)=>300*(2/v)**n
export function processPoint(which,n,f){
  const exponent=which==='adiabatic'?gamma:which==='isoT'?1:which==='isoP'?0:n
  const heating=which==='isoP'||which==='isoV'
  const v=which==='isoV'?2:which==='isoP'?2*(1+f/3):2+2*f
  const p=which==='isoV'?300+100*f:pressure(v,exponent)
  const t=heating?300+100*f:p*v/2
  const logRatio=Math.log(v/2),d=1-exponent
  // expm1 keeps the power-law difference accurate near the isotherm.
  const w=which==='isoV'?0:-600*(d===0?logRatio:Math.expm1(d*logRatio)/d)
  const u=3*(t-300)
  return {v,p,t,w,u,q:u-w,slope:which==='isoV'?null:-exponent*p/v}
}
export function processRun({path,n,progress}){
  const at=key=>processPoint(key,n,progress/100)
  const reference=path==='adiabatic'?'isoT':'adiabatic'
  return {...at(path),reference,other:at(reference),all:paths.map(([key,label])=>({label,...at(key)}))}
}
const next=choose(paths.map(p=>p[0]),'path')
const name=key=>paths.find(([k])=>k===key)[1]
function curve(key,v,s){
  if(key==='isoV')return line([[2,300],[2,400]],s.p)
  const end=processPoint(key,v.n,1).v
  const n=key==='adiabatic'?gamma:key==='isoT'?1:key==='isoP'?0:v.n
  return x=>x<2||x>end+1e-9?NaN:pressure(x,n)
}
function rig(b){
  base(b,0,-1.248,0,4.048,1.652)
  const pair=[-1,1].map(d=>{
    const x=d*1.036
    const gas=barrel(b,{x,r:.572,y:-1.103,h:1.892,ticks:['0','1','2','3','4']})
    const heat=coil(b,x,-1.09,0,.638,.488,4)
    b.cylinder(.098,.166,0,.201,0,b.chrome,'y',gas.piston)
    b.cylinder(.394,.111,0,.295,0,b.brass,'y',gas.piston)
    const lid=b.cylinder(.659,.052,x,-1.096,0,b.paint(0xf39f32))
    const name=b.screen(1.27,.348,x,-1.217,.862)
    const gauge=b.display(x,1.493,.114,1.039,.359)
    b.support(x,1.411,-.538,.061)
    tube(b,[[x-.531,-1.057,.118],[x-d*.705,-1.007,.309],[x-d*.853,-1.179,.123],[0,-1.208,0]],b.dark,.021)
    return {gas,name,heat,gauge,lid}
  })
  b.box(.503,.795,.337,0,.251,-.078,b.enamel)
  b.support(0,-.097,-.068)
  const wheel=dialKnob(b,0,.384,.116)
  marks(b,'n',0,.046,.12,.299,.169)
  return {
    connect(api){
      move(api,pair[0].gas.piston,'progress','左活塞','拖动比较同一进度',true)
      move(api,wheel,'n','指数旋钮','多方模式下改变指数')
      tap(api,pair[1].gas.piston,'对照缸','轮换左缸过程',next)
    },
    set(v,s){
      wheel.rotation.z=-v.n*2.78
      pair.forEach(({gas,name:show,heat,gauge,lid},i)=>{
        const state=i?s.other:s
        const k=i?s.reference:v.path
        gas.set(state.v/4,state.t/300)
        show(name(k)+'   V / L',clean(state.v))
        heat(state.q/250)
        lid.visible=k==='adiabatic'
        gauge('温度 / K',clean(state.t,1))
      })
    },
    frame(dt){pair.forEach(p=>p.gas.frame(dt))},
  }
}
const experiment=setup({
  id:'td-process',title:'双缸气体过程比较仪',camera,
  task:'左缸换选五种约束。比较定容和定压升温 100 K 的热量，再比较膨胀至 4 L 时的温度。把多方指数从 1.4 降到 1 检验对数极限。',
  model:'相同初态 2 L、300 kPa、300 K，单原子理想气体，νR = 2 J/K，定容热容 3 J/K。定容和定压以温升为进度，其余以体积增量为进度。右缸默认绝热，左缸选绝热时右缸改作等温。热丝颜色示意热交换，装置比例和分子运动仅作示意。',
  legend:keys('理想气体','可动活塞','加热丝'),
  controls:[mode('path','左缸约束',paths),range('n','多方指数 n',0,2,.01,1.4,'',2),range('progress','进度',0,100,1,100,'%',0)],
  calculate:processRun,
  read:(v,s)=>[row('左缸吸热 Q',j(s.q),true),row('左缸体积',clean(s.v,3)+' L'),row('左缸压强',clean(s.p)+' kPa'),
    row('左缸温度',clean(s.t)+' K'),row('外界功 W',j(s.w)),row('内能增量',j(s.u)),
    row('局部斜率',s.slope===null?'竖直':clean(s.slope)+' kPa/L'),
    row('右缸过程',name(s.reference)),row('右缸吸热',j(s.other.q)),
    ...s.all.map(a=>row(a.label+' · 末温 / 外界功',clean(a.t,1)+' K / '+clean(a.w,1)+' J'))],
  chart:{title:'从同一起点出发',xTicks:[2,2.5,3,3.5,4],yTicks:[0,100,200,300,400],xLabel:'体积 / L',yLabel:'压强 / kPa',
    legend:['左缸路径','右缸对照'],note:'两缸按各自的终点条件结束。定容时横坐标固定，定压时走到 8/3 L。右缸默认绝热，左选绝热时与等温对照。'},
  labels:['外界功 / J','吸热 / J','内能增量 / J'],equation:'ΔU = 3 ΔT　Q = ΔU − W',
  hint:'拖动左活塞，点击右活塞切换约束',
  presets:[['定容',{path:'isoV',progress:100}],['定压',{path:'isoP',progress:100}],['等温',{path:'isoT',progress:100}],['绝热',{path:'adiabatic',progress:100}],['多方',{path:'poly',n:1.4,progress:100}]],
  slider:{max:100,step:1,title:'过程进度',move:progress=>({progress})},action:['下一种',next],
  dial:(v,s)=>({indicators:[s.w,s.q,s.u].map(n=>clean(n)),detail:name(v.path)+(v.path==='poly'?' n = '+clean(v.n):'')+' / '+name(s.reference),
    offset:v.progress,position:v.progress+'%',x:s.v,cursor:clean(s.p,1)+' kPa',curves:[curve(v.path,v,s),Object.assign(curve(s.reference,v,s.other),{marker:s.other.v})]}),
  create:rig,
})
export default experiment
export const showFallback=element=>fallback(element,experiment)
