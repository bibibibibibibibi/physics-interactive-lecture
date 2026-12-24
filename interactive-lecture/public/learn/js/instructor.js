import { api, block, buttons, classURL, e, fold, keyOf, link, note, p, studyURL } from './study-core.js';
import { pollResults } from './class-poll.js';
import { handbook } from './handbook.js';

const heading = t => e('h3',null,t);
const button = (label,fn,cls='secondary') => e('button',{class:cls,type:'button',onclick:fn},label);
const when = key => key ? '第 '+key.split('-')[0]+' 周 · 第 '+key.split('-')[1]+' 次' : '自主学习';
const empty = t=>e('p',{class:'muted'},t);
const pathFor = item=>'/learn/study.html?'+new URLSearchParams({lesson:item.lessonId,
  ...(item.meetingKey && {week:item.meetingKey.split('-')[0],meeting:item.meetingKey.split('-')[1]})});

// Only the instructor can fetch these materials. A moved lesson follows its full
// ordered set of sections. A novel combination never borrows a mismatched script.
export function selectPlan(plans, meeting) {
  if (!meeting?.lessonIds?.length) return null;
  const matches = item=>item?.lessonIds.join('|')===meeting.lessonIds.join('|');
  const local = plans[keyOf(meeting)];
  return matches(local) ? local : Object.values(plans).find(matches);
}

export function handoff(path,records) {
  const choices=records.filter(v=>v.advice && v.outcome).map(v=>({
    lessonId:v.lessonId, advice:v.advice, title:v.title, check:e('input',{type:'checkbox'}),
  }));
  const status=e('span',{role:'status',class:'note'});
  const save=button('下载教师手册', async ()=>{
    save.disabled=true;
    status.textContent='正在整理 64 课时…';
    try {
      const selected=choices.filter(v=>v.check.checked).map(({lessonId,advice})=>({lessonId,advice}));
      const [{plans},course]=await Promise.all([api(path+'/teaching-plans'),
        fetch('/learn/study-plan.json',{cache:'no-cache'}).then(r=>r.json())]);
      if(!save.isConnected) return;
      const file=new Blob([handbook(course,plans,selected)],{type:'text/html;charset=utf-8'});
      const url=URL.createObjectURL(file);
      const a=e('a',{href:url,download:'university-physics-teaching-handbook.html'});
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent='已生成离线手册，附 '+selected.length+' 条建议。';
    } catch(error){status.textContent=error.message;}
    finally {save.disabled=false;}
  });
  return fold('16 周教师手册 · 离线与交接',block('handbook-export',
    note('含参考课表、64 份教案和答案。使用参考进度，不带班级资料、成绩或学生原文。'),
    choices.length>0 && note('可勾选本班已复测的教学建议。交接前请逐条检查，去除个人信息。'),
    choices.map(v=>e('label',null,v.check, e('span',null,e('strong',null,v.title),'　',v.advice))),
    buttons(save,status)));
}

function teachingClock(timeline) {
  const rows=timeline.map(([minute,text])=>e('li',null,e('strong',null,minute),p(text)));
  const elapsed=e('output',{'aria-label':'授课计时'},'00:00');
  const start=button('开始计时',toggle,'primary');
  let last,spent=0,timer;
  function paint() {
    if (!elapsed.isConnected) {clearInterval(timer);return;}
    const sec=Math.floor((spent+(last!=null?Date.now()-last:0))/1000);
    elapsed.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
    rows.forEach((row,i)=>{
      const [from,to]=timeline[i][0].match(/\d+/g).map(Number);
      row.classList.toggle('teaching-now',sec>=from*60 && sec<to*60);
    });
    if(sec>=2700 && last!=null) toggle();
  }
  function toggle() {
    if(last!=null) {
      spent+=Date.now()-last;
      last=null; clearInterval(timer);
      start.textContent='继续计时';
      if(spent>=2700000) {start.textContent='本课结束';start.disabled=true;}
    } else {
      last=Date.now();start.textContent='暂停';timer=setInterval(paint,500);paint();
    }
  }
  const reset=button('重置',()=>{
    clearInterval(timer);last=null;spent=0;start.disabled=false;start.textContent='开始计时';
    elapsed.textContent='00:00';rows.forEach(row=>row.classList.remove('teaching-now'));
  });
  return block('teaching-clock',buttons(elapsed,start,reset,button('打印备课案',()=>window.print())),
    e('ol',{class:'timeline'},rows));
}

function evidence(label,v) {
  const a=v.assignment;
  return block('snapshot',e('strong',null,label),
    p('导学反馈 '+v.participants+' / '+v.studentCount+' 人 · 未反馈 '+v.noResponse+' 人'),
    p('首选正确 '+v.firstCorrect+' 人 · 最近答对 '+v.correct+' 人 · 改对 '+v.corrected+' 人'),
    p('复测自评 '+v.followups+' 人 · 能独立解释 '+v.followupIndependent+' 人 · 还需练习 '+v.followupRetry+' 人'),
    a ? p('第 '+a.batchNumber+' 次作业 · 已交 '+a.submitted+' · 已批 '+a.graded+(a.averagePercent==null?'':' · 本节平均得分率 '+a.averagePercent+'%')) : empty('暂无已发放的关联作业'));
}

export function reflectionForm(path, target, existing=null) {
  const fields=[
    ['misconception','学生困惑','哪一步推理失效了？'],
    ['adjustment','教学调整','准备更换哪个例子或实验条件？'],
    ['followupPlan','复测计划','下次怎样用不同情境检验同一概念？'],
    ['outcome','复测结果（课后补充）','比较学生给出的理由，也记录仍有疑问的地方。'],
    ['advice','下次教学建议（可选）','写给下学期的自己，请勿填写学生身份信息。'],
  ];
  const frame=block('reflection-body');
  let saved=existing;
  const title=target.title+' · '+when(target.meetingKey);
  const summary=e('summary',null,existing ? title+' · '+(saved.outcome?'已复测':'待复测') : '记录教学调整');
  function draw(message) {
    const msg=e('p',{class:'note',role:'status'},message);
    const controls=fields.map(([name,label,placeholder],i)=>e('label',null,label,
      e('textarea',{rows:2,name,maxlength:1200,placeholder,...(i<3 && {required:''})},saved?.[name] ?? target[name] ?? '')));
    const submit=e('button',{type:'submit',class:'primary'},saved?'更新复盘':'保存教学调整');
    const form=e('form',{class:'review-form'},controls,
      note('保存时记录本课次统计。复测结果和下次建议都填写后，你在其他班备课时能看到这条建议。'),
      buttons(submit),msg);
    form.onsubmit=async ev=>{
      ev.preventDefault();
      if(submit.disabled) return;
      const payload=Object.fromEntries(new FormData(form));
      const nodes=[submit,...form.querySelectorAll('textarea')];
      nodes.forEach(n=>n.disabled=true);
      try {
        const response=await api(path+'/reflections'+(saved?'/'+saved.id:''),
          {...payload,lessonId:target.lessonId,meetingKey:target.meetingKey??null,questionKey:target.questionKey,expectedRevision:saved?.revision},
          saved?'PUT':'POST');
        saved=response.reflection;
        summary.textContent=title+' · '+(saved.outcome?'已复测':'待复测');
        draw('已保存。可在学情分析的「教学调整」中继续复盘。');
      } catch(err) {msg.textContent=err.message;nodes.forEach(n=>n.disabled=false);}
    };
    frame.replaceChildren(heading(title),...(saved ? [block('snapshots',evidence('记录时',saved.before),evidence('目前',saved.current)),
      note('这是两次汇总，反馈人数可能变化。自评与正式作业分开看。')] : []),form);
  }
  draw('');
  return e('details',{class:'teaching-reflection'},summary,frame);
}

export function instructorPlan(ctx,meeting,id,lessons,card) {
  const content=block('instructor-plan');
  const label=meeting?meeting.title:lessons[id].title;
  const preview=ctx.teacher && new URLSearchParams(location.search).get('preview')==='1';
  const status=note('正在读取备课案…');
  const links=buttons(link('查看导学反馈',classURL(ctx,{view:'analytics'})+'#study-analysis','action'),
    link('本节作业',classURL(ctx,{lesson:id}),'action'), meeting && link('按周选题',classURL(ctx,{view:'publish',week:meeting.week}),'action'));
  const parent=block('teaching-pack',heading(label),status,content,links);
  async function load(){
    try {
      const [{plans}, history]=await Promise.all([ctx.path?api(ctx.path+'/teaching-plans'):{plans:{}},
        ctx.path?api(ctx.path+'/reflections'):null]);
      const plan=selectPlan(plans,meeting);
      const key=meeting?.custom?keyOf(meeting):null;
      const timeline=plan?.timeline ?? meeting?.timeline;
      const entries=history?.reflections.filter(v=>v.lessonId===id && v.meetingKey===key)??[];
      const reusable=history?.reusable.filter(v=>v.lessonId===id)??[];
      const goal=meeting?.check?.goal || card?.goal;
      const slot=meeting?.lessonIds.filter(k=>lessons[k]) || [id];
      status.textContent=plan?'45 分钟 · 本课覆盖 '+slot.length+' 节'+(preview?' · 正在预览课表草稿':'')
        : ctx.path?'按本节目标备课。当前组合没有配套的分时教案。':'选择班级后可以使用完整教案。';
      const elements=[
        goal && block('teaching-board',e('strong',null,'本课目标'),p(goal)),
        reusable.length>0 && fold('其他班的同节经验 · '+reusable.length,reusable.map(v=>p(v.className+'　'+v.advice))),
        plan && block('teaching-part',heading('课前准备'),p(plan.prep)),
        block('teaching-part',heading('课堂材料'),slot.map(k=>block('teaching-material',
          link(lessons[k].title,studyURL(ctx,k,meeting)+'#predict',null,{target:'_blank'}),
          lessons[k].seconds && link('课堂','/?course='+encodeURIComponent(k),'action',{target:'_blank'}),
          lessons[k].seconds && link('推导',studyURL(ctx,k,meeting)+'#reasoning','action',{target:'_blank'})))),
        ctx.path && !preview && link('打开本节课堂投票 ↑','#live-vote','action'),
        timeline ? teachingClock(timeline) : p(meeting?.activity || card?.prerequisite),
        plan && block('teaching-board',heading('板书顺序'),p(plan.board)),
        plan && block('teaching-part',heading('容易出错的地方'),p(plan.misconception)),
        plan && block('teaching-part',heading('无设备时的替代方案'),p(plan.fallback)),
        meeting?.check && block('teaching-part',heading('离堂问题'),p(meeting.check.question),fold('核对要点',p(meeting.check.answer))),
        block('teaching-part',heading('下次复测'),p(plan?.retest || meeting?.retest || meeting?.recall?.question || card?.example.problem)),
        ...entries.map(v=>reflectionForm(ctx.path,v,v)),
        ctx.path && !preview && reflectionForm(ctx.path,{lessonId:id,meetingKey:key,title:lessons[id].title,
          followupPlan:plan?.retest || meeting?.recall?.question || ''})];
      content.replaceChildren(...elements.filter(Boolean));
      if(location.hash==='#teaching') parent.closest('#teaching')?.scrollIntoView();
    } catch(err) {status.replaceChildren(err.message,' ',button('重试',load));}
  }
  load();
  return parent;
}

export function reviewArchive(path,chapter) {
  const host=block('review-archive');
  Promise.all([api(path+'/reflections'),api(path+'/poll-history')]).then(([data,{polls}])=>{
    const records=data.reflections.filter(x=>!chapter || x.chapter===chapter);
    const shared=data.reusable.filter(x=>!chapter || x.chapter===chapter);
    const select=records.filter(r=>!r.outcome);
    const classId=path.split('/').at(-1);
    host.replaceChildren(heading('按课次复盘'),note('待复测 '+select.length+' 条 · 已记录结果 '+(records.length-select.length)+' 条'),
      ...records.map(v=>reflectionForm(path,v,v)),...(records.length?[]:[empty('从导学反馈或单节备课案记录一次调整，后续可对比当时和现在的反馈。')]),
      fold('其他班的教学建议 · '+shared.length,shared.map(v=>p(v.className+'　'+v.title+'　'+v.advice))),
      fold('本班投票记录 · 最近 '+polls.length+' 题',polls.map(v=>fold(v.title+' · '+new Date(v.startedAt).toLocaleDateString('zh-CN'),
        p(v.prediction),pollResults(v),link('回到本节',pathFor(v)+'&class='+encodeURIComponent(classId)+'#teaching')))));
  }).catch(err=>host.replaceChildren(empty(err.message)));
  return host;
}
