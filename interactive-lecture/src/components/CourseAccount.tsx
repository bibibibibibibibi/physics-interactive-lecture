import { useEffect, useRef } from 'react'
import { ChevronDown, UserRound } from 'lucide-react'
import { classroomEntries, useCourseAccount, type CourseAccountState } from '@/lib/course-account'

export default function CourseAccount({ className = 'site-account', account, menu = false }: {
  className?: string
  account?: CourseAccountState
  menu?: boolean
}) {
  const observed = useCourseAccount(!account)
  const state = account ?? observed
  const { href, label } = state.link
  const disclosure = useRef<HTMLDetailsElement>(null)
  const trigger = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!menu) return
    function closeOutside(event: PointerEvent) {
      const element = disclosure.current
      if (element?.open && event.target instanceof Node && !element.contains(event.target)) element.open = false
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [menu])

  if (!menu) return <a className={className} data-site-account href={href}>{label}</a>

  return (
    <details ref={disclosure} className="site-account-menu" onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.currentTarget.open = false
        trigger.current?.focus()
      }
    }}>
      <summary ref={trigger} className={className} data-site-account><UserRound className="site-account-icon" size={16} aria-hidden="true" />{label}<ChevronDown size={13} aria-hidden="true" /></summary>
      <nav className="site-account-links" aria-label="班级教学">
        {state.status === 'loading' ? <span role="status">正在确认登录状态…</span>
          : classroomEntries(state).map(entry => <a key={entry.href} href={entry.href}>{entry.label}</a>)}
      </nav>
    </details>
  )
}
