import { createRoot } from 'react-dom/client'
import { SketchBoard } from './SketchBoard'
import { chapter1 } from './sketches-1'
import { chapter2 } from './sketches-2'
import { chapter3 } from './sketches-3'

// Loaded on the first explicit request to adjust a drawing. A fresh root
// owns the modal and its animation, leaving the reader's place untouched.
export function openBookDiagram(key:string,step:number,title:string,button:HTMLButtonElement) {
  const model=chapter1[key]??chapter2[key]??chapter3[key]
  if(!model || !button.isConnected || document.querySelector('dialog[open]'))return
  const host=document.createElement('div')
  const root=createRoot(host)
  function finish() {
    root.unmount()
    if(button.isConnected)button.focus({preventScroll:true})
  }
  root.render(<SketchBoard model={model} step={step} teacher={false} title={title} closeBook={finish}/>)
}
