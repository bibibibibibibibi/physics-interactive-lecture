import type { StudyPrompt, WebQuiz } from '@/lib/weblec'
import { springReveals } from './links'
import text from './discussion.txt?raw'

// Each passage has one question. The illustrated classroom uses the current
// one, and the unpaced teaching edition can browse all of them for that page.
const byId = new Map(text.trim().split(/\r?\n/).map(s => {
  const [head,hint,answer] = s.split(' | ')
  if (!head || !hint || !answer) throw Error('Incomplete 9-1 question: '+s)
  return [head.slice(0,5), {question:head.slice(6), hint, answer}]
}))
const num = (i:number) => String(i+1).padStart(2,'0')
export const springPrompts = springReveals.map((row,i) => row.map((_,j): StudyPrompt => {
  const key=num(i)+'-'+num(j)
  const prompt=byId.get(key)
  if (!prompt) throw Error('Missing 9-1 question: '+key)
  return prompt
}))

// The instructor chooses when to open these, independently of the recording.
export const springChecks: Partial<Record<number,WebQuiz>> = {
  4: {
    "t": 0,
    "type": "choice",
    "q": "小球从右端静止释放。第一次经过原点时，速度和加速度如何？",
    "options": [
      "速度为零，加速度向左",
      "速度向左，加速度为零",
      "速度向左，加速度向右"
    ],
    "answer": 1,
    "feedbackPerOption": [
      "小球此时已经加速了一段时间。弹簧恢复原长，水平方向的合力已经为零。",
      "在平衡位置，弹簧恢复原长。速度仍向左，速率最大。",
      "弹力在越过原点后才向右。恰好经过原点时，弹力为零。"
    ]
  },
  12: {
    "t": 0,
    "type": "choice",
    "q": "从第一次到第九次心跳共用 6 s。相邻两次心跳的平均间隔是多少？",
    "options": [
      "6/9 s",
      "6/8 s",
      "8/6 s"
    ],
    "answer": 1,
    "feedbackPerOption": [
      "从第一到第二次只有一个间隔。九个时刻对应八个间隔。",
      "六秒钟包含八个间隔，平均每个间隔是 0.75 s。",
      "8/6 是每秒平均完成的周期数。它的倒数才是平均时间间隔。"
    ]
  },
  16: {
    "t": 0,
    "type": "choice",
    "q": "采用余弦形式且振幅、角频率都为正。从原点向左出发，初相位可以取哪个值？",
    "options": [
      "0",
      "−π/2",
      "π/2"
    ],
    "answer": 2,
    "feedbackPerOption": [
      "初相为零时，余弦为一。小球从右端出发。",
      "此时正弦为负，初速度为正，小球会向右走。",
      "余弦为零、正弦为正，速度表达式前的负号使初速度为负。"
    ]
  },
}
