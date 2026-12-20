// Apparatus gestures run before OrbitControls. Each instrument owns one pointer,
// and writes through the same controls as the parameter pane.
export function connectInstruments({ THREE, canvas, camera, controls, viewport, inputs, applyValues }) {
  const parts = [];
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const bounds = new THREE.Box3();
  const center = new THREE.Vector3();
  const layer = document.createElement('div');
  layer.className = 'instrument-points';
  layer.hidden = true;
  const tip = document.createElement('div');
  tip.className = 'instrument-tip';
  tip.hidden = true;
  const title = document.createElement('strong');
  const reading = document.createElement('b');
  const help = document.createElement('span');
  tip.append(title, reading, help);
  viewport.append(layer, tip);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'lab-control instrument-toggle';
  toggle.setAttribute('aria-pressed', 'false');
  toggle.title = '标出可直接操作的部件';
  toggle.textContent = '操作点';
  toggle.hidden = true;
  const bar = viewport.closest('[data-lab-workspace]')?.querySelector('.lab-workspace-bar');
  bar?.insertBefore(toggle, bar.querySelector('.experiment-navigation'));
  const pointerHint = viewport.closest('.lab-workspace-stage')?.querySelector('.lab-stage-hint-pointer');
  const touchHint = viewport.closest('.lab-workspace-stage')?.querySelector('.lab-stage-hint-touch');
  if (pointerHint) pointerHint.textContent = '拖动部件调节 · 拖动空处旋转';
  if (touchHint) touchHint.textContent = '拖动部件调节 · 双指缩放';
  let active, hovered, showing = false;
  const isDrag = part => Boolean(part.onDrag || part.key);

  function visible(node) {
    if (!node) return false;
    for (let p = node; p; p = p.parent) if (!p.visible) return false;
    return true;
  }

  function objects(part) {
    const object = typeof part.object === 'function' ? part.object() : part.object;
    return (Array.isArray(object) ? object : [object]).filter(visible);
  }

  function available(part) {
    return (!part.enabled || part.enabled()) && objects(part).length > 0;
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
    camera.updateMatrixWorld();
    ray.setFromCamera(pointer, camera);
    let best;
    for (const part of parts) {
      if (part.enabled && !part.enabled()) continue;
      const hit = ray.intersectObjects(objects(part), true).find(h => visible(h.object) && (h.object.isMesh || h.object.isSprite));
      if (hit && (!best || hit.distance < best.hit.distance)) best = { part, hit };
    }
    if (best) return best;
    // Small knobs should be reachable with a fingertip. Never enlarge a target
    // at the expense of a real hit or for a tool that needs exact surface UVs.
    let reach = event.pointerType === 'touch' ? 21 : 9;
    for (const part of parts) {
      if (part.exact || !available(part)) continue;
      const p = worldPosition(part).project(camera);
      if (Math.abs(p.z) > 1) continue;
      const distance = Math.hypot((p.x-pointer.x)*rect.width/2, (p.y-pointer.y)*rect.height/2);
      if (distance < reach) { best = { part }; reach = distance; }
    }
    return best;
  }

  function worldPosition(part) {
    if (part.anchor) return center.copy(part.anchor());
    bounds.makeEmpty();
    for (const obj of objects(part)) bounds.expandByObject(obj);
    return bounds.getCenter(center);
  }

  function direction(part, origin) {
    const axis = typeof part.axis === 'function' ? part.axis() : part.axis;
    if (!axis) return [1, 0];
    const p = origin.clone().project(camera);
    const q = origin.clone().addScaledVector(new THREE.Vector3().fromArray(axis), 0.01).project(camera);
    const x = (q.x - p.x) * canvas.clientWidth, y = (p.y - q.y) * canvas.clientHeight;
    const length = Math.hypot(x, y);
    return length > 0.02 ? [x / length, y / length] : [1, 0];
  }

  function describe(part, event) {
    const input = part.input;
    const value = part.value?.() ?? input?.parentElement.querySelector('output')?.textContent ?? '';
    if (title.textContent !== part.name) title.textContent = part.name;
    if (reading.textContent !== value) reading.textContent = value;
    if (help.textContent !== part.hint) help.textContent = part.hint ?? '';
    tip.hidden = false;
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left, y = event.clientY - box.top;
    const above = y - tip.offsetHeight - (event.pointerType === 'touch' ? 57 : 22);
    const top = above > 5 ? above : y + 26;
    tip.style.transform = 'translate(' + Math.round(Math.max(5, Math.min(box.width - tip.offsetWidth - 5, x - tip.offsetWidth / 2))) + 'px,' +
      Math.round(Math.max(5, Math.min(box.height - tip.offsetHeight - 5, top))) + 'px)';
  }

  function clear() {
    hovered = null;
    tip.hidden = true;
    delete canvas.dataset.instrument;
  }

  function hover(event, part) {
    if (active || event.buttons || event.pointerType === 'touch') return;
    if (!part) return clear();
    hovered = part;
    canvas.dataset.instrument = isDrag(part) ? 'drag' : 'click';
    describe(part, event);
  }

  // Starting on a label grips the indicated point, even when the label has
  // moved to avoid its neighbour. Keep DOM coordinates for the floating readout.
  function atGrip(event, shift) {
    if (!shift) return event;
    return { clientX:event.clientX + shift.x, clientY:event.clientY + shift.y, shiftKey:event.shiftKey };
  }

  function begin(event, target) {
    if (active || !event.isPrimary || event.button !== 0 || !target) return;
    const { part, hit } = target;
    if (!available(part)) return;
    const axis = direction(part, hit?.point ?? worldPosition(part));
    let shift;
    if (event.currentTarget === part.marker) {
      const box = canvas.getBoundingClientRect();
      shift = { x: box.left + part.x - event.clientX, y: box.top + part.y - event.clientY };
    }
    const start = part.onStart?.({ event: atGrip(event, shift), hit });
    if (start === false) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const surface = event.currentTarget;
    surface.setPointerCapture(event.pointerId);
    active = { part, hit, start, axis, shift, surface, id: event.pointerId, x: event.clientX, y: event.clientY,
      initial: part.input?.valueAsNumber, moved: false, orbit: controls.enabled, fine: event.shiftKey ? 0.15 : 1 };
    controls.enabled = false;
    viewport.classList.add('instrument-held');
    describe(part, event);
  }

  function move(event) {
    if (active?.id !== event.pointerId) return;
    event.stopImmediatePropagation();
    const { part, start, hit, axis, initial, fine } = active;
    const dx = event.clientX - active.x, dy = event.clientY - active.y;
    if (!active.moved && Math.hypot(dx, dy) < (event.pointerType === 'touch' ? 4 : 2)) return;
    active.moved = true;
    const delta = (dx * axis[0] + dy * axis[1]) * fine;
    if (part.onDrag) part.onDrag({ event: atGrip(event, active.shift), hit, dx, dy, delta, start });
    else if (part.input) {
      const { min, max, step } = part.input;
      const span = typeof part.pixels === 'function' ? part.pixels() : part.pixels;
      const next = initial + delta * (max - min) / (span || 200);
      const snapped = Number(min) + Math.round((next - min) / step) * step;
      const value = Number(Math.min(max, Math.max(min, snapped)).toFixed(10));
      if (value !== part.input.valueAsNumber) applyValues({ [part.key]: value });
    }
    describe(part, event);
  }

  function finish(event) {
    if (!active || (event.pointerId != null && event.pointerId !== active.id)) return;
    const { surface, id, part, moved, hit, start, orbit } = active;
    const cancelled = event.type !== 'pointerup';
    active = null;
    if (event.pointerId != null) event.stopImmediatePropagation();
    if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
    controls.enabled = orbit;
    viewport.classList.remove('instrument-held');
    clear();
    if (!cancelled && !moved) part.onClick?.({ event, hit, start });
    part.onEnd?.({ cancelled, event, moved, start });
    refresh();
  }

  function bind(surface, part) {
    surface.addEventListener('pointerdown', e => {
      if (active) { e.stopImmediatePropagation(); return; }
      if (e.isPrimary && e.button === 0) begin(e, part ? { part } : pick(e));
    }, true);
    surface.addEventListener('pointermove', e => {
      if (active) move(e);
      else if (!e.buttons && e.pointerType !== 'touch') hover(e, part || pick(e)?.part);
      else clear();
    }, true);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) surface.addEventListener(type, finish, true);
    surface.addEventListener('pointerleave', () => { if (!active) clear(); });
  }

  function instrument(config) {
    const part = { ...config, input: config.key ? inputs.get(config.key)?.input : null };
    if (part.key && !inputs.has(part.key)) throw new Error('Unknown instrument setting: ' + part.key);
    parts.push(part);
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'instrument-point';
    marker.setAttribute('aria-label', part.name + '，' + part.hint);
    marker.textContent = part.name;
    marker.hidden = true;
    part.marker = marker;
    const leader = document.createElement('span');
    leader.hidden = true;
    leader.className = 'instrument-leader';
    leader.setAttribute('aria-hidden', 'true');
    part.leader = leader;
    if (!isDrag(part)) marker.classList.add('instrument-switch');
    if (!part.onClick && !part.input) marker.tabIndex = -1;
    layer.append(leader, marker);
    bind(marker, part);
    marker.addEventListener('click', e => {
      if (e.detail !== 0) return; // Pointer actions are already handled on release.
      if (part.onClick) part.onClick({ event: e });
      else part.input?.focus({ preventScroll: true });
    });
    marker.addEventListener('keydown', e => {
      if (!part.input || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const input = part.input;
      const sign = ['ArrowLeft','ArrowDown'].includes(e.key) ? -1 : 1;
      applyValues({ [part.key]: e.key === 'Home' ? input.min : e.key === 'End' ? input.max :
        input.valueAsNumber + sign * Number(input.step) * (e.shiftKey ? 10 : 1) });
      const box = marker.getBoundingClientRect();
      describe(part, { clientX: box.left + box.width / 2, clientY: box.top });
    });
    marker.addEventListener('blur', () => { if (!active) clear(); });
  }

  function refresh() {
    const any = !viewport.hidden && parts.some(available);
    if (toggle.hidden !== !any) toggle.hidden = !any;
    if (layer.hidden !== (!any || !showing)) layer.hidden = !any || !showing;
    if (hovered && !active && !available(hovered)) clear();
    if (layer.hidden || active) return;
    camera.updateMatrixWorld();
    const width = viewport.clientWidth, height = viewport.clientHeight;
    const points = [];
    for (const part of parts) {
      const { marker, leader } = part;
      const p = available(part) ? worldPosition(part).project(camera) : null;
      const hide = !p || Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || Math.abs(p.z) > 1;
      if (marker.hidden !== hide) marker.hidden = leader.hidden = hide;
      if (hide) continue;
      part.x = (1 + p.x) * width / 2;
      part.y = (1 - p.y) * height / 2;
      points.push(part);
    }
    // Prefer a short leader directed away from the centre of the apparatus.
    // Try both sides before obscuring a second grip, a label or a view selector.
    const used = [{left:0, top:0, right:104, bottom:55}, {left:width-102, top:0, right:width, bottom:60}];
    for (const part of points) {
      const {marker, leader, x, y} = part;
      const w = marker.offsetWidth, h = marker.offsetHeight;
      const up = y < height * .5 ? -1 : 1, out = x < width * .5 ? -1 : 1;
      const row = Math.min(62, Math.max(45, height*.1));
      let best;
      for (const [u,v] of [[0,1],[1,1],[1,0],[0,-1],[-1,1],[-1,0],[1,-1],[-1,-1],[0,1.8],[0,-1.8]]) {
        const left = Math.round(Math.max(4, Math.min(width-w-4, x + u*out*(w*.6+14) - w/2)));
        const top = Math.round(Math.max(6, Math.min(height-h-6, y + v*up*row - h/2)));
        const right = left+w, bottom = top+h;
        const collisions = used.filter(b => left < b.right+4 && right > b.left-4 && top < b.bottom+12 && bottom > b.top-12).length;
        const covered = points.filter(p => p.x > left-11 && p.x < right+11 && p.y > top-11 && p.y < bottom+11).length;
        const score = collisions * 10 + covered;
        if (!best || score < best.score) best = { left, top, right, bottom, score };
        if (!score) break;
      }
      used.push(best);
      const dx = best.left + w/2 - x, dy = best.top + h/2 - y;
      marker.style.transform = 'translate(' + best.left + 'px,' + best.top + 'px)';
      leader.style.width = Math.hypot(dx,dy) + 'px';
      leader.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + Math.atan2(dy,dx) + 'rad)';
    }
  }

  toggle.addEventListener('click', () => {
    showing = !showing;
    toggle.setAttribute('aria-pressed', String(showing));
    clear();
    refresh();
  });
  bind(canvas);
  window.addEventListener('blur', finish);
  window.addEventListener('pagehide', finish);
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && active) finish(e); });
  controls.addEventListener('start', clear);
  new ResizeObserver(() => { if (showing) refresh(); }).observe(viewport);
  return { instrument, refresh };
}
