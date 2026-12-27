import type { WebLec } from '@/lib/weblec'
import { illustratedBoard } from '../illustrated'
import { num } from '../teaching/figures/kit'
import { animated, controls, modelAt } from './scenes'
import { springReveals } from './links'
import { springPrompts } from './discussion'
import raw from './cards.txt?raw'
const cards = new Map(raw.trim().split(/\r?\n/).map(line=>{
  const [heading,body,...equation]=line.split('|')
  const key=heading.slice(0,5)
  const paragraphs=body.split(/\/(?=(?:[^$]*\$[^$]*\$)*[^$]*$)/g)
  return [key,{heading:heading.slice(6),paragraphs,equation:equation.join('|')}]
}))

const tabs = ['看同一位置的速度','改变三倍频分量的振幅','拖动小球，观察位移','比较速度和合力','比较力和位移',
  '从同一位置向两侧出发','沿曲线移动切线','同一时刻，三个物理量','只改变振幅','移动起点，比较两端状态',
  '试着改变振幅','改变每分钟的次数','比较振翅的快慢','沿圆周转动相位角','初速度反向会怎样？','把第一次过零当作起点']

function readout(i:number,v:number) {
  const d=modelAt(i)
  const text=['t','A₂/A₁','t','t','x','|φ|','t','t','A','起点 t','A','心跳','频率','Φ','v₀','t'][i]
  const unit=[' s','',' s',' s',' cm','°',' s','',' cm',' s',' cm',' 次/分',' Hz','°',' cm/s',' s'][i]
  return text+' = '+(d.format?.(v)??num(v,5))+unit
}

export function harmonicBoard(material: WebLec) {
  return illustratedBoard(material, {
    course: 'shm', title: '9-1　简谐振动', cards, steps: springReveals, questions: springPrompts,
    modelAt, animated, readout, labLabel: i => controls[i][1], labTitle: i => tabs[i],
  })
}
