// Single-file entry. These are the same views mounted at / and /slides.html.
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import Home from '../src/pages/Home'
import SlidesOnly from '../src/pages/SlidesOnly'
import CourseMenu from '../src/pages/CourseMenu'
import { teachingSeries, thermodynamicsSample } from '../src/lib/teaching-series'

const root = document.getElementById('root')!
const series = teachingSeries.find(series => series.id === 'thermodynamics')!
const params = new URLSearchParams(location.search)
// This export contains only the Week 6 lesson and its local resources.
series.groups = [{ name: series.title, chapters: [{
  title: series.groups[0].chapters?.[3].title,
  courses: [thermodynamicsSample],
  labs: [{ label: '3D 实验 · 气体膨胀与热量传递', href: thermodynamicsSample.experimentUrl }],
}] }]
series.description = thermodynamicsSample.desc
series.resources = [series.resources![0], { label: '课本内容', href: thermodynamicsSample.textbookUrl },
  { label: '随堂自测', href: thermodynamicsSample.selfCheckUrl }]
series.studyLink = { href: thermodynamicsSample.guideUrl, prefix: '第 6 周', label: '导学' }

// Keep normal anchor behavior (including open-in-new-tab) under file://.
// Only translate the known routes provided by this one-lesson package.
function localize(link: HTMLAnchorElement) {
  const href = link.getAttribute('href')
  if (!href?.startsWith('/')) return
  const url = new URL(href, 'https://offline.invalid/')
  // The standalone edition contains a single experiment.
  if (url.pathname === '/labs/index.html') url.search = '?lab=' + thermodynamicsSample.id
  else if (url.pathname === '/slides.html') url.searchParams.set('present', '1')
  else if (url.pathname === '/' && !url.search) url.searchParams.set('menu', series.id)
  else if (!['/', '/labs/experiment-3d.html', '/thermodynamics/' + thermodynamicsSample.id + '/index.html'].includes(url.pathname)) return
  link.setAttribute('href', url.search + url.hash)
}
new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'attributes' && record.target instanceof HTMLAnchorElement) localize(record.target)
    for (const node of record.addedNodes) {
      if (node instanceof HTMLAnchorElement) localize(node)
      if (node instanceof HTMLElement) node.querySelectorAll('a').forEach(localize)
    }
  }
}).observe(root, { childList: true, subtree: true, attributeFilter: ['href'] })

createRoot(root).render(params.get('course') === thermodynamicsSample.id
  ? (params.has('present') ? <SlidesOnly /> : <Home />)
  : <CourseMenu series={series} nav={[]} />)
