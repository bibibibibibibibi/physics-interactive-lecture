import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { PageTheme } from '@/lib/theme'
import type { WebElement, WebPage } from '@/lib/weblec'
import { composePage } from './slide-composition'

// Measure the complete page once, including text yet to be revealed. No
// duplicate diagrams, media or active questions are mounted for measurement.
export function useComposition(Element: typeof import('./SlideStage').Element, page: WebPage | null, enabled: boolean, theme?: PageTheme) {
  const ref = useRef<HTMLDivElement>(null)
  const active = enabled && page?.heading !== '封面' ? page : null
  const [layout, setLayout] = useState<{ source: WebPage; items: WebElement[] }>()
  const proof = useMemo(() => active && <div className="lecture-proof" ref={ref} aria-hidden="true" inert>
    {active.elements.map((el,i) => <div key={i}>
      {(el.tex || el.paras?.length || el.rows?.length) ? <Element el={el} theme={theme} t={0} /> : null}
    </div>)}
  </div>, [active, theme, Element])
  useLayoutEffect(() => {
    const host = ref.current
    if (!active || !host) return
    const arrange = () => {
      const items = composePage(active, host)
      setLayout({ source: active, items })
    }
    arrange()
    document.fonts.addEventListener('loadingdone', arrange)
    return () => document.fonts.removeEventListener('loadingdone', arrange)
  }, [active, theme, Element])
  return { proof, items: active && layout?.source === active ? layout.items : page?.elements }
}
