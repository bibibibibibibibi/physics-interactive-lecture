import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import ThermalPlot from './components/lecture/ThermalPlot'
import { plotTask } from './components/lecture/inquiry/plot-tasks'

export default function App() {
  const plot = new URLSearchParams(location.search).get('thermal-plot')
  if (plot) return <ThermalPlot id={plot} task={import.meta.env.MODE==='inquiry'?plotTask(plot):undefined} />
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  )
}
