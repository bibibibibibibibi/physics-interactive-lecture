import { useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import { normalizedFlux, fieldRatio, projectedFraction } from './measurements'
import { Drawing } from './Figure'
import { draw, plotArt } from './plotArt'
import { motionFor, pointerStop, type PlotSelection } from './motion'
import { usePlotDrag } from './usePlotDrag'

const controls = {
  charge: { title: '移动正点电荷', name: '距球心 d', min: 0, max: 200, start: 0, preset: [0, 50, 200] },
  tilt: { title: '转动面元', name: '夹角 θ', min: 0, max: 180, start: 60, preset: [0, 60, 90, 120, 180] },
  angle: { title: '面元的朝向与距离', name: '夹角 θ', min: 0, max: 90, start: 60, preset: [0, 30, 60, 90] },
  radius: { title: '改变高斯球半径', name: '半径 r', min: 100, max: 200, start: 100, preset: [100, 150, 200] },
  pipe: { title: '薄柱壳内外的场强', name: '半径 r', min: 0, max: 200, start: 60, preset: [50, 100, 200] },
  shell: { title: '薄球壳内外的场强', name: '半径 r', min: 0, max: 200, start: 60, preset: [50, 100, 150] },
  solid: { title: '实心球内外的场强', name: '半径 r', min: 0, max: 200, start: 50, preset: [50, 100, 200] },
  rod: { title: '实心圆柱内外的场强', name: '半径 r', min: 0, max: 200, start: 50, preset: [50, 100, 150] },
}
type Variable = keyof typeof controls
const byPage: Record<number, Variable> = {
  1: 'charge', 3: 'tilt', 5: 'angle', 6: 'charge', 7: 'radius', 10: 'shell',
  11: 'solid', 12: 'pipe', 15: 'charge', 16: 'rod', 17: 'charge',
}
const decimal = (x: number) => String(Number(x.toFixed(3))).replace('-', '−')

function Demonstrator({ page, kind, initial }: { page: number; kind: Variable; initial: PlotSelection }) {
  const config = controls[kind]
  const [value, setValue] = useState(initial.value)
  const [distance, setDistance] = useState(initial.alternate ? 1 : 2)
  const touch = useRef(false)
  const alternate = kind === 'angle' ? distance === 1 : initial.alternate
  // The charge lab deliberately allows d > R even on the comparison page.
  const spec = { ...motionFor(kind === 'charge' ? 6 : page, 2), min: config.min, max: config.max }
  const gesture = usePlotDrag(spec, value, alternate, setValue)
  const picture = plotArt(spec, value, alternate, true)
  const [reading, setReading] = useState(false)
  const degrees = kind === 'tilt' || kind === 'angle'
  const format = (v: number) => degrees ? v + '°' : decimal(v / 100) + (kind === 'radius' ? ' r₀' : ' R')
  const r = value / 100
  const graph = kind === 'solid' || kind === 'rod' || kind === 'shell' || kind === 'pipe'
  const flux = normalizedFlux(r)
  const field = graph ? fieldRatio(kind, r) : null
  const result = () => {
    if (kind === 'charge') return !flux ? '点电荷恰在面上，场有奇点。请移动电荷。' :
      '穿入 ' + decimal(flux.inward) + '　穿出 ' + decimal(flux.outward) + '　净通量 ' + flux.net
    if (kind === 'radius') return '场强比 ' + decimal(1 / r ** 2) + '　面积比 ' + decimal(r ** 2) + '　通量比 1'
    if (kind === 'angle') return '有向立体角之比 ' + decimal(projectedFraction(value, distance))
    if (kind === 'tilt') return '法向分量与场强大小之比 ' + decimal(projectedFraction(value))
    return field === null ? '理想面电荷处场强跃变，内侧为 0，外侧为 E₀。' : 'E / E₀ = ' + decimal(field)
  }
  return <>
    <div className="gt-lab-art" {...gesture}>
      <Drawing kind={picture.name} box={picture.box} art={picture.art} label={config.title + '，' + format(value)} />
      {graph && reading && <Drawing kind={kind + 'Graph'} box="-278 -266 565 473"
        art={draw.chart(kind, r, 'teaching')} label="场强随到中心或轴线距离的变化" />}
    </div>
    <div className="gt-lab-controls">
      <p>{{ charge: '通量以 q/ε₀ 为单位。箭头只表示电场方向。', tilt: '以电场和面元法线的夹角为 θ。',
        angle: '与同一面元在距离 r₀、夹角 0° 时的立体角比较。', radius: (alternate ? '负' : '正') + '点电荷在球心。各量与半径为 r₀ 时比较。',
        pipe: 'E₀ 取紧贴柱壳外侧的场强大小。',
        shell: 'E₀ 取紧贴球壳外侧的场强大小。', solid: 'E₀ 取球面上的场强大小。', rod: 'E₀ 取圆柱表面的场强大小。' }[kind]}</p>
      <div className="gt-lab-values" aria-live="polite">
        <strong>{reading ? result() : '先预测，再核对读数'}</strong>
        <button type="button" onClick={() => setReading(!reading)}>{reading ? '隐藏读数' : '显示读数'}</button>
      </div>
      <label>{config.name}
        <input type="range" aria-label={config.name} aria-valuetext={format(value)} min={config.min} max={config.max}
          step={1} value={value} onPointerDown={e => { touch.current = e.pointerType === 'touch' }}
          onPointerUp={() => { touch.current = false }} onKeyDown={() => { touch.current = false }}
          onChange={e => setValue(touch.current ? pointerStop(spec, e.currentTarget.valueAsNumber, true) : e.currentTarget.valueAsNumber)} />
        <output>{format(value)}</output>
      </label>
      <div className="gt-presets">
        {config.preset.map(v => <button key={v} type="button" aria-pressed={value === v} onClick={() => setValue(v)}>{format(v)}</button>)}
        {kind === 'angle' && <><span>距离</span>{[1,2].map(d =>
          <button key={d} type="button" aria-pressed={distance === d} onClick={() => setDistance(d)}>{d === 1 ? 'r₀' : '2r₀'}</button>)}</>}
      </div>
    </div>
  </>
}

interface ExperimentProps {
  page: number
  selection: RefObject<PlotSelection | null>
  buttonRef: RefObject<HTMLButtonElement | null>
}

export function Experiment({ page, selection, buttonRef }: ExperimentProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [initial, open] = useState<PlotSelection | null>(null)
  const kind = byPage[page]
  if (!kind) return null
  // Start at the current slide settings. Exploring in the dialog does not
  // overwrite the teacher's paused demonstration or advance the proof.
  function show() {
    open(selection.current ?? { value: controls[kind].start, alternate: false })
    dialog.current?.showModal()
  }
  return <>
    <button ref={buttonRef} type="button" title={controls[kind].title + '（P）'} aria-haspopup="dialog"
      onClick={show} aria-label="物理演示">
      <SlidersHorizontal /><span className="presenter-wide">演示</span>
    </button>
    {createPortal(<dialog className="gt-experiment" aria-labelledby="gt-demo-name" ref={dialog}
      onClose={() => open(null)}>
      <header><h2 id="gt-demo-name">{controls[kind].title}</h2>
        <button aria-label="返回幻灯片" onClick={() => dialog.current?.close()}><X size={22} />返回幻灯片</button>
      </header>
      {initial && <Demonstrator page={page} kind={kind} initial={initial} />}
    </dialog>, document.body)}
  </>
}
