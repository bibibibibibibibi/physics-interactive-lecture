import { connectInstruments } from './lab-instruments.js';
// Keep a touch-sized handle on the projected position of a physical instrument.
export function instrumentHandle(THREE, {viewport, camera, from, to, point, input, name, offset = 0}) {
  const handle = document.createElement('span');
  handle.className = 'instrument-handle';
  handle.tabIndex = 0;
  handle.setAttribute('role', 'slider');
  handle.setAttribute('aria-label', name);
  handle.setAttribute('aria-valuemin', input.min);
  handle.setAttribute('aria-valuemax', input.max);
  handle.title = '拖动调节，也可用方向键微调';
  viewport.append(handle);
  const scratch = new THREE.Vector3();
  function project(world, width, height) {
    scratch.copy(world).project(camera);
    return { x: (1 + scratch.x) * width / 2, y: (1 - scratch.y) * height / 2, depth: scratch.z };
  }
  const valueSpan = input.max - input.min;
  function write(value) {
    input.value = value;
    input.dispatchEvent(new Event('input', {bubbles:true}));
  }
  let drag;
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const {width,height} = viewport.getBoundingClientRect();
    const a = project(from(),width,height), b = project(to(),width,height);
    const dx = b.x-a.x, dy = b.y-a.y;
    const length = Math.hypot(dx,dy);
    // The fallback also works when the user looks directly down the slide.
    const horizontal = length < 25;
    const span = Math.max(75,length);
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, value:input.valueAsNumber,
      xScale:(horizontal ? 1 : dx/length)*valueSpan/span, yScale:(horizontal ? 0 : dy/length)*valueSpan/span };
    handle.setPointerCapture(event.pointerId);
    handle.focus({preventScroll:true});
  });
  handle.addEventListener('pointermove', event => {
    if (event.pointerId === drag?.id) write(drag.value+(event.clientX-drag.x)*drag.xScale+(event.clientY-drag.y)*drag.yScale);
  });
  handle.addEventListener('lostpointercapture', () => { drag = null; });
  handle.addEventListener('keydown', event => {
    const step = Number(input.step) * (event.shiftKey ? 5 : 1);
    const options = {Home:+input.min,End:+input.max,ArrowLeft:input.valueAsNumber-step,ArrowRight:input.valueAsNumber+step,ArrowUp:input.valueAsNumber+step,ArrowDown:input.valueAsNumber-step};
    if (!(event.key in options)) return;
    event.preventDefault(); event.stopPropagation(); write(options[event.key]);
  });
  let last = '';
  return function place(caption) {
    const width=viewport.clientWidth,height=viewport.clientHeight;
    if (!width || !height) return;
    const p = project(point(),width,height);
    if (caption !== last) {
      handle.textContent = caption;
      handle.setAttribute('aria-valuenow', input.value);
      handle.setAttribute('aria-valuetext', caption);
      last = caption;
    }
    const x = Math.max(4,Math.min(width-handle.offsetWidth-4,p.x-handle.offsetWidth/2));
    const y = Math.max(4,Math.min(height-handle.offsetHeight-4,p.y+offset));
    handle.style.visibility = p.depth > 1 || p.depth < -1 || p.x<0 || p.x>width || p.y<0 || p.y>height ? 'hidden':'visible';
    handle.style.transform = 'translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
  };
}

// Restore the exact saved pose when leaving the measurement view.
export function presetView(button, camera, controls, position, target) {
  const original = camera.position.clone(), look = controls.target.clone();
  function select(active) {
    const damping=controls.enableDamping;
    controls.enableDamping=false;
    controls.update();
    controls.target.copy(active ? target : look);
    camera.position.copy(active ? position : original);
    controls.update();
    controls.enableDamping=damping;
    button.setAttribute('aria-pressed', String(active));
  }
  button.addEventListener('click',()=> select(button.getAttribute('aria-pressed')!=='true'));
  controls.addEventListener('start',()=>button.setAttribute('aria-pressed','false'));
  document.querySelector('[data-lab-view-controls]').addEventListener('click', event => {
    if (event.target.closest('[aria-label="还原视角"]')) button.setAttribute('aria-pressed','false');
  });
}

// The standalone viewers have their own slider IDs and render loops.
export function standaloneControls(THREE, {camera, controls, viewport}, ids) {
  if (viewport === document.body) {
    // The older player embeds have no lab toolbar and own their own layout.
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('./lab-instruments.css',import.meta.url).href;
    document.head.append(style);
  }
  const inputs = new Map(ids.map(id => [id, {input: document.getElementById(id)}]));
  return connectInstruments({ THREE, camera, controls, viewport, canvas:viewport.querySelector('#scene3d'), inputs,
    applyValues(changes) {
      for (const [id, value] of Object.entries(changes)) {
        const {input} = inputs.get(id);
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles:true }));
      }
    },
  });
}
