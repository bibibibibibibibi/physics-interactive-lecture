// The archived labs run in their own documents. Reflow their existing controls
// and canvases at dialog size. A recording, seek or manual adjustment continues
// to use the same browsing context and physical model.
const narrow: Record<string,string> = {
  'ai-platform-link.html': `
    html,body { min-height:100vh }
    body { display:grid; align-items:center }
    a { padding:.6em; overflow-wrap:anywhere; line-height:1.5; text-align:center; text-wrap:balance;
        font-size:clamp(20px,min(8.4vw,13vh),74px); text-underline-offset:.23em }
    html[data-expanded] a { font-size:clamp(19px,3vw,32px) }
    a span { display:block; font-size:min(.97em,7.95vw); white-space:nowrap; font-family:Arial,sans-serif }
    @media (max-width: 720px) {
      a { max-width:100%; box-sizing:border-box; padding:16px; font-size:19px; line-height:1.65; overflow-wrap:anywhere }
    }`,
  'sim_turntable.html': `
    body.embed-record .expsec.embed-record-show::before {
      content:"暂停时只改读数，点“继续”记录新点。";
      flex:none; order:3; font-size:14px; line-height:1.4; color:#375778; text-align:center
    }
    @media (max-width: 680px) {
      body.embed #panelwrap, body.embed-record #panelwrap { width:calc(100% - 24px); left:12px }
      body.embed #datawrap { width:min(300px,calc(100% - 24px)); right:12px }
      body.embed #panel, body.embed-record #panel { padding:10px 12px }
      body.embed-record .expsec.embed-record-show {
        left:12px; bottom:12px; top:auto; width:calc(100% - 24px);
        height:clamp(278px,49vh,470px); padding:10px; overflow:auto
      }
      body.embed-record .expsec .grp { display:flex; align-items:center; flex-wrap:wrap; gap:5px }
      body.embed-record .expsec .grp #recReadout { order:3; width:100%; margin:0; font-size:14px; line-height:1.4 }
      body.embed-record .expsec .grp::after {
        content:"向右收臂 · 红线 L，蓝线 ω，橙线 K";
        order:4; width:100%; font-size:14px; font-weight:400; line-height:1.4; color:#375778
      }
      body.embed-record #expPlot { width:100%; min-height:170px; object-fit:contain }
    }`,
  'sim_induction.html': `
    @media (max-width: 940px) {
      body { padding:8px; font-size:17px }
      .lab { grid-template-columns:minmax(0,1fr); gap:8px }
      .panel, .stage, .charts { padding:10px; min-width:0 }
      .panel { display:flex; flex-wrap:wrap; gap:6px }
      .panel h2, .fieldctl, .tubectl, .note { width:100% }
      .lab h2 { font-size:19px; margin:0 0 4px }
      label, .stats, .chartlabel, .status { font-size:17px; line-height:1.4 }
      .status { min-height:0; margin-bottom:4px }
      .stats { gap:3px }
      label { margin:6px 0 2px }
      input { height:26px; margin:0 }
      button { margin:2px; padding:6px 10px; min-height:39px; font-size:16px }
      .note { padding-top:6px; margin:2px 0 0; font-size:15px; line-height:1.45 }
      .stage svg { height:auto; width:100%; max-height:310px }
      .charts { display:block }
      .charts canvas { height:auto; width:100% }
    }`,
  'sim-resonance.html': `
    @media (max-width: 820px) {
      html,body { height:auto; font-size:16px }
      body { padding:7px }
      .lab { height:auto; grid-template-columns:minmax(0,1fr); gap:8px }
      .controls, .view, body[data-mode=phase] .view { min-width:0; padding:9px; overflow:visible }
      h1, h2 { font-size:19px; margin:0 0 5px }
      .controls label, .subhead, .time-control, .readout { font-size:16px; margin:4px 0 }
      .status, .note, .view-foot { font-size:15px; line-height:1.35; margin:4px 0; min-height:0 }
      .legend, body[data-compare="1"] .legend { font-size:15px; line-height:1.32; gap:6px; min-height:0 }
      body[data-compare="1"] .legend { grid-template-columns:minmax(0,1fr) }
      body[data-compare="1"] .legend br { display:none }
      body[data-compare="1"] .legend small { margin-left:6px }
      .time-control input { min-width:0 }
      .presets { grid-template-columns:repeat(auto-fit,minmax(68px,1fr)); gap:5px; margin:4px 0 }
      .actions { display:flex; flex-wrap:wrap; gap:5px; margin:6px 0 }
      .actions button, .presets button { font-size:16px; padding:6px 7px; min-height:39px; flex:1 1 auto }
      .canvaswrap, body[data-compare="1"] .canvaswrap { min-height:255px; flex:0 0 255px }
      body[data-mode=phase] .canvaswrap { flex:0 0 378px }
      .springwrap { height:151px }
    }`,
  'sim-mri.html': `
    @media (max-width: 950px) {
      html, body { height:auto; font-size:21px }
      .controls { gap:9px }
      .controls button { padding:8px 14px; min-height:52px }
      .controls input { height:38px }
      .setting, .stage, .values, .footer { white-space:normal; font-size:20px }
      .figures { flex:none; gap:9px; grid-template-columns:minmax(0,1fr) }
      .panel { min-width:0; padding:8px }
      .canvaswrap { flex:0 0 267px }
      h2 { font-size:23px }
    }`,
  'sim_standing.html': `
    body[data-view="basin"] main { display:flex; flex-direction:column; justify-content:center }
    body[data-view="basin"] .basin-controls { flex-wrap:wrap }
    @media (max-width: 740px) {
      main,body[data-view="basin"] main { padding:10px }
      .toolbar,body[data-view="basin"] .toolbar { flex-wrap:wrap; gap:6px; align-items:center }
      .toolbar h1,body[data-view="basin"] .toolbar h1 { font-size:20px; flex:0 0 100%; line-height:1.4 }
      .toolbar button { white-space:nowrap; padding:7px 10px; font-size:20px; min-height:50px }
      .toolbar .status { font-size:16px }
      body[data-view="basin"] #step-back,body[data-view="basin"] #step-forward { display:inline-block }
      body[data-view="basin"] #basin { height:min(90vw,386px) }
      body[data-view="basin"] .basin-legend { display:flex; flex-wrap:wrap; gap:10px; font-size:20px }
      .mode-controls label { flex-wrap:wrap; gap:7px; min-width:0 }
      #boundary { max-width:100% }
    }`,
  'sim_aperture.html': `
    @media (max-width: 1000px) {
      html,body { overflow:auto; height:auto; min-height:100% }
      #teaching { position:relative; inset:auto; min-height:100vh; padding:10px; display:flex; flex-direction:column; gap:10px }
      .dual-main, .record-main, .aperture-card, #controlsBar, #opticsNote {
        position:static; width:100%; height:auto; max-width:none; inset:auto
      }
      .dual-main, .record-main { grid-template-columns:minmax(0,1fr); gap:10px }
      .teach-card { padding:12px }
      .teach-title { font-size:26px; margin:0 0 8px }
      .teach-note, #paramHint, #opticsNote { font-size:22px; line-height:1.35; margin:0 }
      #viewport { left:0; right:0; top:0; bottom:auto; height:315px }
      #scene3d { width:100%; height:315px }
      .aperture-card { margin-top:310px }
      #patternView { flex:none; height:250px }
      #dualPattern { flex:none; height:218px }
      #modelPlot { flex:none; height:326px }
      #profileView { flex:none; height:362px }
      #recordTable, #recordTable th { font-size:22px }
      #recordTable td, #recordTable th { padding:3px }
      #profileStatus, #recordStatus { flex:none; min-height:0; margin:7px 0 0; font-size:23px; line-height:1.4 }
      #controlsBar { margin-top:auto; display:flex; flex-wrap:wrap; gap:9px }
      #parameterBox { flex:0 0 100% }
      #paramLabel { font-size:25px; gap:12px; margin:0 0 4px }
      #teachSlider { height:40px; margin:0 }
      .teach-buttons { width:100%; gap:10px }
      .teach-buttons button { flex:1; min-height:56px; padding:8px 10px; font-size:24px }
    }`,
  'sim_grating.html': `
    @media (max-width: 930px) {
      html, body.embed-chart { height:auto; overflow:auto }
      .embed-chart main { grid-template-columns:minmax(0,1fr); height:auto; min-height:100vh; gap:10px }
      .embed-chart .stage { order:-1; overflow:visible; min-width:0 }
      .embed-chart .stage-head h2, .embed-chart .embed-readout { font-size:26px }
      .embed-chart .canvas-wrap:has(#plot) { flex:0 0 auto }
      .embed-chart #plot { flex:none; height:auto; object-fit:contain }
      .embed-chart .controls { overflow:visible; min-width:0 }
      .embed-chart .controls h2, .embed-chart .stage-head h2 { margin-bottom:6px }
      .embed-chart .legend { flex-wrap:wrap; font-size:22px }
      .embed-chart .embed-actions { margin-top:12px }
      .embed-chart .embed-actions button { width:auto; min-width:32%; margin:0 8px 0 0 }
      .embed-chart .embed-manual { margin:8px 0 }
    }`,
  'sim_phase.html': `
    @media (max-width: 1010px) {
      html,body { height:auto; overflow:auto }
      #app { grid-template-rows:auto auto auto; padding:12px; height:auto; gap:14px }
      header { flex-wrap:wrap; gap:5px; white-space:normal; padding-bottom:10px }
      #title { font-size:25px }
      #model, #note { white-space:normal; font-size:21px; line-height:1.4 }
      main { min-width:0; overflow-x:auto }
      main:after { content:"左右滑动查看整幅图"; color:#486276; font-size:20px }
      #plot { width:100%; min-width:1000px; height:510px }
      /* A full swipe from the piston should reveal both axes of the p–v plot. */
      #app:has(#parameter[max="3.3"]) #plot { min-width:880px }
      footer { padding-top:12px }
      #controls, #focus-controls { flex-wrap:wrap; white-space:normal }
      #focus-controls { flex:0 0 100% }
      #controls button { font-size:22px; min-height:53px }
      #slider-label { min-width:120px }
      #parameter { min-width:calc(100% - 325px) }
    }`,
  'sim_compton.html': `
    @media (max-width: 940px) {
      html,body { height:auto; overflow:auto }
      #app {
        width:100%; height:auto; position:relative; inset:auto!important;
        transform:none!important; padding:8px; display:flex; flex-direction:column; gap:8px
      }
      .main, .polar .main { grid-template-columns:minmax(0,1fr); gap:8px }
      .top, .metrics { flex-wrap:wrap; gap:6px }
      .top h1, h2 { font-size:18px }
      #sceneTitle::before, #chartTitle::before { content:"原图" }
      .panel { padding:9px; min-width:0 }
      svg.scene, svg.chart, .polar svg.scene, .polar svg.chart { height:auto }
      .caption, .polar .caption, .clockstatus, .small, .hint, .metrics { font-size:15px; line-height:1.4 }
      .metrics { padding:5px 0; justify-content:flex-start; gap:6px 13px }
      .controls, .polar .controls { grid-template-columns:repeat(auto-fit,minmax(235px,1fr))!important; gap:10px }
      .controls label, .controls button { font-size:17px }
      #constantControl p:first-of-type { font-size:18px!important }
    }`,
}

export function fitSpecialFrame(doc:Document,src:string) {
  const file=src.split(/[?#]/,1)[0].split('/').pop()
  if (!file || !Object.hasOwn(narrow,file) || doc.head.querySelector('style[data-special-frame]')) return
  if(file==='ai-platform-link.html'){
    const a=doc.querySelector('a')
    if(a?.hostname==='up.physxuanmin.cloud'){
      const domain=doc.createElement('span')
      domain.textContent=a.hostname
      a.replaceChildren('进入原课程平台',domain)
    }
  }
  const style=doc.createElement('style')
  style.dataset.specialFrame=file
  style.textContent=narrow[file]
  doc.head.appendChild(style)
}
