import { block, e, fold, p } from './study-core.js';
import { typeset } from './physics-guide.js';
import { button } from './textbook-exploration.js';

const rich = text => typeset(text,window.katex);

export function studyGroup(sec) {
  const chapter=Number(sec.split('.')[0]);
  return chapter<=4?'mechanics':chapter<=8?'fields':chapter<=11?'waves':'modern';
}

// Section numbers are stable even where a recording is split over several
// reading pages or a section has no corresponding recorded lesson.
export function figureIndex(blocks,read) {
  const label=s=>s?.match(/图\s*(\d+-[A-Z]?\d+(?:\([a-z]\))?)/)?.[1];
  const target=label(read);
  if(!target)return -1;
  return blocks.findIndex(b=>b.type==='figure' && label(b.caption)===target);
}

export function recallPrompt(study,prerequisite) {
  const check=fold('核对先修知识',p(rich(study.ready)));
  if(prerequisite)check.append(block('rd-caption','本节用到的基础　',prerequisite));
  if(study.review) {
    const {id,sec,label}=study.review;
    const ch='ch'+sec.split('.')[0].padStart(2,'0');
    const href='./textbook.html?ch='+ch+'&sec='+sec+'&via=review#concept-'+encodeURIComponent(id);
    check.append(e('a',{href,target:'_blank',rel:'noopener',title:'在新标签页查阅原文'},
      '回看 §'+sec+'　'+label+' ↗'));
  }
  return block('rd-recall',e('strong',null,'先想一想'),p(rich(study.recall)),check);
}

// Keep practice in this page only. Revisiting a diagram should never reload
// the reader, reset a slider or submit an attempt to a student's class.
export function attachPractice({data,original,intro,proof,self,study,reveal}) {
  const target=figureIndex(data.blocks,study.read);
  const figure=target<0?intro.querySelector('.rd-figure'):original[target];
  const cue=block('rd-cue',e('strong',null,'读图'),p(rich(study.read)));
  (figure.closest('.rd-scene') || figure).after(cue);
  figure.classList.add('rd-study-figure');
  const bridge=block('rd-cue rd-bridge',e('strong',null,'推导补一步'),p(rich(study.bridge)));
  proof.querySelector('.physics-guide').after(bridge);

  const result=e('div',{class:'rd-feedback',role:'status','aria-atomic':'true'});
  const question=e('p',{id:'rd-problem'},rich(study.task));
  const choices=e('div',{class:'rd-options',role:'group','aria-labelledby':question.id});
  const solution=reveal(study.steps.map(s=>e('li',null,rich(s))),
    block('ex-answer',e('strong',null,'答案　'+'ABC'[study.correct]+'　'),rich(study.choices[study.correct])));
  const practice=block('rd-practice',question,choices,result,solution);
  const heading=self.querySelector('h2');
  const subtitle=e('h3',null,heading.textContent);
  heading.textContent='试一道新题';
  heading.after(practice,subtitle);
  self.querySelector('.rd-kicker').textContent='独立检验 · 不计分';

  let last;
  const back=button('回到自测',()=>{
    last.focus({preventScroll:true});
    self.scrollIntoView({block:'start'});
    back.remove();
  },'rd-plain');
  function review(area,scrollTarget) {
    area.append(back);
    back.focus({preventScroll:true});
    scrollTarget.scrollIntoView({block:'start'});
  }
  const paths=block('rd-tools rd-revisit',
    button('回看图示',()=>review(cue,figure),'rd-plain'),
    button('回看推导',()=>review(bridge,proof),'rd-plain'));
  paths.hidden=true;
  result.after(paths);
  const options=study.choices.map((choice,index)=>{
    const item=button([e('b',null,'ABC'[index]),e('span',null,rich(choice))],()=>{
      last=item;
      back.remove();
      const ok=index===study.correct;
      for(const option of options){
        option.setAttribute('aria-pressed',String(option===item));
        option.classList.toggle('try-again',option===item && !ok);
      }
      paths.hidden=ok;
      result.classList.toggle('try-again',!ok);
      result.replaceChildren(e('strong',null,ok?'判断正确':'再试一次'),p(rich(study.feedback[index])));
      // Keep the selected answer and its diagnostic in view on small screens.
      result.scrollIntoView({block:'nearest'});
    },'rd-choice');
    item.setAttribute('aria-pressed','false');
    return item;
  });
  choices.append(...options);
}
