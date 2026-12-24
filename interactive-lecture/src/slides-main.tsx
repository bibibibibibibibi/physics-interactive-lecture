import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import SlidesOnly from './pages/SlidesOnly.tsx'
import { SlideDirectory } from './pages/SlideDirectory.tsx'

const directory = window.__WEBLEC_DIRECTORY__
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {directory && !window.__WEBLEC__ ? <SlideDirectory entries={directory} /> : <SlidesOnly />}
  </StrictMode>,
)
