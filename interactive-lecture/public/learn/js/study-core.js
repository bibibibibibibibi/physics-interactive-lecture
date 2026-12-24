import { courseAccount } from '../../assets/course-account.js';

export const params = new URLSearchParams(globalThis.location?.search);
export const e = (tag, props, ...content) => {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props || {})) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (value != null) node.setAttribute(name, value);
  }
  node.append(...content.flat(Infinity).filter(child => child != null && child !== false));
  return node;
};
export const block = (cls, ...content) => e('div', {class: cls}, ...content);
export const p = (...content) => e('p', null, ...content);
export const note = (...content) => e('p', {class:'note'}, ...content);
export const link = (name, href, cls, {target}={}) =>
  e('a', {href, class:cls, target, rel:target==='_blank'?'noopener':null}, name);
export const fold = (name, ...content) => e('details', null, e('summary',null,name), ...content);
export const buttons = (...content) => block('buttons', ...content);
export const keyOf = meeting => meeting ? meeting.week + '-' + meeting.number : null;
export function getLocal(key) {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
}
export function saveLocal(key, data) {
  try { sessionStorage.setItem(key, JSON.stringify(data)); } catch { /* A single-page attempt still works. */ }
}

export async function api(route, data, method='POST') {
  const response = await fetch('/api/classroom' + route, {
    credentials:'same-origin', cache:'no-store', signal:AbortSignal.timeout(8000),
    ...(data && {method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)}),
  });
  const payload = await response.json();
  if (!response.ok) throw Error(payload.error || '暂时无法连接班级。');
  return payload;
}

// Academic content works offline from the classroom service. Only an enrolled
// account can use the named class, and only published slots can receive checks.
export async function classroom() {
  const account = document.getElementById('account');
  let user;
  const context = {checks:[], classes:[]};
  try {
    ({user} = await api('/session'));
    context.sessionId = user?.id;
    const {label,href} = courseAccount(user);
    account.textContent = label;
    account.href = href;
    if (!user || user.mustChangePassword) return context;
    context.user = user;
    context.teacher = user.role === 'teacher';
    const {classes} = await api('/classes');
    context.classes = classes;
    let previous;
    try { previous = sessionStorage.getItem('classroom-selection:'+user.id); } catch {}
    const wanted = params.get('class') || previous;
    const selected = classes.find(c => c.id === wanted) || (!params.has('class') && classes.length === 1 ? classes[0] : null);
    if (!selected) return context;
    context.path = '/classes/' + encodeURIComponent(selected.id);
    const [schedule, data, results] = await Promise.all([api(context.path + '/semester'),
      context.teacher ? null : api(context.path), context.teacher ? null : api(context.path + '/checks')]);
    Object.assign(context, {selected, data, schedule, checks:results?.checks ?? []});
  } catch {
    context.offline = true;
    if (!user) account.textContent = '班级登录';
  }
  return context;
}

export function planFor(plan, ctx) {
  const published = ctx.schedule?.published;
  const planToShow = ctx.teacher && params.get('preview') === '1' ? ctx.schedule?.draft : published;
  if (!planToShow) return plan.meetings;
  return planToShow.weeks.flatMap(({number:week, meetings}) => meetings.map((slot, i) => {
    const match = m => m.lessonIds.join('|') === slot.lessonIds.join('|');
    const original = plan.meetings.find(m => match(m) && m.week === week && m.number === i+1)
      ?? plan.meetings.find(match);
    return {...original, ...slot, week, number:i+1, custom:true};
  }));
}

export function studyURL(ctx, id, meeting, week) {
  const q = new URLSearchParams();
  if (id) q.set('lesson',id);
  if (meeting || week) q.set('week', meeting?.week ?? week);
  if (meeting) q.set('meeting',meeting.number);
  if (ctx.selected) q.set('class',ctx.selected.id);
  if (ctx.teacher && params.get('preview') === '1') q.set('preview',1);
  return '/learn/study.html?' + q;
}
export function withStudy(href, ctx, id, meeting) {
  const url = new URL(href, location.origin);
  const q = new URL(studyURL(ctx,id,meeting), location.origin).searchParams;
  q.set('study',id);
  q.delete('lesson');
  for (const [key,value] of q) url.searchParams.set(key,value);
  return url.pathname + url.search;
}
export function classURL(ctx, query) {
  return '/classroom/?' + new URLSearchParams({
    ...(ctx.selected && {class:ctx.selected.id}),
    ...(ctx.user && {role:ctx.user.role}),
    ...query,
  });
}
