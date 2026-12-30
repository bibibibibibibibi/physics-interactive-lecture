import { gasBench, numericFallback } from './td-gas-bench.js'
import { graph, station } from './td-workbench.js'

// Physical instruments share the Andrews worktop, control bar and camera gestures.
export function equipment(context, title) {
  const { THREE:T }=context
  const b=gasBench(context,title)
  const {box,cylinder,label,screen,steel,chrome,brass,dark,enamel,rubber}=b
  const paint=color=>new T.MeshStandardMaterial({color,roughness:.36,metalness:.28})
  const bolt=(x,y,z,g)=>cylinder(.036,.022,x,y,z,chrome,'z',g,6)
  function support(x,top,z=0,r=.085) {
    const h=top+1.58
    cylinder(r,h,x,top-h/2,z,steel)
    cylinder(r*1.85,.09,x,-1.535,z,dark)
    cylinder(r*1.25,.04,x,-1.47,z,brass)
    cylinder(r*1.3,.08,x,top-.04,z,chrome)
  }
  function display(x,y,z,w,h,group) {
    box(w+.18,h+.18,.26,x,y,z-.15,enamel,group)
    for(const side of [-1,1])bolt(x+side*(w/2+.046),y,z-.008,group)
    return screen(w,h,x,y,z,group)
  }
  function knob(x,y,z,g) {
    cylinder(.18,.16,x,y,z,dark,'z',g)
    cylinder(.16,.19,x,y,z+.1,brass,'z',g)
    cylinder(.144,.04,x,y,z+.205,rubber,'z',g)
    box(.019,.083,.012,x,y+.082,z+.23,chrome,g)
  }
  function scale(x,y,z,w,h,values,divisions=5,group) {
    const vertical=h>w
    box(w+.03,h+.03,.035,x,y,z-.02,steel,group)
    label(w,h,x,y,z,group).draw((c,W,H)=>{
      c.fillStyle='#fcf9ef'
      c.fillRect(0,0,W,H)
      c.fillStyle='#142831'
      const m=vertical?W:H
      c.font='600 '+Math.min(m*.53,(vertical?H:W)/values.length*.45)+'px system-ui'
      const max=(values.length-1)*divisions
      for(let i=0;i<=max;i++) {
        const tick=i%divisions===0,L=m*(tick?.39:.20),s=Math.max(1,m*.023)
        if(vertical) {
          const p=H*(.946-.892*i/max)
          c.fillRect(0,p,L,s)
          if(tick)c.fillText(values[i/divisions],W*.69,p,W*.57)
        }else{
          const p=W*(.054+.892*i/max)
          c.fillRect(p,0,s,L)
          if(tick)c.fillText(values[i/divisions],p,H*.69,W*.102)
        }
      }
    })
  }
  return {...b,T,paint,bolt,support,display,knob,scale}
}

export function setup(spec) {
  const experiment={
    camera:{position:[2.4,1.75,8.7],target:[0,-.12,0],zoom:1.29,framingAspect:1.04},
    presentation:{environment:false},
    ...spec,
    mount(context){
      const b=equipment(context,spec.title)
      const scene=spec.create(b)
      const diagram=graph(spec.chart)
      let api,panel
      const commit=values=>api.applyValues(values)
      return {
        connect(controls){
          api=controls
          api.controls.maxPolarAngle=Math.PI*.55
          panel=station(api,{
            diagram,equation:spec.equation,hint:spec.hint,
            labels:spec.labels.map((v,i)=>[v,['#ffc19b','#a9d9ee','#d5f1e6'][i]]),
            presets:spec.presets.map(([name,change])=>[name,()=>commit(change)]),
            slider:{...spec.slider,move:value=>commit(spec.slider.move(value,api.getValues()))},
            action:[spec.action[0],()=>commit(spec.action[1](api.getValues()))],
          })
          scene.connect?.(api)
        },
        update(values){
          const s=spec.calculate(values)
          const {indicators,detail,offset,position,x,curves,cursor,band,ceiling}=spec.dial(values,s)
          const index=spec.presets.findIndex(([,preset])=>Object.entries(preset).every(([k,v])=>values[k]===v))
          diagram.plot(...curves,ceiling)
          diagram.point(x,cursor,band,values)
          panel.show(indicators,detail,offset,position,index)
          scene.set(values,s,api)
          return spec.read(values,s)
        },
        frame:scene.frame, reset:scene.reset, setPlaying:scene.setPlaying,
        dispose(){scene.dispose?.();b.dispose()},
      }
    },
  }
  return experiment
}
export function fallback(element,lab){
  return numericFallback(element,lab,v=>lab.read(v,lab.calculate(v)),v=>lab.dial(v,lab.calculate(v)))
}
export const row=(label,value,primary=false)=>({label,value,primary})
export const range=(key,label,min,max,step,value,unit,digits)=>({key,label,min,max,step,value,unit,digits})
export const mode=(key,label,choices)=>({key,label,value:choices[0][0],options:choices.map(([value,label])=>({value,label}))})
export const signed=(x,digits=2)=>(x>0?'+':'')+x.toFixed(digits)

