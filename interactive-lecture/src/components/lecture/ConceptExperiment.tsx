import { useId, useState, type PointerEvent } from 'react'
import './concept-experiment.css'

const ink = '#102646', blue = '#2359ca', teal = '#007b76', amber = '#bf5314', muted = '#526986'
const ticks = (n: number) => Array.from({ length: n }, (_, i) => i)
const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n)
const fixed = (n: number) => String(Number(n.toFixed(2))).replace('-', '−')

// Coordinates stay in the slide's drawing space, even when its parent is scaled.
function drag(axis: 'x' | 'y', update: (position: number) => void) {
  function move(e: PointerEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const u = axis === 'x' ? (e.clientX - rect.left) / rect.width : 1 - (e.clientY - rect.top) / rect.height
    update(Math.max(0, Math.min(1, u)))
  }
  return {
    fill: 'transparent',
    style: { cursor: axis === 'x' ? 'ew-resize' : 'ns-resize', touchAction: 'none' },
    onPointerDown(e: PointerEvent<SVGRectElement>) {
      if (e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      move(e)
    },
    onPointerMove(e: PointerEvent<SVGRectElement>) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e)
    },
  }
}

function Control({ label, readout, value, max, change }: {
  label: string; readout: string; value: number; max: number; change: (n: number) => void
}) {
  return <label className="concept-knob">
    <span>{label}</span>
    <input type="range" aria-valuetext={readout} min={0} max={max} step={1} value={value}
      onChange={e => change(Number(e.currentTarget.value))} />
    <strong>{readout}</strong>
  </label>
}

function Motion() {
  const [frame, setFrame] = useState(40)
  const id = useId()
  const t = frame / 10, x = t * (6 - t), v = 6 - 2 * t
  const distance = t <= 3 ? x : 18 - x
  const px = 100 + t * 104, py = 328 - x * 28
  // The same time increment has different pixel lengths along the two axes.
  const angle = Math.atan2(-28 * v, 104) * 180 / Math.PI
  return <>
    <svg viewBox="0 0 880 696" role="img" aria-label="位置随时间变化的曲线，橙色切线的斜率为瞬时速度。下方圆点表示直线上质点的位置。">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={blue} stopOpacity=".17" /><stop offset="1" stopColor={blue} stopOpacity=".015" />
        </linearGradient>
        <clipPath id={id+'-plot'}><rect x="60" y="10" width="730" height="332" /></clipPath>
      </defs>
      <path d="M100 328 Q412 -176 724 328 Z" fill={'url(#'+id+')'} />
      {ticks(7).map(i => <g key={i} transform={'translate('+(100+i*104)+' 328)'}>
        <path d="M0 0V-270" stroke="#d6e2f0" strokeWidth="2" strokeDasharray="5 7" />
        <text y="48" textAnchor="middle" fill={muted}>{i}</text>
      </g>)}
      {[3,6,9].map(i => <g key={i} transform={'translate(100 '+(328-28*i)+')'}>
        <path d="M-7 0H650" stroke="#d6e2f0" strokeWidth="2" strokeDasharray="5 7" />
        <text x="-23" y="11" textAnchor="end" fill={muted}>{i}</text>
      </g>)}
      <path d="M100 27V328H813" stroke={ink} strokeWidth="3" fill="none" />
      <path d="M92 44L100 20L108 44 M804 320L828 328L804 336" />
      <text x="123" y="46">x / m</text>
      <text x="767" y="376">t / s</text>
      <path d="M100 328 Q412 -176 724 328" stroke={blue} strokeWidth="7" fill="none" />
      <path d={'M'+px+' 328V'+py+'H100'} stroke={teal} strokeWidth="3" strokeDasharray="9 8" fill="none" />
      <g clipPath={'url(#'+id+'-plot)'}>
        <g transform={'translate('+px+' '+py+') rotate('+angle+')'}>
          <path d="M-144 0H144" stroke={amber} strokeWidth="5" strokeLinecap="round" />
          <circle r="30" fill={amber} opacity=".13" />
          <circle r="13" stroke="white" strokeWidth="4" fill={amber} />
        </g>
      </g>
      <text x="95" y="447" fontSize="38" fill={blue}>x(t) = 6t − t²</text>
      <text x="806" y="447" textAnchor="end" fontSize="36" fill={amber}>切线斜率{'\u3000'}{fixed(v)} m/s</text>
      <path d="M100 514H800" stroke="#b4c8df" strokeWidth="7" strokeLinecap="round" />
      {ticks(10).map(i => <path key={i} d={'M'+(100+76*i)+' 499v30'} stroke={muted} strokeWidth="3" />)}
      <path d={'M100 514h'+(76*x)} stroke={teal} strokeWidth="8" />
      <circle cx={100+76*x} cy="514" r="22" fill={teal} stroke="white" strokeWidth="5" />
      <text x="100" y="571" textAnchor="middle" fill={muted}>0 m</text>
      <text x="784" y="571" textAnchor="middle" fill={muted}>9 m</text>
      <g fontSize="38" fontWeight="600" textAnchor="middle">
        <text x="227" y="655" fill={teal}>位移{'\u3000'}{fixed(x)} m</text>
        <text x="652" y="655">路程{'\u3000'}{fixed(distance)} m</text>
      </g>
      <rect x="100" y="20" width="624" height="359" {...drag('x', u => setFrame(Math.round(60*u)))} />
    </svg>
    <Control label="时间" value={frame} max={60} change={setFrame} readout={t.toFixed(1)+' s'} />
  </>
}

function GaussianSurface() {
  const [position, setPosition] = useState(5)
  const id = useId()
  const radius = 194, qx = position * radius / 10
  const singular = position === 10, inside = position < 10
  return <>
    <svg viewBox="0 0 880 696" role="img" aria-label="正点电荷周围的电场与假想高斯球面，箭头只表示场强方向。">
      <defs>
        <radialGradient id={id} cx=".34" cy=".25" r=".79">
          <stop stopColor="#fbffff" /><stop offset=".66" stopColor="#d6ebfc" />
          <stop offset=".92" stopColor="#accdfa" /><stop offset="1" stopColor="#d4eafa" />
        </radialGradient>
        <radialGradient id={id+'-q'} cx=".3" cy=".2" r=".85">
          <stop stopColor="#ffae54" /><stop offset="1" stopColor={amber} />
        </radialGradient>
        <clipPath id={id+'-rays'}><rect x="-310" y="-225" width="790" height="450" rx="90" /></clipPath>
      </defs>
      <g transform="translate(353 291)">
        <circle r={radius} fill={'url(#'+id+')'} stroke={blue} strokeWidth="3" />
        <ellipse rx="71" ry={radius} fill="none" stroke={blue} strokeOpacity=".25" strokeWidth="2" />
        <path d="M-194 0a194 59 0 0 1 388 0" stroke={blue} strokeDasharray="8 8" fill="none" strokeWidth="2" />
        <path d="M-194 0a194 59 0 0 0 388 0" stroke={blue} fill="none" strokeWidth="2" />
        <g clipPath={'url(#'+id+'-rays)'}>
          {ticks(28).map(i => <path key={i} transform={'translate('+qx+' 0) rotate('+i*360/28+')'}
            d="M0 0H800" stroke={muted} strokeOpacity=".19" strokeWidth="2" />)}
        </g>
        {ticks(16).map(i => {
          const a = i * Math.PI / 8, x = radius * Math.cos(a), y = radius * Math.sin(a)
          // E is along r−rq. The outward normal is along r.
          const projection = radius - qx * Math.cos(a)
          const angle = Math.atan2(y, x - qx) * 180 / Math.PI
          if (Math.hypot(x-qx,y) < 42) return null
          return <g key={i} transform={'translate('+x+' '+y+') rotate('+angle+')'}
            fill={Math.abs(projection) < 1e-6 ? muted : projection > 0 ? blue : teal}>
            <path d="M-5 -3H33V-10L54 0L33 10V3H-5Z" />
            <circle r="6" />
          </g>
        })}
        <circle r="5" />
        <g transform={'translate('+qx+' 0)'}>
          <circle r="36" fill={amber} opacity=".14" />
          <circle r="24" fill={'url(#'+id+'-q)'} stroke="white" strokeWidth="3" />
          <path d="M-11 0H11M0 -11V11" stroke="white" strokeWidth="5" strokeLinecap="round" />
        </g>
        <g transform="translate(282 -168)">
          <circle r="9" fill={blue} /><text x="25" y="11" fill={blue}>穿出</text>
          <circle cy="55" r="9" fill={teal} /><text x="25" y="66" fill={teal}>穿入</text>
        </g>
      </g>
      <text x="440" y="581" textAnchor="middle" fill={muted}>箭头仅表示球面上各点的电场方向</text>
      <text x="440" y="655" textAnchor="middle" fontSize="39" fontWeight="600" fill={singular ? amber : ink}>
        {singular ? '点电荷在球面上，此处场强无定义' : inside ? '球内有 +q \u3000净通量 Φ = q / ε₀' : '球内无电荷 \u3000净通量 Φ = 0'}
      </text>
      <rect x="353" y="210" width="388" height="163" {...drag('x', u => setPosition(Math.round(20*u)))} />
    </svg>
    <Control label="距球心" readout={(position/10).toFixed(1)+' R'} value={position} max={20} change={setPosition} />
  </>
}

const paths = ['绝热', '等温', '等压'] as const
type Process = typeof paths[number]

// For a fixed amount of monatomic ideal gas, use reversible paths from
// p₀ = 200 kPa and V₀ = 1 L. Then E₀ = 3p₀V₀/2 = 300 J and γ = 5/3.
function Piston() {
  const [process, setProcess] = useState<Process>('绝热')
  const [frame, setFrame] = useState(14)
  const id = useId()
  const ratio = 1 + frame / 20
  const work = Math.round(process === '绝热' ? 300*(1-ratio**(-2/3))
    : process === '等温' ? 200*Math.log(ratio) : 200*(ratio-1))
  const delta = process === '绝热' ? -work : process === '等温' ? 0 : Math.round(300*(ratio-1))
  const heat = delta + work
  const y = 520 - 170*ratio
  return <>
    <div role="group" aria-label="准静态膨胀过程" className="concept-process">
      {paths.map(path => <button key={path} type="button" aria-pressed={path === process}
        onClick={() => setProcess(path)}>{path}</button>)}
    </div>
    <svg viewBox="0 0 880 596" role="img" aria-label="单原子理想气体从一升开始准静态膨胀。吸热为正，对外做功为正。">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#6b85a1" /><stop offset=".26" stopColor="#e4eff6" />
          <stop offset=".67" stopColor="#afc2d6" /><stop offset="1" stopColor="#59758e" />
        </linearGradient>
        <linearGradient id={id+'-gas'} x2="0" y2="1">
          <stop stopColor="#eef7ff" /><stop offset="1" stopColor={delta > 0 ? '#ffe1b2' : delta < 0 ? '#a9d4ff' : '#cdece9'} />
        </linearGradient>
      </defs>
      <text x="440" y="48" textAnchor="middle" fill={muted}>单原子理想气体 · 可逆膨胀 · 仅有体积功</text>
      <rect x="120" y={y} width="292" height={520-y} fill={'url(#'+id+'-gas)'} />
      {ticks(36).map(i => <circle key={i} cx={132 + 267*((i*.618+.35)%1)}
        cy={y+13+(494-y)*((i*.437+.15)%1)} r="5.5" opacity=".75" fill={delta > 0 ? amber : delta < 0 ? blue : teal} />)}
      <path d="M111 104V530H421V104" fill="none" stroke="#6c87a3" strokeWidth="18" />
      <path d="M111 104V530H421V104" fill="none" stroke="#b3c9df" strokeWidth="9" />
      <path d="M120 350H412" stroke={muted} strokeWidth="3" strokeDasharray="11 9" />
      <g transform={'translate(120 '+y+')'} stroke="#526986" strokeWidth="3" fill={'url(#'+id+')'}>
        <rect x="128" y="-99" width="36" height="67" />
        <rect x="0" y="-36" width="292" height="36" rx="6" />
        <path d="M0 -7H292" strokeWidth="6" />
      </g>
      <path d="M88 180H101M88 350H101" stroke={muted} strokeWidth="3" />
      <text x="79" y="191" textAnchor="end" fill={muted}>2 L</text>
      <text x="79" y="361" textAnchor="end" fill={muted}>1 L</text>
      {work > 0 && <path transform={'translate(338 '+y+')'} d="M-6 -51V-93H-18L0 -119L18 -93H6V-51Z" fill={teal} />}
      {heat > 0 && <path d="M40 435H145V422L177 442L145 462V449H40Z" fill={amber} />}
      <g fontSize="32" fontWeight="600">
        <text x="482" y="156" fontSize="44">ΔE = Q − W</text>
        {[
          { label: '吸热 Q', value: heat, color: amber },
          { label: '对外功 W', value: work, color: teal },
          { label: '内能变化 ΔE', value: delta, color: blue },
        ].map(({label, value, color},i) => <g key={label} fill={color} transform={'translate(482 '+(258+i*102)+')'}>
          <text>{label}</text><text x="361" textAnchor="end">{signed(value)} J</text>
          <path d="M0 28H360" stroke="#dce7f1" strokeWidth="8" strokeLinecap="round" />
          <path d={'M90 28h'+value*.54} stroke={color} strokeWidth="8" strokeLinecap="round" />
          <path d="M90 16V40" stroke={ink} strokeWidth="2" />
        </g>)}
      </g>
      <text x="652" y="562" fontSize="31" textAnchor="middle" fill={muted}>初压 200 kPa{'\u3000'}初容 1 L</text>
      <rect x="120" y="162" width="292" height="170" {...drag('y', u => setFrame(Math.round(20*u)))} />
    </svg>
    <Control label="体积" readout={ratio.toFixed(2)+' L'} value={frame} max={20} change={setFrame} />
  </>
}

export function ConceptExperiment({ courseId }: { courseId: string }) {
  const Demo = courseId === 'kin1-1' ? Motion : courseId === 'kin5-3' ? GaussianSurface :
    courseId === 'kin13-2' ? Piston : null
  if (!Demo) return null
  return <div className="concept-experiment"
    onClick={e => e.stopPropagation()} onDoubleClick={e => e.stopPropagation()}
    onPointerDown={e => e.stopPropagation()} onTouchStart={e => e.stopPropagation()}
    onTouchEnd={e => e.stopPropagation()}>
    <Demo />
  </div>
}
