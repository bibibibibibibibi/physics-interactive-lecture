// Chromium's print preview, Safari and PDF exporters can signal printing in
// different orders. Capture only closed proofs, once per print session.
export function enablePrint(){
  const printing=matchMedia('print')
  let closed
  function preparePrint(){
    if(closed)return
    closed=Array.from(document.querySelectorAll(
      '#course details.extra-steps:not([open]), #course details.proof-check:not([open]), .td-reading details:not([open])'
    ))
    for(const proof of closed)proof.open=true
  }
  function restoreReading(){
    if(!closed)return
    for(const proof of closed)proof.open=false
    closed=undefined
  }
  window.addEventListener('beforeprint',preparePrint)
  window.addEventListener('afterprint',restoreReading)
  const onMedia=()=>printing.matches?preparePrint():restoreReading()
  if(printing.addEventListener)printing.addEventListener('change',onMedia)
  else printing.addListener(onMedia)
}
