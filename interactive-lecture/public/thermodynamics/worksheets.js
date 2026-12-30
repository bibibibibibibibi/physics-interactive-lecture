// A short comparison table leaves room for handwritten measurements.
// Each entry is [illustration heading within the unit (null = piston preview), three column headings].
const compare = [
  [['两支温度计都停在四十度','测温位置','棒 A 的预言','棒 B 的预言'],['例题　锁住和放开活塞','边界或约束','允许的交换','平衡条件'],['温度稳定的导热棒','探头位置 / m','上棒温度 / ℃','下棒温度 / ℃']],
  [['实验　两支表在哪一点差得最多','参考温度 / ℃','表 A / ℃','表 B / ℃'],['推导　把体积变化拆成两项','固定量','两次读数','差商及单位'],['显微镜里的曲折轨迹','记录时长','平均位移','均方位移']],
  [['谁能在这一小段时间到达墙面','方向模型','碰壁通量','压强'],['例题　同温氦气和氮气','分子种类','方均根速率比','动能比'],['分子间的吸引和排斥','分子间距','势能斜率符号','力的方向']],
  [['定容加热的实验','气体与温升','电热输入 / J','气体净吸热 / J'],['实验　逐次减小负载阶跃','级数 N','膨胀输出 / J','压回输入 / J'],['实验　从两条线反求摩擦力','速率 / (m/s)','负载压差 / kPa','往返耗散 / J']],
  [['实验　先校准外压和位移','位移 / cm','体积增量 / L','外界功 / J'],['实验　只改变升压的位置','升压体积 / L','外界功 / J','吸热量 / J'],['实验　用电功替换部分热量','电功 / J','吸热量 / J','内能增量 / J']],
  [['实验　用末温反算吸引参数','空室与模型','压力比','温度变化 / K'],['实验　同一气体的五种过程','给定过程','末温 / K','外界功 / J'],['例 3　吸热与放热的分界点','体积 / L','压强 / kPa','温度趋势与热量符号']],
  [['实验　改变工质的自由度','工质与总吸热','净输出 / J','效率'],['实验　让飞轮走一圈再停下','方向与膨胀比','吸热、放热 / J','净输出 / J'],['用一个连续模型找到反转点','背压 / bar','末温 / K','局部斜率符号']],
  [['实验　把驱动轴上的功调到零','驱动功 / J','热源与冷源增量 / J','净功 / J'],['实验　把假想效率调过可逆值','申报效率','冷源增量 / J','剩余功 / J'],['实验　用一只电表比较两个房间','输入功率 / kW','制冷与供热系数','两室熵变率 / (W/K)']],
  [['实验　同一只气缸的两张图','路径或分段','热与功 / J','熵变 / (J/K)'],['实验　先拔隔板再看仪表','过程与边界','两部分熵变 / (J/K)','总熵变 / (J/K)'],['实验　从两块热表查出制动功','负载条件','制动回热 / J','负载功与损失 / J']],
  [],
  [['把观测区从半箱改到任意位置','体积与配对方式','平均粒子数','相对涨落'],['给高尔顿板逐排填数','投球总数','四号槽频率','频率标准误'],['实验　把四枚棋子的照片逐张归档','左侧枚数与样本量','配置数或抽中次数','概率或频率']],
  [['先辨认速度选择器的两道缝','测试速率 / (m/s)','飞行时间 / ms','转角与通过判定'],['麦克斯韦速率曲线','温度与质量','峰值位置','平均与方均根速率'],['只考察选定速率区间','窗宽与温度','落入概率','条件平均速率']],
  [['实验　同一批点切成薄片和球壳','取样区域与宽度','理论概率','样本占比'],['斜着飞来的分子','方向分布','通量系数','压强系数'],['小孔泻流中的分子束','速率范围 / (m/s)','气室占比','分子束占比']],
  [['一层空气的受力','高度差 / km','密度比','反算标高 / km'],['等体积与等厚圆环的取样差别','半径比及其平方','密度比','对数密度比'],['汇报前检验　是不是同一种抽样','抽样对象','分子权重','归一化分母']],
  [['实验　跟踪第一批邻居','观察时间 / s','平均居留时间 / s','留存比例'],['实验　换界面还是换半径','曲面种类','半径和界面数','附加压强 / Pa'],['实验　让弯月面翻转','半径和接触角','预判方向','测得高度']],
  [['实验　把两块板调到露点两侧','空气露点 / ℃','板面温度 / ℃','凝露预测与观察'],['实验　活塞移动时哪一个点没动','共存端点','平均摩尔体积','气相分数'],['实验　改变熔化时的体积差','熔化时体积差','增压 / MPa','熔点变化 / K']],
]
// Avoid separating a measured value from its unit on a narrow line.
// Only modify plain text nodes, leaving the TeX source untouched.
export const keepUnits = text => text.replace(
  /(\d) (?=(?:℃|°[CF]|[fpnumμckMG]?(?:mol|Pa|Hz|bar|atm|mmHg|m|g|s|L|J|W|N|K|V|Ω|T|A))(?![a-zA-Z]))/g, '$1\u00a0')
export function paceText({explain,board,activity,talk,check,review},reportFirst=false) {
  return [reportFirst&&talk&&'汇报 '+talk, '讲解 '+explain, '板演 '+board, '实验或讨论 '+activity, review&&'均分证明 '+review, !reportFirst&&talk&&'汇报 '+talk, '独立练习 '+check].filter(Boolean).join('　·　')+' 分钟'
}
export function worksheet(week,p,l,inline,study=false) {
  const [heading,...columns]=study?[p.figure,...p.columns]:compare[week-1][p.number-7]
  const page=heading?l.pages.findIndex(row=>row[0]===heading)+2:0
  if(heading && !l.figures[page-2])throw Error('讲义插图未找到 '+l.id+' '+heading)
  const src=page?'/weblec/'+l.id+'/'+l.figures[page-2]:'/labs/previews/td-c04-s06.webp'
  const caption=page?l.pages[page-2][0]:'沿直线路径移动活塞'
  const body='<tr><td></td><td></td><td></td></tr>'
  return `<article class="work-sheet">
    <div class="sheet-top"><b>物含妙理　/　热力学</b><span>${study?'第三章　·　自学第 '+p.group.number+' 组':'第 '+week+' 周　·　第 '+p.number+' 节'}</span><span>姓名　________________</span></div>
    <h2>${inline(p.focus)}</h2>
    <div class="sheet-source">${inline(l.title)}　 /　 ${study?'实验第 '+p.illustration+' 页　/　原课件 '+l.range+' 页':'课件第 '+p.first+'–'+p.last+' 页'}${p.recap?'　/　§2.7 第 '+p.recap.first+'–'+p.recap.last+' 页':''}</div>
    <div class="sheet-case"><div><h3>观察与讨论</h3><p>${inline(p.activity)}</p></div><img alt="${inline(caption)}" src="${src}"></div>
    <table><thead><tr>${columns.map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${body+body+body}</tbody></table>
    <div class="sheet-task"><h3>板书推演<span>第 ${p.board.page} 页</span></h3><p>${inline(p.board.problem)}</p></div>
    <div class="sheet-space"></div>
    <div class="sheet-task"><h3>独立练习</h3><p>${inline(p.question)}</p></div>
    <div class="sheet-space sheet-response" data-sheet="${study?l.id:p.number}"></div>
    <div class="sheet-footer">核对　　□ 已写出约束条件　　 □ 量纲和正负号一致　　 □ 能用一句话解释结果</div>
  </article>`
}

// Use exactly the same examples, conditions and physical checks as the
// presenter. Links are kept off the A4 page when printing on paper.
export function proofSheet(l,d,index,total,{inline,link,slides,reading,anchor}) {
  const {page,setup,problem,steps,conclusion,check}=d
  const heading=l.pages[page-2][0]
  const image=l.figures[page-2]
  return `<article id="${anchor??('work-'+l.u+'-'+page)}" class="work-sheet proof-sheet">
    <div class="sheet-top"><b>热力学　/　第${'一二三四五六'[l.c-1]}章　逐步推导</b><span>${inline(l.title)}　·　第 ${page} 页</span><span>${index+1} / ${total}</span></div>
    <h2>${inline(problem)}</h2>
    <div class="sheet-source">${inline(heading)}　/　原课件 ${l.range} 页</div>
    <div class="${image?'sheet-case':'proof-context'}">
      <div><h3>物理条件</h3><p>${inline(setup)}</p></div>
      ${image?`<img alt="${inline(heading)}示意图" src="/weblec/${l.id}/${image}">`:''}
    </div>
    <ol>${steps.map(step=>'<li>'+inline(step)+'</li>').join('')}</ol>
    <div class="proof-result"><h3>结论</h3><p>${inline(conclusion)}</p></div>
    <div class="proof-verify"><h3>核对结果</h3><p>${inline(check)}</p></div>
    <div class="proof-notes"><div class="sheet-source">复算与批注　　${inline(l.reference.replace(/^中 /,'《热学》').replace('。S ','。Schroeder '))}</div></div>
    <div class="actions">${link(reading(l.id,page)+'#proof-'+page,'课本第 '+page+' 页') }
      ${link(slides(l,page,''),'放映推导') }${link('#course','回到讲义目录 ↑')}</div>
  </article>`
}
