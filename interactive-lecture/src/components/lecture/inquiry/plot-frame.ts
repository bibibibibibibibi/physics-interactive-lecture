// In the board the task and model have their own column. Use the available
// drawing area for the curve, slider and live values. Opening the native
// dialog restores the comparison table in the very same browsing context.
const style=`
  html[data-plot-inline] .thermal-plot {
    display:grid; place-items:center; width:100%; height:100dvh; max-width:none; min-height:0;
    grid-template-columns:minmax(0,1fr); grid-template-rows:minmax(0,1fr); gap:0; padding:0
  }
  html[data-plot-inline] .exploration { width:min(100%,137dvh) }
  html[data-plot-inline] :is(.explore-model,.explore-tools,.thermal-plot section),
  html[data-plot-wait] .explore-tools button:last-child { display:none }
  .thermal-plot .explore-insight { overflow:auto; justify-content:safe center; font-size:clamp(15px,4cqw,24px) }
  .thermal-plot .explore-insight button { flex:none }
  .thermal-plot tbody td { white-space:nowrap; overflow-wrap:normal }
  .thermal-plot .explore-tools :is(button,span) { min-width:0 }
  .thermal-plot .explore-tools button { flex:none }
  @media (max-width:500px) {
    /* Reserve three equally wide numeric columns. Put the quantity and
       its unit above the row so a minus sign or exponent never wraps. */
    .thermal-plot table, .thermal-plot :is(thead,tbody) { display:block }
    .thermal-plot tr { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)) }
    .thermal-plot tr>*:first-child { grid-column:1/-1; max-width:none; padding:.45em .16em .04em; border:0 }
    .thermal-plot thead th:first-child { position:absolute; width:1px; height:1px; clip-path:inset(50%); overflow:hidden }
    .thermal-plot thead th,.thermal-plot tbody td { padding:.3em .05em; font-size:clamp(12px,3.8vw,16px); text-align:center }
    .thermal-plot .explore-tools button { min-height:36px; font-size:clamp(12px,3.55vw,16px) }
    .thermal-plot .explore-tools { height:auto; min-height:44px }
    .thermal-plot .explore-insight button { min-height:36px; font-size:14px }
  }
`
export function fitPlot(doc:Document, dialog:HTMLDialogElement, allow:boolean) {
  if(!doc.getElementById('iq-plot-frame')){
    const sheet=doc.createElement('style')
    sheet.id='iq-plot-frame'
    sheet.textContent=style
    doc.head.append(sheet)
  }
  doc.documentElement.toggleAttribute('data-plot-inline',!dialog.open)
  doc.documentElement.toggleAttribute('data-plot-wait',!allow)
  if(!allow||!dialog.open)doc.querySelector<HTMLButtonElement>('.explore-insight button')?.click()
}
