import { useMemo, useState, type PointerEvent } from 'react'
import type { Exploration } from './explorations/types'
import { xTicks, yScale } from './exploration-scale'
import './exploration-plot.css'

function label(n: number, digits = 4) {
  if (Math.abs(n) < 1e-11) return '0'
  if (Math.abs(n) < 0.001) {
    const [m, exp] = n.toExponential(2).split('e-')
    return m.replace('-', '−') + '×10⁻' + Array.from(exp, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')
  }
  return String(Number(n.toPrecision(digits))).replace('-', '−')
}
const ticks = (n: number) => Array.from({ length: n + 1 }, (_, i) => i)
const left = 162,
  width = 649,
  top = 72,
  height = 278
const blue = '#1e56bd',
  teal = '#08796b'

function sample(d: Exploration) {
  const { min, max, step, fn, compare, discrete } = d
  const n = Math.round((max - min) / step)
  const count = discrete ? n : Math.max(480, n)
  const x = (i: number) => Number((min + ((max - min) * i) / count).toPrecision(12))
  const values = [fn, ...(compare ? [compare] : [])].map((f) => ticks(count).map((i) => f(x(i))))
  const { low, high, labels } = yScale(
    Math.min(d.yRange?.[0] ?? 0, ...values.flat()),
    Math.max(d.yRange?.[1] ?? 0, ...values.flat()),
    Boolean(d.yRange),
  )
  const y = (v: number) => top + (height * (high - v)) / (high - low || 1)
  const px = (i: number) => left + (width * i) / count
  const lines = values.map((series) =>
    series.map((v, i) => (i ? 'L' : 'M') + px(i).toFixed(2) + ' ' + y(v).toFixed(2)).join(''),
  )
  return { n, px, y, values, low, high, lines, xTicks: xTicks(d), yTicks: labels }
}

/** Keep the scale fixed while a student compares two measurements. */
export function ExplorationPlot({ data: d, onRead, measurement = label }: {
  data: Exploration
  onRead?: (x: number, mark?: number) => void
  measurement?: (v: number) => string
}) {
  const plot = useMemo(() => sample(d), [d])
  const [index, setIndex] = useState(() => Math.round((d.start - d.min) / d.step))
  const [mark, setMark] = useState<number>()
  const [explain, setExplain] = useState(false)
  const x = (i: number) => Number((d.min + i * d.step).toPrecision(12))
  function update(i: number) {
    setIndex(i)
    onRead?.(x(i), mark === undefined ? undefined : x(mark))
  }
  function record() {
    const next = mark === undefined ? index : undefined
    setMark(next)
    onRead?.(x(index), next === undefined ? undefined : x(next))
  }
  const position = (i: number) => left + (width * i) / plot.n
  const values = (i: number) => [d.fn(x(i)), ...(d.compare ? [d.compare(x(i))] : [])]
  const current = values(index)
  const colors = d.colors ?? [blue, teal]
  const readout = (i: number) =>
    label(x(i), 6) +
    ' → ' +
    values(i)
      .map((v) => measurement(v))
      .join(' / ')
  const move = (e: PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    update(Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * plot.n))
  }
  return (
    <div
      className="exploration"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <div className="explore-panel">
        <div inert={explain}>
          <div className="explore-model">{d.model}</div>
          <svg viewBox="0 0 880 468" role="img" aria-label={d.x + ' 与 ' + d.y + ' 的关系，' + readout(index)}>
            <text x="34" y="33">
              {d.y}
            </text>
            {plot.xTicks.map((v) => (
              <g key={v} transform={'translate(' + (left + (width * (v - d.min)) / (d.max - d.min)) + ' 0)'}>
                <path d="M0 72V350" stroke="#dde6f0" strokeWidth="2" strokeDasharray="5 8" />
                <text y="402" textAnchor="middle">
                  {label(v)}
                </text>
              </g>
            ))}
            {plot.yTicks.map((v) => {
              return (
                <g key={v} transform={'translate(' + left + ' ' + plot.y(v) + ')'}>
                  <path d="M0 0H649" stroke="#d9e4ef" strokeWidth="2" />
                  <text x="-18" y="10" textAnchor="end">
                    {label(v)}
                  </text>
                </g>
              )
            })}
            <text x="487" y="456" textAnchor="middle">
              {d.x}
            </text>
            <path
              d={'M162 72V350M162 ' + plot.y(Math.max(plot.low, Math.min(plot.high, 0))) + 'h649'}
              fill="none"
              stroke="#849ab5"
              strokeWidth="3"
            />
            {plot.values.map((series, j) =>
              d.discrete ? (
                <g key={j} fill={colors[j]}>
                  {series.map((v, i) => (
                    <circle key={i} cx={plot.px(i)} cy={plot.y(v)} r="8" />
                  ))}
                </g>
              ) : (
                <path
                  key={j}
                  d={plot.lines[j]}
                  fill="none"
                  stroke={colors[j]}
                  strokeWidth="6"
                  strokeDasharray={j ? '12 9' : undefined}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ),
            )}
            {mark !== undefined && (
              <g transform={'translate(' + position(mark) + ' 0)'}>
                <path d="M0 64V358" stroke="#af5b21" strokeWidth="3" strokeDasharray="6 8" />
                {values(mark).map((v, i) => (
                  <circle key={i} cy={plot.y(v)} r="14" fill="white" stroke="#af5b21" strokeWidth="5" />
                ))}
              </g>
            )}
            <g transform={'translate(' + position(index) + ' 0)'}>
              <path d="M0 64V358" stroke="#61758f" strokeWidth="3" />
              {current.map((v, i) => (
                <g key={i}>
                  <circle cy={plot.y(v)} r="26" fill={colors[i]} opacity=".12" />
                  <circle cy={plot.y(v)} r={i ? 11 : 15} fill={colors[i]} stroke="white" strokeWidth="4" />
                </g>
              ))}
            </g>
            <rect
              x={left}
              y="42"
              width={width}
              height="352"
              fill="transparent"
              style={{ touchAction: 'none', cursor: 'ew-resize' }}
              onPointerDown={(e) => {
                if (e.button === 0) {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  move(e)
                }
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e)
              }}
            />
          </svg>
          <div className="explore-value" aria-live="polite">
            {current.map((v, i) => (
              <span key={i} style={{ color: colors[i] }}>
                {d.legend?.[i] ?? d.y} <b>{measurement(v)}</b>
              </span>
            ))}
          </div>
          <div className="explore-read">
            <input
              aria-label={d.x}
              aria-valuetext={label(x(index), 6)}
              min="0"
              max={plot.n}
              type="range"
              step="1"
              value={index}
              onChange={(e) => update(e.currentTarget.valueAsNumber)}
            />
            <output>{label(x(index), 6)}</output>
          </div>
          <div className="explore-tools">
            <button type="button" onClick={record}>
              {mark === undefined ? '记录读数' : '清除记录'}
            </button>
            <span>{mark === undefined ? '拖动曲线上的点' : readout(mark)}</span>
            <button type="button" onClick={() => setExplain(true)}>
              看解释
            </button>
          </div>
        </div>
        {explain && (
          <div className="explore-insight">
            <b>怎样理解</b>
            <p>{d.explain}</p>
            <button type="button" onClick={() => setExplain(false)}>
              返回图像
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
