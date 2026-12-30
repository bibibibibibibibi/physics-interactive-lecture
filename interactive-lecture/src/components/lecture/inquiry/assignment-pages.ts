import type { WebPage } from '@/lib/weblec'

// A discussion is still open for the class. A previous point-and-click
// edition included model answers under a number of these hotspots.
export const guided = new Set(['sp1/12','sp1/17','sp2/19','sp2/21','sp3/25','sp4/23',
  'sp5/22','sp5/23','sp6/22','sp7/23','sp8/22'])

// Match the conditions and hand-in arrangements of the spoken assignment.
// No chat transcript, account, upload or self-reported completion is needed
// to work through a reasoning task in this local edition.
const corrections:Record<string,[string,string][]> = {
  'sp4/23':[
    ['边界实验：波速不变，弦长减半，记录前三阶允许频率','回到第 15 页的边界模式实验。选两端固定，保持波速不变，将弦长从 1 m 调到 0.5 m。分别记录两种弦长下的前三阶允许频率。'],
    ['先写吉他按弦解释，再与AI助教完成不少于3轮逐步追问','先解释吉他按弦后为何升调，再请同学或助教追问边界条件'],
    ['整理假设、边界和结论；提交实验记录及约150字修订解释','整理假设、边界和实验记录，用约 150 字修订解释'],
    ['原课程平台：up.physxuanmin.cloud（提交至平台或教师）','原课程平台 up.physxuanmin.cloud　按教师安排提交'],
  ],
  'sp5/22':[
    ['探究：瑞利判据为何是约定？亮度差或噪声增强时怎样检验？\n先写自己的判断，到 up.physxuanmin.cloud 与 AI 至少对话3轮\nAI 只追问；卡住时可请求1次提示\n将3轮对话记录与最终判断提交到原平台（或交教师）',
      '瑞利判据为何是约定？亮度差增大或噪声增强时怎样检验？\n先独立判断，再与同学讨论，或自愿请 AI 助教分三轮追问。\n留下自己的判断、依据和修订理由。'],
  ],
  'sp7/23':[
    ['本地实验：比较临界温度上下的曲线与相变路径','第 8 页依次调到 θ = 0.90、1、1.10，比较等温线。再回第 10、15 页，在 θ = 0.90 时找共存平台和两段亚稳分支。'],
  ],
  'sp8/16':[
    ['个人判断 → AI只追问不少于3轮 → 小组提交完整推理链','先独立判断，再在组内核对单位与数量级'],
  ],
  'sp8/22':[
    ['结合干涉、衍射先写推理；向真实可用的平台或助教追问','结合干涉和衍射写出理由，向助教追问并核对依据'],
    ['AI只追问不少于3轮、不直接给答案；交讨论记录与约150字总结','用约 150 字整理自己的判断和关键追问，按教师安排提交'],
  ],
}

export function assignmentPage(id:string,page:WebPage):WebPage {
  const key=id+'/'+page.id
  const open=guided.has(key), edits=corrections[key]
  if(!open && !edits)return page
  const revise=(s:string)=>(edits??[]).reduce((text,[a,b])=>text.replace(a,b),s)
  const bullets=page.bullets.map(b=>({
    ...b,text:key==='sp5/22'?'怎样检查角度与物方长度？':revise(b.text),
    ...(open?{qa:[],hotspot:false}:{}),
  }))
  const elements=page.elements.map(e=>({
    ...e,
    ...(edits && e.paras?{paras:e.paras.map(p=>p.map(r=>({...r,t:revise(r.t)})))}:{}),
    ...(open?{qa:[],hotspot:false}:{}),
  }))
  return {...page,bullets,elements}
}
