// Bring the same chart and bath controls next to the apparatus for projection or touch use.
export function createWorkbench(viewport, data, settings, diagram) {
  const stage = viewport.parentElement;
  const workspace = stage.closest('[data-lab-workspace]');
  const panels = Array.from(workspace.querySelectorAll('[data-lab-toggle]'));
  const pair = document.createElement('div');
  pair.className = 'aw-pair';
  viewport.before(pair);
  const dock = document.createElement('section');
  dock.className = 'aw-plot-dock';
  dock.id = 'aw-plot-dock';
  dock.setAttribute('aria-label','与装置同步的状态图');
  dock.hidden = true;
  pair.append(viewport, dock);

  const controls = Array.from(settings.querySelectorAll('.lab-setting, .aw-landmarks'));
  const adjustment = document.createElement('details');
  adjustment.className = 'aw-bath-controls';
  const summary = document.createElement('summary');
  adjustment.append(summary);
  dock.append(adjustment);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'lab-control aw-link-toggle';
  toggle.textContent = '曲线联看';
  toggle.setAttribute('aria-controls', dock.id);
  toggle.setAttribute('aria-expanded','false');
  panels.at(-1).after(toggle);
  let previous = [];
  function open() {
    if (!dock.hidden) return;
    previous = panels.filter(p => p.getAttribute('aria-expanded') === 'true');
    for (const p of previous) p.click();
    dock.hidden = false;
    adjustment.append(...controls);
    dock.append(diagram.figure);
    workspace.classList.add('aw-linked');
    toggle.setAttribute('aria-expanded','true');
  }
  function close(restore) {
    if (dock.hidden) return;
    dock.hidden = true;
    settings.prepend(...controls);
    data.querySelector('#readings').before(diagram.figure);
    workspace.classList.remove('aw-linked');
    toggle.setAttribute('aria-expanded','false');
    if (restore) {
      const targets = matchMedia('(max-width:900px)').matches ? previous.slice(0,1) : previous;
      for (const p of targets) if (p.getAttribute('aria-expanded') !== 'true') p.click();
    }
    previous = [];
  }
  toggle.addEventListener('click',() => dock.hidden ? open() : close(true));
  for (const p of panels) p.addEventListener('click', () => close(false), {capture:true});
  return {
    open,
    show(temperature, detouring) {
      const label = (detouring ? '绕行路线' : '恒温浴') + ' · ' + temperature + ' °C';
      if (summary.textContent !== label) summary.textContent = label;
    },
  };
}
