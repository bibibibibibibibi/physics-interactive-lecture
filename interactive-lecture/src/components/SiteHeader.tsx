import CourseAccount from '@/components/CourseAccount'
import type { CourseAccountState } from '@/lib/course-account'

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
}

export default function SiteHeader({ nav, sticky = false, account, home = false }: SiteHeaderProps) {
  const brand = (
    <span className="site-brand-caption">
      <span className="site-brand-name">物含妙理</span>
      <span className="site-brand-department">暨南大学物理学系</span>
    </span>
  )
  return (
    <>
      <link rel="stylesheet" href="/assets/site-header.css" precedence="default" />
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
          <CourseAccount account={account} menu />
        </div>
      </header>
    </>
  )
}
