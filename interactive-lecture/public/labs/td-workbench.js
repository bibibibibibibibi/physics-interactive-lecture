import { createAndrewsBench } from './andrews-bench.js'
import { connectPlotDock } from './thermodynamic-first-law-panel.js'

export function loadStyle() {
  if (document.documentElement.hasAttribute('data-native-offline')) return
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = new URL('./thermodynamic-first-law.css', import.meta.url).href
  document.head.append(css)
}

export function workshop(T, scene, renderer, title) {
  const { bench, materials, env } = createAndrewsBench(T, scene, renderer)
  bench.name = title
  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  const mesh = (parent, geometry, material, x, y, z) => {
    const item = new T.Mesh(geometry, material)
    item.position.set(x, y, z)
    item.castShadow = item.receiveShadow = !material.transparent
    parent.add(item)
    return item
  }
  const box = (g, x, y, z, w, h, d, mat) => mesh(g, new T.BoxGeometry(w, h, d), mat, x, y, z)
  const cylinder = (g, x, y, z, r, h, mat, sides = 48) =>
    mesh(g, new T.CylinderGeometry(r, r, h, sides), mat, x, y, z)
  const ring = (g, x, y, z, r, width, mat) =>
    mesh(g, new T.TorusGeometry(r, width, 10, 64), mat, x, y, z)
  function plate(parent, x, y, z, w, h, width = 768) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = Math.ceil(width * h / w)
    const ctx = canvas.getContext('2d')
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const plane = mesh(parent, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, toneMapped: false }), x, y, z)
    plane.castShadow = plane.receiveShadow = false
    function draw(paint) {
      ctx.save()
      paint(ctx, canvas.width, canvas.height)
      ctx.restore()
      map.needsUpdate = true
    }
    let old
    function print(text, bg = '#14333b', fg = '#d9fbf9') {
      if (text === old) return
      old = text
      draw((c, W, H) => {
        c.fillStyle = bg
        c.fillRect(0, 0, W, H)
        c.fillStyle = fg
        c.font = '600 ' + Math.round(H * .62) + 'px system-ui, sans-serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(text, W / 2, H * .5, W * .94)
      })
    }
    return { plane, draw, print }
  }
  // Keep the Andrews base and table, replacing only the original CO₂ badge.
  const badge = bench.children.find(item => item.geometry?.type === 'PlaneGeometry' && item.material.map)
  if (badge) {
    badge.visible = false
    const { x, y, z } = badge.position
    plate(bench, x, y, z, 1.42, .155).print(title, '#263638', '#f4f0e7')
  }
  const glass = new T.MeshPhysicalMaterial({ color: 0xb2e6f3, roughness: .14, metalness: .12,
    clearcoat: .95, transparent: true, opacity: .18, depthWrite: false, side: T.DoubleSide })
  return { bench, mat: materials, glass, group, mesh, box, cylinder, ring, plate, dispose: () => env?.dispose() }
}

export function graph({ title, xLabel, yLabel, xTicks, yTicks, legend, note, discrete = false, companion, views }) {
  // Use the same instrument settings and marker when changing coordinates.
  if (views) {
    const figure = document.createElement('figure')
    figure.className = 'thermo-diagram'
    let active, curves
    const options = new Map()
    return {figure,
      plot(...series) { curves = series },
      point(value, label, band, settings) {
        const config = views(settings)
        if (!options.has(config)) options.set(config, graph(config))
        const next = options.get(config)
        if (active !== next) {
          if (active) active.figure.append(...figure.childNodes)
          figure.replaceChildren(...next.figure.childNodes)
          active = next
        }
        next.plot(...curves)
        next.point(value, label, band, settings)
      },
    }
  }
  const figure = document.createElement('figure')
  figure.className = 'thermo-diagram'
  const x = v => 33 + 223 * (v - xTicks[0]) / (xTicks.at(-1) - xTicks[0])
  const y = v => 151 - 130 * (v - yTicks[0]) / (yTicks.at(-1) - yTicks[0])
  figure.innerHTML = `<figcaption><strong>${title}</strong><span class="thermo-point-reading"></span></figcaption>
    <svg role="img" viewBox="0 0 278 190" aria-label="${title}">
      <g class="thermo-grid">
        ${xTicks.map(v => `<path d="M${x(v)} 21V151"/><text x="${x(v)}" y="166" text-anchor="middle">${v}</text>`).join('')}
        ${yTicks.map(v => `<path d="M33 ${y(v)}H256"/><text class="thermo-y-label" x="28" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}
        <path class="thermo-axis" d="M33 21V151M33 ${y(0)}H256"/>
        <text x="4" y="12">${yLabel}</text><text x="256" y="185" text-anchor="end">${xLabel}</text>
      </g>
      <rect class="thermo-window" y="21" height="130" fill="#f6b64a" opacity=".32" width="0"/>
      <path class="thermo-traveled"/><path class="thermo-other"/>
      <path class="thermo-guides"/><circle r="4" class="thermo-cursor"/><circle r="4" class="thermo-initial"/>
    </svg>
    <ul class="thermo-plot-key"><li>${legend[0]}</li><li class="thermo-alt-key">${legend[1]}</li></ul>
    <p class="thermo-plot-note">${note}</p>`
  const within = v => Number.isFinite(v) && v >= yTicks[0]-1e-9 && v <= yTicks.at(-1)+1e-9
  const lines = ['.thermo-traveled', '.thermo-other'].map(s => figure.querySelector(s))
  const bandMark = figure.querySelector('.thermo-window')
  if (discrete) lines[1].style.strokeDasharray = 'none'
  const dots = [...figure.querySelectorAll('circle')]
  const guide = figure.querySelector('.thermo-guides')
  const caption = figure.querySelector('.thermo-point-reading')
  const updateCompanion = companion?.(figure, x)
  let series = []
  // Preserve the zero line, including charts with a negative part. The same
  // scale is used by the curves, the ticks, and both measurement markers.
  const initialTicks = yTicks
  const tickLabels = figure.querySelectorAll('.thermo-y-label')
  function plot(primary, secondary, ceiling = initialTicks.at(-1)) {
    if (ceiling > 0 && yTicks.at(-1) !== ceiling) {
      yTicks = initialTicks.map(value => Number((value * ceiling / initialTicks.at(-1)).toPrecision(10)))
      tickLabels.forEach((node,i)=>{ node.textContent=yTicks[i] })
    }
    series = [primary,secondary]
    lines.forEach((line, i) => {
      if (discrete) {
        // Adjacent stems compare probabilities at integer outcomes only.
        const stems = []
        for (let k=xTicks[0]; k<=xTicks.at(-1); k++) {
          const v=series[i](k)
          if (within(v)) stems.push('M'+(x(k)+(i?2.2:-2.2))+' '+y(0)+'V'+y(v))
        }
        line.setAttribute('d',stems.join(''))
        return
      }
      // Exact polylines can contain two one-sided limits at a contact.
      if (series[i].vertices) {
        line.setAttribute('d', series[i].vertices.map(([a,b],j) =>
          (j?'L':'M') + x(a) + ' ' + y(b)).join(''))
        return
      }
      let active = false
      line.setAttribute('d', Array.from({ length: 121 }, (_, j) => {
        const v = xTicks[0] + (xTicks.at(-1) - xTicks[0]) * j / 120
        const value = series[i](v)
        const command = active ? 'L' : 'M'
        active = within(value)
        return active ? command + x(v).toFixed(2) + ' ' + y(value).toFixed(2) : ''
      }).join(''))
    })
  }
  function point(value, label, band, settings) {
    updateCompanion?.(settings)
    if (band) {
      bandMark.setAttribute('x', x(band[0]))
      bandMark.setAttribute('width', x(band[1])-x(band[0]))
    }
    caption.textContent = label
    guide.setAttribute('d', `M${x(value)} 21V151`)
    dots.forEach((dot, i) => {
      const at = series[i].marker ?? value
      const reading = series[i](at)
      dot.style.display = within(reading) ? '' : 'none'
      if (!within(reading)) return
      dot.setAttribute('cx', x(at))
      dot.setAttribute('cy', y(reading))
    })
  }
  return { figure, plot, point }
}

// Reuse the first-law chart dock, transport and instrument styling.
export function station({ viewport, data }, { diagram, equation, hint, presets, labels, slider, action }) {
  loadStyle()
  const stage = viewport.parentElement
  stage.classList.add('thermo-stage', 'thermo-work-on-gas')
  const overlay = document.createElement('div')
  overlay.className = 'thermo-state'
  overlay.innerHTML = `<strong class="thermo-equation">${equation}</strong><span></span>`
  const message = document.createElement('span')
  message.className = 'thermo-direct-hint'
  message.textContent = hint
  const narrow = document.createElement('style')
  narrow.textContent = `
    @media (max-width: 600px) {
      .thermo-stage .thermo-state { padding: 3px 5px; font-size: 11px; top: 4px; right: 4px; }
      .thermo-stage .thermo-equation { display: none; }
      .thermo-stage .thermo-direct-hint { padding: 2px 4px; font-size: 10px; left: 4px; bottom: 3px; }
    }`
  viewport.append(narrow, overlay, message)
  const chart = document.createElement('div')
  chart.className = 'thermo-chart'
  chart.append(diagram.figure)
  data.querySelector('#readings').before(chart)
  connectPlotDock(stage, viewport, data, chart)
  stage.querySelector('.thermo-plot-dock').setAttribute('aria-label', '装置与曲线联看')
  const panel = document.createElement('section')
  panel.className = 'thermo-instrument'
  panel.innerHTML = `<div class="thermo-presets" role="group" aria-label="实验预设">
    ${presets.map(([title]) => `<button type="button">${title}</button>`).join('')}</div>
    <dl class="thermo-balance">${labels.map(([name, color]) =>
      `<div style="--term:${color}"><dt>${name}</dt><dd></dd></div>`).join('')}</dl>
    <div class="thermo-timeline"><label for="thermo-progress"></label>
      <input type="range" id="thermo-progress" min="0" max="${slider.max}" step="${slider.step}" aria-label="${slider.title}">
      <button type="button" class="lab-control">${action[0]}</button></div>`
  stage.querySelector('.lab-stage-controls').before(panel)
  const buttons = [...panel.querySelectorAll('.thermo-presets button')]
  buttons.forEach((button, i) => { button.onclick = presets[i][1] })
  panel.querySelector('.thermo-timeline button').onclick = action[1]
  const range = panel.querySelector('input')
  range.oninput = () => slider.move(range.valueAsNumber)
  const numbers = panel.querySelectorAll('dd')
  const caption = panel.querySelector('label')
  const conditions = overlay.querySelector('span')
  function show(values, detail, position, progress, active) {
    numbers.forEach((node, i) => { node.textContent = values[i] })
    conditions.textContent = detail
    range.value = position
    caption.textContent = progress
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)))
  }
  return { show, message }
}
