import { api, block, buttons, classURL, e, fold, getLocal, keyOf, link, note, p, saveLocal } from './study-core.js';

export function attempt(ctx, lessonId, meeting, card, check) {
  const meetingKey = meeting?.custom ? keyOf(meeting) : null;
  const record = ctx.checks.find(c => c.lessonId === lessonId && c.meetingKey === meetingKey);
  const scope = [ctx.user?.id ?? 'guest', ctx.selected?.id, keyOf(meeting), lessonId].join('/');
  const key = 'study:attempt:' + scope;
  const question = JSON.stringify([card?.prediction,card?.options,check?.question]);
  const local = getLocal(key);
  // Never post a previous editor's work or silently overwrite another tab.
  const work = local?.question === question && local.revision === record?.revision
    ? local : {question, ...record, shared:!!record};
  const store = () => saveLocal(key, work);
  const message = e('p', {role:'status',class:'response'});
  const first = e('div', {class:'reason', 'aria-live':'polite'});
  const sharing = ctx.selected && !ctx.teacher && card;
  const followButton = e('button',{type:'button',class:'action'},'分享复测反馈');
  const save = e('button', {type:'button', class:'primary', onclick:send});
  function update() {
    const done = work.shared;
    save.textContent = done ? '已分享给本班教师' : work.revision ? '更新本节反馈' : '分享给本班教师';
    save.disabled = !!done;
    followButton.hidden = !work.revision;
    message.textContent = done ? '已保存。可在本节更新，首次选择保留。' : '';
  }
  function changed() {
    work.shared = false;
    store();
    update();
  }
  let sending = false;
  async function send() {
    if (sending || !sharing) return;
    if (work.answer == null) {
      message.textContent = '请先完成上方预测。';
      document.querySelector('.answers button')?.focus();
      return;
    }
    if (!work.assessment) {
      message.textContent = '请先选择自评。';
      self.querySelector('button').focus();
      return;
    }
    const payload = {lessonId, meetingKey, prediction:card.prediction, options:card.options,
      firstAnswer:work.firstAnswer, answer:work.answer, assessment:work.assessment,
      evidence:work.evidence ?? '', expectedRevision:work.revision ?? null};
    sending = true;
    save.disabled = true;
    message.textContent = '正在保存…';
    try {
      if ((await api('/session')).user?.id !== ctx.user.id) throw Error('账号已切换，请刷新后重试。');
      const {check:result} = await api(ctx.path + '/checks',payload);
      const current = work.answer === payload.answer && work.assessment === payload.assessment
        && (work.evidence ?? '') === payload.evidence;
      Object.assign(work, {revision:result.revision,firstAnswer:result.firstAnswer,shared:current});
      store();
      update();
      if (!current) message.textContent = '已保存上一版。再次点击更新刚才的修改。';
    } catch (error) {
      save.disabled = false;
      message.textContent = error.message + ' 本次修改尚未分享。';
    } finally { sending = false; }
  }
  function choose(i) {
    work.firstAnswer ??= i;
    work.answer = i;
    changed();
    showAnswer();
  }
  const options = card?.options.map((value,i) => e('button',{type:'button',onclick:()=>choose(i)},
    e('b', null, String.fromCharCode(65+i)),value));
  function showAnswer() {
    options?.forEach((button,i) => button.setAttribute('aria-pressed',String(work.answer===i)));
    if (card && work.answer != null) {
      const ok = work.answer === card.correct;
      first.classList.toggle('try',!ok);
      first.replaceChildren(e('strong', null, ok ? '判断正确' : '再想一步'), p(card.feedback[work.answer]),
        !ok ? note('可以改选，比较两次判断的依据。') : note('试着不用公式解释给同学听。'));
    }
  }
  showAnswer();
  const prediction = card && block('prediction',e('h3',null,card.prediction),block('answers',options), first);
  const explanation = e('textarea',{rows:'3', maxlength:1200, id:'explanation',
    placeholder:'写下你的判断、依据或两组读数。也可以把还不理解的地方记下来。',
    oninput:event=>{work.evidence=event.target.value;changed();}},work.evidence || '');
  const self = block('choices');
  const after = e('p',{class:'note',role:'status'});
  function assess() {
    for (const button of self.children) button.setAttribute('aria-pressed',String(work.assessment === button.value));
    after.replaceChildren(...(work.assessment === 'independent'
      ? ['下次不看答案，换一组条件再做。']
      : work.assessment === 'retry'
      ? [link(card ? '回到例题' : '回到教材',card ? '#example' : '#resources'),'，找出第一次不确定的那一步，再合上解析重算。'] : []));
  }
  for (const [value,label] of [['independent','能独立解释'],['retry','还需练习']]) {
    self.append(e('button',{type:'button',value,onclick:()=>{ work.assessment=value; changed(); assess(); }},label));
  }
  assess();
  update();
  const practice = check ? [note(check.goal), e('h3',null,check.question)] :
    [e('h3',null,card.example.problem), note('合上例题，独立复算。写出用到的条件。')];
  const answer = check ? [fold('给我一点提示',p(check.help)),fold('核对推理与答案',p(check.answer))]
    : [fold('第一步提示',p(card.example.steps[0])),fold('核对推理与答案',card.example.steps.map(step=>p(step)),p(card.example.conclusion))];
  const exit = block('exit', practice,
    e('label',{for:'explanation'},'我的推理与观察'),explanation,answer,
    e('h3',null,'此刻我能做到'),self,after,
    sharing ? block('share',note('自愿分享至「'+ctx.selected.name+'」，不计分。教师看到预测首选与末选的统计、自评和你写的文字。请勿填写个人信息。'),
      buttons(save),message) : !ctx.teacher && note('自测不计分。当前标签页暂存作答。', !ctx.user && link('登录班级','/classroom/?role=student')));
  const task = meeting?.recall;
  function followUp() {
    const previous = record?.followup?.question === task.question ? record.followup : null;
    const reasoning = e('textarea',{rows:2,maxlength:1200,placeholder:'这次条件变了，哪些结论仍成立？',
      'aria-label':'复测推理'}, previous?.evidence ?? '');
    const status = e('p',{class:'response',role:'status'},previous ? '已分享上次复测反馈。' : '');
    const select = e('select',{'aria-label':'复测自评'},
      e('option',{value:''},'复测自评'),e('option',{value:'independent'},'能独立解释'),e('option',{value:'retry'},'还需练习'));
    select.value = previous?.assessment ?? '';
    followButton.addEventListener('click', async () => {
      if (!select.value) { status.textContent='请先选择复测自评。'; select.focus(); return; }
      if (sending) return;
      sending = true;
      followButton.disabled = true;
      try {
        if ((await api('/session')).user?.id !== ctx.user.id) throw Error('账号已切换，请刷新后重试。');
        const {check:result} = await api(ctx.path+'/checks',{lessonId,meetingKey,followup:true,
          assessment:select.value,evidence:reasoning.value,question:task.question,expectedRevision:work.revision});
        work.revision = result.revision;
        store();
        status.textContent='复测反馈已更新。首次预测和自测记录保持不变。';
      } catch (error) { status.textContent=error.message+' 复测尚未分享。'; }
      finally { sending=false; followButton.disabled=false; }
    });
    return block('exit',note('建议间隔一周，先不看上面的讲解。'),e('h3',null,task.question),
      reasoning, fold('核对变式解法',p(task.answer)), sharing && meetingKey && [
        note('分享过本课导学后，可另选复测自评，将本框内容和自评分享给本班教师，不计分。'),
        buttons(select,followButton),status]);
  }
  return {prediction, exit, recall:task && followUp()};
}
