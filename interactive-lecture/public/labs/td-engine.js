import {setup,range,mode,row,fallback} from './td-instruments.js'
import {marks,dialKnob} from './td-kinetics.js'
import {segment,tube} from './td-transport-bench.js'
import {camera,keys,base,barrel,move,tap,clean,j,line,choose} from './td-first-law-bench.js'

const R=8.314462618
const stages=['等温膨胀','绝热膨胀','等温压缩','绝热压缩']
const backward=['绝热膨胀','等温膨胀','绝热压缩','等温压缩']
const edges=['定容升压','高压膨胀','定容降压','低压压缩']
const transition=n=>n>=400?0:100*(Math.floor(n/100)+1)
const change=v=>({progress:transition(v.progress),drive:'manual'})
export function engineState({hot=600,cold=300,ratio=2,f,progress,trial,direction}){
  const rect=f!==undefined,c=rect?+f/2:1.5
  const factor=(hot/cold)**1.5,v1=rect?1:10,v2=v1*ratio,v3=rect?2:v2*factor
  const v4=trial||v1*factor
  // The rectangle also uses one mole, so that its corner temperatures are unambiguous.
  const points=rect?[[1,100/R],[1,200/R],[2,400/R],[2,200/R],[1,100/R]]:
    [[v1,hot],[v2,hot],[v3,cold],[v4,cold],[v1,cold*(v4/v1)**(1/c)]]
  const reverse=direction==='reverse'&&!rect&&!trial
  const names=rect?edges:reverse?backward:stages
  if(reverse)points.reverse()
  function state(step,amount){
    const adiabatic=reverse?step%2===0:step%2===1
    const [a,t0]=points[step],[b,t1]=points[step+1]
    const v=a+(b-a)*amount
    const t=rect?t0+(t1-t0)*amount:adiabatic?t0*(a/v)**(1/c):t0
    const u=c*R*(t-t0)
    const output=rect?(step%2?R*t0*(v-a)/a:0):adiabatic?-u:R*t0*Math.log(v/a)
    return {v,t,p:R*t/v,u,output,q:u+output}
  }
  const current=Math.min(3,Math.floor(Math.max(0,progress-1)/100))
  const part=state(current,progress/100-current)
  const sums=list=>list.reduce((r,s)=>({
    out:r.out+s.output,absorbed:r.absorbed+Math.max(0,s.q),rejected:r.rejected-Math.min(0,s.q),du:r.du+s.u,
  }),{out:0,absorbed:0,rejected:0,du:0})
  const complete=[0,1,2,3].map(i=>state(i,1))
  const total=sums(complete),running=sums([...complete.slice(0,current),part])
  const closed=Math.abs(points[4][1]-points[0][1])<1e-8
  const vertices=[],travel=[]
  for(let i=0;i<4;i++){
    const n=rect?1:32
    for(let k=0;k<=n;k++){
      const {v,p}=state(i,k/n),a=[v/v3,p]
      vertices.push(a)
      if(i+k/n<progress/100)travel.push(a)
    }
  }
  travel.push([part.v/v3,part.p])
  return {...part,current,name:names[current],reverse,names,v1,v3,v4,required:v1*factor,points,total,running,
    complete,closed,efficiency:closed&&!reverse?total.out/total.absorbed:null,
    cop:reverse?-total.absorbed/total.out:null,vertices,travel}
}

function rig(b,rect,closure){
  const {cylinder,box,ring,brass,steel,chrome,dark,group}=b
  const x=-.957,center=1.012,r=.49,rod=1.196,baseY=-1.162,pin=.081
  base(b,-.052,-1.268,0,4.22,1.461)
  const gas=barrel(b,{x,y:baseY,r:.554,h:1.413,scale:false})
  const crank=group('曲轴飞轮')
  crank.position.set(x,center,.006)
  ring(.561,.065,0,0,0,steel,'z',crank)
  ring(.566,.023,0,0,.064,brass,'z',crank)
  for(let i=0;i<4;i++)cylinder(.039,1.127,0,0,0,brass,'y',crank,12).rotation.z=i*Math.PI/4
  cylinder(.124,.264,0,0,.004,dark,'z',crank)
  cylinder(.057,.267,0,-r,.091,brass,'z',crank)
  cylinder(.088,.042,0,-r,.189,chrome,'z',crank)
  cylinder(.059,.789,x,center,-.392,chrome,'z')
  b.support(x,1.012,-.697,.128)
  const joint=segment(b,.043,steel)
  cylinder(.071,.493,0,pin,0,brass,'z',gas.piston)
  const jacket=b.paint(0xd85a2e)
  for(let i=0;i<4;i++)ring(.596,.026,x,baseY+.015+i*.068,0,jacket,'y')
  b.support(1.18,1.241,-.424,.097)
  const hot=b.paint(0xcd3e2a),cold=b.paint(0x1b7dbb)
  const face=[]
  for(let i=0;i<2;i++){
    const y=.893-i*.867,mat=i?cold:hot
    box(1.444,.728,.878,1.179,y,-.043,mat)
    for(const d of [-1,1]){
      for(let k=0;k<5;k++)box(.13,.048,.812,1.179+d*.732,y-.208+k*.107,-.048,steel)
      tube(b,[[.491,y,-.192+d*.154],[.218,y,-.194+d*.151],[.119,-.699,-.17+d*.2],[-.443,-.902,d*.101]],mat,.04)
    }
    face.push(b.screen(1.164,.469,1.178,y,.465))
  }
  const panel=b.group('循环参数')
  box(1.443,.737,.697,1.173,-.829,-.036,b.enamel,panel)
  const knob=dialKnob(b,.797,-.788,.358)
  const toggle=group('一圈开关')
  cylinder(.163,.093,1.492,-.768,.374,dark,'z',toggle)
  cylinder(.119,.126,1.492,-.768,.405,b.paint(0x24b38a),'z',toggle)
  marks(b,'运行一圈',1.49,-1.053,.344,.61,.146)
  marks(b,rect?'自由度':closure?'第四点':'温度',.797,-1.053,.344,.558,.146)
  const indicator=b.screen(1.991,.332,-.89,-1.238,.779)
  const start=v=>v.drive==='auto'?{drive:'manual'}:{progress:v.progress>=400?0:v.progress,drive:'auto'}
  let elapsed=0,api
  return {
    connect(controls){
      api=controls
      move(api,crank,'progress','飞轮','沿横向拖动推进一圈')
      tap(api,toggle,'运行一圈','开始或停在当前状态',start)
      if(rect)tap(api,knob,'切换工质','改变活跃自由度',choose(['3','5'],'f'))
      else move(api,knob,closure?'trial':'hot','热机调节轮',closure?'改变第四点体积':'改变高温热源温度')
    },
    set(v,s){
      // Inverse slider-crank kinematics: the wrist pin stays on the cylinder axis.
      const u=(s.v-s.v1)/(s.v3-s.v1)
      const d=rod+r-2*r*u
      const a=Math.acos(Math.max(-1,Math.min(1,(d*d+r*r-rod*rod)/(2*d*r))))
      const theta=(s.current<2?a:2*Math.PI-a)*(s.reverse?-1:1)
      crank.rotation.z=theta
      const y=center-d
      joint([x,y,.221],[x+r*Math.sin(theta),center-r*Math.cos(theta),.221])
      gas.set((y-pin-baseY)/1.413,s.t/s.points[0][1])
      const q=s.complete[s.current].q
      const onHot=s.reverse?-q:q
      jacket.color.set(onHot>0?0xdc5728:onHot<0?0x227fb0:0x857868)
      hot.emissive.set(0xe93b15);hot.emissiveIntensity=onHot>0?.47:0
      cold.emissive.set(0x149edf);cold.emissiveIntensity=onHot<0?.6:0
      face[Number(s.reverse)]('累计吸热 / J',clean(s.running.absorbed,1))
      face[Number(!s.reverse)]('累计放热 / J',clean(s.running.rejected,1))
      indicator(s.name+'   V / L',clean(s.v))
      knob.rotation.z=rect?-Number(v.f):closure?-v.trial*.25:-v.hot*.023
    },
    frame(dt,t,v){
      gas.frame(dt)
      if(dt<=0||v.drive!=='auto')return
      elapsed+=dt
      if(elapsed<.055)return
      const progress=v.progress>=400?0:Math.min(400,v.progress+2)
      elapsed=0
      api.applyValues({progress,...(progress===400?{drive:'manual'}:{})})
    },
    reset(){elapsed=0},
  }
}

function make(which){
  const rect=which==='rectangle',closure=which==='closure'
  const standard={progress:400,drive:'manual'}
  const preset=change=>({...standard,...change})
  const initially=rect?{f:'3'}:closure?{trial:25}:{hot:600,cold:300,ratio:2,direction:'forward'}
  return setup({
    id:'td-engine',title:'热机飞轮与循环量热台',camera,
    task:rect?'依次经过矩形四条边，比较单原子、双原子两种理想工质，区分总吸热和净吸热。':
      closure?'把低温压缩终点设在 25 L，再选「精确闭合」。沿绝热线压回 10 L，比较两次的末温与总内能变化。':
        '按绿色开关运行一圈。在四个端点分别读取热量和功。改变等温膨胀比，检验热效率是否改变。再逆向运行比较制冷和供热系数。',
    model:(rect?'顺时针矩形循环，两压强为 100 和 200 kPa，两体积为 1 和 2 L。热量按各段累加，红蓝表汇总吸热和放热，不假定只有两个等温热源。':
      '一摩尔单原子理想气体，起始体积 10 L，热容比 5/3。等温和可逆绝热交替。红蓝表累计两端热量。'+
      (closure?'高、低温为 600 和 300 K。10 L → 20 L 等温，末段压回 10 L。28.284 L 刻度按准确值 10 × 2^(3/2) L 计算。未闭合时不给出循环效率。':'第四点按绝热关系确定。逆向运行按 1 → 4 → 3 → 2 → 1 读图，净输出为负。'))+
      '图中体积以最大体积为单位，活塞按行程比例移动。连杆几何随进度变化，转速不代表输出功率。输出功 W′ 取气体对外为正。',
    legend:keys('气体','连杆与飞轮','吸热端'),
    controls:[range('progress','过程进度',0,400,1,closure?300:400,'格',0),
      mode('drive','飞轮驱动',[['manual','手动'],['auto','前进至终点']]),
      ...(rect?[mode('f','工质',[['3','单原子'],['5','刚性双原子']])]:closure?
        [range('trial','停止等温压缩的体积',22,34,.001,25,'L',3)]:
        [mode('direction','循环方向',[['forward','正向热机'],['reverse','逆向制冷']]),
          range('hot','高温热源',500,650,5,600,'K',0),range('cold','低温热源',250,350,5,300,'K',0),range('ratio','等温膨胀比',1.5,3,.05,2,'',2)])],
    // At the labelled detent use the exact adiabatic solution, not the rounded dial reading.
    calculate:v=>engineState({...v,trial:closure && v.trial!==28.284?v.trial:undefined}),
    read:(v,s)=>[row(closure?'终点温度':s.reverse?'制冷系数':'整圈效率',
        closure?clean(s.points[4][1])+' K':s.reverse?clean(s.cop,3):clean(s.efficiency*100,2)+'%',true),
      ...(closure?[row('是否闭合',s.closed?'已回到初态':'未闭合'),row('末温与初温之差',clean(s.points[4][1]-600,3)+' K')]:[]),
      ...(s.reverse?[row('供热系数',clean(s.cop+1,3)),row('整圈输入功',j(-s.total.out))]:[]),
      row('当前位置',s.name),row('体积与压强',clean(s.v)+' L · '+clean(s.p)+' kPa'),row('当前温度',clean(s.t)+' K'),
      row('本段吸热 Q',j(s.q)),row('本段输出功 W′',j(s.output)),row('本段内能变化',j(s.u)),
      row('全程总吸热',j(s.total.absorbed)),row('全程总放热',j(s.total.rejected)),row('全程净输出',j(s.total.out)),
      row('全程内能变化',j(s.total.du)),
      ...(rect?[]:[row('第三点体积',clean(s.v3,3)+' L'),row('闭合所需第四点',clean(s.required,4)+' L')]),
      ...s.complete.map((a,i)=>row(s.names[i]+' · Q / W′',clean(a.q,1)+' / '+clean(a.output,1)+' J'))],
    chart:{title:'循环压强体积图',xTicks:[0,.25,.5,.75,1],yTicks:rect?[0,50,100,150,200]:[0,150,300,450,600],
      xLabel:'V / V最大',yLabel:'压强 / kPa',legend:['已走过','预定路径'],note:closure?'末端和起点的压强也要相同。':'图中面积乘最大体积即为功的大小。顺时针净输出，逆时针需净输入。'},
    labels:['累计吸热 / J','累计放热 / J','净输出 / J'],equation:'ΔU = Q吸 − Q放 − W′',hint:'拖动飞轮，或按绿色按键运行一圈',
    presets:rect?[['起点',preset({f:'3',progress:0})],['高压终点',preset({f:'3',progress:200})],['单原子',preset({f:'3'})],['双原子',preset({f:'5'})]]:
      closure?[['25 L',preset({trial:25})],['28 L',preset({trial:28})],['精确闭合',preset({trial:28.284})],['32 L',preset({trial:32})]]:
      [['基准',preset(initially)],['膨胀三倍',preset({...initially,ratio:3})],['升温',preset({...initially,hot:650})],['降温',preset({...initially,cold:250})],['逆行',preset({...initially,direction:'reverse'})]],
    slider:{max:400,step:1,title:'飞轮进度',move:progress=>({progress,drive:'manual'})},action:['下一段',change],
    dial:(v,s)=>({indicators:[s.running.absorbed,s.running.rejected,s.running.out].map(n=>clean(n,1)),
      detail:s.name+' · '+clean(s.t,1)+' K',offset:v.progress,position:clean(s.v)+' L',x:s.v/s.v3,cursor:clean(s.p,1)+' kPa',
      curves:[line(s.travel,s.p),line(s.vertices,null)]}),create:b=>rig(b,rect,closure),
  })
}
const experiment=make('carnot'),rectangle=make('rectangle'),closure=make('closure')
export const arrange=key=>key==='rectangle'?rectangle:key==='closure'?closure:experiment
export default experiment
export function showFallback(element,key) {
  const lab=arrange(key)
  return fallback(element,{
    ...lab,
    numericTask:key==='closure'||key==='rectangle'?lab.task:'用进度尺和「下一段」走完四段。比较正向热机和逆向制冷时的功和热量，检查整圈内能变化。',
    controls:lab.controls.map(c=>c.key==='drive'?{...c,visibleWhen:()=>false}:c),
  })
}
