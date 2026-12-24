import { api, block, buttons, e, keyOf, link, note, p, studyURL } from './study-core.js';

const labels = {first:'独立投票', discuss:'同伴讨论', second:'再次投票', closed:'已结束'};
const letter = i => String.fromCharCode(i + 65);
const btn = (text, onclick, cls='secondary') => e('button',{type:'button',class:cls,onclick},text);

export function pollResults(poll) {
  const {counts, matched} = poll;
  if (!counts) {
    const own = [...new Set(Object.values(poll.choices))].filter(i=>i!==poll.correct);
    return block('voting-results',
      Object.entries(poll.choices).map(([round,i])=>note((round==='1'?'我的首选':'我的复投')+'　'+letter(i)+'　'+poll.options[i])),
      e('strong',null,'答案 '+letter(poll.correct)+'　'+poll.options[poll.correct]),p(poll.feedback[poll.correct]),
      own.map(i=>p('回看 '+letter(i)+'　'+poll.feedback[i])));
  }
  const total = counts.map(row=>row.reduce((a,b)=>a+b,0));
  const both = poll.phase === 'second' || total[1]>0;
  const series = both ? [0,1] : [0];
  return block('voting-results',
    note('首轮 '+total[0]+' 票' + (both?'　复投 '+total[1]+' 票':'')+' · 每轮按实际投票人数计算'),
    ...poll.options.map((option,i) => block('voting-choice',
      e('strong',null, letter(i)+'　'+option, poll.correct===i?'　✓':''),
      series.map(round=>{
        const value = counts[round][i];
        const percentage = total[round] ? Math.round(value/total[round]*100) : 0;
        return block('vote-bar',round?'复投':'首轮',e('meter',{min:0,max:100,value:percentage,'aria-label':letter(i)+(round?'复投':'首轮')}),
          value+' 票'+(total[round]?' · '+percentage+'%':''));
      }))),
    matched && (matched.n ? p('两轮都参与的 '+matched.n+' 人中，首轮答对 '+matched.before+' 人，复投答对 '+matched.after+' 人。')
      : both && note('两轮还没有共同参与者。')),
    poll.correct!=null && p('答案 '+letter(poll.correct)+'　'+poll.feedback[poll.correct]));
}

// A single live question per class. Student choices are submitted only on an explicit click.
// The session guard prevents another account in the same browser from inheriting a pending action.
export function livePoll(ctx, lessonId, meeting) {
  const shell=block('live-vote');
  shell.id='live-vote';
  shell.hidden=true;
  if (!ctx.path || !ctx.user || ctx.user.mustChangePassword) return shell;
  const display=block('voting-content');
  const status=e('p',{role:'status',class:'note'});
  const dialog=e('dialog',{class:'vote-projector','aria-label':'课堂投票投影'});
  shell.append(display,status,dialog);
  let last='',busy=false,sending=false,version=0;
  const ref='/classes/'+ctx.selected.id+'/poll';
  const host=ctx.teacher;
  const preview=host && new URLSearchParams(location.search).get('preview')==='1';
  if (preview) return shell;
  function paint(poll) {
    const hash=JSON.stringify(poll);
    if (hash===last) return;
    last=hash;
    const elsewhere = poll && lessonId && poll.lessonId!==lessonId;
    const ongoing = poll && poll.phase!=='closed';
    const slot=meeting?.custom && !preview ? keyOf(meeting) : null;
    const show = poll && !elsewhere && (ongoing || (lessonId && (poll.meetingKey===slot || !poll.meetingKey))
      || (!lessonId && !host && Object.keys(poll.choices).length && Date.now()-Date.parse(poll.startedAt)<3600000));
    const start=host && lessonId && !ongoing && !preview;
    const project=btn('投影题目',()=>{
      dialog.showModal();
      dialog.querySelector('button')?.focus();
    });
    const open = poll && link('打开课堂投票',studyURL(ctx,poll.lessonId,poll.meetingKey ?
      {week:poll.meetingKey.split('-')[0],number:poll.meetingKey.split('-')[1]} : undefined)+'#live-vote','primary');
    const startBtn=() => btn('发起课堂投票',()=>submit({action:'start',lessonId,meetingKey:slot}),'primary');
    shell.hidden=!(show || ongoing || start);
    shell.dataset.active=String(Boolean(lessonId && show && ongoing && !host));
    if (!show) {
      if(dialog.open) dialog.close();
      display.replaceChildren(...(ongoing ? [e('strong',null,poll.title+' · '+labels[poll.phase]),buttons(open)] :
        start ? [buttons(startBtn()),note('本班学生可从本周课程或导学页投票。每轮限投一次，结束后公布解析。')] : []));
      return;
    }
    const change=(action)=>submit({action,id:poll.id,phase:poll.phase});
    const teacherControls=() => buttons(
      ongoing && btn({first:'进入同伴讨论',discuss:'开放复投',second:'结束并公布解析'}[poll.phase],()=>change('advance'),'primary'),
      ['first','discuss'].includes(poll.phase) && btn('提前结束',()=>{
        if (confirm('结束本题并向学生公布答案？')) change('close');
      }));
    const title=()=>e('h3',null,poll.prediction);
    const choices=()=>e('ol',{class:'poll-options'},poll.options.map((opt,i)=>e('li',null,letter(i)+'　'+opt)));
    const discuss=()=>p('和邻座比较推理，找出你们使用的条件有什么不同。');
    if(host) {
      const closing=btn('退出投影',()=>dialog.close());
      const revealed=dialog.querySelector('details')?.open;
      const bars=e('details',null,e('summary',null,'查看票数分布'),pollResults(poll));
      bars.open=!!revealed;
      dialog.replaceChildren(buttons(closing),p(poll.title+' · '+labels[poll.phase]),title(),
        ongoing?choices():pollResults(poll),...(ongoing?[bars]:[]),
        ...(poll.phase==='discuss'?[discuss()]:[]),teacherControls());
      display.replaceChildren(block('vote-header',e('strong',null,'课堂投票 · '+labels[poll.phase]),project),
        title(),pollResults(poll),teacherControls(),...(start?[buttons(startBtn())]:[]));
      return;
    }
    const round=poll.phase==='first'?1:2;
    const choice=poll.choices[round];
    const studentView= poll.phase==='closed'?pollResults(poll)
      : poll.phase==='discuss'?discuss()
      : choice!=null ? p('已投 '+letter(choice)+'　'+poll.options[choice]+'。请等待教师开启下一步。')
      : block('poll-options',note('选中即提交，每轮限一次。课堂投票不计分，教师只看汇总。'),
        poll.options.map((text,i)=>btn(letter(i)+'　'+text,()=>submit({action:'vote',choice:i,id:poll.id,phase:poll.phase}))));
    display.replaceChildren(e('strong',null,poll.title+' · '+labels[poll.phase]),title(),studentView);
    if (lessonId && ongoing) display.append(note('课堂投票结束后，下面的个人预测练习会重新开放。'));
  }
  async function submit(payload) {
    if(sending) return;
    sending=true; version++;
    try {
      const result=await api(ref,{...payload,actorId:ctx.user.id});
      if (shell.isConnected) { status.textContent=''; paint(result.poll); }
    } catch (err) {
      status.textContent=err.message;
      if(dialog.open) dialog.close();
    } finally { sending=false; }
  }
  async function refresh() {
    if(!shell.isConnected || document.hidden || busy || sending) return;
    busy=true;
    const check=version;
    try {
      const response=await api(ref);
      if(check===version && shell.isConnected) paint(response.poll);
    } catch {
      if(!shell.hidden) status.textContent='投票暂时无法同步，正在重新连接…';
    } finally {busy=false;}
  }
  const timer=setInterval(()=>{
    if (!shell.isConnected) clearInterval(timer);
    else refresh();
  },3500);
  setTimeout(refresh,0);
  return shell;
}
