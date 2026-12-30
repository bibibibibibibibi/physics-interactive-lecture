import {setup,fallback,range,row,mode} from './td-instruments.js'
import {scientific} from './td-gas-bench.js'
import {glow,dialKnob,marks} from './td-kinetics.js'
import {bead,lit,segment,trace,roundOff} from './td-transport-bench.js'

const speed=Math.sqrt(8*8.314462618*300/(Math.PI*.028))
export function collisionState({diameter,offset,density,gas}) {
  const target=gas==='trace'?.35:diameter
  const radius=(diameter+target)/2,area=Math.PI*radius*radius
  const hit=offset<radius-1e-12
  const chi=hit?2*Math.acos(offset/radius):0
  const x=hit?-Math.sqrt(radius*radius-offset*offset):0
  const lambda=100/(Math.SQRT2*density*area)
  return {target,radius,area,hit,chi,degrees:chi*180/Math.PI,x,lambda,frequency:speed*1e9/lambda,
    outgoing:[Math.cos(chi),Math.sin(chi)],speed,relative:Math.SQRT2*speed}
}
const reference={diameter:.35,offset:.22,density:2.5,gas:'pure'}
const setting=v=>({gas:v.gas==='pure'?'trace':'pure'})
const experiment=setup({
  id:'td-collision',title:'硬球碰撞与平均自由程',
  camera:{position:[1.19,1.08,8.56],target:[0,-.09,0],zoom:1.34,framingAspect:1.12},
  task:'把两球直径一起加倍，再只加倍痕量 A 的直径。固定偏移 0.42 nm，比较能否碰到。最后把数密度减半，观察偏折角和平均自由程。',
  model:'等质量硬球，300 K，摩尔质量 28 g/mol。台上固定一颗靶球显示相对坐标中的单次弹性散射，中心轨迹按接触法线反射，正好擦边的冲量为零。蓝圆盘是相对运动的碰撞截面。统计量另由热平衡平均相对速率和总数密度求得。纯 A 的靶球与入射球等大，痕量极限靶球 B 直径固定为 0.35 nm。',
  legend:[{label:'入射 A',color:'#ffb53f'},{label:'靶球',color:'#4be3ed'},{label:'相对轨迹',color:'#ffea85'}],
  controls:[range('diameter','入射直径 dA',.2,.8,.01,.35,'nm',2),range('offset','碰撞参数 b',0,.8,.01,.22,'nm',2),
    mode('gas','改变哪一方',[['pure','纯 A · 两球同变'],['trace','痕量 A · 靶球不变']]),
    range('density','数密度 n',1.25,5,.05,2.5,'×10²⁵ m⁻³',2)],
  calculate:collisionState,
  read:(v,s)=>[row('平均自由程',s.lambda.toFixed(2)+' nm',true),
    row('相对速度偏折',s.hit?s.degrees.toFixed(1)+'°':Math.abs(v.offset-s.radius)<1e-8?'擦边 · 0°':'错过 · 0°'),
    row('接触距离 R',s.radius.toFixed(3)+' nm'),row('靶球直径',s.target.toFixed(2)+' nm'),
    row('碰撞截面',s.area.toFixed(4)+' nm²'),row('平均速率',s.speed.toFixed(1)+' m/s'),
    row('平均相对速率',s.relative.toFixed(1)+' m/s'),row('单粒子碰撞频率',scientific(s.frequency,3)+' s⁻¹')],
  chart:{title:'两种改变直径的方式',xTicks:[.2,.35,.5,.65,.8],yTicks:[0,60,120,180,240],
    xLabel:'入射直径 dA / nm',yLabel:'平均自由程 / nm',legend:['纯 A','痕量 A 在 B 中'],
    note:'交点 dA = 0.35 nm。入射高度只影响台上的单次碰撞。数密度减半，两条曲线的纵坐标都加倍。'},
  labels:['接触距离 / nm','相对偏折角','自由程 / nm'],equation:'σ = πR² · λ = 1/(√2 nσ)',hint:'拖动左侧入射口改变偏移，点击靶球切换组分',
  presets:[['同径',reference],['两球加倍',{...reference,diameter:.7}],['只改 A',{...reference,diameter:.7,gas:'trace',offset:.42}],
    ['密度减半',{...reference,diameter:.7,gas:'trace',offset:.42,density:1.25}]],
  slider:{max:.6,step:.01,title:'入射球直径',move:x=>({diameter:roundOff(x+.2)})},action:['切换靶球',setting],
  dial:(v,s)=>({indicators:[s.radius.toFixed(3),s.hit?s.degrees.toFixed(1)+'°':'0°',s.lambda.toFixed(2)],
    detail:(v.gas==='pure'?'纯 A':'痕量 A')+' · '+(s.hit?'发生碰撞':'无偏折'),
    offset:roundOff(v.diameter-.2),position:'dA = '+v.diameter.toFixed(2)+' nm',x:v.diameter,cursor:s.lambda.toFixed(1)+' nm',
    ceiling:Math.ceil(collisionState({...v,diameter:.2,gas:'pure'}).lambda/40)*40,
    curves:['pure','trace'].map(gas=>diameter=>collisionState({...v,diameter,gas}).lambda)}),
  create(b){
    const {T,group,box,cylinder,ring,chrome,steel,brass,dark,enamel,support,display,bolt}=b
    const scale=1.234, cx=.04, cy=-.143
    const scene=group('相对运动与碰撞截面')
    scene.position.set(cx,cy,.02)
    const board=group('散射角读盘')
    board.position.set(cx,cy,-.68)
    b.label(2.23,2.23,0,0,0,board).draw((c,W,H)=>{
      c.translate(W/2,H/2)
      const r=W*.492
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle='#172e38';c.fill()
      for(let j=0;j<72;j++){
        const a=-j*Math.PI/36,cos=Math.cos(a),sin=Math.sin(a)
        c.strokeStyle=j%3?'#82aaa4':'#dbe5cb'
        c.lineWidth=j%3?1.3:2.5
        c.beginPath();c.moveTo(r*cos,r*sin);c.lineTo((r-(j%3?11:23))*cos,(r-(j%3?11:23))*sin);c.stroke()
        if(j<=36&&j%6===0){
          c.fillStyle='#e9f8f5';c.font='600 26px system-ui';c.fillText(j*5+'°',(r-56)*cos,(r-56)*sin)
        }
      }
      c.strokeStyle='#5b8995';c.lineWidth=1.45
      c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke()
    })
    ring(1.12,.031,0,0,-.009,brass,'z',board)
    cylinder(1.126,.067,0,0,-.055,enamel,'z',board,96)
    support(cx,-.63,-.802,.116)
    const diameter=display(-1.529,-.969,.472,1.024,.496)
    const distance=display(1.534,-.969,.472,1.024,.496)
    for(const side of [-1,1]){
      support(side*1.535,-1.07,.25,.135)
      box(1.189,.8,.61,side*1.535,-.978,0,enamel)
      bolt(side*2.046,-1.268,.32)
    }
    const wheel=dialKnob(b,1.58,-.265,.26)
    cylinder(.225,.321,1.58,-.265,.13,dark,'z')
    box(.254,.485,.22,1.58,-.478,0,enamel)
    const source=group('水平分子束入射口')
    support(-2.027,1.15,0,.074)
    cylinder(.138,.404,0,0,0,dark,'x',source)
    cylinder(.159,.066,.184,0,0,brass,'x',source)
    cylinder(.106,.077,.23,0,0,chrome,'x',source)
    cylinder(.088,.022,.271,0,0,dark,'x',source)
    cylinder(.129,.23,-.002,0,0,brass,'y',source)
    b.scale(-1.914,.353,-.32,.213,1.104,['0','.2','.4','.6','.8'],4)
    marks(b,'b / nm',-1.88,1.116,.053,.499,.149)
    const blue=bead(b,.5,0x12bcd8,scene)
    const incoming=bead(b,.5,0xffaa24,scene)
    const disk=group('碰撞截面',scene)
    ring(1,.014,0,0,0,lit(b,0x38bfed),'x',disk)
    cylinder(1,.009,0,0,0,glow(b,0x37def8,.136),'x',disk,96)
    const grazing=ring(1,.008,0,0,-.008,lit(b,0x72e7ed),'z',scene)
    const incident=segment(b,.013,lit(b,0xfce78a),scene)
    const scattered=segment(b,.017,lit(b,0xffac3b),scene)
    const normal=segment(b,.009,lit(b,0xff7861),scene)
    const pointer=segment(b,.012,lit(b,0xffae46),board)
    const arc=trace(b,scene,0xffd457,49)
    const extension=trace(b,scene,0xffd457,2)
    let elapsed=0, start,point,end,dx,dy,duration
    function fly(dt) {
      elapsed=(elapsed+dt*.83)%(duration+.65)
      const l=Math.max(0,Math.min(duration,elapsed-.18)),dist=l-(point-start)
      incoming.position.set(dist<=0?start+l:point+dx*dist,end+dy*Math.max(0,dist),0)
      incoming.visible=elapsed<duration+.51
    }
    return {
      connect(api){
        api.instrument({name:'入射口',key:'offset',object:source,axis:[0,1,0],hint:'上下拖动改变碰撞参数',pixels:()=>api.canvas.clientHeight*.29})
        api.instrument({name:'入射直径旋钮',key:'diameter',object:wheel,hint:'调节入射直径',pixels:()=>api.canvas.clientWidth*.32})
        api.instrument({name:'靶球',object:blue,hint:'切换纯气体与痕量',onClick:()=>api.applyValues(setting(api.getValues()))})
      },
      set(v,s){
        const R=scale*s.radius,ra=scale*v.diameter/2
        start=-1.788+ra
        end=v.offset*scale
        point=s.x*scale
        dx=s.outgoing[0];dy=s.outgoing[1]
        const run=Math.min(2.31,dy>1e-6?(1.692-end-ra)/dy:10,dx>0?(1.949-point-ra)/dx:dx<0?(point-start)/-dx:10)
        duration=point-start+run
        source.position.set(-2.027,cy+end,.02)
        disk.scale.set(1,R,R)
        grazing.scale.setScalar(R)
        blue.scale.setScalar(scale*s.target)
        incoming.scale.setScalar(scale*v.diameter)
        incident([-1.787,end,0],[point,end,0])
        scattered([point,end,0],[point+run*dx,end+run*dy,0])
        pointer([0,0,.038],[dx*.978,dy*.978,.038])
        normal([0,0,0],s.hit?[point,end,0]:[0,0,0])
        arc(s.hit?Array.from({length:49},(_,j)=>[point+.299*Math.cos(j*s.chi/48),end+.299*Math.sin(j*s.chi/48),.018]):[])
        extension(s.hit?[[point,end,.018],[point+.352,end,.018]]:[])
        wheel.rotation.z=-(v.diameter-.35)*8
        diameter('偏折角 χ',s.hit?s.degrees.toFixed(1)+'°':'无偏折')
        distance('λ / nm',s.lambda.toFixed(2))
        elapsed=.18+.47*(point-start)
        fly(0)
      },
      frame:fly,
      reset(){elapsed=0},
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

