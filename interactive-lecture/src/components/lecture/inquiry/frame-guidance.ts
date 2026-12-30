import { COURSE_BASE } from '@/lib/course'
import type { WebElement } from '@/lib/weblec'
import type { Page } from './pages'

// Photographs and given geometry are available for the opening prediction.
// A simulation with a visible result waits until the corresponding passage.
const given = new Set(['sp1/13','sp1/14','sp1/15','sp2/8','sp2/14','sp4/3','sp4/17','sp4/20','sp5/3','sp6/3'])
const defer:Record<string,number>={'sp4/18':2,'sp5/14':1,'sp7/10':1,'sp7/15':1}

export function visibleAt(page:Page,item:WebElement,step:number) {
  if(given.has(page.key) && item.type==='img' && item.step===1) return true
  return step>=Math.max(item.step,defer[page.key]??0)
}

// Use the same drawing in the reader as on the board. Never reveal a
// later annotation just because the student has enlarged the picture.
export function figureSrc(page:Page,item:WebElement,step:number) {
  const src=item.src??''
  return COURSE_BASE+(src.endsWith('.svg') && page.source.id>1 ?
    `inquiry/p${page.source.id}-${step}-${src}` : src)
}

import { thermalCorrections } from './thermal-guides'

// Give a reading task before the caption names the result. These figures are
// the original §4.6 programs. The classroom and projector use the same steps.
const questions:Record<number,string> = {
  3:'膨胀时阴影取正面积。外界功应取什么符号？',
  4:'横轴升高 1 K，纵轴增加多少？',
  5:'两份气体升温相同，哪一段能量只在定压时出现？',
  6:'先看路径的方向。哪条路径的体积不变？',
  7:'温度不变，体积加倍时压强怎样变化？',
  8:'从同一点膨胀，哪一条曲线的斜率绝对值更大？',
  9:'比较同一点的两条切线，斜率之比是多少？',
  10:'保持初态，改变多方指数会改变什么？',
  12:'直线延长后能否通过原点？',
  13:'压强沿指数曲线下降，怎样求曲线下的面积？',
  14:'哪条等温线刚好与路径接触？',
  15:'从 h 到 e，气体吸热还是放热？',
  17:'在 e 点可逆绝热线与膨胀路径怎样相交？',
  19:'同样的体积增量，截距会贡献哪一块面积？',
  20:'初末温差相同，两条路径的面积也相同吗？',
  21:'把入口压强当作常量，算出的功偏大还是偏小？',
  22:'先后过零的两条线各代表什么量？',
  23:'热量的局部变化率为零时，累计热量也为零吗？',
  24:'先看两条轴的单位。一格面积表示多少焦耳？',
  25:'比较三条线的斜率，能判断吸热与升温吗？',
  26:'从 h 到 e，怎样用三角形面积求热量？',
  27:'分界点两侧各取 0.1 L，两段热量各是什么符号？',
  28:'改变自由度，哪一个零点会移动？',
  29:'在什么位置，分界点的小偏差最容易放大？',
  30:'反向沿原路走，同一块面积对应的功怎样变号？',
}
const annotations: Record<number,[RegExp,number][]> = {
  3:[[/对外功/,1]],5:[[/12\.47/,1],[/8\.31/,2],[/Q =/,3]],
  14:[[/最高/,2]],19:[[/b ΔV/,2]],21:[[/94\.8/,2]],
  23:[[/截止/,2],[/4\.27/,3]],24:[[/格 ×/,2]],26:[[/25 J/,3]],
  27:[[/1 J/,2]],29:[[/2\.4, 2/,2]],30:[[/43\.75/,2]],
}

export function fixedFigure(key:string) {
  return key.startsWith('td-c04-s06/') && !!questions[Number(key.split('/')[1])]
}
export function annotateFigure(doc:Document,key:string,step:number,final:number){
  if(!fixedFigure(key))return
  const n=Number(key.split('/')[1])
  const caption=doc.querySelector<HTMLElement>('.caption')
  if(!caption)return
  caption.dataset.explanation??=caption.textContent||''
  const text=step<final?questions[n]:caption.dataset.explanation
  if(caption.textContent!==text)caption.textContent=text
  for(const el of doc.querySelectorAll<SVGTextElement>('svg text')){
    const stop=annotations[n]?.find(([pattern])=>pattern.test(el.textContent??''))?.[1]??0
    el.style.visibility=step<stop?'hidden':''
  }
}

export function stationNotes(doc:Document,key:string){
  const direction=thermalCorrections[key]
  if(!direction)return
  function apply(){
    for(const name of ['experiment-task','lab-summary']){
      const el=doc.getElementById(name)
      if(el && el.textContent!==direction)el.textContent=direction
    }
  }
  apply()
  // Three.js can finish importing the instrument after iframe.onload. Its
  // one-time setup also populates the instructions. Recheck when it is ready.
  const view=doc.querySelector('[data-lab-viewport]')
  if(view && !view.hasAttribute('data-experiment-ready')){
    const observer=new MutationObserver(()=>{
      if(view.hasAttribute('data-experiment-ready')){
        observer.disconnect()
        apply()
      }
    })
    observer.observe(view,{attributes:true,attributeFilter:['data-experiment-ready']})
    doc.defaultView?.addEventListener('pagehide',()=>observer.disconnect(),{once:true})
  }
}

// Mirror the instrument's selected reading in the portrait thumbnail. Use
// the actual instrument display so manual changes and units stay consistent.
export function mirrorReading(doc:Document,target:HTMLElement,key:string) {
  const piston=key==='td-c04-s06/16'
  const ids=piston?['u','w','q']:['scene-reading-label','scene-reading-value']
  const nodes=ids.map(name=>doc.getElementById(name))
  if(nodes.some(node=>!node))return
  const read=()=>{
    const values=nodes.map(n=>n?.textContent?.trim()??'')
    const label=values.every(Boolean)?(piston?values.map((t,i)=>['ΔU','W','Q'][i]+' '+t).join('　'):values.join('　')):''
    if(target.textContent!==label)target.textContent=label
  }
  read()
  const observer=new MutationObserver(read)
  nodes.forEach(n=>observer.observe(n!,{childList:true,subtree:true,characterData:true}))
  doc.defaultView?.addEventListener('pagehide',()=>observer.disconnect(),{once:true})
}
