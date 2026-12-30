import {setup,range,mode,row} from './td-instruments.js'
import {marks,dialKnob,glow} from './td-kinetics.js'
import {tube,lit} from './td-transport-bench.js'
import {camera,keys,base,coil,move,tap,clean,choose,j,manometer} from './td-first-law-bench.js'
import {kelvin,entropy} from './td-second-law-bench.js'

const boundaries={pair:'绝热整体',hot:'仅热块',cold:'仅冷块'}
const boundary=choose(Object.keys(boundaries),'boundary')
const jacket=choose(['bath','isolated','cool'],'jacket')
export function contactState({plates,boundary,progress}){
  const [a,b,h,c]=plates==='heavy'?[200,100,450,300]:[100,100,400,300]
  const final=(a*h+b*c)/(a+b)
  const q=a*(h-final)*progress/100
  const th=h-q/a,tc=c+q/b
  const dh=a*Math.log(th/h),dc=b*Math.log(tc/c)
  return {a,b,th,tc,dh,dc,q,final,total:dh+dc,system:boundary==='hot'?dh:boundary==='cold'?dc:dh+dc}
}
export function electricState({current,time,jacket}){
  const work=current**2*15*time
  const heated=300+work/10
  const storage=10*Math.log(heated/300)
  const release=jacket==='isolated'?0:work
  const resistor=jacket==='isolated'?storage:0,bath=release/300
  const extra=jacket==='cool'?bath-storage:0
  return {work,release,resistor,bath,extra,total:resistor+bath,heated:jacket==='bath'?300:heated,
    final:300+(work-release)/10,first:jacket==='bath'?bath:storage}
}
function plates(b){
  const {box,cylinder,brass,steel,chrome,enamel}=b
  base(b,0,-1.168,0,4.29,1.592)
  const mats=[],meters=[],blocks=[],dials=[]
  for(const s of [-1,1]){
    const x=.905*s
    const group=b.group(s<0?'热块':'冷块'),mat=b.paint(0x95654b)
    box(1.639,1.215,1.26,x,-.265,0,mat,group)
    box(1.721,.128,1.365,x,-.952,0,enamel)
    for(let i=-3;i<=3;i++)box(.09,.169,1.16,x+.213*i,.396,0,mat,group)
    cylinder(.078,.493,x,.586,0,brass)
    for(const t of [-1,1])for(const d of [-1,1])b.bolt(x+t*.742,-.261+d*.496,.636,group)
    meters.push(b.screen(1.19,.605,x,-.274,.712,group))
    dials.push(manometer(b,x,1.004,.109,500,'K',.423))
    mats.push(mat)
    blocks.push(group)
  }
  const selection=b.group('系统边界')
  const paint=lit(b,0x76fff4)
  const wires=[]
  for(const d of [-1,1])for(const t of [-1,1]){
    wires.push(cylinder(.017,1,0,-.225+d*.843,t*.841,paint,'x',selection))
    cylinder(.017,1.686,d*1.846,-.225,t*.841,paint,'y',selection)
    cylinder(.017,1.682,d*1.846,-.225+t*.843,0,paint,'z',selection)
  }
  for(const t of [-1,1])box(.156,1.03,.128,0,-.236,t*.485,steel)
  b.scale(0,-1.143,.862,3.652,.194,['0','25','50','75','100'])
  const shuttle=b.group('量热滑块')
  cylinder(.111,.149,0,-1.152,.977,brass,'z',shuttle)
  box(.019,.13,.018,0,-1.153,1.061,chrome,shuttle)
  wires.forEach(w=>{w.scale.y=3.692})
  return {
    connect(api){
      move(api,shuttle,'progress','传热滑块','沿刻度改变已传热量')
      tap(api,blocks[0],'热块','移动系统边界',boundary)
      tap(api,blocks[1],'冷块','切换热容与初温',choose(['same','heavy'],'plates'))
    },
    set(v,s){
      const single=v.boundary!=='pair'
      selection.position.x=single?(v.boundary==='hot'?-.925:.925):0
      selection.scale.x=single?.5:1
      shuttle.position.x=(v.progress/100-.5)*3.652*.892
      for(const [i,t] of [s.th,s.tc].entries()){
        dials[i](t)
        mats[i].color.set(0x278ccc).lerp(new b.T.Color(0xd94a27),Math.min(1,(t-300)/(v.plates==='heavy'?150:100)))
        meters[i]((i?s.b:s.a)+' J/K',kelvin(t))
      }
    },
  }
}
const initial={plates:'same',boundary:'pair'}
const hotGraph={title:'子系统与整体',xTicks:[0,25,50,75,100],yTicks:[-25,-20,-15,-10,-5,0,5,10],
  xLabel:'传热进度 / %',yLabel:'熵变 / (J/K)',legend:['整体','热块'],note:'移动边界不改温度或已传热量。热块的熵变可以为负，绝热整体的熵变始终非负。'}
const coldGraph={...hotGraph,yTicks:[0,5,10,15,20,25,30],legend:['整体','冷块'],
  note:'冷块所得热量等于热块的放热量。冷块温度较低，它吸热增加的熵超过热块减少的熵。'}
export const contact=setup({
  id:'td-expansion',title:'绝热封套里的两块金属',camera,legend:keys('所选系统边界','量热滑块','高温端'),
  task:'将进度调到一半。保持两块温度不变，连续点左侧热块，让边界依次圈住热块、冷块和整体。比较三次熵变。传热完成后再用两块热容不同的金属复测。',
  model:'整体绝热，块内温度均匀，金属热容不随温度改变。进度表示已传热量占达到平衡时总传热量的比例。两块起始温度分别为 400 K、300 K，换用重块时为 450 K、300 K。',
  controls:[mode('plates','热块与冷块热容',[['same','100 和 100 J/K'],['heavy','200 和 100 J/K']]),mode('boundary','所选系统',Object.entries(boundaries)),
    range('progress','传热进度',0,100,1,50,'%',0)],
  calculate:contactState,chart:{views:v=>v.boundary==='cold'?coldGraph:hotGraph},
  equation:'ΔS = C ln(T末 / T初)',hint:'点左块换边界，拖底部滑块传热',
  labels:['热块 / K','冷块 / K','所选 ΔS / (J/K)'],
  presets:[['初始',{...initial,progress:0}],['一半',{...initial,progress:50}],['仅热块',{...initial,progress:50,boundary:'hot'}],['平衡',{...initial,progress:100}],['换重块',{...initial,progress:100,plates:'heavy'}]],
  slider:{max:100,step:1,title:'传热进度',move:progress=>({progress})},action:['移边界',boundary],
  read:(v,s)=>[row('所选系统熵变',entropy(s.system,4),true),row('热块熵变',entropy(s.dh,4)),row('冷块熵变',entropy(s.dc,4)),row('整体熵变',entropy(s.total,4)),
    row('已传热量',j(s.q)),row('热块温度',kelvin(s.th)),row('冷块温度',kelvin(s.tc)),row('共同末温',kelvin(s.final))],
  dial:(v,s)=>({indicators:[clean(s.th,1),clean(s.tc,1),clean(s.system,3)],detail:boundaries[v.boundary]+' · '+clean(s.q,0)+' J',
    offset:v.progress,position:v.progress+'%',x:v.progress,cursor:entropy(s.system),curves:['total',v.boundary==='cold'?'dc':'dh'].map(k=>progress=>contactState({...v,progress})[k])}),
  create:plates,
})

function calorimeter(b){
  const {box,ring,glass,cylinder,chrome,enamel,steel,brass}=b
  base(b,0,-1.264,0,4.276,1.583)
  const x=-.947
  cylinder(.838,1.772,x,-.212,0,glass)
  cylinder(.896,.142,x,-1.119,0,steel)
  const water=cylinder(.824,1.494,x,-.291,0,glow(b,0x4cdfff,.31))
  const sleeve=b.group('绝热套')
  for(let n=0;n<10;n++)ring(.875,.053,x,-.995+n*.179,0,brass,'y',sleeve)
  for(const y of [-1.035,.66])ring(.868,.049,x,y,0,chrome,'y')
  const lid=b.group('接触开关')
  cylinder(.886,.134,x,.732,0,enamel,'y',lid)
  const core=b.paint(0xa3927b)
  cylinder(.246,1.076,x,-.246,0,core)
  const heater=coil(b,x,-.728,0,.302,.933,9)
  const boxX=1.189
  box(1.57,2.217,.996,boxX,-.046,-.029,enamel)
  b.support(boxX,-1.146,0)
  for(const i of [-1,1]){
    const a=x+.302*i,c=boxX+i*.433
    const head=b.paint(i>0?0xc23625:0x172639)
    cylinder(.051,i>0?1.718:.697,a,i>0?.112:.599,.017,chrome)
    cylinder(.108,.166,a,.907,0,head,'y',lid)
    cylinder(.11,.117,c,1.119,0,head)
    tube(b,[[a,.933,0],[a+.099,1.23,-.119],[.17,1.315+i*.143,-.287],[c-.067,1.345+i*.098,0],[c,1.126,0]],head,.039)
  }
  const meter=manometer(b,boxX,.51,.589,3,'A',.37)
  const dial=dialKnob(b,boxX-.339,-.686,.497)
  const temp=b.screen(.705,.507,boxX+.304,-.71,.566)
  marks(b,'电流',boxX-.339,-1.007,.496,.489,.165)
  marks(b,'15 Ω',x,.715,.89,.58,.167,lid)
  const stage=b.screen(1.398,.311,x,-1.181,.936)
  return {
    connect(api){
      move(api,dial,'current','电流旋钮','调节恒定电流')
      tap(api,lid,'热接触','切换隔热、水浴或随后冷却',jacket)
      move(api,water,'time','通电时间','拖动水槽改变通电时间')
    },
    set(v,s){
      water.visible=v.jacket!=='isolated'
      sleeve.visible=!water.visible
      stage('热接触',v.jacket==='bath'?'恒温水浴':water.visible?'冷回水浴':'绝热套')
      heater(v.jacket==='cool'||v.time===0?0:v.current**2/4)
      core.color.setHSL(.53-(s.final-300)*.011,.64,.56,b.T.SRGBColorSpace)
      meter(v.jacket==='cool'?0:v.current)
      dial.rotation.z=-4.72*v.current/2.5
      temp('末温 / K',clean(s.final,2))
    },
  }
}
export const electric=setup({
  id:'td-expansion',title:'焦耳热与绝热套',camera,legend:keys('水浴','绝热套','电阻丝'),
  task:'通电 5 s，分别读取水浴和绝热套下电阻的末温、熵变及水浴收热。将绝热电阻断电后冷回水浴，核对新增的熵。',
  model:'电阻 15 Ω，热容 10 J/K。300 K 恒温浴，理想电功输入不带熵。冷却档表示通电指定时长后断电，已完全冷回 300 K，表针归零。此时计入通电与冷却两步。',
  controls:[mode('jacket','传热条件',[['bath','恒温水浴'],['isolated','绝热套'],['cool','隔热后冷却']]),range('current','通电电流',.5,2.5,.1,2,'A',1),range('time','通电时长',0,5,.1,5,'s',1)],
  calculate:electricState,chart:{title:'电功相同的两次实验',xTicks:[0,1,2,3,4,5],yTicks:[0,.4,.8,1.2,1.6],xLabel:'通电时长 / s',yLabel:'总熵变 / (J/K)',
    legend:['水浴或冷回','仅隔热'],note:'两条曲线之间的差是隔热升温后冷回水浴所增加的熵。电功输入对两条曲线相同。'},
  equation:'W电 = I² R t',hint:'点槽盖切换热接触，拖旋钮改变电流',
  labels:['电功 / J','末温 / K','总 ΔS / (J/K)'],
  presets:[['恒温',{current:2,jacket:'bath',time:5}],['绝热',{current:2,jacket:'isolated',time:5}],['半电流',{current:1,jacket:'isolated',time:5}],['再冷却',{current:2,jacket:'cool',time:5}]],
  slider:{max:5,step:.1,title:'通电时长',move:time=>({time})},action:['换外套',jacket],
  read:(v,s)=>[row('总熵变',entropy(s.total,4),true),row('输入电功',j(s.work)),row('断电时温度',kelvin(s.heated)),row('最终温度',kelvin(s.final)),
    row('水浴收热',j(s.release)),row('电阻熵变',entropy(s.resistor,4)),row('水浴熵变',entropy(s.bath,4)),row('通电熵产生',entropy(s.first,4)),row('冷却熵产生',entropy(s.extra,4))],
  dial:(v,s)=>({indicators:[clean(s.work),clean(s.final),clean(s.total,4)],detail:clean(v.current,1)+' A · '+clean(v.time,1)+' s',offset:v.time,
    position:clean(v.time,1)+' s',x:v.time,cursor:entropy(s.total,4),curves:['bath','isolated'].map(jacket=>time=>electricState({...v,time,jacket}).total)}),
  create:calorimeter,
})
