import { railDrag } from './piston-drag.js';
import { instrumentHandle, presetView, standaloneControls } from './standalone-instrument.js';

export function irisHousing(THREE, aperture) {
  const body = new THREE.MeshStandardMaterial({color:0x303e48,metalness:.76,roughness:.3});
  const silver = new THREE.MeshStandardMaterial({color:0xacbbc1,metalness:.8,roughness:.28});
  function bezel(r,t,z,mat) {
    const rim=new THREE.Mesh(new THREE.TorusGeometry(r,t,12,112),mat);
    rim.position.z=z;aperture.add(rim);
  }
  bezel(.995,.080,0,body);bezel(1.025,.014,.067,silver);bezel(.981,.015,-.070,silver);
  const scale=[];
  for(let n=0;n<=90;n++) {
    const a=(n-45)*Math.PI/120, inner=n%10===0?.964:.981;
    scale.push(inner*Math.sin(a),inner*Math.cos(a),.078,Math.sin(a),Math.cos(a),.078);
  }
  const ticks=new THREE.BufferGeometry();ticks.setAttribute('position',new THREE.Float32BufferAttribute(scale,3));
  aperture.add(new THREE.LineSegments(ticks,new THREE.LineBasicMaterial({color:0xcfdbde})));
  const blades=10, divisions=18;
  const data=new Float32Array(blades*divisions*6);
  const geo=new THREE.BufferGeometry(), attr=new THREE.BufferAttribute(data,3);
  geo.setAttribute('position',attr);
  const seams=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0x70818a}));
  aperture.add(seams);
  const dial=new THREE.Group();
  const tab=new THREE.Mesh(new THREE.CylinderGeometry(.047,.062,.21,24),new THREE.MeshStandardMaterial({color:0xdab578,metalness:.72,roughness:.36}));
  tab.position.set(0,1.075,0);dial.add(tab);aperture.add(dial);
  aperture.userData.dial = tab;
  return r=>{
    let i=0;
    for(let b=0;b<blades;b++){
      const start=b*2*Math.PI/blades;
      for(let n=0;n<divisions;n++)for(const k of [n,n+1]){
        const u=k/divisions;
        const radius=r+(0.983-r)*u;
        const a=start+(.45+.2*(1-r))*u**.74;
        data[i++]=radius*Math.cos(a);data[i++]=radius*Math.sin(a);data[i++]=.008;
      }
    }
    attr.needsUpdate=true;geo.computeBoundingSphere();dial.rotation.z=.92-(r-.075)*2.18;
  };
}

export function connectAperture(THREE,{viewport,camera,controls,state,axisY,screenZ,iris,screenGroup,screenScale,diameterInput='rD',canAdjust}) {
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const direct=standaloneControls(THREE,{camera,controls,viewport},[diameterInput,'rF']);
  const enabled=canAdjust ?? (()=>document.getElementById('probe-view')?.hidden ?? true);
  direct.instrument({
    name:'光阑', object:iris, key:diameterInput, hint:'向右开大，向左收小', enabled,
    anchor:()=>iris.userData.dial?.getWorldPosition(v(0,0,0)) ?? v(0,axisY+.8,0),
    value:()=>state.dMm.toFixed(2)+' mm',
  });
  if (!screenGroup) return direct; // Screen distance is fixed in the guided lecture.
  const anchor=()=>v(0,axisY,screenZ());
  const axis=v(0,0,1);
  direct.instrument({
    name:'观察屏', object:screenGroup, key:'rF', hint:'沿光轨拖动改变屏距', enabled,
    axis:axis.toArray(), anchor, value:()=>state.fM.toFixed(2)+' m',
    onStart({event,hit}) {
      return {initial: state.fM, shift:railDrag({THREE,canvas:viewport.querySelector('#scene3d'),
        camera,axis,origin:hit?.point??anchor(),event})};
    },
    onDrag(action) {
      const input=document.getElementById('rF');
      input.value=action.start.initial+action.start.shift(action)/screenScale;
      input.dispatchEvent(new Event('input',{bubbles:true}));
    },
  });
  return direct;
}

export function apertureHandles(THREE, options){
  const { viewport,camera,controls,state,railY,axisY,screenZ } = options;
  const direct = connectAperture(THREE,options);
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const dMin=v(-.96,axisY,0),dMax=v(.96,axisY,0), dPos=v(0,axisY+1.15,0);
  const distance=v(0,railY+.09,0),min=v(.2,railY, .60),max=v(.2,railY,3.0);
  const aperture=instrumentHandle(THREE,{viewport,camera,name:'拖动孔径',input:document.getElementById('rD'),
    from:()=>dMin,to:()=>dMax,point:()=>dPos,offset:-17});
  const screen=instrumentHandle(THREE,{viewport,camera,name:'拖动观察屏',input:document.getElementById('rF'),
    from:()=>min,to:()=>max,point:()=>distance,offset:5});
  presetView(document.getElementById('aperture-side'),camera,controls,v(-9.1,3.0,-.7),v(0,.8,-.1));
  return ()=>{
    direct.refresh();
    distance.z=screenZ();
    aperture('孔径 '+state.dMm.toFixed(2)+' mm');screen('屏距 '+state.fM.toFixed(2)+' m');
  };
}

export function railScale(THREE,scene,y) {
  const ticks=[];
  for(let n=0;n<=60;n++){
    const z=n*.05;
    ticks.push(.19,y,z,n%10===0?.34:n%2===0?.29:.24,y,z);
  }
  const rail=new THREE.Mesh(new THREE.BoxGeometry(.23,.025,3.10),new THREE.MeshStandardMaterial({color:0x788a92,metalness:.72,roughness:.45}));
  rail.position.set(.22,y-.016,1.50);scene.add(rail);
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(ticks,3));
  scene.add(new THREE.LineSegments(geom,new THREE.LineBasicMaterial({color:0x172b33})));
}
