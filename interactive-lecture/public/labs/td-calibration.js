import {setup,fallback,range,row} from './td-instruments.js'

export function calibrate({bath,curve}) {
  const u=bath/100
  const indicated=100*((1-curve)*u+curve*u*u)
  const corrected=indicated===0 ? 0 : 2*indicated/(Math.sqrt((1-curve)**2+4*curve*indicated/100)+1-curve)
  return {indicated,corrected,gap:bath-indicated}
}
const experiment=setup({
  id:'td-calibration',title:'恒温槽 · 双探头标定',
  task:'把两支表在 0 和 100 ℃ 对齐，再放入 50 ℃ 恒温槽。记录偏差，换到 25、75 ℃ 检查偏差是否对称。',
  model:'恒温槽和两表均已达到热平衡。A 的归一化响应为 u，B 为 (1−c)u + cu²，u 是参考温度摄氏数值的百分之一。两表均按响应等分刻度，修正值由反函数得到。刻度是教学模型，温槽忽略相变和探头扰动。',
  legend:[{label:'线性表 A',color:'#2ac3cf'},{label:'待校表 B',color:'#ec7539'}],
  controls:[range('bath','恒温槽温度',0,100,1,50,'℃'),range('curve','非线性系数 c',0,1,.05,1,'',2)],
  calculate:calibrate,
  read:(v,s)=>[row('示数差 A − B',s.gap.toFixed(2)+' ℃',true),row('线性表 A',v.bath+' ℃'),row('待校表 B',s.indicated.toFixed(2)+' ℃'),row('B 修正值',s.corrected.toFixed(2)+' ℃')],
  chart:{title:'温度计标定曲线',xLabel:'参考温度 / ℃',yLabel:'示数 / ℃',xTicks:[0,25,50,75,100],yTicks:[0,25,50,75,100],
    legend:['线性表 A','待校表 B'],note:'两列示数在端点处相同。拖动旋钮比较两条曲线的竖直间距。'},
  labels:['A / ℃','B / ℃','A − B / ℃'],equation:'Δt = 100cu(1−u)',hint:'拖动黄铜旋钮调温',
  presets:[['零点',{bath:0}],['四分之一',{bath:25}],['中点',{bath:50}],['满量程',{bath:100}]],
  slider:{max:100,step:1,title:'恒温槽温度',move:bath=>({bath})},
  action:['对称点',v=>({bath:100-v.bath})],
  dial:(v,s)=>({indicators:[v.bath.toFixed(1),s.indicated.toFixed(1),s.gap.toFixed(1)],detail:'c = '+v.curve.toFixed(2),x:v.bath,
    offset:v.bath,position:'温槽 '+v.bath+' ℃',cursor:'差 '+s.gap.toFixed(2)+' ℃',curves:[x=>x,x=>calibrate({...v,bath:x}).indicated]}),
  create(b){
    const {T,box,cylinder,ring,mesh,group,chrome,steel,brass,glass,enamel,ivory,paint,scale,support,knob,display}=b
    const columns=[],meters=[]
    const liquid=new T.MeshPhysicalMaterial({transparent:true,opacity:.34,roughness:.23,depthWrite:false})
    box(4.07,.55,1.97,0,-1.294,0,enamel)
    box(4.11,.053,2.015,0,-1,0,steel)
    for(const side of [-1,1]){
      box(.073,.77,1.68,side*1.872,-.587,.014,glass)
      support(1.7*side,1.39,-.63,.055)
      for(const z of [-.831,.855])cylinder(.045,.82,side*1.889,-.605,z,chrome)
      box(.08,.082,1.79,side*1.889,-.192,0,chrome)
    }
    for(const z of [-.815,.85]){
      box(3.78,.771,.033,0,-.583,z,glass)
      box(3.86,.085,.074,0,-.194,z,steel)
    }
    box(3.65,.65,1.58,0,-.642,.01,liquid)
    cylinder(.065,3.56,0,1.31,-.63,chrome,'x')
    for(const side of [-1,1]){
      const x=side*.853,col=paint(side<0?0x02a3c2:0xe55827)
      const h=1.43
      box(.754,h+.295,.138,x,.61,-.198,ivory)
      box(.50,.08,.57,x,1.31,-.415,brass)
      scale(x+.119,.589,-.105,.406,h/.892,['0','20','40','60','80','100'],4)
      cylinder(.094,2.018,x-.194,.335,.09,glass)
      ring(.107,.022,x-.194,1.34,.09,brass,'y')
      cylinder(.101,.653,x-.194,-.446,.09,steel)
      mesh(new T.SphereGeometry(.14,24,18),col,x-.194,-.71,.09)
      const mercury=cylinder(.063,1,x-.194,.041,.09,col)
      columns.push(u=>{mercury.scale.y=.247+h*u;mercury.position.y=-.373+mercury.scale.y/2})
      meters.push(display(side*1.37,-1.29,1.151,1.03,.34))
    }
    const dial=group('恒温槽旋钮')
    dial.position.set(.583,-1.29,1.013)
    knob(0,0,0,dial)
    const monitor=display(-.228,-1.29,1.151,.856,.337)
    return {
      connect(api){api.instrument({name:'恒温槽旋钮',key:'bath',object:dial,hint:'向右升温，向左降温'})},
      set(v,s){
        columns[0](v.bath/100);columns[1](s.indicated/100)
        meters[0]('A / ℃',v.bath.toFixed(1));meters[1]('B / ℃',s.indicated.toFixed(1))
        monitor('偏差 / ℃',s.gap.toFixed(2))
        liquid.color.set('#30c2ed').lerp(new T.Color('#ff7c48'),v.bath/100)
        dial.rotation.z=2.45-4.90*v.bath/100
      },
    }
  },
})
export default experiment
export const showFallback=element=>fallback(element,experiment)

