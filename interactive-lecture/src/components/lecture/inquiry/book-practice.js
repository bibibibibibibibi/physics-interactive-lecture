export function focusPractice(container,answered=false){
  const target=container.querySelector(answered?'[role="status"]':'.lead')??container.querySelector('h2')
  if(!target)return
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'nearest'})
}

// Keep the printed figure independent from the learner's live adjustments.
function inspectFigure(source,title,trigger){
  const dialog=document.createElement('dialog')
  dialog.className='iq-sketch-focus book-figure-view'
  dialog.setAttribute('aria-label',title)
  dialog.innerHTML=`<header><strong></strong>
    <button type="button" aria-pressed="false">细看</button><button type="button">返回课本</button></header>
    <div class="iq-sketch-window" data-zoom="false"></div>`
  dialog.querySelector('strong').textContent=title
  const frame=dialog.querySelector('.iq-sketch-window')
  const img=document.createElement('img')
  img.src=source.src
  img.alt=source.alt
  frame.append(img)
  const [zoom,back]=dialog.querySelectorAll('button')
  zoom.onclick=()=>{
    const enlarge=frame.dataset.zoom!=='true'
    frame.dataset.zoom=String(enlarge)
    zoom.textContent=enlarge?'全图':'细看'
    zoom.setAttribute('aria-pressed',String(enlarge))
    frame.scrollTo(0,0)
  }
  back.onclick=()=>dialog.close()
  dialog.onclose=()=>{
    dialog.remove()
    if(trigger.isConnected)trigger.focus({preventScroll:true})
  }
  document.body.append(dialog)
  dialog.showModal()
}

export function diagramButton(key,title,step){
  const button=document.createElement('button')
  button.type='button'
  button.className='book-diagram'
  button.setAttribute('aria-haspopup','dialog')
  button.setAttribute('aria-label','调节图示，'+title)
  button.textContent='调节图示'
  button.onclick=async()=>{
    if(button.getAttribute('aria-busy')==='true')return
    button.setAttribute('aria-busy','true')
    try{
      const {openBookDiagram}=await import('./book-diagram.js')
      openBookDiagram(key,step(),title,button)
      button.textContent='调节图示'
    }catch{
      button.textContent='图示未载入，点按重试'
    }finally{
      button.removeAttribute('aria-busy')
    }
  }
  return button
}

function bindPicture(section,source,preview,lesson,page,current){
  const words=lesson.pictureNotes?.[page]
  const label=lesson.pages[page-2][0]
  const bar=document.createElement('div')
  bar.className='book-figure-tools'
  const button=words?diagramButton(lesson.id+'/'+page,label,current):document.createElement('button')
  if(words){
    source.classList.add('book-model')
    preview.classList.add('book-model')
    const text=document.createElement('span')
    text.textContent=words[4]
    text.className='book-figure-note book-original'
    const note=text.cloneNode(true)
    note.className='book-figure-note book-stage'
    bar.append(text,note)
  }else{
    button.type='button'
    button.className='book-diagram'
    button.setAttribute('aria-haspopup','dialog')
    button.setAttribute('aria-label','放大读图，'+label)
    button.textContent='放大读图'
    button.onclick=()=>inspectFigure(preview?.getClientRects().length?preview:source,label,button)
  }
  bar.append(button)
  for(const img of [source,preview]){
    if(!img)continue
    img.classList.add('book-picture')
    img.onclick=()=>button.click()
  }
  const anchor=preview??source
  anchor.after(bar)
  return (step,controls)=>{
    if(words)bar.querySelector('.book-stage').textContent=words[step]
    const active=section.closest('.book-practising')!==null
    const available=preview||step>=3
    // Once the figure has scrolled away, keep its single button by the
    // current question. The image itself remains clickable at every step.
    if(active&&available&&step>0&&controls)controls.append(button)
    else bar.append(button)
    bar.hidden=active&&!words&&(!available||button.parentNode!==bar)
  }
}

// The full text and figures remain in the document, including in print.
// This optional view only changes how much the reader reveals on screen.
export function bindPractice(main,lesson,inline,lecture) {
  main.classList.remove('book-practising')
  const select=main.querySelector('#jump')
  if(!select || !lesson.practice)return
  const mode=document.createElement('button')
  mode.type='button'
  mode.className='book-mode'
  mode.textContent='分步练习'
  mode.setAttribute('aria-pressed','false')
  mode.title='先判断，再逐步看推导与插图'
  select.after(mode)
  const params=new URLSearchParams(location.search)
  const saved=Number(params.get('practice'))
  const restore=params.has('practice')&&Number.isInteger(saved)&&saved>=0&&saved<=4&&
    Number(params.get('page'))===Number(select.value)
  const remember=(page,step)=>{
    const url=new URL(location.href)
    url.searchParams.set('page',String(page))
    if(step==null)url.searchParams.delete('practice')
    else url.searchParams.set('practice',String(step))
    url.hash='page-'+page
    history.replaceState(history.state,'',url)
  }
  const panels=lesson.practice.map(([hint,...questions],i)=>{
    const page=i+2
    const section=main.querySelector('#page-'+page)
    const headings=[...section.querySelectorAll(':scope > h3')]
    const end=section.querySelector(':scope > .conclusion')
    const source=section.querySelector(':scope > img')
    // Two transport examples revisit a first-chapter bench. The velocity
    // window uses its own histogram. All three already have page links.
    const cross=':scope > .actions a[href*="from=page"]'
    const apparatus=section.querySelector('.lab-strip.apparatus .actions a,'+cross)
    const stations=[...section.querySelectorAll('.lab-strip.apparatus a,'+cross)]
    const staged=source?.getAttribute('src').includes('/inquiry/p'+page+'-4-')
    const preview=staged?source.cloneNode():null
    const focus=document.createElement('div')
    focus.className='book-think'
    focus.tabIndex=-1
    focus.setAttribute('role','group')
    focus.setAttribute('aria-label','第 '+page+' 页分步练习')
    if(headings.length!==3 || !end)throw Error(lesson.id+' 第 '+page+' 页推导结构变化')
    if(preview){
      source.classList.add('book-original')
      preview.classList.add('book-stage')
      source.after(preview)
    }
    const groups=headings.map(h=>[h,h.nextElementSibling,h.nextElementSibling.nextElementSibling])
    let step=restore&&page===Number(select.value)?saved:0
    const cover=(node,hide)=>node.classList.toggle('book-covered',hide)
    const picture=source && bindPicture(section,source,preview,lesson,page,
      ()=>main.classList.contains('book-practising')?step:4)
    function render(move=false){
      focus.dataset.step=String(step)
      if(source){
        if(preview)preview.src=source.src.replace('-4-figure-','-'+step+'-figure-')
        else cover(source,step<3)
      }
      groups.forEach((group,j)=>group.forEach(n=>cover(n,j>=step)))
      cover(end,step<4)
      section.querySelectorAll(':scope > .extra-steps').forEach(n=>cover(n,step<4))
      const cue=step<3?inline(questions[step]):step===3?'盖住前面的推导，用一句话说出结论和适用条件。':'现在能独立复述这三步了吗？'
      const label=['核对第一步','核对第二步','核对第三步','查看小结','再练一次'][step]
      // Keep the current question next to the calculation that motivates it.
      const anchor=headings[step]??end
      if(step<4)anchor.before(focus)
      else end.after(focus)
      focus.innerHTML=`<div class="book-kicker">${step<3?'第 '+(step+1)+' 问　/　共 3 问':step===3?'独立概括':'回看'}</div>
        <p>${cue}</p>
        ${!step?'<details><summary>给我提示</summary><p>'+inline(hint)+'</p></details>':''}
        <div class="book-controls">
          <button type="button" class="primary" data-next>${label}</button>
          ${step>0?'<button type="button" data-prev>上一步</button>':''}
          <a href="${lecture(lesson,page).replaceAll('&','&amp;')}&amp;step=${Math.min(5,step+2)}&amp;practice=${step}">听这一步</a>
        </div>`
      const controls=focus.querySelector('.book-controls')
      picture?.(step,controls)
      if(apparatus){
        const open=apparatus.cloneNode(false)
        open.className='book-experiment'
        open.textContent='做实验'
        open.setAttribute('aria-label','打开本页实验台，'+lesson.pages[i][0])
        controls.append(open)
      }
      focus.querySelector('[data-next]').onclick=()=>{step=(step+1)%5;render(true)}
      const prev=focus.querySelector('[data-prev]')
      if(prev)prev.onclick=()=>{step--;render(true)}
      linkPractice(true)
      if(move){
        remember(page,step)
        focus.focus({preventScroll:true})
        const at=step===0?section:step===4?end:headings[step-1]
        at.scrollIntoView({block:'start'})
      }
    }
    function linkPractice(active) {
      for(const a of [...stations,...focus.querySelectorAll('.book-experiment')]){
        const url=new URL(a.href)
        if(active)url.searchParams.set('practice',String(step))
        else url.searchParams.delete('practice')
        a.href=url.href
      }
    }
    return {page,section,render,step:()=>step,picture,linkPractice}
  })
  function switchPractice(move){
    const current=panels[Math.max(0,Number(select.value)-2)]??panels[0]
    const on=main.classList.toggle('book-practising')
    if(on)panels.forEach(p=>p.render())
    else panels.forEach(p=>{p.picture?.(4);p.linkPractice(false)})
    mode.textContent=on?'阅读全文':'分步练习'
    mode.setAttribute('aria-pressed',String(on))
    if(move){
      remember(current.page,on?current.step():null)
      current.section.scrollIntoView({block:'start'})
    }
  }
  mode.onclick=()=>switchPractice(true)
  if(restore)switchPractice(false)
  select.addEventListener('change',()=>{
    const panel=panels[Number(select.value)-2]
    if(panel && main.classList.contains('book-practising'))
      queueMicrotask(()=>remember(panel.page,panel.step()))
  })
}
