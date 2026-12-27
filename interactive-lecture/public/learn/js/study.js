import { e, p, note, block, fold, buttons, link, getLocal, params, keyOf, classroom, classURL, planFor, studyURL, withStudy } from './study-core.js';
import { attempt } from './study-attempt.js';
import { comparison } from './study-models.js';
import { physicsGuide } from './physics-guide.js';
import { livePoll } from './class-poll.js';
import { notebook, notebookUrl, noteEditor } from './notebook.js';
import { instructorPlan } from './instructor.js';

const root = document.getElementById('study');
const title = name => e('h2',null,name);
const kicker = name => block('kicker',name);
const label = m => '第 ' + m.week + ' 周 · 第 ' + m.number + ' 次课';
const chapterOrder = (a,b) => a[1].sec.localeCompare(b[1].sec,'en',{numeric:true});
const guide = (id, name, ...children) => e('section',{id},title(name),children);
const solid = (name,href) => link(name,href,'primary');
const action = (name,href) => link(name,href,'action');

function accountLine(ctx) {
  if (ctx.offline) return note('班级服务暂不可用。可继续自学，重新连接后再分享。');
  if (!ctx.user) return null;
  if (!ctx.classes.length) return note('尚未加入班级，可使用参考课表自学。');
  if (ctx.classes.length === 1 && ctx.selected) return note(ctx.selected.name);
  const picker = e('select',{'aria-label':'切换班级',onchange:event=>{
    const url = new URL(location.href);
    url.searchParams.set('class', event.target.value);
    location.assign(url);
  }}, !ctx.selected && e('option',{value:'',disabled:'',selected:''},'请选择班级'),
    ctx.classes.map(c => e('option',{value:c.id,selected:c.id===ctx.selected?.id ? '' : null},c.name)));
  return block('buttons',picker);
}

function calendar(ctx, plan, meetings, week) {
  const lectures = Object.entries(plan.lessons).sort(chapterOrder);
  const ids = new Set(meetings.flatMap(m => m.lessonIds));
  const extra = lectures.filter(([id,lesson]) => !ids.has(id) && lesson.seconds);
  const reading = lectures.filter(([,lesson])=>lesson.check);
  const slot = meetings.filter(m => m.week === week);
  const returns = meetings.filter(m=>m.week === week-1 && m.recall);
  const available = (items) => block('resources', items.map(([id,l]) => link(l.title, studyURL(ctx,id))));
  const selector = e('nav',{class:'weeks','aria-label':'教学周'},Array.from({length:16},(_,i)=>{
    const a = link(String(i+1),studyURL(ctx,null,null,i+1));
    a.setAttribute('aria-label','第 '+(i+1)+' 周');
    if (week===i+1) a.setAttribute('aria-current','page');
    return a;
  }));
  const preview = ctx.teacher && params.get('preview') === '1';
  return block('content calendar',
    block('mast',kicker(preview ? '教师预览 · 草稿' : meetings[0].custom ? '班级课表' : '参考课表 · 16 周'),
      e('h1',null,'第 ',String(week),' 周',ctx.schedule?.currentWeek===week && e('small',null,'本周')),
      accountLine(ctx),buttons(ctx.user && action(ctx.teacher?'管理课表':'本班课表',classURL(ctx,{view:'semester',week})),
        ctx.user && action(ctx.teacher?'作业管理':'我的作业',classURL(ctx,{view:'assignments'})),
        ctx.selected && !ctx.teacher && action('我的复习本',notebookUrl(ctx.selected.id)))),
    ctx.selected && !ctx.teacher && livePoll(ctx),
    selector,block('week-grid', slot.map(m => {
      const lessons = m.lessonIds.filter(id=>Object.hasOwn(plan.lessons,id));
      const checked = m.custom ? ctx.checks.filter(c=>c.meetingKey===keyOf(m) && lessons.includes(c.lessonId)) : [];
      return block('meeting',kicker('第 '+m.number+' 次课  /  45 分钟'),title(m.title),
        p(m.check?.goal || m.activity), checked.length > 0 && note('已反馈 '+checked.length+' 节 · 还需练习 '+checked.filter(c=>c.assessment==='retry').length+' 节'),
        block('resources',lessons.map(id=>link(plan.lessons[id].title+'  →', studyURL(ctx,id,m)))),
        !lessons.length && note('本次按教师安排进行。'));
    })),
    returns.length > 0 && guide('last-week','上周的变式复测',block('resources',returns.map(m=>{
      const record = ctx.checks.find(c => c.meetingKey === keyOf(m) && m.lessonIds.includes(c.lessonId));
      return link(m.title + (record?.followup ? ' · 已反馈' : ' →'),
        studyURL(ctx,record?.lessonId || m.lessonIds[0],m)+'#recall');
    }))),
    guide('extras','自主学习',note('可按兴趣补充，具体范围以本班安排为准。'),
      fold('其他课堂 · '+extra.length+' 节',available(extra)),fold('专题阅读 · '+reading.length+' 节',available(reading))));
}

function labPanel(labs, ctx, id, meeting) {
  if (!labs.length) return null;
  return guide('lab','实验探究', comparison(id), labs.map(lab => {
    const labId = new URL(lab.url,location.origin).searchParams.get('lab');
    const data = labId && getLocal('gewu:lab-observations:v1:'+labId);
    const records = Array.isArray(data?.records) ? data.records.filter(record=>Array.isArray(record?.rows)).slice(-6).reverse() : [];
    function pick(record, button) {
      const text = document.getElementById('explanation');
      const rows = record.rows.filter(row=>row.primary || row.key?.startsWith('reading:')).slice(0,6);
      const line = lab.title + ' #' + record.number + '　' +
        (rows.length ? rows : record.rows.slice(0,3)).map(row=>row.label+' '+row.value).join('，');
      if (text.value.includes(line)) { button.textContent = '已在推理框中'; return; }
      if (text.value.length+line.length+2>text.maxLength) { button.textContent='推理框已满，请手动摘录'; return; }
      text.value += (text.value ? '\n' : '') + line + '\n';
      text.dispatchEvent(new Event('input'));
      button.textContent = '已加入推理框，尚未分享';
    }
    return block('instrument',e('h3',null,lab.title),p(lab.task),
      buttons(solid('进入实验',withStudy(lab.url,ctx,id,meeting))),
      labId && note('在实验「数据」面板记录读数，可对照本标签页最近六组数据。选择两组加入推理框，照片留在本机。'),
      records.map(record => fold('读数 '+record.number+' · '+(record.rows.find(row=>row.primary)?.value || '查看记录'),
        e('dl',{class:'measurements'},record.rows.map(row=>block('',e('dt',null,row.label), e('dd',null,row.value)))),
        e('button',{type:'button',onclick:event=>pick(record,event.currentTarget)},'将本组读数加入推理框'))));
  }));
}

function teacherGuide(ctx, meeting, id, lessons, card) {
  if (!ctx.teacher) return null;
  return guide('teaching','备课与复测',instructorPlan(ctx,meeting,id,lessons,card));
}

function lessonPage(ctx, plan, meetings, id, m, card, reasoning) {
  const lesson = plan.lessons[id];
  const check = m?.check ?? lesson.check ?? lesson.independent;
  if (!card && !lesson.check) throw Error('暂时无法载入小节练习。');
  const {prediction,exit,recall} = attempt(ctx,id,m,card,check);
  const ex = card?.example;
  const labs = plan.labs[lesson.sec] ?? [];
  const otherSlots = meetings.filter(slot => slot.lessonIds.includes(id));
  const related = m?.lessonIds.filter(k=>Object.hasOwn(plan.lessons,k)) || [];
  const nextLesson = related[related.indexOf(id)+1];
  const next = nextLesson ? m : m && meetings.slice(meetings.indexOf(m)+1).find(slot=>slot.lessonIds.some(k=>Object.hasOwn(plan.lessons,k)));
  const nextId = nextLesson || next?.lessonIds.find(k=>Object.hasOwn(plan.lessons,k));
  document.title = lesson.title+' · 学习导引 · 物含妙理';
  const missed = params.has('meeting') && (!m || keyOf(m)!==params.get('week')+'-'+params.get('meeting'));
  const length = lesson.edition === 'live'
    ? Math.floor(lesson.seconds/60)+' 分 '+String(lesson.seconds%60).padStart(2,'0')+' 秒'
    : Math.ceil(lesson.seconds/60)+' 分钟';
  const book = withStudy(lesson.book,ctx,id,m);
  const available = [...(ctx.data?.startableSections ?? []),...(ctx.data?.topics ?? [])].some(t=>t.section===lesson.sec);
  const graded = !id.startsWith('book-');
  const self = m?.custom && ctx.teacher && params.get('preview')==='1' ? '教师预览' : m?.custom ? '班级课表' : m ? '参考课表' : '自主学习';
  const anchors = [[prediction,'predict','先做预测'],[labs.length,'lab','实验探究'],[reasoning,'reasoning','物理推导'],[ex,'example','例题'],[true,'check','独立自测'],[recall,'recall','变式复测'],[ctx.teacher,'teaching','备课与复测']];
  return block('content',
    block('mast',kicker(self + (m?'   /   '+label(m):'')),e('h1',null,lesson.title),accountLine(ctx),
      missed && note('原课时已变更，已按当前课表打开这节课。请确认上方课次。'),
      m && e('div',{class:'context'},m.title, ' · 45 分钟'),
      ctx.teacher && card && block('teacher-tools',solid('打开备课案','#teaching'),
        e('button',{type:'button',onclick:event=>{
          const active=root.classList.toggle('preview-lesson');
          event.currentTarget.textContent=active?'返回教师视角':'预览学生导学';
          event.currentTarget.setAttribute('aria-pressed',String(active));
        }},'预览学生导学'),e('span',{class:'preview-caption'},'仅预览学习内容，保留教师账号，不提交作答。')),
      related.length>1 && block('tabs',related.map(k=>k===id ? e('strong',{'aria-current':'page'},plan.lessons[k].title) :
        link(plan.lessons[k].title,studyURL(ctx,k,m)))),
      otherSlots.length>1 && fold('本节共出现 '+otherSlots.length+' 次，切换课时',block('resources',
        otherSlots.map(slot=>link(label(slot)+' · '+slot.title,studyURL(ctx,id,slot)))))),
    block('layout',
      e('aside',{id:'resources'},title('学习资料'),buttons(
        card && solid('交互课堂 · '+length,withStudy('/?course='+encodeURIComponent(id)+'&resume=1',ctx,id,m)),
        action('教材 §'+lesson.sec,book)),
        e('nav',{'aria-label':'本节内容'},anchors.map(([show,key,name])=>show ? link(name,'#'+key) : null)),
        ctx.user && link(ctx.teacher?'管理课表':'我的作业',classURL(ctx,{view:ctx.teacher?'semester':'assignments',...(m && ctx.teacher && {week:m.week})}))),
      block('steps',
        card && ctx.selected && livePoll(ctx,id,m),
        block('aim',kicker('学完这一节，你能'),title(card?.goal || check.goal),card && note('先修  ·  '+card.prerequisite),
          card && note(link('看重点 · 第 '+card.page+' 页（约 '+lesson.focusSeconds+' 秒）',
            withStudy('/?course='+encodeURIComponent(id)+'&focus=1',ctx,id,m)), '　完整录播供课后回看。')),
        prediction && guide('predict','先做预测', prediction),
        labPanel(labs,ctx,id,m),
        reasoning && guide('reasoning','物理推导',reasoning),
        ex && guide('example','例题',e('h3',null,ex.problem),e('ol',null,ex.steps.map(step=>e('li',null,step))),
          block('takeaway',ex.conclusion),m?.extra && fold(m.extra[0],m.extra.slice(1).map(item=>p(item)))),
        guide('check',m?.check ? '课时自测' : '独立自测',
          m?.check && related.length>1 && note('本次课的各小节共用这道自测。预测和反馈按小节分别记录。'),exit),
        recall && guide('recall','变式复测',recall),
        ctx.selected && !ctx.teacher && card && guide('personal','复习记录',noteEditor(ctx,id),link('我的复习本',notebookUrl(ctx.selected.id))),
        graded && teacherGuide(ctx,m,id,plan.lessons,card),
        guide('follow','下一步',buttons(
          !ctx.teacher && graded && action('查看本节作业',classURL(ctx,{lesson:id})),
          !ctx.teacher && graded && available && action('本节讨论',classURL(ctx,{lesson:id,view:'discussion'})),
          !graded && action('回到教材',book)),
          !ctx.teacher && graded && note('作业由教师按批次和时间发放，导学自测不计入作业。'),
          nextId ? link((nextLesson?'同一课时 · ':'下一课时 · ')+plan.lessons[nextId].title+' →',studyURL(ctx,nextId,next),'next')
            : link('返回学习计划 →',studyURL(ctx,null,null,m?.week),'next')))));
}

async function read(path) {
  const r = await fetch(path,{cache:'no-cache'});
  if (!r.ok) throw Error('导学资源不可用');
  return r.json();
}
async function start() {
  const [plan,cards,ctx] = await Promise.all([read('./study-plan.json'), read('./lesson-cards.json'), classroom()]);
  const meetings = planFor(plan,ctx);
  const id = params.get('lesson');
  const preferred = Number(params.get('week')) || ctx.schedule?.currentWeek || 1;
  const week = Number.isInteger(preferred) && preferred>=1 && preferred<=16 ? preferred : 1;
  const matching = meetings.filter(m=>m.lessonIds.includes(id));
  const m = matching.find(slot=>slot.week===week && slot.number===Number(params.get('meeting')))
    ?? matching.find(slot=>slot.week===week) ?? matching[0];
  document.getElementById('schedule').href = studyURL(ctx,null,null,m?.week ?? week);
  const reasoning = id && Object.hasOwn(cards,id) && await physicsGuide(id,page =>
    link('回看课件第 '+page+' 页 →',withStudy('/?course='+encodeURIComponent(id)+'&derive='+page,ctx,id,m))
  ).catch(()=>note('推导暂时无法加载。',link('重试',location.href)));
  root.replaceChildren(params.has('notebook') ? await notebook(ctx,plan,meetings,cards,accountLine(ctx))
    : id && Object.hasOwn(plan.lessons,id) ? lessonPage(ctx, plan, meetings, id, m, cards[id], reasoning)
    : calendar(ctx,plan,meetings,week));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  // A restored document must never display a previous student's answers.
  addEventListener('pageshow',event=>{ if (event.persisted) location.reload(); });
  document.addEventListener('visibilitychange',async()=>{
    if (document.hidden) return;
    try {
      const {user} = await (await fetch('/api/classroom/session',{cache:'no-store'})).json();
      if (user?.id !== ctx.sessionId || Boolean(user && !user.mustChangePassword) !== Boolean(ctx.user)) location.reload();
    } catch { /* A disconnected tab can still practise locally. */ }
  });
}
start().catch(error=>{
  console.error(error);
  root.replaceChildren(block('content', title('导学暂时无法加载'),buttons(action('重试',location.href),link('课程目录','/?menu=physics#catalog'))));
});
