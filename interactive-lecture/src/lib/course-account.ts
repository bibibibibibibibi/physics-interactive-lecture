import { useEffect, useState } from 'react'

type CourseUser = { role: 'teacher' | 'student'; mustChangePassword?: boolean }
type AccountLink = { label: string; href: string }

export type CourseAccountState = {
  status: 'loading' | 'ready' | 'unavailable'
  user: CourseUser | null
  link: AccountLink
}

type AccountRuntime = {
  courseAccount: (user: CourseUser | null) => AccountLink
  observeCourseSession: (render: (user: CourseUser | null) => void, options: {
    onPending: () => void
    onUnavailable: () => void
  }) => () => void
}

const loading: CourseAccountState = { status: 'loading', user: null, link: { label: '账号', href: '/classroom/' } }
const unavailable: CourseAccountState = { status: 'unavailable', user: null, link: { label: '登录', href: '/classroom/' } }

export function classroomEntries(account: CourseAccountState): AccountLink[] {
  if (account.status === 'loading') return []
  if (account.status === 'unavailable') return [{ href: account.link.href, label: '班级登录' }]
  if (!account.user) return [
    { href: '/classroom/?role=student', label: '学生登录' },
    { href: '/classroom/?role=teacher', label: '教师登录' },
  ]
  if (account.user.mustChangePassword) return [{ href: account.link.href, label: '设置密码' }]
  if (account.user.role === 'teacher') return [
    { href: '/classroom/?role=teacher&view=semester', label: '学期课表' },
    { href: '/classroom/?role=teacher&view=assignments', label: '作业管理' },
  ]
  return [
    { href: '/classroom/?role=student&view=semester', label: '本周课程' },
    { href: '/classroom/?role=student&view=assignments', label: '我的作业' },
  ]
}

export function useCourseAccount(enabled = true) {
  const [account, setAccount] = useState<CourseAccountState>(loading)

  useEffect(() => {
    if (!enabled) return
    let mounted = true
    let dispose: (() => void) | undefined
    // Load the same public module as the textbook, including in Vite's development server.
    const accountRuntime = new URL('/assets/course-account.js', window.location.href).href
    import(/* @vite-ignore */ accountRuntime).then((runtime: AccountRuntime) => {
      if (!mounted) return
      dispose = runtime.observeCourseSession(user => setAccount({ status: 'ready', user, link: runtime.courseAccount(user) }), {
        onPending: () => setAccount(loading),
        onUnavailable: () => setAccount(unavailable),
      })
    }).catch(() => { if (mounted) setAccount(unavailable) })
    return () => {
      mounted = false
      dispose?.()
    }
  }, [enabled])

  return account
}
