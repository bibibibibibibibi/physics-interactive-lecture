const radiansPerDegree = Math.PI / 180
const idleTurnDuration = 80_000
const drawingTop = 14
const footerSpace = 54
const thermal = new URLSearchParams(location.search).get('menu') === 'thermodynamics'
const subjects = [
  { id: 'mechanics', name: '力学', ink: '#006744', line: '#00845a', accent: '#23d996', center: [-.69, .32, .64], roll: 29 * radiansPerDegree },
  { id: 'electromagnetism', name: '电磁学', ink: '#124ab4', line: '#226ef2', accent: '#477eff', center: [.69, .32, .64] },
  { id: 'waves', name: '振动和波', ink: '#814500', line: '#b16500', accent: '#ffb800', center: [.01, -.70, .70], roll: -28 * radiansPerDegree },
  { id: 'optics', name: '光学', ink: '#a52c20', line: '#dc4329', accent: '#ff6545', center: [.72, -.42, -.55], roll: -16 * radiansPerDegree },
  { id: 'thermo', name: '热学', ink: '#9c1766', line: '#cb2589', accent: '#ee48ad', center: [0, .68, -.72] },
  { id: 'modern', name: '近代物理', ink: '#6225a8', line: '#8249ce', accent: '#a279ff', center: [-.72, -.42, -.55], roll: 52 * radiansPerDegree },
]

const get = id => document.getElementById(id)
const stage = get('kg-stage')
const mapLayout = stage.closest('.kg-layout')
const sidebar = get('kg-sidebar')
const sidebarContent = get('kg-sidebar-content')
const sidebarToggle = get('kg-sidebar-toggle')
const globeBody = get('kg-globe-body')
const canvas = get('kg-globe')
const ctx = canvas.getContext('2d')
const labelLayer = get('kg-label-layer')
const search = get('kg-search-input')
const searchResults = get('kg-search-results')
const filterBar = get('kg-filters')
if (thermal) subjects.forEach((subject,i) => { subject.id = 'td'+(i+1) })
const topicById = new Map(subjects.map(topic => [topic.id, topic]))
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

const clamp = (value, low, high) => Math.max(low, Math.min(high, value))
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0)
const normalize = a => {
  const length = Math.hypot(...a)
  return a.map(value => value / length)
}
const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a]
const identity = [1, 0, 0, 0]
const towardViewer = [0, 0, 1]

// Unit quaternions keep a free rotation stable when the globe is dragged over a pole.
function multiply([w, x, y, z], [a, b, c, d]) {
  return [
    w * a - x * b - y * c - z * d,
    w * b + x * a + y * d - z * c,
    w * c - x * d + y * a + z * b,
    w * d + x * c - y * b + z * a,
  ]
}

function axisRotation(axis, angle) {
  const half = angle / 2
  return [Math.cos(half), ...axis.map(value => value * Math.sin(half))]
}

function transform([w, x, y, z]) {
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
    [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
    [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
  ]
}

function rotationToFront(vector) {
  const cos = dot(vector, towardViewer)
  if (cos < -.99999) return axisRotation([0, 1, 0], Math.PI)
  return normalize([1 + cos, ...cross(vector, towardViewer)])
}

function pointOnGlobe(latitude, longitude) {
  const parallel = Math.cos(latitude)
  return [parallel * Math.cos(longitude), Math.sin(latitude), parallel * Math.sin(longitude)]
}

const gridLines = [
  ...[-60, -30, 0, 30, 60].map(degrees => Array.from({ length: 73 }, (_, i) =>
    pointOnGlobe(degrees * Math.PI / 180, i * Math.PI / 36))),
  ...Array.from({ length: 12 }, (_, i) => Array.from({ length: 37 }, (_, j) =>
    pointOnGlobe((j / 36 - .5) * Math.PI, i * Math.PI / 6))),
]

function arcBetween(source, target) {
  const angle = Math.acos(clamp(dot(source, target), -1, 1))
  const sine = Math.sin(angle)
  if (sine < .00001) return [source, target]
  const steps = Math.max(5, Math.ceil(angle * 13))
  return Array.from({ length: steps + 1 }, (_, i) => {
    const part = i / steps
    const a = Math.sin((1 - part) * angle) / sine
    const b = Math.sin(part * angle) / sine
    return source.map((value, j) => a * value + b * target[j])
  })
}

const nodes = new Map()
const labelById = new Map()
const neighbors = new Map()
const indexButtons = new Map()
let masterList = []
const links = []
let visiblePoints = []
let searchMatches = []
let selected = null
let inspected = null
let hovered = null
let activeGroup = 'all'
let orientation = identity
let zoom = 1
let pan = [0, 0]
let dimensions = { width: 0, height: 0, scale: 1, radius: 0 }
let stageSizeDirty = true
let pendingDraw = 0
let labelsDirty = true
let motion = 0
let draggingClickUntil = 0
const pointers = new Map()
let pointerInSidebar = false
let stageInView = true
let resumeRotationAt = 0
let lastRotationFrame = null
let animationTimer = 0
let animationWakeAt = Infinity
let activeFlow = null
let nextFlowAt = 0
let flowIndex = 0
let bodyBounds = ''

function subjectOrder(a, b) {
  const [chA, sA] = a.sec.split('.').map(Number)
  const [chB, sB] = b.sec.split('.').map(Number)
  return chA - chB || sA - sB
}

function placeConcepts(topic, concepts, { positions, paths }) {
  const center = normalize(topic.center)
  const east = normalize(cross([0, 1, 0], center))
  const north = cross(center, east)
  const mainConcepts = new Set(paths.flat())
  // Turn the patch toward its cross-subject links in the overview.
  const cosine = Math.cos(topic.roll ?? 0)
  const sine = Math.sin(topic.roll ?? 0)
  for (const concept of concepts) {
    const [x, y] = positions[concept.id]
    const depth = Math.sqrt(1 - x * x - y * y)
    const eastward = x * cosine - y * sine
    const northward = x * sine + y * cosine
    concept.vector = center.map((value, j) => depth * value + eastward * east[j] + northward * north[j])
    concept.onMainPath = mainConcepts.has(concept.id)
  }
}

function make(tag, className, content) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (content) el.textContent = content
  return el
}

function textbookHref(concept) {
  if (concept.href) return concept.href
  const params = new URLSearchParams({ ch: concept.ch, sec: concept.sec })
  return '/learn/textbook.html?' + params + '#concept-' + concept.id
}

function setTopicStyle(element, topic) {
  element.style.setProperty('--kg-topic-ink', topic.ink)
  element.style.setProperty('--kg-topic-line', topic.line)
  element.style.setProperty('--kg-topic-accent', topic.accent)
}

function swatch() {
  const mark = make('span', 'kg-swatch')
  mark.setAttribute('aria-hidden', 'true')
  return mark
}

function buildLabels() {
  const fragment = document.createDocumentFragment()
  for (const concept of masterList) {
    const button = make('button', 'kg-point-label', concept.label)
    button.type = 'button'
    button.title = '查看 §' + concept.sec + ' · ' + concept.label
    button.hidden = true
    button.dataset.concept = concept.id
    setTopicStyle(button, topicById.get(concept.group))
    button.addEventListener('click', () => {
      if (performance.now() >= draggingClickUntil) pickConcept(concept)
    })
    labelById.set(concept.id, button)
    fragment.append(button)
  }
  labelLayer.replaceChildren(fragment)
}

function buildFilters() {
  const options = [{ id: 'all', name: '全部' }, ...subjects]
  filterBar.replaceChildren(...options.map(option => {
    const button = make('button', 'kg-filter')
    button.type = 'button'
    button.dataset.group = option.id
    if (option.accent) {
      setTopicStyle(button, option)
      button.append(swatch())
    }
    button.append(option.name)
    button.addEventListener('click', () => changeGroup(option.id))
    return button
  }))
}

function isShown(concept) {
  return activeGroup === 'all' || concept.group === activeGroup
}

function conceptButton(concept, info) {
  const button = make('button')
  button.type = 'button'
  setTopicStyle(button, topicById.get(concept.group))
  button.append(make('span', '', concept.label), make('small', '', info))
  button.addEventListener('click', () => pickConcept(concept, { center: true }))
  return button
}

function renderIndex() {
  const shown = masterList.filter(isShown)
  const list = get('kg-index-list')
  indexButtons.clear()
  list.replaceChildren(...shown.map(concept => {
    const li = make('li')
    const button = conceptButton(concept, '§' + concept.sec)
    indexButtons.set(concept.id, button)
    li.append(button)
    return li
  }))
  get('kg-index-count').textContent = shown.length + ' 个'
  get('kg-count').textContent = activeGroup === 'all'
    ? masterList.length + ' 个知识点 · 六个物理主题'
    : topicById.get(activeGroup).name + ' · ' + shown.length + ' 个知识点'
  for (const button of filterBar.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.group === activeGroup))
  }
}

function renderInspector() {
  const topic = topicById.get(inspected.group)
  setTopicStyle(get('kg-inspector'), topic)
  get('kg-detail-meta').replaceChildren(swatch(), document.createTextNode(topic.name + ' · §' + inspected.sec))
  get('kg-detail-title').textContent = inspected.label
  get('kg-detail-summary').textContent = inspected.summary
  const read = get('kg-read')
  read.href = textbookHref(inspected)
  read.hidden = false
  const related = neighbors.get(inspected.id)
  get('kg-related-section').hidden = !related.length
  const relationRows = related.map(({ concept, label, outgoing }) => {
    const li = make('li')
    const button = make('button')
    button.type = 'button'
    setTopicStyle(button, topicById.get(concept.group))
    const content = make('span')
    content.append(make('strong', '', concept.label), make('small', '', (outgoing ? '→ ' : '← ') + label))
    const mark = make('span', 'kg-locate-mark', '◎')
    mark.setAttribute('aria-hidden', 'true')
    button.append(content, mark)
    button.addEventListener('click', () => pickConcept(concept, { center: true }))
    li.append(button)
    return li
  })
  const visibleRelations = 4
  get('kg-related').replaceChildren(...relationRows.slice(0, visibleRelations))
  const extraRelations = relationRows.slice(visibleRelations)
  const more = get('kg-more-relations')
  more.open = false
  more.hidden = !extraRelations.length
  get('kg-more-relations-label').textContent = '其余 ' + extraRelations.length + ' 个相关知识点'
  get('kg-related-extra').replaceChildren(...extraRelations)
  for (const [id, button] of indexButtons) {
    if (id === selected.id) button.setAttribute('aria-current', 'true')
    else button.removeAttribute('aria-current')
  }
  sidebarContent.scrollTop = 0
}

function conceptFromHash() {
  const match = /^#concept-([a-z0-9-]+)$/.exec(location.hash)
  return match ? nodes.get(match[1]) : null
}

function setActiveGroup(group) {
  if (activeGroup !== group) {
    activeGroup = group
    for (const label of labelById.values()) label.hidden = true
  }
  renderIndex()
}

function pickConcept(concept, { center = false, updateHash = true, announce = true } = {}) {
  const needGroup = !isShown(concept)
  if (needGroup) setActiveGroup(concept.group)
  selected = concept
  inspected = concept
  if (updateHash) {
    const hash = '#concept-' + concept.id
    if (location.hash !== hash) history.replaceState(history.state, '', hash)
  }
  renderInspector()
  if (center || needGroup) centerVector(concept.vector)
  if (announce) get('kg-announcement').textContent = '已选中 ' + concept.label + '，课本第 ' + concept.sec + ' 节'
  scheduleDraw()
}

function changeGroup(group) {
  setHovered(null)
  setActiveGroup(group)
  if (group === 'all') {
    pickConcept(selected, { updateHash: false, announce: false })
  } else {
    const topic = topicById.get(group)
    const next = isShown(selected) ? selected :
      masterList.find(concept => concept.group === group && concept.featured) ||
      masterList.find(concept => concept.group === group)
    if (next) pickConcept(next)
    centerTopic(topic)
  }
  scheduleDraw()
}

function showSearchResults() {
  const value = search.value.toLocaleLowerCase().trim()
  searchMatches = value ? masterList.filter(concept =>
    [concept.label, concept.id, concept.sec, topicById.get(concept.group).name, concept.keywords || ''].some(text => text.toLocaleLowerCase().includes(value))) : []
  searchMatches.sort((a, b) => Number(b.label.toLocaleLowerCase().startsWith(value)) -
    Number(a.label.toLocaleLowerCase().startsWith(value)) || subjectOrder(a, b))
  searchResults.hidden = !value
  if (!value) return
  const entries = searchMatches.slice(0, 12).map(concept => {
    const button = conceptButton(concept, topicById.get(concept.group).name + ' · §' + concept.sec)
    button.addEventListener('click', closeSearch)
    return button
  })
  if (!entries.length) entries.push(make('p', '', '未找到匹配的知识点'))
  searchResults.replaceChildren(...entries)
}

function closeSearch() {
  searchResults.hidden = true
}

function stopMotion() {
  cancelAnimationFrame(motion)
  motion = 0
}

function centerVector(vector) {
  const front = transform(orientation).map(row => dot(row, vector))
  rotateTo(normalize(multiply(rotationToFront(front), orientation)))
}

function centerTopic(topic) {
  const [x, y, z] = normalize(topic.center)
  const yaw = axisRotation([0, 1, 0], -Math.atan2(x, z))
  const pitch = axisRotation([1, 0, 0], Math.asin(y))
  const upright = axisRotation([0, 0, 1], -(topic.roll ?? 0))
  rotateTo(multiply(upright, multiply(pitch, yaw)))
}

function rotateTo(to) {
  stopMotion()
  holdRotation()
  pan = [0, 0]
  const from = orientation
  const target = dot(from, to) < 0 ? to.map(value => -value) : to
  if (reducedMotion.matches || dot(from, target) > .99998) {
    orientation = target
    scheduleDraw()
    return
  }

  const start = performance.now()
  function slide(now) {
    const fraction = Math.min(1, (now - start) / 410)
    const ease = 1 - (1 - fraction) ** 3
    orientation = normalize(from.map((value, i) => value * (1 - ease) + target[i] * ease))
    scheduleDraw()
    if (fraction < 1) motion = requestAnimationFrame(slide)
    else motion = 0
  }
  motion = requestAnimationFrame(slide)
}

function rotateBy(x, y) {
  stopMotion()
  holdRotation()
  const yaw = axisRotation([0, 1, 0], x)
  const pitch = axisRotation([1, 0, 0], y)
  orientation = normalize(multiply(multiply(yaw, pitch), orientation))
  scheduleDraw()
}

function applyZoom(next) {
  holdRotation()
  zoom = clamp(next, .76, 1.58)
  get('kg-zoom-value').value = Math.round(100 * zoom) + '%'
  get('kg-zoom-out').disabled = zoom <= .76
  get('kg-zoom-in').disabled = zoom >= 1.58
  queueStageResize()
}

function resetView() {
  stopMotion()
  pan = [0, 0]
  orientation = identity
  if (activeGroup !== 'all') centerTopic(topicById.get(activeGroup))
  applyZoom(1)
}

function scheduleDraw() {
  labelsDirty = true
  activeFlow = null
  nextFlowAt = 0
  queueDraw()
}

function queueDraw() {
  if (!pendingDraw && ctx) pendingDraw = requestAnimationFrame(draw)
}

function holdRotation() {
  resumeRotationAt = performance.now() + 2200
  lastRotationFrame = null
}

function rotateWhenIdle(time, delay) {
  if (delay > 0) lastRotationFrame = null
  else {
    if (lastRotationFrame !== null) {
      const angle = Math.min(time - lastRotationFrame, 70) * 2 * Math.PI / idleTurnDuration
      orientation = normalize(multiply(axisRotation([0, 1, 0], angle), orientation))
      labelsDirty = true
    }
    lastRotationFrame = time
  }
}

function queueAnimationFrame(delay) {
  const wakeAt = performance.now() + delay
  if (wakeAt >= animationWakeAt) return
  clearTimeout(animationTimer)
  animationWakeAt = wakeAt
  animationTimer = window.setTimeout(() => {
    animationWakeAt = Infinity
    queueDraw()
  }, delay)
}

function queueStageResize() {
  stageSizeDirty = true
  scheduleDraw()
}

function measureStage() {
  stageSizeDirty = false
  const style = getComputedStyle(stage)
  const border = Number.parseFloat(style.borderBottomWidth)
  // A taller canvas must keep the original CSS height as its zoom baseline.
  const baseHeight = Number.parseFloat(style.minHeight) - border
  const { width } = stage.getBoundingClientRect()
  const baseBottom = baseHeight - footerSpace
  const baseRadius = sidebar.hidden
    ? Math.min(width * .48, (baseBottom - drawingTop) / 2)
    : Math.min(width * .44, baseHeight * .422, baseBottom - baseHeight * .48)
  const radius = baseRadius * zoom
  const fitHeight = Math.ceil(Math.min(2 * radius, width) + drawingTop + footerSpace + border) + 'px'
  if (mapLayout.style.getPropertyValue('--kg-ball-fit-height') !== fitHeight) {
    mapLayout.style.setProperty('--kg-ball-fit-height', fitHeight)
  }
  const bounds = canvas.getBoundingClientRect()
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  dimensions = { width: bounds.width, height: bounds.height, scale, radius }
  const pixelWidth = Math.round(bounds.width * scale)
  const pixelHeight = Math.round(bounds.height * scale)
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight
}

function tracePath(path, project, minimumDepth = 0) {
  ctx.beginPath()
  let started = false
  for (const vector of path) {
    const [x, y, depth] = project(vector)
    if (depth < minimumDepth) {
      started = false
      continue
    }
    if (started) ctx.lineTo(x, y)
    else ctx.moveTo(x, y)
    started = true
  }
}

function drawPath(path, project, minimumDepth) {
  tracePath(path, project, minimumDepth)
  ctx.stroke()
}

function drawGraticule(project) {
  const fromBack = vector => {
    const [x, y, depth] = project(vector)
    return [x, y, -depth]
  }
  ctx.lineWidth = .6
  ctx.strokeStyle = '#58759c25'
  for (const line of gridLines) drawPath(line, fromBack, .21)
  ctx.lineWidth = .72
  ctx.strokeStyle = '#56749b68'
  for (const line of gridLines) drawPath(line, project, .09)
}

function placeGlobeBody(cx, cy, radius) {
  const key = [cx, cy, radius].join('/')
  if (key === bodyBounds) return
  bodyBounds = key
  globeBody.style.width = globeBody.style.height = 2 * radius + 'px'
  globeBody.style.transform = 'translate(' + (cx - radius) + 'px, ' + (cy - radius) + 'px)'
}

function trailPoint(points, position) {
  const index = Math.min(Math.floor(position), points.length - 2)
  const amount = position - index
  return points[index].map((value, i) => value + (points[index + 1][i] - value) * amount)
}

function chooseFlow(focus, width, bottom, time) {
  // Run between endpoints visible together, with room for the arrival light.
  const points = new Map(visiblePoints.filter(({ x, y, depth }) =>
    depth > .18 && x > 12 && x < width - 12 && y > 12 && y < bottom - 12)
    .map(point => [point.concept, point]))
  const available = []
  const outgoing = []
  const incoming = []
  for (const link of links) {
    const source = points.get(link.source)
    const target = points.get(link.target)
    if (!source || !target) continue
    const distance = Math.hypot(target.x - source.x, target.y - source.y)
    if (distance < 24) continue
    const route = { link, duration: clamp(distance * 12, 720, 1750), started: time }
    available.push(route)
    if (link.source === focus) outgoing.push(route)
    if (link.target === focus) incoming.push(route)
  }
  const related = outgoing.concat(incoming)
  const routes = hovered || related.length ? related : available
  return routes.length ? routes[flowIndex++ % routes.length] : null
}

function drawFlowTrail(path, elapsed, duration, topic) {
  const segments = path.length - 1
  const start = clamp((elapsed - 290) / duration, 0, 1) * segments
  const end = clamp(elapsed / duration, 0, 1) * segments
  if (end <= start) return
  const tail = trailPoint(path, start)
  const head = trailPoint(path, end)
  if (head[2] < .025 || Math.hypot(head[0] - tail[0], head[1] - tail[1]) < 1) return
  const light = ctx.createLinearGradient(tail[0], tail[1], head[0], head[1])
  light.addColorStop(0, topic.line + '00')
  light.addColorStop(.65, topic.line)
  light.addColorStop(1, topic.accent)
  const trail = [tail, ...path.slice(Math.floor(start) + 1, Math.ceil(end)), head]
  tracePath(trail, point => point, .025)
  ctx.lineCap = 'round'
  ctx.lineWidth = hovered ? 2.5 : 2
  ctx.strokeStyle = light
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(head[0], head[1], hovered ? 2.25 : 1.8, 0, 2 * Math.PI)
  ctx.fillStyle = '#fffaf2'
  ctx.fill()
}

function drawFlowArrival([x, y, depth], elapsed, radius, topic) {
  if (depth < .025) return
  const strength = Math.sin(Math.PI * Math.sqrt(elapsed / 460))
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, '#fffaf2')
  light.addColorStop(.37, topic.accent)
  light.addColorStop(.6, topic.accent + '73')
  light.addColorStop(1, topic.accent + '00')
  ctx.globalAlpha = strength * (hovered ? .97 : .82)
  ctx.fillStyle = light
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.fill()
}

function drawRelationFlow(project, focus, width, bottom, time) {
  if (time < nextFlowAt) return nextFlowAt - time
  if (!activeFlow) activeFlow = chooseFlow(focus, width, bottom, time)
  if (!activeFlow) return 620

  const { link, duration, started } = activeFlow
  const elapsed = time - started
  if (elapsed >= duration + 460) {
    activeFlow = null
    const pause = hovered ? 480 : 1150
    nextFlowAt = time + pause
    return pause
  }
  ctx.save()
  const path = link.path.map(project)
  if (elapsed < duration) drawFlowTrail(path, elapsed, duration, link.targetTopic)
  else drawFlowArrival(path.at(-1), elapsed - duration, link.target === focus ? 12 : 10, link.targetTopic)
  ctx.restore()
  return 36
}

// The arrow follows the dataset's source → target order, including on an incoming hovered link.
function drawDirection(points, color) {
  let total = 0
  const lengths = []
  for (let i = 1; i < points.length; i++) {
    const [x, y, depth] = points[i]
    const [prevX, prevY, prevDepth] = points[i - 1]
    const length = Math.min(depth, prevDepth) > .08 ? Math.hypot(x - prevX, y - prevY) : 0
    lengths.push(length)
    total += length
  }
  if (total < 32) return
  let distance = total * .62
  for (let i = 0; i < lengths.length; i++) {
    if (lengths[i] > 0 && lengths[i] >= distance) {
      const [ax, ay] = points[i]
      const dx = (points[i + 1][0] - ax) / lengths[i]
      const dy = (points[i + 1][1] - ay) / lengths[i]
      const x = ax + dx * distance
      const y = ay + dy * distance
      ctx.beginPath()
      ctx.moveTo(x - 4 * dx - 2.4 * dy, y - 4 * dy + 2.4 * dx)
      ctx.lineTo(x, y)
      ctx.lineTo(x - 4 * dx + 2.4 * dy, y - 4 * dy - 2.4 * dx)
      ctx.lineWidth = 1.1
      ctx.strokeStyle = color
      ctx.stroke()
      return
    }
    distance -= lengths[i]
  }
}

function crossTopicStroke(points, source, target) {
  const [x1, y1] = points[0]
  const [x2, y2] = points.at(-1)
  if (Math.hypot(x2 - x1, y2 - y1) < 1) return source.line
  const gradient = ctx.createLinearGradient(x1, y1, x2, y2)
  gradient.addColorStop(0, source.line)
  gradient.addColorStop(.38, source.line)
  gradient.addColorStop(.62, target.line)
  gradient.addColorStop(1, target.line)
  return gradient
}

function drawConnections(project, focus) {
  const emphasized = []
  ctx.save()
  ctx.lineJoin = 'round'
  for (const link of links) {
    if (!isShown(link.source) || !isShown(link.target)) continue
    if (link.source === focus || link.target === focus) {
      emphasized.push(link)
      continue
    }
    const crossTopic = link.sourceTopic !== link.targetTopic
    ctx.setLineDash(crossTopic ? [3.5, 3] : [])
    ctx.lineWidth = link.main ? 1.35 : .85
    ctx.globalAlpha = hovered ? .14 : link.main ? .79 : crossTopic ? .50 : .34
    if (crossTopic) {
      const points = link.path.map(project)
      ctx.strokeStyle = crossTopicStroke(points, link.sourceTopic, link.targetTopic)
      drawPath(points, point => point, .025)
    } else {
      ctx.strokeStyle = link.sourceTopic.line
      if (link.main && activeGroup !== 'all' && !hovered) {
        const points = link.path.map(project)
        drawPath(points, point => point, .025)
        drawDirection(points, link.targetTopic.ink)
      } else {
        drawPath(link.path, project, .025)
      }
    }
  }
  ctx.globalAlpha = 1
  ctx.lineCap = 'round'
  for (const link of emphasized) {
    const points = link.path.map(project)
    const crossTopic = link.sourceTopic !== link.targetTopic
    ctx.setLineDash(crossTopic ? [4, 3] : [])
    ctx.lineWidth = hovered ? 1.8 : 1.35
    ctx.strokeStyle = crossTopic ? crossTopicStroke(points, link.sourceTopic, link.targetTopic) : link.sourceTopic.line
    drawPath(points, point => point, .025)
    ctx.setLineDash([])
    drawDirection(points, link.targetTopic.ink)
  }
  ctx.restore()
}

function draw(time) {
  pendingDraw = 0
  if (stageSizeDirty) measureStage()
  const { width, height, scale, radius } = dimensions
  if (!width || !height || !ctx) return
  const keyboardFocus = mapLayout.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
  const canAnimate = !reducedMotion.matches && !document.hidden && stageInView && !pointerInSidebar &&
    !keyboardFocus && !pointers.size && !motion
  const rotationDelay = canAnimate && !hovered ? Math.max(0, resumeRotationAt - time) : Infinity
  rotateWhenIdle(time, rotationDelay)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, width, height)

  const drawingBottom = height - footerSpace
  const cx = width * .5 + pan[0]
  const verticalCenter = (drawingTop + drawingBottom) / 2
  const verticalSlack = Math.max(0, (drawingBottom - drawingTop) / 2 - radius)
  const centerY = sidebar.hidden ? verticalCenter : clamp(height * .48, verticalCenter - verticalSlack, verticalCenter + verticalSlack)
  const cy = centerY + pan[1]
  placeGlobeBody(cx, cy, radius)
  const matrix = transform(orientation)
  const project = vector => [cx + dot(matrix[0], vector) * radius, cy - dot(matrix[1], vector) * radius, dot(matrix[2], vector)]
  const focus = hovered || inspected
  const relatedIds = new Set((neighbors.get(focus?.id) || []).map(row => row.concept.id))

  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, width, drawingBottom + 1)
  ctx.clip()
  drawGraticule(project)
  drawConnections(project, focus)

  visiblePoints = []
  for (const concept of masterList) {
    if (!isShown(concept)) continue
    const [x, y, depth] = project(concept.vector)
    if (depth < .015 || x < 4 || x > width - 4 || y < 4 || y > drawingBottom - 4) continue
    visiblePoints.push({ concept, x, y, depth })
  }
  visiblePoints.sort((a, b) => a.depth - b.depth)
  for (const point of visiblePoints) drawPoint(point, focus, relatedIds)
  const flowDelay = canAnimate ? drawRelationFlow(project, focus, width, drawingBottom, time) : Infinity
  ctx.restore()
  if (labelsDirty) {
    renderLabels(width, height, focus, relatedIds, rotationDelay === 0)
    labelsDirty = false
  }
  const nextFrame = Math.min(rotationDelay, flowDelay)
  if (Number.isFinite(nextFrame)) queueAnimationFrame(Math.max(36, nextFrame))
}

function drawPoint({ concept, x, y, depth }, focus, relatedIds) {
  const topic = topicById.get(concept.group)
  const active = concept === focus
  const related = relatedIds.has(concept.id)
  const emphasized = hovered && (active || related)
  const radius = active ? 5 : (emphasized ? 4.25 : concept.featured || related ? 3.5 : concept.onMainPath ? 2.85 : 2.2) + depth * .55
  ctx.globalAlpha = active || emphasized ? 1 : hovered ? .33 : .62 + .38 * depth
  if (active || emphasized) {
    ctx.beginPath()
    ctx.arc(x, y, radius + (active ? 3.25 : 2), 0, 2 * Math.PI)
    ctx.fillStyle = '#f6f3ea'
    ctx.fill()
    ctx.strokeStyle = topic.ink
    ctx.lineWidth = active ? 1.55 : .85
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.fillStyle = topic.accent
  ctx.fill()
  ctx.strokeStyle = topic.ink
  ctx.lineWidth = .75
  ctx.stroke()
  ctx.globalAlpha = 1
}

function renderLabels(width, height, focus, relatedIds, rotating) {
  const ranked = visiblePoints.filter(point => point.depth > .10 || point.concept === focus ||
    (hovered && relatedIds.has(point.concept.id)))
  const rank = point => (point.concept === focus ? 8 : 0) +
    (relatedIds.has(point.concept.id) ? (hovered ? 4 : 1.1) : 0) +
    (point.concept.featured ? 2.2 : 0) + (point.concept.onMainPath ? 1.35 : 0) + point.depth
  ranked.sort((a, b) => rank(b) - rank(a))
  ctx.font = '650 13px ' + getComputedStyle(labelLayer).fontFamily

  const placed = new Set()
  const occupied = []
  const maxLabels = width < 430 ? 9 : activeGroup === 'all' ? 17 : 22
  const labelDivider = width * (activeGroup === 'all' ? .39 : .5)
  for (const point of ranked) {
    if (placed.size >= maxLabels) break
    const { concept, x, y } = point
    const label = labelById.get(concept.id)
    const active = concept === selected
    const textWidth = Math.ceil(ctx.measureText(concept.label).width) + (active ? 14 : 1)
    const lineHeight = active ? 22 : 20
    const gap = active ? 11 : 7
    const keepSide = !label.hidden && (rotating || active || concept === hovered)
    const preferredSide = keepSide ? Number(label.dataset.side) : x < labelDivider ? -1 : 1
    const sides = [preferredSide, -preferredSide]
    let placement
    for (const direction of sides) {
      const left = direction > 0 ? x + gap : x - gap - textWidth
      const top = y - lineHeight / 2
      const right = left + textWidth
      const bottom = top + lineHeight
      const fits = left >= 7 && right <= width - 7 && top >= 5 && y + 14 < height - 43
      if (!fits || occupied.some(box =>
        left < box.right + 5 && right > box.left - 5 &&
        top < box.bottom + 2 && bottom > box.top - 2)) continue
      // Keep a readable placement during rotation so labels do not flip across their dots.
      const coveredDots = keepSide && direction === preferredSide ? 0 : visiblePoints.filter(other => {
        if (other === point) return false
        const padding = other.concept === focus || relatedIds.has(other.concept.id) ? 6 : 3
        return other.x + padding > left && other.x - padding < right &&
          other.y + padding > top && other.y - padding < bottom
      }).length
      if (!placement || coveredDots < placement.coveredDots) {
        placement = { direction, coveredDots, left, right, top, bottom }
      }
      if (coveredDots === 0 || (active && activeGroup !== 'all')) break
    }
    if (!placement) continue
    const { direction, left, right, top, bottom } = placement
    label.style.transform = 'translate(' + Math.round(left) + 'px, ' + Math.round(top) + 'px)'
    label.dataset.side = direction
    label.classList.toggle('kg-selected-label', active)
    label.classList.toggle('kg-hover-label', concept === hovered)
    label.classList.toggle('kg-related-label', Boolean(hovered && relatedIds.has(concept.id)))
    label.classList.toggle('kg-label-muted', Boolean(hovered && concept !== hovered && !relatedIds.has(concept.id)))
    label.hidden = false
    placed.add(concept.id)
    occupied.push({ left, right, top, bottom })
  }
  for (const [id, label] of labelById) {
    if (!placed.has(id)) label.hidden = true
  }
}

function pointAt(clientX, clientY) {
  const bounds = canvas.getBoundingClientRect()
  let best = null
  let distance = 11
  for (const point of visiblePoints) {
    const offset = Math.hypot(clientX - bounds.left - point.x, clientY - bounds.top - point.y)
    if (offset < distance) {
      best = point.concept
      distance = offset
    }
  }
  return best
}

function setHovered(concept) {
  if (hovered === concept) return
  hovered = concept
  holdRotation()
  flowIndex = 0
  canvas.classList.toggle('kg-over-point', Boolean(concept))
  if (concept && inspected !== concept) {
    inspected = concept
    renderInspector()
  }
  scheduleDraw()
}

function bindGlobe() {
  let expandedScrollY = null
  sidebarToggle.hidden = false
  sidebarToggle.addEventListener('click', () => {
    const collapsed = !sidebar.hidden
    const fillViewport = collapsed && !window.matchMedia('(max-width: 690px)').matches
    if (fillViewport) expandedScrollY = window.scrollY
    sidebar.hidden = collapsed
    mapLayout.classList.toggle('kg-sidebar-collapsed', collapsed)
    sidebarToggle.setAttribute('aria-expanded', String(!collapsed))
    sidebarToggle.textContent = collapsed ? '展开侧栏' : '收起侧栏'
    pointerInSidebar = false
    holdRotation()
    queueStageResize()
    if (fillViewport) {
      mapLayout.scrollIntoView({ block: 'start', behavior: 'instant' })
    } else if (!collapsed && expandedScrollY !== null) {
      window.scrollTo({ top: expandedScrollY, behavior: 'instant' })
      expandedScrollY = null
    }
  })
  new ResizeObserver(queueStageResize).observe(stage)
  window.addEventListener('resize', queueStageResize)
  new IntersectionObserver(([entry]) => {
    stageInView = entry.isIntersecting
    scheduleDraw()
  }).observe(stage)
  sidebar.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return
    pointerInSidebar = true
    scheduleDraw()
  })
  sidebar.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch') return
    pointerInSidebar = false
    holdRotation()
    scheduleDraw()
  })
  mapLayout.addEventListener('focusin', scheduleDraw)
  mapLayout.addEventListener('focusout', scheduleDraw)
  document.addEventListener('visibilitychange', scheduleDraw)
  queueStageResize()
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('.kg-view-controls')) return
    draggingClickUntil = 0
    stopMotion()
    holdRotation()
    const label = event.target.closest('.kg-point-label')
    pointers.set(event.pointerId, {
      x: event.clientX, y: event.clientY, originX: event.clientX, originY: event.clientY, moved: false, label,
    })
    if (!label) stage.setPointerCapture(event.pointerId)
    scheduleDraw()
  })

  stage.addEventListener('pointermove', event => {
    const pointer = pointers.get(event.pointerId)
    if (!pointer) {
      if (event.pointerType === 'touch') return
      holdRotation()
      const label = event.target.closest('.kg-point-label')
      const hit = label ? nodes.get(label.dataset.concept) : event.target === canvas ? pointAt(event.clientX, event.clientY) : null
      setHovered(hit)
      return
    }
    const x = event.clientX
    const y = event.clientY
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(item => item !== pointer)
      const before = Math.hypot(other.x - pointer.x, other.y - pointer.y)
      const after = Math.hypot(other.x - x, other.y - y)
      if (before > 5) applyZoom(zoom * after / before)
      pointers.forEach(item => { item.moved = true })
    } else {
      if (!pointer.moved && Math.hypot(x - pointer.originX, y - pointer.originY) < 4) return
      pointer.moved = true
      if (!stage.hasPointerCapture(event.pointerId)) stage.setPointerCapture(event.pointerId)
      const dx = x - pointer.x
      const dy = y - pointer.y
      if (event.shiftKey) {
        pan = [clamp(pan[0] + dx, -dimensions.width * .32, dimensions.width * .32),
          clamp(pan[1] + dy, -dimensions.height * .27, dimensions.height * .27)]
        scheduleDraw()
      } else {
        const sensitivity = 3.3 / Math.max(270, Math.min(dimensions.width, dimensions.height))
        rotateBy(dx * sensitivity, dy * sensitivity)
      }
    }
    setHovered(null)
    pointer.x = x
    pointer.y = y
    stage.classList.add('kg-dragging')
  })

  function endPointer(event) {
    const pointer = pointers.get(event.pointerId)
    if (!pointer) return
    pointers.delete(event.pointerId)
    holdRotation()
    scheduleDraw()
    if (!pointers.size) stage.classList.remove('kg-dragging')
    if (pointer.moved) {
      draggingClickUntil = performance.now() + 450
      return
    }
    if (pointer.label || event.type !== 'pointerup') return
    const concept = pointAt(event.clientX, event.clientY)
    if (concept) pickConcept(concept)
  }
  stage.addEventListener('pointerup', endPointer)
  stage.addEventListener('pointercancel', endPointer)
  stage.addEventListener('lostpointercapture', endPointer)
  stage.addEventListener('pointerleave', () => {
    if (!pointers.size) setHovered(null)
  })
  window.addEventListener('blur', () => setHovered(null))
  reducedMotion.addEventListener('change', scheduleDraw)

  stage.addEventListener('wheel', event => {
    if (event.target.closest('.kg-view-controls')) return
    event.preventDefault()
    setHovered(null)
    const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? dimensions.height : 1
    applyZoom(zoom * Math.exp(-clamp(event.deltaY * unit, -200, 200) * .002))
  }, { passive: false })

  canvas.addEventListener('keydown', event => {
    const arrows = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, -.16], ArrowDown: [0, .16] }
    if (Object.hasOwn(arrows, event.key)) {
      setHovered(null)
      rotateBy(...arrows[event.key])
    }
    else if (event.key === '+' || event.key === '=') applyZoom(zoom * 1.2)
    else if (event.key === '-') applyZoom(zoom / 1.2)
    else if (event.key === 'Home') resetView()
    else if (event.key === 'Enter' && inspected) pickConcept(inspected)
    else return
    event.preventDefault()
  })
  get('kg-zoom-out').addEventListener('click', () => applyZoom(zoom / 1.2))
  get('kg-zoom-in').addEventListener('click', () => applyZoom(zoom * 1.2))
  get('kg-reset').addEventListener('click', resetView)
  get('kg-reset').disabled = false
  applyZoom(1)
}

function bindSearch() {
  search.disabled = false
  const container = search.closest('.kg-search')
  search.addEventListener('input', showSearchResults)
  search.addEventListener('focus', showSearchResults)
  container.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      search.focus()
      closeSearch()
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key) && !searchResults.hidden) {
      const buttons = [...searchResults.querySelectorAll('button')]
      const current = buttons.indexOf(event.target)
      const next = event.key === 'ArrowDown' ? Math.min(current + 1, buttons.length - 1) : current - 1
      event.preventDefault()
      const destination = buttons[next] || search
      destination.focus()
    } else if (event.target === search && event.key === 'Enter' && !searchResults.hidden && searchMatches.length) {
      event.preventDefault()
      pickConcept(searchMatches[0], { center: true })
      closeSearch()
    }
  })
  container.addEventListener('focusout', event => {
    if (!container.contains(event.relatedTarget)) closeSearch()
  })
  document.addEventListener('pointerdown', event => {
    if (!container.contains(event.target)) closeSearch()
  })
}

function buildLinks(datasets, layout) {
  const mainPaths = new Set(Object.values(layout).flatMap(({ paths }) => paths.flatMap(path =>
    path.slice(1).map((id, i) => path[i] + '/' + id))))
  const seen = new Set()
  for (const link of datasets.flatMap(data => data.links)) {
    const source = nodes.get(link.source)
    const target = nodes.get(link.target)
    const key = [link.source, link.target].sort().join('/')
    if (!source || !target || source === target || seen.has(key)) continue
    seen.add(key)
    const sourceTopic = topicById.get(source.group)
    const targetTopic = topicById.get(target.group)
    const main = mainPaths.has(source.id + '/' + target.id)
    links.push({ source, target, sourceTopic, targetTopic, main, path: arcBetween(source.vector, target.vector) })
    neighbors.get(source.id).push({ concept: target, label: link.label, outgoing: true })
    neighbors.get(target.id).push({ concept: source, label: link.label, outgoing: false })
  }
}

async function start() {
  const [layout, ...datasets] = thermal
    ? await (await import('../../thermodynamics/study-tools.js')).knowledge(subjects)
    : await Promise.all(['sphere-layout.json', 'concepts-00-08.json', 'concepts-09-16.json'].map(async name => {
    const response = await fetch('./data/knowledge/' + name)
    if (!response.ok) throw new Error('Knowledge data unavailable: ' + name)
    return response.json()
  }))
  masterList = datasets.flatMap(data => data.concepts).sort(subjectOrder)
  for (const concept of masterList) {
    nodes.set(concept.id, concept)
    neighbors.set(concept.id, [])
  }
  for (const topic of subjects) {
    placeConcepts(topic, masterList.filter(concept => concept.group === topic.id), layout[topic.id])
  }
  buildLinks(datasets, layout)
  buildLabels()
  buildFilters()
  renderIndex()
  bindSearch()
  const linked = conceptFromHash()
  const initial = linked || masterList.find(concept => concept.id === 'simple-harmonic-motion') || masterList[0]
  if (initial) pickConcept(initial, { center: Boolean(linked), updateHash: false, announce: false })
  if (ctx) {
    bindGlobe()
    get('kg-stage-status').hidden = true
  } else {
    get('kg-stage-status').textContent = '当前浏览器无法显示球面。可用搜索或知识点目录直达正文。'
  }
  window.addEventListener('hashchange', () => {
    const linked = conceptFromHash()
    if (linked) pickConcept(linked, { center: true, updateHash: false })
  })
  // Refresh the initial projection once local CJK fonts finish loading.
  document.fonts?.ready.then(scheduleDraw)
}

start().catch(error => {
  console.error(error)
  get('kg-count').textContent = '知识点暂未载入'
  get('kg-stage-status').textContent = '无法载入知识图谱，请刷新页面。'
})
