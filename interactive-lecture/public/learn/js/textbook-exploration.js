import {e,block,p,fold} from './study-core.js';
import pilots from './inquiry-models.js';

export async function inquiryFor(sec){
  if(Object.hasOwn(pilots,sec)) return pilots[sec];
  const chapter=Number(sec.split('.')[0]);
  const module=await (chapter<=6?import('./inquiry-mechanics.js'):chapter<=11?import('./inquiry-waves.js'):import('./inquiry-modern.js'));
  return module.default[sec];
}
export const button=(text,onclick,cls='rd-button')=>e('button',{type:'button',class:cls,onclick},text);
export const kicker=text=>block('rd-kicker',text);
export function equation(source){
  const out=block('rd-equation');
  window.katex.render(source,out,{displayMode:true,throwOnError:false,trust:false});
  return out;
}
export const number=n=>{
  if(n===0) return '0';
  if(Math.abs(n)>=1e5 || Math.abs(n)<0.0001) return n.toExponential(3).replace('e+','e').replaceAll('-','−');
  return String(+n.toPrecision(5)).replace('-','−');
};
export function quantize([lo,hi,step],x) {
  const at=lo+step*Math.round((x-lo)/step);
  return +Math.min(hi,Math.max(lo,at)).toPrecision(12);
}
// Keep axes fixed during exploration. Endpoints, signs and actual extrema matter.
export function plot(m){
  const [min,max,step]=m.range;
  // Include selectable positions as well as a smooth background sample.
  // A grid of 500 intervals alone skips both interference nulls in 10-4.
  const abscissas=new Set(Array.from({length:501},(_,i)=>i===500?max:min+(max-min)*i/500));
  for(let i=0;i<=Math.round((max-min)/step);i++) abscissas.add(quantize(m.range,min+i*step));
  const curve=[...abscissas].sort((a,b)=>a-b).map(x=>[x,m.fn(x)]);
  const ys=curve.map(pair=>pair[1]);
  // Suppress roundoff at a zero crossing, including for quantities in atomic units.
  const scale=Math.max(...ys.map(Math.abs));
  const clean=y=>Math.abs(y)<scale*1e-14 ? 0 : y;
  const minY=clean(Math.min(...ys)),maxY=clean(Math.max(...ys));
  const tick=y=>number(+y.toPrecision(3)).replace(/\.?0+(?=e)/,'');
  const pad=(maxY-minY || Math.abs(maxY) || 1)*.06;
  const lo=minY-pad,hi=maxY+pad;
  const X=x=>80+452*(x-min)/(max-min),Y=y=>216-184*(y-lo)/(hi-lo);
  const svgTicks=Array.from({length:5},(_,i)=>{
    const x=min+(max-min)*i/4;
    const raw=minY+(maxY-minY)*i/4;
    const y=lo<0 && hi>0 && Math.abs(raw)<scale*0.0001 ? 0 : raw;
    const at=X(x),top=Y(y);
    return `<path d="M${at} 32V216" class="grid"/><text x="${at}" y="242" class="tick">${tick(x)}</text>`+
      (maxY===minY && i!==0?'':`<path d="M80 ${top}H532" class="grid"/><text x="72" y="${top+5}" class="tick" style="text-anchor:end">${tick(clean(y))}</text>`);
  }).join('');
  const base=svgTicks+(lo<0 && hi>0?`<path d="M80 ${Y(0)}H532" class="axis"/>`:'')+
    (min<0 && max>0?`<path d="M${X(0)} 32V216" class="axis"/>`:'')+
    '<path class="jade" fill="none" stroke-width="3.3" stroke-linejoin="round" d="M'+
      curve.map(([x,y])=>X(x).toFixed(2)+' '+Y(y).toFixed(2)).join('L')+'"/>';
  return (t,preview=false,reference=null)=>{
    const y=clean(m.fn(t)),px=X(t),py=Y(y);
    let mark='',why='';
    if(reference!==null){
      const a=X(reference),b=clean(m.fn(reference));
      mark='<circle cx="'+a+'" cy="'+Y(b)+'" r="12" class="blue" stroke-width="3" fill="none"/>';
      why='蓝圈记录了 '+m.x+' = '+number(reference)+' 时的读数 '+number(b)+'。'+
        (reference===t?'改变横轴的值，比较两次读数。':'当前读数与记录值之差为 '+number(clean(y-b))+'，单位同纵轴。');
    }
    return {why,svg:base+mark+`<path class="amber" fill="none" stroke-width="1.8" stroke-dasharray="5 4" d="M80 ${py}H${px}V216"/>
      <circle fill="white" class="amber" stroke-width="4" cx="${px}" cy="${py}" r="7"/>`,
      stats:[[m.y,number(y)]],caption:'横轴　'+m.x+'　·　拖动图中圆点或调节滑块'};
  };
}
export function prediction(card,question,onDone){
  const answer=block('rd-feedback');
  answer.setAttribute('role','status');
  const options=card.options.map((s,i)=>button([e('b',null,'ABCDEF'[i]),e('span',null,s)],()=>{
    options.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const ok=i===card.correct;
    answer.replaceChildren(e('strong',null,ok?'判断正确':'再想一步'),p(card.feedback[i]));
    answer.classList.toggle('try-again',!ok);
    if(onDone)onDone();
  },'rd-choice'));
  return block('rd-prediction',kicker('先判断'),e('h3',null,question || card.prediction),block('rd-options',options),answer);
}
export function exploration(m,card){
  const [min,max,step,start]=m.range;
  const model=m.render || plot(m);
  const plotNode=block('rd-plot');
  const caption=e('figcaption');
  const chart=e('figure',{class:'rd-figure'},!m.render && block('rd-axis-title',m.y),plotNode,caption);
  const stats=block('rd-stats');
  const comment=e('p',{class:'rd-insight'});
  const value=e('output',{for:'rd-slider'});
  const input=e('input',{type:'range',id:'rd-slider',min,max,step,value:start});
  const presets=m.presets ?? [...new Set([min,start,max])];
  const list=block('rd-presets',presets.map(n=>button(number(n),()=>update(n),'rd-preset')));
  let reference=null;
  const pin=button('记下读数',()=>{
    const t=input.valueAsNumber;
    reference=reference===null?t:null;
    update(t);
  },'rd-plain rd-pin');
  const reset=button('还原条件',()=>{reference=null;update(start)},'rd-plain');
  const actions=block('rd-actions',!m.render&&pin,reset);
  const controls=block('rd-controls',block('rd-scale',e('label',{for:'rd-slider'},m.x),value),input,list,stats,comment,actions);
  stats.setAttribute('aria-live','polite');
  const panel=block('rd-side');
  const defs='<defs>'+['jade','amber','blue'].map(c=>`<marker id="tip-${c}" markerWidth="13" markerHeight="12" refX="11" refY="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 12 6 0 12Z" fill="var(--${c})"/></marker>`).join('')+'</defs>';
  function update(t,preview=false){
    input.value=t;
    const {svg,caption:legend,stats:rows,why}=model(t,preview,reference);
    pin.textContent=reference===null?'记下读数':'清除记录';
    pin.setAttribute('aria-pressed',String(reference!==null));
    value.textContent=number(t);
    const info=rows.map(([name,qty])=>name+' '+qty).join('，');
    plotNode.innerHTML='<svg viewBox="0 0 572 265" role="img">'+defs+svg+'</svg>';
    plotNode.firstChild.setAttribute('aria-label',legend+(preview?'':'。'+m.x+' '+number(t)+'。'+info));
    caption.textContent=legend;
    stats.replaceChildren(...rows.map(([label,qty])=>block('rd-stat',e('span',null,label),e('strong',null,qty))));
    comment.textContent=why||'';
    comment.setAttribute('aria-live','polite');
    comment.hidden=!why;
    Array.from(list.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(presets[i]===t)));
  }
  input.oninput=()=>update(input.valueAsNumber);
  if(m.render){
    const toggle=button('直接探索',()=>{
      panel.replaceChildren(controls);
      update(start);
      input.focus({preventScroll:true});
      if(chart.getBoundingClientRect().top < 95)chart.scrollIntoView({block:'start'});
    },'rd-plain');
    function ask(){
      toggle.className='rd-plain'; toggle.textContent='直接探索';
      panel.replaceChildren(prediction(m.prediction||card,m.prompt,()=>{
        toggle.className='rd-button';toggle.textContent='改变条件，检验判断';
        update(start);
      }),toggle);
      update(start,true);
    }
    actions.append(button('回到原题',()=>{ask();panel.querySelector('button').focus({preventScroll:true})},'rd-plain'));
    ask();
  }else{
    function move(ev){
      const r=plotNode.getBoundingClientRect();
      const fraction=((ev.clientX-r.left)*572/r.width-80)/452;
      update(quantize(m.range,min+(max-min)*fraction));
    }
    plotNode.classList.add('draggable');
    plotNode.onpointerdown=ev=>{
      if(ev.button!==0)return;
      plotNode.setPointerCapture(ev.pointerId); move(ev);
    };
    plotNode.onpointermove=ev=>{if(plotNode.hasPointerCapture(ev.pointerId))move(ev)};
    panel.append(controls);
    update(start);
  }
  const explanation=fold('对照公式，解释图中变化',equation(m.formula),p(m.read));
  explanation.className='rd-explain';
  return block('rd-lab',block('rd-scene',chart,panel),explanation);
}
