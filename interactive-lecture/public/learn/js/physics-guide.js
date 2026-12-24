// The lesson player and the stand-alone study page share content and controls.
import { e, block, fold } from './study-core.js';

export function guideGroup(id) {
  if (id === 'kin5-3' || id === 'kin13-2') return 'models';
  if (/^kin(5|6|7|8|10)-/.test(id)) return 'fields';
  if (/^kin1[23]-/.test(id)) return 'thermal';
  if (/^(opt11|kin1[456])-/.test(id)) return 'modern';
  return 'classical';
}

export async function readGuide(id) {
  const url = new URL('../physics-guides/' + guideGroup(id) + '.json', import.meta.url);
  const response = await fetch(url, {cache:'no-cache'});
  if (!response.ok) throw Error('导学资源不可用');
  const records = await response.json();
  if (!Object.hasOwn(records, id)) throw Error('未找到本节推导');
  return records[id];
}

export function typeset(source, katex) {
  const parts = [];
  let cursor = 0;
  for (const match of source.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)) {
    const displayMode = match[1] != null;
    const node = e('span',{class:displayMode ? 'proof-display' : 'proof-inline'});
    katex.render(match[1] ?? match[2], node, {displayMode, trust:false, throwOnError:false});
    parts.push(source.slice(cursor, match.index), node);
    cursor = match.index + match[0].length;
  }
  return [...parts,source.slice(cursor)];
}

// A complete derivation stays in the document for print and accessibility.
// Do not send draft reasoning, expand/collapse state or guesses to the teacher.
export async function physicsGuide(id, slideLink, math, record) {
  const [guide, katex] = await Promise.all([record ?? readGuide(id), math ?? import('../../vendor/katex/katex.mjs').then(m=>m.default)]);
  const rich = s => typeset(s,katex);
  const paragraph = s => e('p',null,rich(s));
  const rows = guide.steps.map((step,i)=>e('li',{'data-order':i+1}, paragraph(step)));
  const steps = e('ol',{'aria-label':'逐步推导'},rows);
  const status = e('span',{'aria-live':'polite',class:'proof-count'});
  const next = e('button',{type:'button',class:'proof-next'});
  const toggle = e('button',{type:'button',class:'proof-toggle'});
  const result = block('proof-check',e('strong',null,'检验结果'), paragraph(guide.check));
  let shown = 1;
  function display(count) {
    shown = count;
    const complete = shown === rows.length;
    rows.forEach((row,i)=>{ row.hidden=i>=shown; });
    status.textContent = '第 '+shown+' / '+rows.length+' 步';
    next.textContent = '下一步';
    next.hidden = complete;
    toggle.textContent = complete ? '收起推导' : '全部展开';
    result.hidden = !complete;
  }
  next.onclick = () => {
    display(shown+1);
    if (next.hidden) toggle.focus({preventScroll:true});
    rows[shown-1].scrollIntoView({block:'nearest'});
  };
  toggle.onclick = () => {
    const reset = shown === rows.length;
    display(reset ? 1 : rows.length);
    if (reset) steps.scrollIntoView({block:'nearest'});
  };
  display(1);
  const jump = Number.isInteger(guide.page) && guide.page>0 ? slideLink?.(guide.page) : null;
  return block('physics-guide',
    e('h3',null,rich(guide.question)),
    block('proof-givens',e('strong',null,'适用条件'),paragraph(guide.conditions)),
    steps, block('proof-tools',status,next,toggle,jump),
    result,
    block('proof-trap',e('strong',null,'换个条件试试'),paragraph(guide.trap),
      fold('想好后看解析',paragraph(guide.counter))),
    guide.extensions && block('proof-more',e('strong',null,'继续推演'),
      guide.extensions.map(x=>fold(rich(x.title),x.body.map(paragraph)))),
    block('proof-bridge',e('strong',null,'联系起来'),paragraph(guide.bridge)));
}
