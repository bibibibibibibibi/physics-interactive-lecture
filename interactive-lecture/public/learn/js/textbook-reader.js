import { api, block, e, fold, link, p, params } from './study-core.js';
import { physicsGuide, readGuide, typeset } from './physics-guide.js';
import { button, exploration, inquiryFor, kicker, prediction } from './textbook-exploration.js';
import { noteEditor, notebookUrl } from './notebook.js';
import { attachPractice, recallPrompt, studyGroup } from './textbook-self-study.js';

const get=id=>document.getElementById(id);
const rich=s=>typeset(s,window.katex);
const heading=(text,level=2)=>e('h'+level,null,text);
const section=(id,...parts)=>e('section',{id,class:'rd-part'},parts);
const json=async name=>{
  const response=await fetch('./'+name+'.json',{cache:'no-cache'});
  if(!response.ok) throw Error(name);
  return response.json();
};

// Keep question and diagram visible. Preserve each original step's DOM node so
// a knowledge-map link can still open the exact paragraph it references.
function reveal(steps,answer){
  const stepsList=e('ol',{class:'steps'},steps);
  const box=block('rd-solution',stepsList,answer);
  const next=button('看第一步',()=>display(shown+1));
  const all=button('展开完整解答',()=>display(shown===steps.length?0:steps.length),'rd-plain');
  const status=e('span',{role:'status',class:'rd-count'});
  let shown=0;
  function display(n){
    shown=n;
    steps.forEach((li,i)=>li.hidden=i>=n);
    const done=shown===steps.length;
    if(answer)answer.hidden=!done;
    next.hidden=done;
    next.textContent=n?'下一步':'看第一步';
    all.textContent=done?'收起解答':'展开完整解答';
    status.textContent=n?n+' / '+steps.length+' 步':'';
    if(done && document.activeElement===next)all.focus({preventScroll:true});
  }
  if(!steps.length)return fold('查看解答',box);
  display(0);
  box.addEventListener('reader-reveal',()=>display(steps.length));
  return block('rd-unfold',box,block('rd-tools',next,all,status));
}
function improveExample(node,index){
  const old=node.querySelector('.b-example');
  if(!old)return;
  const title=old.querySelector('summary').textContent.replace(/^📖\s*/,'').replace(/^教材例题（[\d.]+ 节 · (例 \d+)）$/,'$1');
  const question=old.querySelector('.ex-problem');
  const steps=[...old.querySelectorAll('.steps > li')];
  const task=block('b-example rd-example',heading(title||'例 '+index,3),question,reveal(steps,old.querySelector('.ex-answer')));
  old.replaceWith(task);
}
function challenge(check){
  const response=e('textarea',{rows:3,maxlength:1600,placeholder:'先写判断，再写出依据和适用条件。','aria-label':'我的推理'});
  const status=e('span',{class:'rd-count',role:'status'});
  const solution=fold('核对思路',p(rich(check.answer)));
  const verdict=block('rd-tools',button('我能独立解释',()=>{status.textContent='下次换一组条件再试。';}),
    button('再练一次',()=>{solution.open=false;response.focus();status.textContent='保留了刚才的推理，试着补上遗漏的一步。';},'rd-plain'),status);
  solution.append(verdict);
  return section('independent',kicker('独立检验'),heading('换个条件，还成立吗？'),p(rich(check.question)),
    response,block('rd-caption','练习只保留在当前页面。'),check.help && fold('给我一点提示',p(rich(check.help))),solution);
}

function motionTest(){
  const prompt=section('ride',kicker('换个情境'),heading('沿跑道骑一圈，回到出发点'),
    p('你以 5 m/s 的恒定速率沿周长 200 m 的跑道骑一圈。用 m/s 填写两个数值。'));
  const fields=['平均速度的大小','平均速率'].map(label=>e('label',null,label,
    e('input',{required:'',type:'number',min:0,step:'any',inputmode:'decimal',placeholder:'m/s'})));
  const result=e('p',{class:'rd-insight',role:'status'});
  prompt.append(e('form',{class:'rd-tools',oninput:()=>result.textContent='',onsubmit:event=>{
    event.preventDefault();
    const [v,s]=fields.map(f=>f.lastChild.valueAsNumber);
    result.textContent=v!==0?'请比较起点和终点。绕一圈回来，位移是多少？':
      s!==5?'平均速度答对了。再用 200 m 除以实际用时。':'两个判断都对。试解释为什么全程一直在动，平均速度却为零。';
  }},fields,e('button',{type:'submit',class:'rd-button'},'核对思路')),result,
    fold('给我一点提示',p('先求出一圈的用时，再分别画出路径和位移。')),
    fold('完整推理',p('一圈用时为 200 m ÷ 5 m/s = 40 s。起点与终点重合，位移为零，所以平均速度为零。路程为 200 m，平均速率为 5 m/s。')));
  return prompt;
}
function worked(example){
  return section('worked',kicker('解题练习'),heading('先列出已知条件，再试着求解'),p(example.problem),
    reveal(example.steps.map(s=>e('li',null,s)),block('ex-answer',example.conclusion)));
}

function personal(node,user,id){
  user.then(async account=>{
    if(!node.isConnected || !account || account.role!=='student' || account.mustChangePassword) return;
    try{
      const {classes}=await api('/classes');
      let preferred;
      try {preferred=sessionStorage.getItem('classroom-selection:'+account.id);}catch{}
      const selected=classes.find(c=>c.id===(params.get('class')||preferred)) || (!params.has('class') && classes.length===1?classes[0]:null);
      if(!selected)return;
      node.append(noteEditor({selected,user:account,path:'/classes/'+selected.id},id),link('我的复习本',notebookUrl(selected.id)));
    } catch { /* No private data is needed for reading. */ }
  });
}
function tools(data,id,guideQuery,plan){
  const links=get('tb-links');
  const catalog=get('tb-chapter-navigation');
  const menu=block('rd-menu-content');
  const oldUrl=new URL(location.href);
  oldUrl.searchParams.set('edition','classic');
  oldUrl.hash='';
  const previous=link('简洁正文',oldUrl.href);
  const group=fold('学习资料',menu);
  group.className='rd-menu';
  for(const a of [...links.querySelectorAll('a')]){
    if(['tb-login','tb-concept-back'].includes(a.id) || a.textContent==='作业')continue;
    a.textContent=a.textContent.replace(/^[▶📑←]\s*/u,'');
    if(a.id==='tb-discussion' && !data.courseId && !data.homeworkLessonId) { a.hidden=true;continue; }
    menu.append(a);
  }
  // Preserve the selected class and the referring lecture in split sections.
  if(params.has('class'))for(const a of [...menu.querySelectorAll('a'),...links.querySelectorAll('a')]){
    if(a.pathname==='/classroom/' && a.search) {
      const u=new URL(a.href);
      u.searchParams.set('class',params.get('class'));
      a.href=u;
    }
  }
  if(data.courseIds)for(const other of data.courseIds.filter(k=>k!==id)){
    const u=new URL(location.href);
    u.searchParams.set('from',other);
    for(const name of ['study','week','meeting'])u.searchParams.delete(name);
    u.hash='';
    menu.prepend(link('切换配套课节 · '+plan.lessons[other].title,u.href));
  }
  const print=button('打印本节',()=>window.print(),'rd-plain');
  menu.append(previous,print);
  const nav=block('rd-menu-content');
  const outline=fold('本节目录',nav);
  outline.className='rd-menu';
  catalog.hidden=false;
  catalog.classList.add('rd-menu');
  links.prepend(outline,catalog,group);
  const menus=[outline,group,catalog];
  function close(){menus.forEach(item=>item.open=false)}
  for(const item of menus){
    item.addEventListener('toggle',()=>{if(item.open)menus.filter(v=>v!==item).forEach(v=>v.open=false)});
    item.addEventListener('click',ev=>{if(ev.target.closest('a'))close()});
  }
  document.addEventListener('pointerdown',event=>{if(!menus.some(item=>item.contains(event.target)))close()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){menus.find(v=>v.open)?.querySelector('summary').focus();close()}});
  return nav;
}
function readingPosition(host,nav,uid){
  const meter=e('progress',{class:'rd-progress',max:1,value:0,'aria-label':'本节阅读位置'});
  get('tb-links').closest('header').append(meter);
  const entries=[];
  const anchors=host.querySelectorAll('.rd-opening,.rd-part,.b-text h3,.b-text h4,.rd-example,.b-sim,.rd-proof');
  const anchorKeys=new Map();
  const header=document.querySelector('.tb-head');
  let cancelJump;
  const navigate=(target,key)=>{
    cancelJump?.();
    // Fonts, figures and the signed-in menu can change height after a deep link.
    // Follow only the requested anchor, and stop as soon as the reader takes over.
    const controller=new AbortController();
    const position=()=>{
      if(controller.signal.aborted)return;
      const offset=header.getBoundingClientRect().bottom+14;
      const delta=target.getBoundingClientRect().top-offset;
      if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
    };
    const observer=new ResizeObserver(position);
    cancelJump=()=>{observer.disconnect();controller.abort();};
    for(const name of ['wheel','pointerdown','keydown','touchstart','hashchange'])
      window.addEventListener(name,cancelJump,{passive:true,signal:controller.signal});
    observer.observe(host);
    observer.observe(header);
    position();
    document.fonts.ready.then(position);
    history.replaceState(history.state,'','#'+key);
  };
  for(const node of anchors){
    const title=node.querySelector('h2,h3,.sim-title')?.textContent || (node.matches('h3,h4')?node.textContent:'');
    const name=node.classList.contains('rd-opening')?'问题与探索':node.classList.contains('rd-proof')?'关键推导':title.trim();
    if(!name)continue;
    const key=node.id || 'read-'+(entries.length+1);
    if(!node.id) node.id=key;
    const item=link(name,'#'+key);
    if(node.matches('h4,.rd-example'))item.style.paddingInlineStart='28px';
    item.addEventListener('click',ev=>{if(!ev.metaKey && !ev.ctrlKey){ev.preventDefault();navigate(node,key)}});
    nav.append(item);
    entries.push({key,node,item});
    anchorKeys.set(key,node);
  }
  const mark=button('标记当前位置',()=>{
    const selected=entries.find(v=>v.item.hasAttribute('aria-current'))||entries[0];
    try {localStorage.setItem(uid,selected.key);loadMark();}
    catch {mark.textContent='本机禁止存储书签'}
  },'rd-plain');
  const saved=button('',()=>{},'rd-plain');
  let savedKey;
  saved.addEventListener('click',()=>{
    nav.closest('details').open=false;
    if(anchorKeys.has(savedKey)) navigate(anchorKeys.get(savedKey),savedKey);
  });
  function loadMark(){
    try {savedKey=localStorage.getItem(uid)} catch {}
    const slot=entries.find(v=>v.key===savedKey);
    saved.hidden=!slot;
    saved.textContent=slot?'回到书签 · '+slot.item.textContent:'';
  }
  nav.prepend(mark,saved);
  loadMark();
  let waiting=false;
  function scroll(){
    waiting=false;
    const y=header.getBoundingClientRect().bottom+40;
    let active=entries[0];
    for(const slot of entries){if(slot.node.getBoundingClientRect().top>y)break;active=slot;}
    const old=nav.querySelector('[aria-current]');
    if(active && old!==active.item){old?.removeAttribute('aria-current');active.item.setAttribute('aria-current','location')}
    meter.value=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
  }
  addEventListener('scroll',()=>{if(!waiting){waiting=true;requestAnimationFrame(scroll)}},{passive:true});
  const initial=location.hash.slice(1);
  if(anchorKeys.has(initial)) navigate(anchorKeys.get(initial),initial);
  scroll();
}

export async function reconstruct({data,host,original,guideId:id,guideQuery,user}){
  const sec=String(data.sec);
  const [model,cards,plan,study]=await Promise.all([
    inquiryFor(sec),json('lesson-cards'),json('study-plan'),
    json('data/self-study/'+studyGroup(sec)).then(records=>records[sec]).catch(()=>null)
  ]);
  if(!model)throw Error('未匹配互动内容 '+sec);
  const card=cards[id],lesson=plan.lessons[id];
  if(lesson?.sec!==sec)throw Error('课节不一致 '+id);
  const record=card?await readGuide(id):(await import('./textbook-proofs.js')).default[sec];
  const guide=await physicsGuide(id,page=>link('回看课件第 '+page+' 页','/?course='+encodeURIComponent(id)+'&derive='+page),window.katex,record);
  const trap=guide.querySelector('.proof-trap');
  trap.remove();
  const proof=section('proof',kicker('关键推导'),guide);
  proof.classList.add('rd-proof');
  const goal=card?.goal || lesson.check.goal;
  const example=card?.example || model.exercise;
  const q=card || model.prediction;
  const intro=block('rd-opening',kicker('§ '+sec+'　'+data.secTitle),heading(model.question,1),p(model.context),
    exploration(model,q));
  intro.id='explore';
  const supplementary=lesson.check || lesson.independent;
  const self=challenge(supplementary || {question:record.trap,help:'回想推导时用到的条件。'+record.conditions,answer:record.counter});
  if(supplementary)guide.append(trap);
  const goalPanel=block('rd-goal',e('strong',null,'读完这一节'),p(goal),
    study?recallPrompt(study,card?.prerequisite):card && fold('先修知识',p(card.prerequisite)));
  const extra=sec==='1.1'?motionTest():worked(example);
  const resources=block('rd-links');
  for(const lab of plan.labs[sec]||[])resources.append(block('rd-task',link('进入实验 · '+lab.title,lab.url),lab.task && p(lab.task)));
  const guideLink=link('本节导学与学习反馈','/learn/study.html?'+guideQuery);
  const summary=section('recap',kicker('小结'),heading('把结论带走'),p(model.summary),block('rd-links',guideLink));
  if(card)personal(summary,user,id);
  const quiz=model.render ? null:section('predict',prediction(q));

  // Keep textbook order. Move the old media-first blocks to their actual use
  // point, and keep stable references for every graph and index target.
  const videos=[],sims=[];
  let examples=0;
  data.blocks.forEach((b,i)=>{
    const node=original[i];
    if(b.type==='example')improveExample(node,++examples);
    if(b.type==='video')videos.push(node);
    if(['simulation','interactive-3d','animation','embed'].includes(b.type) && i<4)sims.push(node);
  });
  const first=original[0];
  first.classList.add('rd-legacy-title');
  host.prepend(intro,goalPanel);
  if(quiz)goalPanel.after(quiz);
  const jump=original.find(v=>v.querySelector('.rd-example'));
  let anchor=jump;
  if(sec==='1.1')anchor=original.filter(v=>v.querySelector('.rd-example')).at(-1);
  if(sec==='5.3')anchor=original.find(v=>v.querySelector('h4')?.textContent.includes('应用举例'));
  if(sec==='13.2')anchor=original.find(v=>v.querySelector('h3')?.textContent.includes('循环做功'));
  if(anchor) anchor.before(...sims,...(sec==='1.1'?[]:[proof]));
  else host.append(...sims,proof);
  if(sec==='1.1' && anchor) (jump||anchor).before(proof);
  if(resources.children.length)proof.append(resources);
  host.append(extra,self,summary);
  if(videos.length)summary.after(...videos);
  if(id==='kin13-2')proof.after(extra);
  if(study)attachPractice({data,original,intro,proof,self,study,reveal});
  const nav=tools(data,id,guideQuery,plan);
  document.body.classList.add('rd-edition');
  host.setAttribute('data-reader',sec);
  readingPosition(host,nav,'textbook:mark:v1:'+id);
  addEventListener('beforeprint',()=>host.classList.add('rd-print'));
  addEventListener('afterprint',()=>host.classList.remove('rd-print'));
  // Bookmarks contain only section anchors. Any private notebook belongs to an authenticated session.
  addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
  document.addEventListener('visibilitychange',async()=>{
    if(document.hidden)return;
    try{const session=await api('/session');if(session.user?.id!==(await user)?.id)location.reload()}catch{}
  });
}
