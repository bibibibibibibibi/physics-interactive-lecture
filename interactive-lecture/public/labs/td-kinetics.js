import { randomSequence } from './td-gas-bench.js'

// Small calibrated elements on the same benchtop as the first chapter.
export function gauge(b, x, y, z, w, h, group) {
  b.box(w+.136,h+.136,.15,x,y,z-.085,b.dark,group)
  const surface=b.label(w,h,x,y,z,group)
  return (title,paint,caption='')=>surface.draw((c,W,H)=>{
    c.fillStyle='#0c2931'
    c.fillRect(0,0,W,H)
    c.fillStyle='#effff8'
    const fs=Math.min(H*.14,W*.105)
    c.font='600 '+fs+'px system-ui'
    c.fillText(title,W*.5,fs*.78,W*.96)
    c.save()
    c.translate(W*.06,fs*1.61)
    paint(c,W*.88,H-fs*(caption?3.14:1.95))
    c.restore()
    if(caption){
      c.fillStyle='#97d9d2'
      c.font='500 '+fs*.87+'px system-ui'
      c.fillText(caption,W*.5,H-.68*fs,W*.96)
    }
  })
}

export function dialKnob(b,x,y,z,parent) {
  const handle=b.group('黄铜调节轮',parent)
  handle.position.set(x,y,z)
  b.knob(0,0,0,handle)
  for(let i=0;i<22;i++){
    const a=i*2*Math.PI/22
    b.cylinder(.012,.102,.164*Math.cos(a),.164*Math.sin(a),.10,b.brass,'z',handle,6)
  }
  return handle
}

export function marks(b,text,x,y,z,w=.87,h=.167,group) {
  b.label(w,h,x,y,z,group).draw((c,W,H)=>{
    c.fillStyle='#132932';c.fillRect(0,0,W,H)
    c.font='600 '+H*.75+'px system-ui';c.fillStyle='#ebf4ed'
    c.fillText(text,W/2,H/2,W*.94)
  })
}

export function glow(b,color,opacity) {
  return new b.T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:b.T.DoubleSide})
}

export const pct=(x,d=1)=>(100*x).toFixed(d)+'%'
export function meanAndWidth(v) {
  const mean=v.reduce((sum,x)=>sum+x,0)/v.length
  return {mean,sd:Math.sqrt(v.reduce((sum,x)=>sum+(x-mean)**2,0)/v.length)}
}


// Dimensionless Maxwell components with variance 1/2. Both velocity instruments use the same sample.
export const sampleSize = 1200;
const random = randomSequence(2405);
const normalComponent = () => Math.sqrt(-Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
export const velocitySample = Array.from({ length: sampleSize }, () => {
  const x = normalComponent(), y = normalComponent(), z = normalComponent();
  return { x, y, z, u: Math.hypot(x, y, z) };
});
