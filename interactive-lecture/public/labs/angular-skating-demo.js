import * as THREE from 'three';
import { loadImportedSkater } from './angular-skater-avatar.js';
import { createSkatingRink } from './angular-skating-rink.js';
import { advanceRotor, sampleRotor, startRotor } from './angular-momentum-physics.js';

// Fixed axial inertia plus two moving equivalent masses represent the pose.
// Parameters describe the teaching model, not a particular skater.
const model = { mode:'isolated', baseInertia:1.68, mass:2.85, initialOmega:2.6 };
const openRadius=.64, foldedRadius=.20;
const span=openRadius-foldedRadius;
const smooth = t => t*t*(3-2*t);
const importedSkater=await loadImportedSkater(THREE).catch(error=>{
  console.warn('The skating model is unavailable.',error);
  return null;
});

export function createSkatingDemo(context) {
  if (!importedSkater) return null;
  const {scene,renderer}=context;
  const rink=createSkatingRink(context);
  const athlete=importedSkater;
  athlete.group.visible=false;
  scene.add(athlete.group);
  let state, current, reference, motion, sequence, history, lastMark;

  function reset() {
    // Begin three-quarters toward the viewer so both the arms and blades read.
    state={...startRotor(model,openRadius),angle:.26};
    current=sampleRotor(state,model);
    reference=current;
    motion=null;
    sequence=null;
    history=[current];
    lastMark=0;
  }
  reset();

  function amount() { return (openRadius-state.radius)/span; }
  function render() {
    const position=amount();
    athlete.group.rotation.y=state.angle;
    athlete.pose(position,state.time);
    rink.update(current,position);
    if (renderer) renderer.shadowMap.needsUpdate=true;
  }
  function setVisible(visible) {
    athlete.group.visible=visible;
    rink.setVisible(visible);
    if (visible) render();
  }
  function applyRadius(radius) {
    state={...state,radius};
    current=sampleRotor(state,model);
    render();
  }
  function setAmount(next) {
    motion=sequence=null;
    applyRadius(openRadius-span*THREE.MathUtils.clamp(next,0,1));
    if (history.at(-1).time===current.time) history[history.length-1]=current;
  }
  function move(to) {
    motion={from:state.radius,to:openRadius-span*to,start:state.time};
    sequence=null;
  }
  function demo() {
    reset();
    sequence=0;
  }
  function nextRadius(time) {
    if (sequence!==null) {
      const progress=time-sequence;
      const fold=THREE.MathUtils.clamp((progress-1.45)/1.20,0,1);
      const release=THREE.MathUtils.clamp((progress-4.80)/1.37,0,1);
      return openRadius-span*(smooth(fold)-smooth(release));
    }
    if (!motion) return state.radius;
    const fraction=THREE.MathUtils.clamp((time-motion.start)/1.12,0,1);
    const radius=THREE.MathUtils.lerp(motion.from,motion.to,smooth(fraction));
    if (fraction===1) motion=null;
    return radius;
  }
  function update(dt) {
    if (dt>0) {
      state=advanceRotor(state,model,dt,nextRadius(state.time+dt));
      current=sampleRotor(state,model);
      if (state.time-lastMark>=.09) {
        history.push(current);
        if (history.length>400) history.shift();
        lastMark=state.time;
      }
    }
    render();
    if (sequence!==null && state.time>=7.15) {
      sequence=null;
      return false;
    }
    return true;
  }
  return {
    setVisible, reset, update, setAmount, move, demo, athlete:athlete.group, hand:athlete.hand,
    reference() { reference=current; },
    sample() { return {current,reference,history,amount:amount()}; },
    dispose() {
      athlete.group.removeFromParent();
      athlete.dispose();
      rink.dispose();
    },
  };
}
