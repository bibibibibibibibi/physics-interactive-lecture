import {setup,range,mode,row,fallback} from './td-instruments.js'
import {engineState} from './td-engine.js'
import {marks,gauge,dialKnob} from './td-kinetics.js'
import {camera,keys,base,barrel,coil,move,tap,clean,choose,j,line,manometer} from './td-first-law-bench.js'
import {R,entropy} from './td-second-law-bench.js'

const heatCapacity=1.5*R
const switchPath=choose(['heat','expand'],'path')
const point=(v,t,t0)=>({v,t,p:R*t/v,ds:heatCapacity*Math.log(t/t0)+R*Math.log(v/10)})
const coords=(s,pv)=>pv?[s.v,s.p]:[s.ds,s.t]
const advance=max=>v=>({progress:v.progress>=max?0:100*Math.floor(v.progress/100+1)})
export function entropyPaths({path,progress,view}){
  const pv=view==='pv',current=Math.min(1,Math.floor(Math.max(0,progress-1)/100))
  function at(which,f){
    const step=which==='heat'?1:0
    const vol=10*(1+Math.min(1,Math.max(0,f-step)))
    const t=300*(1+Math.min(1,Math.max(0,f-(1-step))))
    const out=R*(step?600:300)*Math.log(vol/10),u=heatCapacity*(t-300)
    return {...point(vol,t,300),out,u,q:u+out}
  }
  const vertices=which=>Array.from({length:65},(_,i)=>coords(at(which,i/32),pv))
  const s=at(path,progress/100),start=at(path,current)
  return {...s,here:coords(s,pv),name:(path==='heat')===(current===0)?'定容加热':'等温膨胀',
    total:at(path,2),other:at(switchPath({path}).path,2),dq:s.q-start.q,dw:s.out-start.out,
    route:vertices(path),contrast:vertices(switchPath({path}).path)}
}
export function entropyCycle({width,progress,view}){
  const pv=view==='pv'
  const s=engineState({ratio:Math.exp(width/R),progress})
  const state=point(s.v,s.t,600)
  // Use the fourth chapter's piston trajectory for both coordinates.
  // T dS is integrated along the isotherms only, never across an adiabat.
  const full=[[0,600],[width,600],[width,300],[0,300],[0,600]]
  const here=coords(state,pv)
  const pvPath=list=>list.map(([v,p])=>[s.v3*v,p])
  return {...state,name:s.name,here,dq:s.q,dw:s.output,out:s.running.out,u:s.running.du,
    q:s.running.absorbed-s.running.rejected,total:s.total,maxV:s.v3,
    route:pv?pvPath(s.travel):[...full.slice(0,s.current+1),here],
    contrast:pv?pvPath(s.vertices):full}
}
function charts(paths){
  const legend=paths?['所选路径','对照路径']:['已行进','完整循环']
  const ts={title:'温度–熵图',xTicks:paths?[0,3,6,9,12,15]:[0,1,2,3,4,5,6],yTicks:[0,150,300,450,600],
    xLabel:'相对初态的熵 / (J/K)',yLabel:'温度 / K',legend,note:paths?'两条可逆路径的横向总跨度相同。各自曲线下的有向面积是吸热量。':'绝热段竖直，传热为零。顺时针围住的面积给出每圈净吸热。'}
  const pv={title:'压强–体积图',xTicks:paths?[0,5,10,15,20]:[0,10,20,30,40,50,60],yTicks:[0,100,200,300,400,500],
    xLabel:'体积 / L',yLabel:'压强 / kPa',legend,note:paths?'定容段没有体积功。高温等温线在上方，膨胀同样的体积时做功较大。':'每段下方有向面积是对外功。绝热段虽无热量交换，活塞仍移动。'}
  return {views:v=>v.view==='pv'?pv:ts}
}
function rig(b,paths,chart){
  base(b,0,-1.263,0,4.305,1.505)
  const x=-1.174,h=1.804,y=-1.103
  const gas=barrel(b,{x,y,h,r:.623,ticks:paths?['0','6','12','18','24']:['0','15','30','45','60']})
  const jacket=coil(b,x,y+.056,0,.7,.298,5)
  b.cylinder(.065,1.144,0,.641,0,b.chrome,'y',gas.piston)
  b.cylinder(.19,.108,0,1.199,0,b.brass,'y',gas.piston)
  b.box(.72,.129,.451,x,.999,-.019,b.steel)
  b.support(x,1.048,-.671)
  const needle=manometer(b,x,1.234,.267,600,'kPa',.328)
  b.box(2.169,2.448,.969,.868,.043,-.077,b.enamel)
  b.support(1.338,-1.117,-.11)
  const dial=gauge(b,.872,.563,.51,1.853,1.156)
  const knob=dialKnob(b,.344,-.739,.425)
  marks(b,paths?'改路径':'等温熵宽',.344,-1.054,.418,.72,.17)
  const main=b.screen(.98,.578,1.327,-.785,.488)
  const buttons=[]
  for(const [i,label] of ['T – S','p – V'].entries()){
    const group=b.group(label),cx=.356+1.024*i
    b.box(.872,.259,.124,cx,-.262,.458,b.dark,group)
    marks(b,label,cx,-.262,.524,.635,.179,group)
    const lamp=b.paint(0x60747d)
    b.cylinder(.046,.035,cx-.353,-.26,.537,lamp,'z',group)
    buttons.push({group,lamp})
  }
  for(const d of [-1,1])for(const t of [-1,1])b.bolt(.87+d*.993,.03+t*1.122,.414)
  return {
    connect(api){
      api.instrument({object:gas.piston,key:'progress',name:'活塞',hint:'横拖逐段推进',axis:[1,0,0],pixels:()=>api.canvas.clientWidth*.41})
      buttons.forEach(({group},i)=>tap(api,group,'坐标开关','在同一状态换图',()=>({view:i?'pv':'ts'})))
      if(paths)tap(api,knob,'路径开关','切换加热和膨胀顺序',switchPath)
      else move(api,knob,'width','等温熵宽','改变等温膨胀的熵增量')
    },
    set(v,s){
      const pv=v.view==='pv',axes=chart.views(v)
      gas.set(s.v/(paths?24:60),s.t/300)
      needle(s.p)
      jacket(Math.sign(s.dq))
      main('温度 / K',clean(s.t,1))
      knob.rotation.z=paths?(v.path==='heat'?0:Math.PI):-v.width*.87
      buttons.forEach(({lamp},i)=>{
        lamp.emissive.set(0x21df97)
        lamp.emissiveIntensity=i===Number(pv)?1.73:0
      })
      dial(pv?'p / kPa  ·  V / L':'T / K  ·  ΔS / (J/K)',(ctx,w,h)=>{
        const X=n=>.05*w+.90*w*n/axes.xTicks.at(-1)
        const Y=n=>.94*h-.88*h*n/axes.yTicks.at(-1)
        ctx.strokeStyle='#567681'
        ctx.lineWidth=1.8
        for(const val of axes.xTicks){ctx.beginPath();ctx.moveTo(X(val),Y(0));ctx.lineTo(X(val),Y(axes.yTicks.at(-1)));ctx.stroke()}
        for(const val of axes.yTicks){ctx.beginPath();ctx.moveTo(X(0),Y(val));ctx.lineTo(X(axes.xTicks.at(-1)),Y(val));ctx.stroke()}
        for(const [i,points] of [s.contrast,s.route].entries()){
          ctx.strokeStyle=i?'#61f6ef':'#e4b76e'
          ctx.lineWidth=i?6:4
          ctx.beginPath()
          points.forEach(([x,y],j)=>j?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)))
          ctx.stroke()
        }
        ctx.beginPath();ctx.arc(X(s.here[0]),Y(s.here[1]),11,0,Math.PI*2);ctx.fillStyle='#ff8d59';ctx.fill()
      },clean(s.here[1],1)+'   ·   '+clean(s.here[0],2))
    },frame:gas.frame,
  }
}

function station(paths){
  const chart=charts(paths),max=paths?200:400
  return setup({
    id:'td-entropy',title:'活塞与温熵图',camera,legend:keys('理想气体','活塞','热交换套'),
    task:paths?'比较同一对初末态。先升温再膨胀，走完两段后保留读数。改为先膨胀再升温，比较热、功与熵变。':
      '选择熵宽 2 J/K，按「下一段」到达各角点。分别在两张图上看绝热膨胀，记录本段热量和本段功，再把四段的结果相加。',
    model:'1 mol 单原子理想气体，初始体积 10 L。各段准静态可逆，功以气体输出为正。横轴熵以初态为零，每段各占 100 格。'+
      (paths?'由 300 K、10 L 到 600 K、20 L。定容升温与一列温度相差无穷小的热库接触。':'两热源为 600 K、300 K。由等温熵宽确定体积比 exp(ΔS/R)，绝热段按 TV^(2/3) 不变。'),
    controls:[mode('view','作图坐标',[['ts','温度–熵'],['pv','压强–体积']]),
      paths?mode('path','经过的路径',[['heat','先升温'],['expand','先膨胀']]):range('width','等温熵宽',1,5.5,.1,2,'J/K',1),
      range('progress','行程进度',0,max,1,paths?200:100,'格',0)],
    calculate:paths?entropyPaths:entropyCycle,chart,equation:'δQ可逆 = T dS　δW′ = p dV',hint:'点仪表的坐标键换图，横拖活塞推进',
    labels:['熵变 / (J/K)','累计热量 / J','累计功 / J'],
    presets:paths?[['起点',{progress:0,path:'heat'}],['先升温',{progress:100,path:'heat'}],['先膨胀',{progress:100,path:'expand'}],
      ['甲终点',{progress:200,path:'heat'}],['乙终点',{progress:200,path:'expand'}]]:
      ['初态','高温吸热','绝热膨胀','低温放热','回到初态'].map((label,i)=>[label,{progress:i*100}]),
    slider:{max,step:1,title:'活塞行程',move:progress=>({progress})},action:['下一段',advance(max)],
    read:(v,s)=>[row('相对初态熵变',entropy(s.ds,4),true),row('当前过程',s.name),row('体积',clean(s.v,3)+' L'),row('压强',clean(s.p)+' kPa'),row('温度',clean(s.t,2)+' K'),
      row('本段热量',j(s.dq)),row('本段功',j(s.dw)),row('累计净吸热',j(s.q)),row('累计对外功',j(s.out)),row('内能增量',j(s.u)),
      ...(paths?[row('所选路径总功',j(s.total.out)),row('另一条路总功',j(s.other.out)),row('两者末态熵差',entropy(s.total.ds-s.other.ds))]:
        [row('整圈净热',j(s.total.absorbed-s.total.rejected)),row('整圈净功',j(s.total.out))])],
    dial:(v,s)=>({indicators:[clean(s.ds,3),clean(s.q,1),clean(s.out,1)],detail:s.name+' · '+clean(s.t,1)+' K',offset:v.progress,
      position:clean(s.v,1)+' L',x:s.here[0],cursor:clean(s.here[1],1)+(v.view==='pv'?' kPa':' K'),
      curves:[line(s.route,s.here[1]),line(s.contrast,null)]}),
    create:b=>rig(b,paths,chart),
  })
}
const cycle=station(false),paths=station(true)
export const arrange=key=>key==='paths'?paths:cycle
export default cycle
export const showFallback=(element,key)=>fallback(element,arrange(key))
