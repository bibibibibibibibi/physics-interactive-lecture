import { api, e, block, buttons, note, fold, link, p, keyOf, studyURL } from './study-core.js';

const date = iso => new Date(iso).toLocaleDateString('zh-CN',{month:'long',day:'numeric',timeZone:'Asia/Shanghai'});
const schedule = [['retry','明天再练'],['review','一周后复习'],['independent','已能独立解释']];
export const notebookUrl = id => '/learn/study.html?' + new URLSearchParams({class:id,notebook:1});

export function noteEditor(ctx, lessonId, assignmentId='', itemId='', saved=null) {
  const correction = !!assignmentId;
  const label = correction ? '我的订正' : '我的笔记';
  const holder=block('personal-editor');
  const wrap=fold(label, holder);
  wrap.className='personal-fold';
  let ready=false;
  function render(record) {
    ready=true;
    const answer=e('textarea', {rows:3,maxlength:2400,'aria-label':label,
      placeholder:correction?'原解错在哪一步？换一个条件，写出正确思路。':'我能怎样解释这个结论？还有哪个条件不确定？'},record?.note ?? '');
    const status=e('select',{'aria-label':'复习安排'},schedule.map(([v,s])=>e('option',{value:v},s)));
    status.value=record?.status ?? 'review';
    const msg=e('p',{role:'status',class:'note'});
    const show=()=>{msg.textContent=record ? (record.dueAt ? date(record.dueAt)+' 复习' : '已记录独立完成') : '';};
    show();
    const save=e('button',{type:'button',class:'primary'},correction?'保存订正':'保存笔记');
    save.onclick=async()=>{
      answer.disabled=status.disabled=save.disabled=true;
      try {
        const result=await api(ctx.path+'/notebook',{actorId:ctx.user.id,lessonId,assignmentId,itemId,
          expectedRevision:record?.revision ?? null,status:status.value,note:answer.value});
        record=result.record;
        show();
        msg.textContent='已保存 · '+msg.textContent;
        wrap.querySelector('summary').textContent=label+' · 已保存';
      } catch(error) { msg.textContent=error.message; }
      finally {answer.disabled=status.disabled=save.disabled=false;}
    };
    holder.replaceChildren(note('仅自己可见，按班级保存。'+(correction?'订正不改变原答卷和成绩。':'与分享给教师的推理分开。')),
      answer,buttons(status,save,link('查看复习本',notebookUrl(ctx.selected.id))),msg);
  }
  if (saved) render(saved);
  wrap.addEventListener('toggle',async()=>{
    if(!wrap.open || ready) return;
    holder.replaceChildren(note('正在打开…'));
    try {
      const {notes}=await api(ctx.path+'/notebook');
      render(notes.find(v=>v.lessonId===lessonId && v.assignmentId===assignmentId && v.itemId===itemId));
    } catch(err){holder.replaceChildren(note(err.message+' 请收起再试。'));}
  });
  return wrap;
}

// Combine personal reminders with the learner's own, explicitly shared checks.
// A self-rating is not evidence of a correct answer. A missing record is not a zero.
export function reviewQueue(notes, checks, now) {
  const queue=notes.map(v=>({...v,source:v.itemId?'订正':'笔记'}));
  const seen=new Set();
  for (const check of [...checks].sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt))) {
    const key=check.lessonId+'/'+check.meetingKey;
    if(seen.has(key)) continue;
    seen.add(key);
    const personal=notes.find(v=>!v.itemId && v.lessonId===check.lessonId);
    if(personal && personal.updatedAt>=check.updatedAt) continue;
    const latest=check.followup?.updatedAt>=check.updatedAt ? check.followup : null;
    const retry=latest ? latest.assessment==='retry' : check.assessment==='retry' || !check.correct;
    const status=retry?'retry':latest?'independent':'review';
    const dueAt=status==='independent'?null:new Date(Date.parse(check.updatedAt)+(retry?1:7)*86400000).toISOString();
    const index=queue.findIndex(v=>!v.itemId && v.lessonId===check.lessonId && v.source==='笔记');
    if(index>=0) queue.splice(index,1);
    queue.push({...personal,lessonId:check.lessonId,meetingKey:check.meetingKey,check,source:latest?'复测':'导学',status,dueAt});
  }
  return queue.map(v=>({...v,group:!v.dueAt?'done':v.dueAt<=now?'due':'upcoming'}))
    .sort((a,b)=>(a.dueAt??'z').localeCompare(b.dueAt??'z'));
}

export async function notebook(ctx, plan, meetings, cards, account) {
  document.title='我的复习本 · 物含妙理';
  const title=block('mast',block('kicker','个人学习'),e('h1',null,'我的复习本'),account);
  if(!ctx.selected || ctx.teacher) return block('content',title,note('请先用学生账号选择班级。'),link('返回学习计划',studyURL(ctx)));
  const {notes,now}=await api(ctx.path+'/notebook');
  const queue=reviewQueue(notes,ctx.checks,now);
  const scheduled=[...new Set(meetings.flatMap(m=>m.lessonIds).filter(id=>Object.hasOwn(cards,id)))];
  const touched=scheduled.filter(id=>queue.some(v=>v.lessonId===id));
  const week=ctx.schedule?.currentWeek || 1;
  const upcoming=meetings.filter(m=>m.week>=week).flatMap(m=>m.lessonIds.map(id=>[id,m]))
    .find(([id])=>scheduled.includes(id) && !touched.includes(id));
  const assignmentName=v=>{
    const a=[...(ctx.data?.assignments??[]),...(ctx.data?.archivedAssignments??[])].find(x=>x.id===v.assignmentId);
    return a?.batchTitle || a?.title || '原作业';
  };
  function row(v) {
    const id=v.lessonId;
    const meeting=meetings.find(m=>keyOf(m)===v.meetingKey && m.lessonIds.includes(id)) ??
      meetings.find(m=>m.lessonIds.includes(id));
    const url=studyURL(ctx,id,meeting);
    const card=cards[id];
    const check=v.check;
    const correction=v.itemId && link(assignmentName(v)+' · 查看原题','/classroom/?'+new URLSearchParams({
      role:'student',class:ctx.selected.id,assignment:v.assignmentId})+'#question-'+encodeURIComponent(v.itemId),'action');
    const item=block('review-line',
      block('kicker',v.source+' · '+(v.dueAt?date(v.dueAt)+' 复习':'自评独立完成')),
      e('h3',null,plan.lessons[id]?.title ?? id),
      check && note('预测首选'+(check.firstCorrect?'正确':'有误')+' · 最近选择'+(check.correct?'正确':'有误')+
        (check.followup?' · 已复测':'')),
      check && !check.firstCorrect && card && fold('回顾第一次的判断',p(card.prediction),
        p('我选了「'+card.options[check.firstAnswer]+'」'),p(card.feedback[check.firstAnswer])),
      v.note && p(v.note), check?.evidence && fold('我的推理',p(check.evidence)),
      check?.followup?.evidence && fold('复测时的推理',p(check.followup.evidence)),
      buttons(correction, link(meeting?.recall?'做变式复测':'再做自测',url+(meeting?.recall?'#recall':'#check'),'primary'),
        link('回看推导',url+'#reasoning')),
      noteEditor(ctx,id,v.assignmentId,v.itemId,v.revision?v:null));
    return item;
  }
  const section=(group,label)=>{
    const entries=queue.filter(r=>r.group===group);
    return e('section',{class:'review-section'},e('h2',null,label+' · '+entries.length),
      entries.length ? entries.map(row) : note(group==='due'?'目前没有到期任务。可以从本周的第一节课开始。':'暂无记录。'));
  };
  const navigation=block('review-map',Array.from({length:16},(_,i)=>{
    const ids=[...new Set(meetings.filter(m=>m.week===i+1).flatMap(m=>m.lessonIds).filter(id=>scheduled.includes(id)))];
    const recorded=ids.filter(id=>touched.includes(id)).length;
    return link('第 '+(i+1)+' 周　'+recorded+'/'+ids.length,studyURL(ctx,null,null,i+1),i+1===week?'action':'');
  }));
  return block('content',title,
    e('section',{class:'review-section'},e('h2',null,'课表内已有记录 '+touched.length+' / '+scheduled.length+' 节'),
      note('只统计自己的笔记、订正和已分享的导学。自评仅供复习安排，未记录的小节不计作答错。'),
      buttons(link('本周课程',studyURL(ctx,null,null,week),'action'),
        upcoming && link('继续学习 · '+plan.lessons[upcoming[0]].title,studyURL(ctx,...upcoming),'primary')),
      fold('查看 16 周学习记录',navigation)),
    section('due','今天复习'),section('upcoming','稍后复习'),section('done','已能独立解释'),
    note('最新保存的安排将在重新打开复习本时生效。'),link('刷新复习安排',location.href,'action'));
}
