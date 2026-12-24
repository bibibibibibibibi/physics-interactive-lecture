import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../src/lib/eclipse.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
})
const { eclipsePhase, dragPhase } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(outputText))

test('eclipse dial shows external tangencies, internal tangencies and central totality in order', () => {
  for (const [value, label, separation] of [
    [0, '初亏', 2.04], [420, '食既', .04], [500, '食甚', 0], [580, '生光', .04], [1000, '复圆', 2.04],
  ]) {
    const phase = eclipsePhase(value)
    assert.equal(phase.label, label)
    assert.ok(Math.abs(phase.d - separation) < 1e-10)
  }
  for (let t = 1; t < 500; t++) {
    const phase = eclipsePhase(t)
    assert.ok(phase.d < eclipsePhase(t-1).d)
    assert.equal(phase.d, eclipsePhase(1000-t).d)
    if (t !== 420) assert.equal(phase.label, t < 420 ? '偏食' : '全食')
  }
})

test('lunar dragging and the timeline agree over the full nonuniform transit', () => {
  const start = eclipsePhase(580)
  for (let t = 0; t <= 1000; t++) {
    const { d, dx, dy } = eclipsePhase(t)
    assert.equal(dragPhase(580, d*dx-start.d*start.dx, d*dy-start.d*start.dy), t)
  }
  assert.equal(dragPhase(500, 10, -10), 0)
  assert.equal(dragPhase(500, -10, 10), 1000)
})
