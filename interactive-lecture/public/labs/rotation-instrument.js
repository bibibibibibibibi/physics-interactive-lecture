import { instrumentHandle, presetView, standaloneControls } from './standalone-instrument.js';

function dialTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = c.height = 768;
  const ctx = c.getContext('2d');
  ctx.translate(384, 384);
  for (let degree=0; degree<360; degree+=2) {
    const angle = -degree * Math.PI / 180;
    const major = degree%30===0, middle=degree%10===0;
    ctx.save(); ctx.rotate(angle);
    ctx.strokeStyle=major?'#ffcf83':'#cadae0'; ctx.lineWidth=major?2.6:1.6;
    ctx.beginPath(); ctx.moveTo(345,0);ctx.lineTo(major?362:middle?357:351,0);ctx.stroke();
    if(major){
      ctx.fillStyle='#e2ecee';ctx.font='600 11px sans-serif';
      ctx.translate(371,0);ctx.rotate(-angle);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(degree),0,0);
    }
    ctx.restore();
  }
  const map=new THREE.CanvasTexture(c); map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function connectWeights(THREE,{viewport,camera,controls,state,weights,setPaused,enabled}) {
  const direct=standaloneControls(THREE,{camera,controls,viewport},['s-r']);
  let playing=false;
  for (const [i,weight] of weights.entries()) {
    const position=()=>weight.getWorldPosition(new THREE.Vector3());
    const axis=()=>position().setY(0).normalize().toArray();
    direct.instrument({
      name: i===0?'右手配重':'左手配重', hint:'向转轴收拢或向外展开', object:weight, key:'s-r',
      axis, anchor:position, enabled, pixels:110, value:()=>state.r.toFixed(2)+' m',
      onStart() { playing=!state.paused; setPaused(true); },
      onEnd() { if (playing) setPaused(false); },
    });
  }
  return direct;
}

export function rotationInstrument(THREE,options) {
  const { scene,rotor,camera,controls,state } = options;
  const viewport = document.querySelector('[data-lab-viewport]');
  const direct = connectWeights(THREE,{ ...options,viewport });
  const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(1.58,1.53,.10,128),
    new THREE.MeshStandardMaterial({color:0x30434d,metalness:.68,roughness:.38}));
  pedestal.position.y=.276;pedestal.castShadow=true;scene.add(pedestal);
  const tickPlate=new THREE.Mesh(new THREE.PlaneGeometry(3.16,3.16),new THREE.MeshBasicMaterial({
    map:dialTexture(THREE),transparent:true,depthWrite:false,toneMapped:false}));
  tickPlate.rotation.x=-Math.PI/2; tickPlate.position.y=.328;scene.add(tickPlate);
  const freewheel=new THREE.Mesh(new THREE.TorusGeometry(1.54,.015,10,128),new THREE.MeshStandardMaterial({color:0x9aacb1,roughness:.32,metalness:.8}));
  freewheel.rotation.x=Math.PI/2;freewheel.position.y=.30;scene.add(freewheel);
  const pointerShape=new THREE.Shape();
  pointerShape.moveTo(1.26,-.04);pointerShape.lineTo(1.43,0);pointerShape.lineTo(1.26,.04);pointerShape.closePath();
  const pointer=new THREE.Mesh(new THREE.ShapeGeometry(pointerShape),new THREE.MeshBasicMaterial({color:0xffcc7e,side:THREE.DoubleSide}));
  pointer.rotation.x=-Math.PI/2;pointer.position.y=.425;rotor.add(pointer);
  const rulerData=[];
  for(let i=0;i<=20;i++){
    const x=i/20, tick=i%5===0?.065:.028;
    rulerData.push(x,.016,-tick,x,.016,tick);
  }
  rulerData.push(0,0,0,1.05,0,0);
  const rulerGeo=new THREE.BufferGeometry();
  rulerGeo.setAttribute('position',new THREE.Float32BufferAttribute(rulerData,3));
  const ruler=new THREE.LineSegments(rulerGeo,new THREE.LineBasicMaterial({color:0x99dad6}));
  ruler.position.y=1.36;scene.add(ruler);
  const probe=new THREE.Mesh(new THREE.SphereGeometry(.024,16,12),new THREE.MeshBasicMaterial({color:0xaaf1e8}));
  probe.position.y=1.36;scene.add(probe);
  const view=document.getElementById('rotation-plan');
  presetView(view,camera,controls,new THREE.Vector3(0,5.2,.002),new THREE.Vector3(0,.65,0));
  const min=new THREE.Vector3(.25,1.36,0),max=new THREE.Vector3(1,1.36,0);
  const place=instrumentHandle(THREE,{viewport,camera,from:()=>min,to:()=>max,point:()=>probe.position,
    input:document.getElementById('s-r'), name:'拖动测量半径',offset:7});
  const button=document.getElementById('rotation-period'),output=document.getElementById('period-reading');
  let clock=null;
  // A fixed index marks the azimuth at which this particular measurement started.
  const gate=new THREE.Group();
  const mark=new THREE.Mesh(new THREE.BoxGeometry(.125,.027,.032),new THREE.MeshBasicMaterial({color:0xffd793}));
  mark.position.set(1.49,.351,0);gate.add(mark);scene.add(gate);gate.visible=false;
  function resetTimer(){
    clock=null;gate.visible=false;button.textContent='测一周';output.textContent='';
  }
  button.addEventListener('click',()=>{
    if(clock){resetTimer();return;}
    if(state.paused) document.getElementById('btn-pause').click();
    clock={angle:rotor.rotation.y, elapsed:0};gate.rotation.y=clock.angle;gate.visible=true;
    button.textContent='取消计时';output.textContent='已转 0°';
  });
  return {
    resetTimer,
    update(dt, previous){
      direct.refresh();
      probe.position.x=state.r;
      ruler.visible=probe.visible=state.showRing;
      place('r '+state.r.toFixed(2)+' m');
      if(!clock || !dt)return;
      const before=previous-clock.angle, now=rotor.rotation.y-clock.angle;
      if(Math.abs(now)>=2*Math.PI){
        const fraction=(Math.sign(now)*2*Math.PI-before)/(now-before);
        output.textContent='一周用时 '+(clock.elapsed+fraction*dt).toFixed(2)+' s';
        button.textContent='重新测一周';clock=null;
      }else{
        clock.elapsed+=dt;
        output.textContent='已转 '+Math.round(Math.abs(now)*180/Math.PI)+'°';
      }
    },
  };
}
