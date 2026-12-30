// Embedded in the final slide and reader. Use the cover's exact functions,
// sampling and controls so the two measurements can be reproduced there.
import { useState } from 'react'
import { ExplorationPlot } from './ExplorationPlot'
import { thermalCourse } from './explorations/thermodynamics'
import type { Exploration } from './explorations/types'
import './thermal-plot.css'

type PlotTask = Exploration & { measurement: (v: number, digits?: number) => string }
export default function ThermalPlot({ id, task }: { id: string; task?: PlotTask }) {
  const d = task ?? (Object.hasOwn(thermalCourse, id) ? thermalCourse[id] : undefined)
  const number = (v: number) => task ? task.measurement(v, 5) : Number(v.toPrecision(5)).toString().replace('-', '−')
  const [read, setRead] = useState({ x: d?.start ?? 0, mark: undefined as number | undefined })
  if (!d) return <p>未找到这节课的实验。</p>
  const { x, mark } = read
  const fields = [d.x, ...(d.legend ?? [d.y])]
  const values = (at: number) => [at, d.fn(at), ...(d.compare ? [d.compare(at)] : [])]
  const now = values(x)
  const before = mark === undefined ? null : values(mark)
  return <main className="thermal-plot">
    <ExplorationPlot data={d} measurement={task?.measurement} onRead={(x, mark) => setRead({ x, mark })} />
    <section>
      <h2>比较两次读数</h2>
      <p>{d.instruction}</p>
      <table>
        <thead><tr><th>物理量</th><th>记录</th><th>当前</th><th>变化量</th></tr></thead>
        <tbody>{now.map((v, i) => <tr key={i}>
          <th>{fields[i]}</th><td>{before ? number(before[i]) : '—'}</td>
          <td>{number(v)}</td><td>{before ? number(v - before[i]) : '—'}</td>
        </tr>)}</tbody>
      </table>
      <small>{d.legend ? '纵轴　' + d.y + '　·　' : ''}变化量 = 当前值 − 记录值</small>
    </section>
  </main>
}
