import { createCondensate } from './andrews-condensate.js';
import { createGasMolecules } from './andrews-molecules.js';
import { createAndrewsBench } from './andrews-bench.js';
import { createPressureCell, wheelRadiansPerVolume } from './andrews-pressure-cell.js';
import { createInstruments } from './andrews-instruments.js';

const floorY = -1.36, heightPerVolume = .86, bore = .476;

// A small split-field viewing screen gives the otherwise transparent CO₂ a
// reference to refract. Both the physical card and its image in the column use
// the same diffuse field, fixed behind the bore as the camera moves.
const splitField = `
  vec3 diffuser(vec2 uv) {
    float split = smoothstep(-.045,.045, uv.x - (.43 + .30*(uv.y-.5)));
    return mix(vec3(.12,.155,.16),vec3(.70,.72,.685),split);
  }`;
function viewingScreen(T, cell, materials) {
  const center = new T.Vector3(.06,-.81,-.79);
  const size = new T.Vector2(.86,1.12);
  const back = new T.Mesh(new T.BoxGeometry(size.x+.034,size.y+.034,.032),materials.steel);
  back.position.copy(center); back.position.z-=.017;
  cell.add(back);
  const holder = new T.Mesh(new T.BoxGeometry(.055,.17,.16),materials.dark);
  holder.position.set(center.x, floorY-.030, center.z+.035);
  cell.add(holder);
  const screen = new T.Mesh(new T.PlaneGeometry(size.x,size.y),new T.ShaderMaterial({
    vertexShader:`varying vec2 st;
      void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 st; ${splitField}
      void main(){ gl_FragColor=vec4(diffuser(st),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  screen.position.copy(center); cell.add(screen);
  return {center, size};
}

export function createAndrewsScene({ THREE, scene, renderer }) {
  const {bench, materials, env} = createAndrewsBench(THREE, scene, renderer);
  const cell = new THREE.Group();
  cell.position.set(-.55,0,.12);
  bench.add(cell);
  const drive = createPressureCell(THREE, cell, {bore, floorY, heightPerVolume, tubeTop:2.035, materials});
  drive.wheel.name = 'Andrews handwheel';
  const instrument = createInstruments(THREE, bench, {materials});
  const screen = viewingScreen(THREE, cell, materials);
  // The filled gas and liquid banks use their own equilibrium densities.
  // Their optical colors are qualitative and approach each other near Tc.
  function fluid() {
    // The optical path through a cylindrical column is longest at its center.
    // Tint depicts density so the interface remains legible inside the jacket.
    const material = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, side:THREE.FrontSide,
      uniforms:{ tint:{value:new THREE.Color()}, opacityScale:{value:0}, phaseGap:{value:0}, layerBounds:{value:new THREE.Vector2()},
        origin:{value:cell.position}, card:{value:screen.center}, cardSize:{value:screen.size} },
      vertexShader:`varying vec3 viewNormal; varying float aboveBed;
        varying vec3 toEye; varying vec3 at; uniform vec3 origin;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          at = (modelMatrix * vec4(position,1.0)).xyz - origin;
          aboveBed = at.y + 1.36;
          viewNormal = normalize(normalMatrix * normal);
          toEye = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader:`uniform vec3 tint;
        uniform float opacityScale; uniform float phaseGap;
        varying vec3 viewNormal; varying float aboveBed;
        varying vec3 toEye; varying vec3 at;
        uniform vec3 origin; uniform vec3 card; uniform vec2 cardSize; uniform vec2 layerBounds;
        ${splitField}
        void main() {
          float chord = abs(dot(normalize(viewNormal),normalize(toEye)));
          float edge = pow(1.0 - chord, 1.7);
          float bed = 1.0 - smoothstep(0., .48, aboveBed);
          vec3 wall = mix(tint, vec3(.028,.069,.081), opacityScale * (.35 + .50*edge + .15*bed));
          float alpha = min(.86, opacityScale * (.85 + .35*edge + .18*bed));
          // Trace a ray through both cylindrical boundaries to the real screen.
          // This is a density-dependent optical cue, not a tabulated CO₂ index.
          vec3 incident = normalize(origin+at-cameraPosition);
          float indexRatio = 1. + .30*opacityScale;
          vec3 inside = refract(incident, normalize(vec3(at.x,0.,at.z)),1./indexRatio);
          float travel = -2.*dot(at.xz,inside.xz)/max(dot(inside.xz,inside.xz),.00001);
          vec3 back = at + max(0.,travel)*inside;
          vec3 outside = refract(inside,-normalize(vec3(back.x,0.,back.z)),indexRatio);
          if(back.y < -1.36 && inside.y < -.001) {
            float depth = (-1.36-at.y)/inside.y;
            vec3 onBed = at + inside*depth;
            float bedEdge = smoothstep(.415,.480,length(onBed.xz));
            float optical = smoothstep(.24,.64,opacityScale);
            vec3 throughBed = mix(vec3(.105,.132,.134),vec3(.23,.262,.26),bedEdge);
            throughBed *= exp(-depth*vec3(.44,.31,.28));
            wall = mix(wall,throughBed,optical);
            alpha = mix(alpha,.84,optical);
          } else if(outside.z < -.015 && travel > 0. && back.y >= layerBounds.x && back.y <= layerBounds.y) {
            float dist = (card.z-back.z)/outside.z;
            vec2 uv = (back.xy + dist*outside.xy - card.xy)/cardSize+.5;
            vec2 margin = min(uv,1.-uv);
            float cover = smoothstep(0.,.038,min(margin.x,margin.y));
            float optical = cover*smoothstep(.12,.50,opacityScale)*step(0.,dist);
            wall = mix(wall,diffuser(uv)*vec3(.84,.94,.94),optical);
            alpha = mix(alpha,.90,optical);
          }
          float foot = exp(-max(aboveBed,0.)/.062);
          float belowRim = max(0.,layerBounds.y-at.y);
          float shoulder = exp(-abs(belowRim-.027)/.020);
          wall *= 1. - phaseGap*(.40*foot + .26*shoulder);
          wall += vec3(.32,.34,.34)*phaseGap*exp(-belowRim/.008);
          gl_FragColor = vec4(wall, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const layer = new THREE.Mesh(new THREE.CylinderGeometry(bore,bore,1,96,1,true),material);
    cell.add(layer);
    layer.renderOrder = 3;
    return layer;
  }
  const vapor = fluid(), liquid = fluid();
  const condensate = createCondensate(THREE, cell, {bore, floorY});
  const tracers = new THREE.Group();
  cell.add(tracers);
  const molecules = createGasMolecules(THREE, tracers, {bore, floorY});
  const rim = new THREE.Mesh(new THREE.TorusGeometry(bore-.004,.005,10,96),
    new THREE.MeshBasicMaterial({color:0xd7efdf, transparent:true, depthWrite:false, toneMapped:false}));
  rim.rotation.x = Math.PI / 2;
  cell.add(rim);
  rim.renderOrder = 6;
  const dilute = new THREE.Color(0xc0d4d6), dense = new THREE.Color(0x568e97);
  function drawLayer(layer, bottom, height, density) {
    layer.visible = height > 0.000005;
    if (!layer.visible) return;
    layer.scale.y = height;
    layer.position.y = bottom + height/2;
    const contrast = THREE.MathUtils.clamp((density-.20)/2.05,0,1);
    layer.material.uniforms.tint.value.copy(dilute).lerp(dense, contrast);
    layer.material.uniforms.opacityScale.value = .028 + .91 * contrast;
    layer.material.uniforms.layerBounds.value.set(bottom,bottom+height);
  }
  // Transparent samples and molecular markers do not cast hardware shadows.
  bench.traverse(part => {
    if (!part.isMesh || part.isInstancedMesh) return;
    const faces = Array.isArray(part.material) ? part.material : [part.material];
    if (faces.every(face => !face.transparent)) {
      part.castShadow = true;
      part.receiveShadow = true;
    }
  });
  let shadowVolume = -1, gasBottom = 0, tracersVisible = true;
  function updateMolecules(state, dt) {
    return tracersVisible && molecules.update(state, {height: state.v * heightPerVolume, gasBottom, dt});
  }
  function update(state, dt=0) {
    const {v, pressure, celsius, phase, coexistence, liquidVolumeFraction, liquidMoleFraction} = state;
    const height=v*heightPerVolume;
    drive.update(v);
    if (renderer && Math.abs(v - shadowVolume) > .025) {
      renderer.shadowMap.needsUpdate = true;
      shadowVolume = v;
    }
    const twoPhase=phase==='mixture' && coexistence && liquidVolumeFraction>0 && liquidVolumeFraction<1;
    if (twoPhase) {
      const meanHeight=height*liquidVolumeFraction;
      const densityGap=1/coexistence.liquid-1/coexistence.vapor;
      const {wallHeight, topHeight} = condensate.update(meanHeight,liquidMoleFraction,densityGap,height-meanHeight);
      drawLayer(liquid,floorY,wallHeight,1/coexistence.liquid);
      liquid.material.uniforms.phaseGap.value=THREE.MathUtils.smoothstep(densityGap,0,.9)*
        THREE.MathUtils.smoothstep(Math.min(wallHeight,height-meanHeight),0,.065);
      drawLayer(vapor,floorY+wallHeight,height-wallHeight,1/coexistence.vapor);
      gasBottom = topHeight;
      rim.position.y = floorY+wallHeight;
      rim.visible = wallHeight > .0001;
      rim.material.opacity=.40 * THREE.MathUtils.clamp(densityGap/1.12,0,1) *
        THREE.MathUtils.smoothstep(Math.min(wallHeight, height-meanHeight), 0, .035);
    } else {
      drawLayer(vapor,floorY,height,1/v);
      liquid.visible = condensate.surface.visible = rim.visible = false;
      gasBottom = phase === 'bubble' || phase === 'liquid' ? height : 0;
    }
    updateMolecules(state, dt);
    instrument.update(pressure, celsius, dt === 0);
  }
  update({v:3.8,pressure:4,celsius:20,phase:'vapor'});
  return {
    bath: instrument.unit, knob: instrument.knob,
    update, updateMolecules, piston:drive.piston, volumeToY:drive.volumeToY, wheel:drive.wheel, wheelRadiansPerVolume,
    setTracers(visible) {
      tracersVisible = visible;
      tracers.visible = visible;
    },
    dispose() { env?.dispose(); },
  };
}
