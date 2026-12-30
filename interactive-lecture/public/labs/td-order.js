import {setup,fallback,range,mode,row} from './td-instruments.js'
import {camera,move,tap,choose,keys} from './td-first-law-bench.js'
import {segment,lit} from './td-transport-bench.js'
import {marks,glow} from './td-kinetics.js'
import {ball,displayName,linspace,moduleMeter,sweep,ratio,scalar,skin,sockets} from './td-phase-bench.js'

const cells=[['sc','简单立方'],['bcc','体心立方'],['fcc','面心立方']]
const nextCell=choose(cells.map(([k])=>k),'cell')
// Coordinates in half-cell lengths. The parity conditions pick complete shells,
// including sites on all sides of a cell and excluding the central atom.
function sitesFor(cell) {
  const xyz=[]
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
    const sum=Math.abs(i%2)+Math.abs(j%2)+Math.abs(k%2)
    if(sum!==0 && !(cell==='bcc'&&sum===3) && !(cell==='fcc'&&sum===2))continue
    const r=Math.sqrt(i*i+j*j+k*k)/2
    if(r>0 && r<=1.5)xyz.push({r,xyz:[i/2,j/2,k/2]})
  }
  return xyz.sort((a,b)=>a.r-b.r)
}
const tables=Object.fromEntries(cells.map(([id])=>[id,sitesFor(id)]))
const count=(sites,r)=>sites.filter(p=>p.r<=r+1e-12).length
export function orderState({cell,radius}){
  const sites=tables[cell],first=sites[0].r,z=count(sites,first)
  const total=count(sites,radius)
  const shells=[...new Set(sites.map(p=>p.r))]
  return {sites,first,z,total,name:displayName(cells,cell),shells,layers:shells.filter(d=>d<=radius+1e-12).length}
}
export function retentionState({time,tau}) {
  const survival=Math.exp(-time/tau)
  // Fixed quantiles give a reproducible 60-site representation of the expectation.
  return {survival,retained:Math.round(survival*60),exchanges:time/tau,half:tau*Math.LN2}
}
function model(b,clock) {
  const m=moduleMeter(b,clock?'观测时间':'计数半径',clock?'time':'radius',clock?'观测时间':'球壳半径')
  sockets(b,-.595,-1.292,3.08,2.31)
  const display=b.group(clock?'首次换位示踪样品':'晶格与计数球')
  display.position.set(-.57,.07,0)
  const lamp=b.cylinder(1.076,.125,-.57,-1.115,0,b.steel)
  b.cylinder(1.026,.048,-.57,-1.041,0,b.rubber)
  b.ring(1.018,.017,-.57,-1.018,0,lit(b,0x66dbe0),'y')
  b.cylinder(.077,.99,-.57,-.516,0,b.glass)
  b.ring(.899,.022,-.57,-1.011,0,b.brass,'y')
  const amber=b.paint(0xffad1f),teal=b.paint(0x19c4ce),muted=skin(b,0x78b3d5,.22),red=b.paint(0xe85836)
  const seed=ball(b,.154,red,0,0,0,display)
  const caption=b.screen(1.745,.335,-.57,-1.283,1.226)
  const hoop=b.group('探测球面',display)
  ball(b,1,glow(b,0x4fc8e2,.064),0,0,0,hoop,56)
  for(const axis of ['y','z','x'])b.ring(1,.006,0,0,0,glow(b,0x1680ab,.68),axis,hoop)
  const n=clock?60:tables.fcc.length
  const beads=Array.from({length:n},()=>ball(b,.089,teal,0,0,0,display,20))
  const rods=clock?[]:Array.from({length:12},()=>segment(b,.013,b.brass,display))
  if(clock){
    for(let l=0;l<5;l++){
      const y=(l-2)*.393,r=Math.sqrt(1-y*y)
      b.ring(r,.009,0,y,0,b.chrome,'y',display)
      for(let j=0;j<12;j++){
        const a=(j+l*.5)*Math.PI/6
        beads[l*12+j].position.set(r*Math.cos(a),y,r*Math.sin(a))
      }
    }
  }else{
    // A translated conventional cell provides the length scale a.
    for(let k=0;k<3;k++)for(const i of [-1,1])for(const j of [-1,1]){
      const points=[0,i*.84,j*.84]
      points.unshift(...points.splice(3-k,k))
      const p=b.cylinder(.006,1.68,...points,b.chrome,['x','y','z'][k],display,8)
      p.material=glow(b,0x467887,.62)
    }
  }
  marks(b,clock?'初始标记 · 60 个位置':'计数球 · r / a',-.58,1.403,0,1.578,.207)
  return {
    connect(api){
      m.connect(api)
      move(api,beads,clock?'time':'radius',clock?'观察时刻':'计数半径','向右拖动增大')
      tap(api,[lamp,seed],clock?'换样品':'换晶格',clock?'切换快慢样品':'切换点阵类型',
        clock?v=>({tau:v.tau===.1?2:.1}):nextCell)
    },
    set(v,s){
      if(clock){
        hoop.scale.setScalar(1.03)
        beads.forEach((p,i)=>{
          // 37 is coprime to 60. Each location changes colour only once.
          const present=i*37%60<s.retained
          p.material=present?amber:teal
          p.scale.setScalar(present?1.19:.85)
        })
        m.set(['留存比例',ratio(s.survival)],['t / τ',scalar(s.exchanges)],v.time/5)
        caption('未换位标记 / 总数',s.retained+' / 60')
      }else{
        hoop.scale.setScalar(.84*v.radius)
        beads.forEach((p,i)=>{
          const site=s.sites[i]
          p.visible=!!site
          if(!site)return
          p.position.set(...site.xyz).multiplyScalar(.84)
          p.material=i>=s.total?muted:i<s.z?amber:teal
          p.scale.setScalar(i>=s.total?.7:i<s.z?1.31:.91)
          p.castShadow=i<s.total
        })
        rods.forEach((f,i)=>f([0,0,0],i<s.z&&i<s.total?beads[i].position.toArray():[0,0,0]))
        m.set(['球内近邻',s.total],['半径 / a',scalar(v.radius)],(v.radius-.5))
        caption(s.name+' · 第一壳',s.z+' 个')
      }
    },
  }
}
const order=setup({
  id:'td-order',title:'晶格近邻与结构弛豫',camera,
  task:'用中心原子作球心。拖动外层原子扩大计数球，比较三种点阵第一次计数跳变的位置。点中心原子切换点阵。',
  model:'理想无限单原子点阵的完整球壳，显示半径 1.50 a 以内的格点，a 为常规立方晶胞棱长。红色中心不计，金色为纳入的第一壳，青色为球内更远壳，淡色在球外。原子半径放大示意。',
  controls:[mode('cell','点阵',cells),range('radius','计数半径 r / a',.5,1.5,.01,1.05,'',2)],
  calculate:orderState,equation:'N(r) = Σ 1(rᵢ ≤ r)',hint:'拖动格点改半径，点红球换晶格',
  legend:keys('后续壳层','第一壳','中心原子'),labels:['球内个数','第一壳 r / a','最邻近数'],
  presets:[['简单立方',{cell:'sc',radius:1.05}],['体心',{cell:'bcc',radius:.9}],['面心',{cell:'fcc',radius:.75}],['扩大球壳',{radius:1.46}]],
  slider:{title:'计数半径',max:1,step:.01,move:q=>({radius:+(.5+q).toFixed(2)})},action:['换点阵',nextCell],
  chart:{title:'累计近邻数',xLabel:'半径 / a',yLabel:'球内粒子数',xTicks:[.5,.7,.9,1.1,1.3,1.5],yTicks:[0,12,24,36,48,60],
    legend:['计数球','第一壳总数'],note:'计数等于台阶高度，单壳粒子数等于两级之差。比较第一处跳变的横坐标。'},
  read:(v,s)=>[row('球内近邻',s.total+' 个',true),row('点阵',s.name),row('半径 / a',scalar(v.radius)),row('第一壳半径 / a',scalar(s.first,4)),row('第一配位数',String(s.z)),row('完整壳层',s.layers+' 层'),row('中心是否计入','否')],
  dial:(v,s)=>{
    const f=x=>count(s.sites,x)
    f.vertices=[[.5,0],...s.shells.flatMap(x=>[[x,f(x-1e-7)],[x,f(x)]]),[1.5,f(1.5)]]
    return {indicators:[s.total,scalar(s.first,3),s.z],detail:s.name+' · '+s.layers+' 层',position:scalar(v.radius)+' a',offset:v.radius-.5,
      curves:[f,()=>s.z],x:v.radius,cursor:s.total+' 个'}
  },create:b=>model(b,false),
})
const retention=setup({
  id:'td-order',title:'首次换位与留存时间',camera,
  task:'在相同的 0.10 s 比较两份样品，再固定慢样品，将时间拉到 2 s。单步走过 0.10 s，找出两次留存比例相同的条件。',
  model:'指数等待演示。60 个位置用等概率分位点代表初始邻居的统计样本，黄球从未换位，青球已被替换，位置与秒数只作演示。显示数按期望四舍五入，曲线为解析结果，不反演分子速度。',
  controls:[range('time','观察时间',0,5,.05,.1,'s',2),range('tau','平均居留时间 τ',.1,3,.1,.1,'s',1)],
  calculate:retentionState,equation:'S(t) = exp(−t/τ)',hint:'拖动标记改时间，点红球换快慢样品',
  legend:keys('已被换走','初始标记','参照中心'),labels:['未换位 / %','已替换 / %','观察时间 / τ'],
  presets:[['快 · 0.1 s',{tau:.1,time:.1}],['慢 · 0.1 s',{tau:2,time:.1}],['慢 · 2 s',{tau:2,time:2}]],
  slider:{title:'观察时间',max:5,step:.05,move:time=>({time})},action:['等一个 τ',v=>({time:v.tau})],
  chart:{title:'初始邻居留存曲线',xLabel:'观察时间 / s',yLabel:'比例 / %',xTicks:[0,1,2,3,4,5],yTicks:[0,20,40,60,80,100],
    legend:['当前样品','一个特征时间'],note:'水平线为 100/e。横坐标达到平均居留时间时，两线相交。'},
  read:(v,s)=>[row('留存比例',ratio(s.survival),true),row('显示留存',s.retained+' / 60'),row('被替换标记',(60-s.retained)+' 个'),row('时间与 τ 之比',scalar(s.exchanges)),row('半数留存时刻',scalar(s.half,3)+' s'),row('平均居留时间',scalar(v.tau)+' s')],
  dial:(v,s)=>({indicators:[scalar(100*s.survival,1),scalar(100*(1-s.survival),1),scalar(s.exchanges)],
    detail:'τ = '+scalar(v.tau,1)+' s',position:scalar(v.time)+' s',offset:v.time,
    curves:[Object.assign(x=>100*Math.exp(-x/v.tau),{vertices:linspace(501,t=>[5*t,100*Math.exp(-5*t/v.tau)])}),()=>100/Math.E],x:v.time,cursor:ratio(s.survival)}),
  create:b=>sweep(model(b,true),'time',5,.05,1),
})
export const arrange=key=>key==='retention'?retention:order
export const showFallback=(el,key)=>fallback(el,arrange(key))
export default order
