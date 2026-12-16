function createViewButton(label, action, symbol) {
  const button = document.createElement('button');
  button.className = 'lab-control';
  button.type = 'button';
  const caption = document.createElement('span');
  caption.textContent = label;
  button.append(caption);
  button.classList.add('lab-camera-button');
  button.setAttribute('aria-label', label);
  button.title = label;
  button.dataset.symbol = symbol;
  button.addEventListener('click', action);
  return button;
}

export function connectLabPanels(workspace) {
  const compact = matchMedia('(max-width: 900px)');
  const panes = [...workspace.querySelectorAll('[data-lab-toggle]')].map(button => ({
    button,
    pane: document.getElementById(button.getAttribute('aria-controls')),
  }));

  function setOpen(entry, open) {
    entry.pane.hidden = !open;
    entry.button.setAttribute('aria-expanded', String(open));
  }

  for (const entry of panes) {
    setOpen(entry, !compact.matches);
    entry.button.addEventListener('click', () => {
      const open = entry.pane.hidden;
      if (open && compact.matches) {
        for (const other of panes) {
          if (other !== entry) setOpen(other, false);
        }
      }
      setOpen(entry, open);
    });
  }

  compact.addEventListener('change', ({ matches }) => {
    const openPanes = panes.filter(entry => !entry.pane.hidden);
    if (matches && openPanes.length > 1) openPanes.forEach(entry => setOpen(entry, false));
  });
  workspace.classList.add('lab-workspace-ready');
}

export function connectLabWorkspace({ camera, controls, onResize }) {
  if (document.body.classList.contains('expfull')) return;

  const workspace = document.querySelector('[data-lab-workspace]');
  connectLabPanels(workspace);
  const viewport = workspace.querySelector('[data-lab-viewport]');
  const viewControls = workspace.querySelector('[data-lab-view-controls]');
  const initialPosition = camera.position.clone();
  const initialTarget = controls.target.clone();
  const offset = camera.position.clone();

  let width = 0;
  let height = 0;
  function fit() {
    const nextWidth = viewport.clientWidth;
    const nextHeight = viewport.clientHeight;
    if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return;
    width = nextWidth;
    height = nextHeight;
    onResize(width, height);
  }

  function zoom(factor) {
    offset.copy(camera.position).sub(controls.target);
    const size = Math.min(controls.maxDistance, Math.max(controls.minDistance, offset.length() * factor));
    camera.position.copy(controls.target).add(offset.setLength(size));
    controls.update();
  }

  function rotate(azimuth, polar) {
    const radius = camera.position.distanceTo(controls.target);
    const theta = controls.getAzimuthalAngle() + azimuth;
    const min = Math.max(0.001, controls.minPolarAngle);
    const max = Math.min(Math.PI - 0.001, controls.maxPolarAngle);
    const phi = Math.max(min, Math.min(max, controls.getPolarAngle() + polar));
    const horizontal = radius * Math.sin(phi);
    camera.position.copy(controls.target).add(offset.set(
      horizontal * Math.sin(theta), radius * Math.cos(phi), horizontal * Math.cos(theta),
    ));
    controls.update();
  }

  function restoreView() {
    camera.position.copy(initialPosition);
    controls.target.copy(initialTarget);
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    // Clear any remaining drag inertia before applying the original camera pose.
    controls.update();
    camera.position.copy(initialPosition);
    controls.target.copy(initialTarget);
    controls.update();
    controls.enableDamping = damping;
  }

  const hint = document.createElement('p');
  hint.className = 'lab-stage-hint';
  const pointerHint = document.createElement('span');
  pointerHint.className = 'lab-stage-hint-pointer';
  pointerHint.textContent = '拖动旋转 · 滚轮缩放';
  const touchHint = document.createElement('span');
  touchHint.className = 'lab-stage-hint-touch';
  touchHint.textContent = '单指旋转 · 双指缩放';
  hint.append(pointerHint, touchHint);
  viewControls.append(
    createViewButton('缩小', () => zoom(1.2), '−'),
    createViewButton('放大', () => zoom(1 / 1.2), '+'),
    createViewButton('还原视角', restoreView, '↺'),
    hint,
  );

  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'group');
  viewport.setAttribute('aria-label', '三维场景，方向键旋转，正负键缩放');
  const cameraKeys = new Map([
    ['ArrowLeft', () => rotate(-0.11, 0)],
    ['ArrowRight', () => rotate(0.11, 0)],
    ['ArrowUp', () => rotate(0, -0.11)],
    ['ArrowDown', () => rotate(0, 0.11)],
    ['+', () => zoom(1 / 1.2)],
    ['=', () => zoom(1 / 1.2)],
    ['-', () => zoom(1.2)],
  ]);
  viewport.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const action = cameraKeys.get(event.key);
    if (action) {
      event.preventDefault();
      action();
    }
  });

  fit();
  new ResizeObserver(fit).observe(viewport);
  return {
    setCameraHome(position,target) {
      initialPosition.fromArray(position);
      initialTarget.fromArray(target);
      restoreView();
    },
  };
}
