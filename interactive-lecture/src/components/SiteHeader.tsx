import CourseAccount from '@/components/CourseAccount'
import type { CourseAccountState } from '@/lib/course-account'
import type { ReactNode } from 'react'
import './catalog-header.css'

export interface SiteNavItem {
  href: string
  label: string
  current?: boolean
}

interface SiteHeaderProps {
  nav?: SiteNavItem[]
  sticky?: boolean
  account?: CourseAccountState
  home?: boolean
  actions?: ReactNode
}

export default function SiteHeader({ nav, sticky = false, account, home = false, actions }: SiteHeaderProps) {
  const standalone = document.documentElement.hasAttribute('data-native-offline')
  const brand = (
    <>
    {(home || sticky) && <svg className="site-orbit" aria-hidden="true" viewBox="0 0 44 44" fill="none">
      <ellipse cx="22" cy="22" rx="21" ry="9" transform="rotate(-58 22 22)" stroke="currentColor" strokeWidth="2.2"/>
      <ellipse cx="22" cy="22" rx="21" ry="9" transform="rotate(-18 22 22)" stroke="#fff" strokeWidth="2.2"/>
      <circle cx="22" cy="22" r="4.3" fill="currentColor"/>
    </svg>}
    {home ? <span className="teaching-institute">暨南大学<span>物理学系</span></span> : <span className="site-brand-caption">
      <span className="site-brand-name">物含妙理</span>
      <span className="site-brand-department">暨南大学物理学系</span>
    </span>}
    </>
  )
  return (
    <>
      {!standalone && <link rel="stylesheet" href="/assets/site-header.css" precedence="default" />}
      <header className={sticky ? 'site-header site-header-sticky' : 'site-header'}>
        <div className="site-bar">
          {home ? <div className="site-brand">{brand}</div>
            : <a className="site-brand" href="/" aria-label="物含妙理首页">{brand}</a>}
          {!!nav?.length && (
            <nav className="site-nav" aria-label="课程板块">
              {nav.map(item => item.current
                ? <span key={item.href} aria-current="page">{item.label}</span>
                : <a key={item.href} href={item.href}>{item.label}</a>)}
            </nav>
          )}
          {actions}
          {!standalone && <CourseAccount account={account} menu />}
        </div>
      </header>
    </>
  )
}
