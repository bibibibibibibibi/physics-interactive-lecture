// The portable edition is deliberately built from the reference course only.
// Never serialize a class object, a student response, or an entire reflection.
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const line = (title,text) => '<p><b>'+title+'</b>　'+escape(text)+'</p>'

export const handbookStyles = `<style>
*{box-sizing:border-box}
body{margin:0;color:#182741;background:#f4f7fa;line-height:1.72;font:16px/1.72 system-ui,'PingFang SC','Microsoft YaHei',sans-serif;overflow-wrap:anywhere}
main{max-width:920px;margin:0 auto}
article,nav,.cover{padding:clamp(18px,4vw,46px);margin:24px 12px;background:white;border-radius:18px}
h1,h2,h3{line-height:1.35;margin:10px 0}
h1{font-size:clamp(30px,5vw,52px);letter-spacing:-.04em}
h2{font-size:clamp(23px,3vw,32px)}
header,small{color:#486485;font-size:.9em}
header a{float:right}
header,b,strong,h3{color:#16468a}
a{color:#194f99;text-decoration:none}
a:hover{text-decoration:underline}
p{margin:9px 0;white-space:pre-line}
aside{margin:20px 0;padding:10px 20px;background:#eff6fc;border-left:3px solid #3873c3}
ol{list-style:none;padding:0}
li{display:grid;grid-template-columns:6em 1fr;border-bottom:1px solid #e1e9f0;padding:12px 0}
nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
section a{display:block;line-height:1.95}
section{border-top:1px solid #b7c8dd}
@media(max-width:620px){nav{grid-template-columns:1fr}li{display:block}strong{display:block}header a{display:block;float:none}}
@page{size:A4;margin:15mm}
@media print{
body{background:white;font:10.4pt/1.52 system-ui,sans-serif}
article,nav,.cover{margin:0;padding:0}
header a{display:none}
article,nav{break-before:page}nav{display:block;columns:2}
section,li,aside,p{break-inside:avoid}
section a{line-height:1.48}section{margin-bottom:8pt}h3{margin:4pt 0}h2{font-size:18pt}
li{padding:5px 0}aside{margin:10px 0;padding:4px 12px}
}
</style>`

export function handbook(course, plans, selected=[]) {
  const weeks=Array.from({length:16},(_,i)=>course.meetings.filter(m=>m.week===i+1))
  const index=weeks.map((week,i)=>'<section><h3>第 '+(i+1)+' 周</h3>'+
    week.map(m=>'<a href="#m'+m.week+'-'+m.number+'">'+m.number+'　'+escape(m.title)+'</a>').join('')+'</section>').join('')
  const used=new Set()
  const pages=course.meetings.map(m=>{
    const key=m.week+'-'+m.number
    const pack=plans[key]
    if (!pack || pack.lessonIds.join('|')!==m.lessonIds.join('|')) throw Error('参考课表与教案版本不一致，请刷新页面。')
    const advice=selected.filter(r=>m.lessonIds.includes(r.lessonId) && !used.has(r))
    advice.forEach(r=>used.add(r))
    return '<article id="m'+key+'"><header><a href="#directory">返回课表 ↑</a>第 '+m.week+' 周　/　第 '+m.number+' 次课　/　45 分钟</header>'+
      '<h2>'+escape(m.title)+'</h2><small>'+m.lessonIds.map(k=>escape(course.lessons[k].title)).join('　·　')+'</small>'+
      '<aside>'+line('本课目标',m.check.goal)+line('准备',pack.prep)+'</aside>'+
      '<ol>'+pack.timeline.map(([time,task])=>'<li><strong>'+escape(time)+'</strong><span>'+escape(task)+'</span></li>').join('')+'</ol>'+
      line('板书',pack.board)+line('误区与追问',pack.misconception)+line('无设备时',pack.fallback)+
      '<aside>'+line('离堂问题',m.check.question)+line('遇到困难时',m.check.help)+line('核对要点',m.check.answer)+'</aside>'+
      line('下次复测',pack.retest)+
      advice.map(r=>line('同行建议 · '+escape(course.lessons[r.lessonId].title),r.advice)).join('')+'</article>'
  }).join('')
  const extra=selected.filter(r=>!used.has(r) && Object.hasOwn(course.lessons,r.lessonId))
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'">
<title>大学物理 · 16 周教师手册 | 物含妙理</title>
${handbookStyles}</head><body><main>
<div class="cover"><header>物含妙理　/　教师用书　/　含参考答案</header>
<h1>大学物理<br>16 周教师手册</h1>
<p>每周 4 次课，每次 45 分钟，共 64 课时。手册使用参考课表，调课和考试周以本班安排为准。</p>
<aside><b>第一次接课</b><p>先看<a href="#m1-1">第一节课</a>。请学生画出位移箭头，再问为什么不能用沿路走过的长度代替位移。观察他们怎样画、怎样解释，再决定在哪一步多花两分钟。</p></aside>
<h3>课前</h3><p>在「学期课表」核对第一周周一与四次课次序。试做一次离堂题，准备板书和无设备方案。示范课可直接翻到<a href="#m5-2">电通量与高斯定理</a>或<a href="#m14-1">热力学第一定律</a>。</p>
<h3>课上</h3><p>让每人先做预测，写一句理由。意见分散时安排同伴讨论，再次独立判断。投影只放题目，结束后讲清依据。没有网络可用纸条收集两次判断。</p>
<h3>课后</h3><p>请学生先独立做离堂题，订正时说清哪一个条件改变了。按小节选题、合并为一次作业，设置发放与截止时间。批改时关注学生判断条件的理由。</p>
<h3>留给下一次课</h3><p>记录一个有代表性的困惑、一处教学调整和一道复测题。下次课先收理由，再对照记录。留给同事的建议应说明适用情境，去掉学生身份信息。</p>
<p><a href="#directory">打开 16 周课表 ↓</a>　可离线使用和打印</p></div>
<nav id="directory">${index}</nav>${pages}
${extra.length?'<article><h2>自主学习小节 · 同行建议</h2>'+extra.map(r=>line(escape(course.lessons[r.lessonId].title),r.advice)).join('')+'</article>':''}
</main></body></html>`
}
