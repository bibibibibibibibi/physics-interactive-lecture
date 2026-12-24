export function courseAccount(user, guestHref = '/classroom/') {
  if (!user) return { label: '登录', href: guestHref };
  const teacher = user.role === 'teacher';
  const href = '/classroom/?role=' + (teacher ? 'teacher' : 'student');
  if (user.mustChangePassword) return { label: '设置密码', href };
  return { label: teacher ? '已登录 · 教师' : '已登录 · 学生', href };
}

export function observeCourseSession(onUser, { immediate = true, onPending, onUnavailable } = {}) {
  let active;
  async function refresh() {
    if (document.visibilityState === 'hidden') return;
    active?.abort();
    const request = new AbortController();
    active = request;
    onPending?.();
    let session;
    try {
      const response = await fetch('/api/classroom/session', {
        credentials: 'same-origin', cache: 'no-store', signal: request.signal,
      });
      if (!response.ok) throw new Error('Session unavailable');
      session = await response.json();
      if (!session || !Object.hasOwn(session, 'user')) throw new Error('Session unavailable');
    } catch {
      if (!request.signal.aborted) onUnavailable?.();
      return;
    }
    if (!request.signal.aborted) onUser(session.user);
  }

  const restore = event => { if (event.persisted) void refresh(); };
  window.addEventListener('pageshow', restore);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', refresh);
  if (immediate) void refresh();

  return () => {
    active?.abort();
    window.removeEventListener('pageshow', restore);
    window.removeEventListener('focus', refresh);
    document.removeEventListener('visibilitychange', refresh);
  };
}

export function observeCourseAccount(render) {
  let checked = false;
  return observeCourseSession(user => {
    checked = true;
    render(courseAccount(user));
  }, {
    onUnavailable() {
      if (!checked) render(courseAccount(null));
    },
  });
}

const links = globalThis.document?.querySelectorAll('a[data-course-account]') ?? [];
if (links.length && location.protocol !== 'file:') {
  observeCourseAccount(({ label, href }) => {
    for (const link of links) {
      link.textContent = label;
      link.href = href;
    }
  });
}
