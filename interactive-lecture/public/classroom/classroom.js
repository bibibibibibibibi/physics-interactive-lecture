import { courseAccount, observeCourseSession } from '../assets/course-account.js';
import { mathEditor, mathText } from './assignment-math.js';
import { answerMathEditor } from './assignment-answer.js';
import { questionResponse } from './question-response.js';
import { semesterPlanPage } from './semester-plan.js';
import { gradingDrafts } from './grading-drafts.js';
import { notebookUrl, noteEditor } from '../learn/js/notebook.js';
import { livePoll } from '../learn/js/class-poll.js';
import { handoff, reflectionForm, reviewArchive } from '../learn/js/instructor.js';

const root = document.querySelector('#app');
const params = new URLSearchParams(location.search);
const landingRole = params.get('role') === 'teacher' ? 'teacher' : 'student';
const explicitRole = ['teacher', 'student'].includes(params.get('role')) ? landingRole : null;
const requestedChapter = params.get('chapter') ?? '';
const requestedLesson = params.get('lesson') ?? '';
const requestedAssignment = params.get('assignment') ?? '';
const requestedDiscussion = params.get('view') === 'discussion';
const requestedPublish = params.get('view') === 'publish';
const requestedSemester = params.get('view') === 'semester';
const requestedWeek = Number(params.get('week'));
const isWorkbenchEntry = !requestedChapter && !requestedLesson && !requestedAssignment && !params.has('view');
const state = {
  user: null, aiEnabled: false, classes: [], classId: '', classData: null,
  chapters: [], additionalAssignmentGroups: [], library: null, analytics: null, assignment: null, discussion: null,
  lesson: null, lessonError: '', classLesson: null, lessonCatalog: null, lessonHistory: false,
  view: requestedSemester ? 'semester' : requestedChapter || requestedDiscussion ? 'topics' : 'assignments', chapter: requestedChapter,
  notice: '', error: '', working: false, allTopics: false, transcriptLimit: 30, drafts: new Map(), attachmentDrafts: new Map(),
  semester: null, semesterWeek: 1, semesterEditing: false, semesterEdits: new Map(), semesterCompose: null,
  homeworkFilter: null, homeworkOrder: 'release',
};
const dateFormatter = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short', hourCycle: 'h23' });
const teacher = () => state.user?.role === 'teacher';
const classPath = () => `/classes/${state.classId}`;
const chapterName = id => [...state.chapters, ...state.additionalAssignmentGroups].find(chapter => chapter.id === id)?.title ?? id;
const dateLabel = iso => iso ? dateFormatter.format(new Date(iso)) : '无截止时间';
const canSubmit = assignment => !assignment.archived && !assignment.practice && ['open', 'late'].includes(assignment.phase);
const phaseLabel = { scheduled: '待发放', open: '收集中', late: '补交中', closed: '已结束' };
const score = (value, max) => value == null ? '暂无评分' : `${value} / ${max} 分`;

function assignmentSections(assignment) {
  if (assignment?.sections?.length) return assignment.sections;
  return assignment?.lessonId ? [{ id: assignment.lessonId, title: assignment.lessonTitle, chapter: assignment.chapter }] : [];
}

const assignmentTitle = assignment => assignment.batchTitle ?? assignment.title;
const includesSection = (assignment, lessonId) => Boolean(lessonId && assignmentSections(assignment).some(section => section.id === lessonId));

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs ?? {})) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(name, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child != null && child !== false) node.append(child);
  }
  return node;
}

const box = (className, ...content) => el('div', { class: className }, content);
const panel = (...content) => el('section', { class: 'panel stack' }, content);
const heading = (label, size = 'h2') => el(size, null, label);
const muted = text => el('p', { class: 'muted' }, text);
const paragraph = text => el('p', { class: 'text-wrap' }, text);
const empty = text => el('p', { class: 'empty' }, text);
const tag = (text, extra = '') => el('span', { class: `tag ${extra}` }, text);
const link = (label, href, className, extra = {}) => el('a', { href, class: className, ...extra }, label);
const details = (label, ...content) => el('details', { class: 'inner' }, el('summary', null, label), content);
let fieldCount = 0;
function field(label, control) {
  control.id = `classroom-field-${++fieldCount}`;
  return el('div', { class: 'field' }, el('label', { for: control.id }, label), control);
}
const input = (name, attrs = {}) => el('input', { name, ...attrs });
const textarea = (name, rows = 3, value = '', attrs = {}) => el('textarea', { name, rows, ...attrs }, value);
const errorBox = message => el('p', { class: 'notice error', role: 'alert', tabindex: '-1' }, message);
const submit = label => el('button', { type: 'submit', class: 'primary' }, label);
const pathAssignment = id => `${classPath()}/assignments/${id}`;
const pathTopic = id => `${classPath()}/topics/${id}`;
const pathLesson = id => '/lessons/' + encodeURIComponent(id);
const roleMismatch = () => state.user && explicitRole && state.user.role !== explicitRole;
const teacherDestinations = [
  ['overview', '教学概览'], ['assignments', '作业管理'], ['semester', '学期课表'],
  ['manage-topics', '讨论管理'], ['analytics', '学情分析'], ['students', '学生管理'],
];
const teacherPageNames = new Map([...teacherDestinations, ['assignment', '作业批改'],
  ['publish-lesson', '布置作业'], ['lesson-catalog', '按小节查看'], ['lesson', '本节作业']]);
function teacherHref(view, classId = state.classId) {
  const query = new URLSearchParams({ role: 'teacher' });
  if (classId) query.set('class', classId);
  if (view !== 'overview') query.set('view', view === 'publish-lesson' ? 'publish' : view);
  return '/classroom/?' + query;
}
const assignmentsHref = (role = state.user?.role ?? landingRole) => `/classroom/?role=${role}&view=assignments`;
const semesterHref = (week, role = state.user?.role ?? landingRole) =>
  (role === 'teacher' ? teacherHref('semester') : `/classroom/?role=${role}&view=semester`) + (week ? '&week=' + week : '');
const usernameField = () => field('账号', input('username', { autocomplete: 'username', maxlength: 64, required: true, autocapitalize: 'none', spellcheck: 'false' }));
const passwordField = (label, name, isNew = false) => field(label, input(name, { type: 'password', autocomplete: isNew ? 'new-password' : 'current-password', maxlength: 128, minlength: isNew ? 10 : null, required: true }));

function draftText(key, name, rows, current, options) {
  return textarea(name, rows, state.drafts.get(key) ?? current, {
    ...options, oninput: event => state.drafts.set(key, event.currentTarget.value),
  });
}

async function api(path, method = 'GET', payload) {
  let response;
  const multipart = payload instanceof FormData;
  try {
    response = await fetch(`/api/classroom${path}`, {
      method, credentials: 'same-origin', cache: 'no-store',
      ...(multipart ? { body: payload } : payload !== undefined && {
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      }),
    });
  } catch {
    throw new Error('无法连接课程后台，请检查网络后重试。');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(data?.error || '课程后台未响应，请刷新后重试。');
    error.status = response.status;
    throw error;
  }
  return data;
}

function beginWork() {
  if (state.working) return false;
  state.working = true;
  root.setAttribute('aria-busy', 'true');
  return true;
}

function endWork() {
  state.working = false;
  root.removeAttribute('aria-busy');
}

function action(label, fn, className = 'secondary', attrs = {}) {
  return el('button', {
    type: 'button', class: className, ...attrs,
    onclick: async event => {
      if (!beginWork()) return;
      const button = event.currentTarget;
      button.disabled = true;
      try {
        await fn();
      } catch (error) {
        showError(error.message);
      } finally {
        button.disabled = false;
        endWork();
      }
    },
  }, label);
}

function form(content, buttonLabel, onSubmit, pending = '正在保存…') {
  const error = errorBox('');
  error.hidden = true;
  const button = submit(buttonLabel);
  return el('form', {
    class: 'stack',
    onsubmit: async event => {
      event.preventDefault();
      if (!beginWork()) return;
      const values = new FormData(event.currentTarget);
      error.hidden = true;
      button.disabled = true;
      button.textContent = pending;
      try {
        await onSubmit(values);
      } catch (exception) {
        error.textContent = exception.message;
        error.hidden = false;
        error.focus();
      } finally {
        button.disabled = false;
        button.textContent = buttonLabel;
        endWork();
      }
    },
  }, content, error, button);
}

function select(name, choices, selected, attrs = {}) {
  return el('select', { name, ...attrs }, choices.map(([value, label]) =>
    el('option', { value, selected: value === selected }, label)));
}

function chapterSelect(selected, { all = false, assignmentGroups = false, onChange } = {}) {
  const chapters = assignmentGroups ? [...state.chapters, ...state.additionalAssignmentGroups] : state.chapters;
  const choices = chapters.map(chapter => [chapter.id, chapter.title]);
  if (all) choices.unshift(['', '全部章节']);
  return select('chapter', choices, selected, onChange ? { onchange: onChange } : {});
}

function showError(message) {
  const existing = root.querySelector('#global-error');
  const error = errorBox(message);
  error.id = 'global-error';
  if (existing) existing.replaceWith(error);
  else (root.querySelector('.surface, .auth-panel') ?? root).prepend(error);
  error.focus();
}

function display(message = '', focus = false) {
  state.notice = message;
  render();
  if (focus) root.querySelector('h1')?.focus({ preventScroll: false });
}

let lastTeacherAddress = '';
function render() {
  const signedIn = state.user && !state.user.mustChangePassword && !roleMismatch();
  document.body.classList.toggle('teacher-mode', Boolean(signedIn && teacher()));
  const accountTitle = (state.user && !roleMismatch() ? teacher() : landingRole === 'teacher') ? '教师后台' : '学生工作台';
  const contextTitle = state.view === 'semester' ? (teacher() ? '学期课表' : '本周课程')
    : signedIn && !teacher() && state.view === 'assignments' && state.classData ? '我的作业'
      : state.lesson && (state.lesson.title + (['topics', 'discussion'].includes(state.view) ? ' · 讨论' : ' · 作业'));
  document.title = `${signedIn && teacher() ? teacherPageNames.get(state.view) || accountTitle : contextTitle || accountTitle} · 物含妙理`;
  const account = document.querySelector('[data-site-account]');
  if (account && signedIn && teacher()) {
    const menu = el('details', { class: 'site-account-menu teacher-account', 'data-site-account': '' },
      el('summary', { class: 'site-account' }, state.user.name, el('span', { 'aria-hidden': 'true', class: 'teacher-chevron' })),
      box('teacher-account-panel stack compact', muted('教师账号 · ' + state.user.username),
        details('修改密码', passwordForm()), action('退出登录', logout, 'text-button')));
    account.replaceWith(menu);
  } else if (account) account.textContent = state.user ? courseAccount(state.user).label : '未登录';
  const board = { analytical: 'analysis', special: 'special' }[state.lesson?.chapter] ?? 'physics';
  const courseNav = document.querySelector('[data-site-course-nav]');
  if (courseNav) {
    courseNav.hidden = board === 'physics';
    courseNav.querySelectorAll('[data-site-board]').forEach(link => {
      if (link.dataset.siteBoard === board) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }
  root.replaceChildren(signedIn ? workbench() : authPage());
  root.querySelector('h1')?.setAttribute('tabindex', '-1');
  lastTeacherAddress = signedIn && teacher() ? location.pathname + location.search : '';
}

function authPage() {
  const mismatch = roleMismatch();
  const role = mismatch ? landingRole : state.user?.role ?? landingRole;
  const isTeacher = role === 'teacher';
  const change = !mismatch && state.user?.mustChangePassword;
  const title = change ? '设置个人密码' : isTeacher ? '教师登录' : '学生登录';
  const description = change ? `${state.user.name}，请将临时密码更换为至少 10 个字符的新密码。`
    : isTeacher ? '管理班级和作业，查看讨论记录，并据此调整下一次课的教学。'
      : '查看班级作业与批改反馈，在章节讨论中检验自己的物理推理。';
  const roleLinks = box('auth-links', [
    ['student', '学生入口'], ['teacher', '教师入口'],
  ].map(([value, label]) => {
    const query = new URLSearchParams({ role: value });
    if (value === 'student' && requestedChapter) query.set('chapter', requestedChapter);
    if (requestedLesson) query.set('lesson', requestedLesson);
    if (requestedAssignment) query.set('assignment', requestedAssignment);
    if (requestedDiscussion) query.set('view', 'discussion');
    if (requestedPublish && value === 'teacher') query.set('view', 'publish');
    if (value === 'teacher' && params.has('class')) query.set('class', params.get('class'));
    if (value === 'teacher' && teacherDestinations.some(([id]) => id === params.get('view'))) query.set('view', params.get('view'));
    if (value === 'teacher' && requestedPublish && requestedWeek >= 1 && requestedWeek <= 16) query.set('week', String(requestedWeek));
    if (requestedSemester) {
      query.set('view', 'semester');
      if (requestedWeek >= 1 && requestedWeek <= 16) query.set('week', String(requestedWeek));
    }
    return link(label, query.size ? `?${query}` : './', null, { 'aria-current': value === role ? 'page' : null });
  }));
  const content = mismatch ? [roleLinks, muted(`当前已登录${teacher() ? '教师' : '学生'}账号。`),
    action(`退出并切换到${isTeacher ? '教师' : '学生'}登录`, logout, 'primary')]
    : change
    ? [passwordForm(true), action('退出登录', logout)]
    : [roleLinks, form([usernameField(), passwordField('密码', 'password')], '登录', async values => {
      await enter(await api('/login', 'POST', Object.fromEntries(values)));
    }, '正在登录…'), isTeacher ? null : muted('请使用教师分配的课程账号。')];
  const errors = [state.error, state.lessonError].filter(Boolean).map(errorBox);
  if (state.lesson) {
    return box('lesson-guest', lessonHeading(state.lesson, { context: muted(change ? '修改密码后继续' : '请登录课程账号'), discussion: requestedDiscussion }), el('section', {
      id: 'lesson-login', class: 'panel stack guest-account', 'aria-label': title,
    }, heading(title), errors, content));
  }
  return box('auth', el('section', { class: 'auth-intro' }, heading(title, 'h1'), el('p', null, description)),
    el('section', { class: 'auth-panel', 'aria-label': title }, errors, content));
}

function passwordForm(temporary = false) {
  return form([
    passwordField(temporary ? '当前临时密码' : '当前密码', 'currentPassword'),
    passwordField('新密码（至少 10 个字符）', 'newPassword', true),
    passwordField('再次输入新密码', 'confirmation', true),
  ], temporary ? '保存并进入' : '保存新密码', async values => {
    if (values.get('newPassword') !== values.get('confirmation')) throw new Error('两次输入的新密码不一致。');
    const session = await api('/password', 'POST', { currentPassword: values.get('currentPassword'), newPassword: values.get('newPassword') });
    if (temporary) await enter(session);
    else {
      state.user = session.user;
      state.aiEnabled = session.aiEnabled;
      display('密码已更新。');
    }
  });
}

function rememberClass(id) {
  const key = `classroom-selection:${state.user.id}`;
  try {
    if (id === undefined) return sessionStorage.getItem(key);
    sessionStorage.setItem(key, id);
  } catch {
    return null;
  }
}

async function enter(session) {
  state.user = session.user;
  state.aiEnabled = session.aiEnabled;
  state.error = '';
  if (session.user && !session.user.mustChangePassword && !roleMismatch()) {
    try {
      const [{ chapters, additionalAssignmentGroups }, { classes }, library] = await Promise.all([
        api('/chapters'), api('/classes'), teacher() ? api('/library') : null,
      ]);
      state.chapters = chapters;
      state.additionalAssignmentGroups = additionalAssignmentGroups ?? [];
      state.classes = classes;
      state.library = library;
      state.chapter = chapters.some(chapter => chapter.id === requestedChapter) ? requestedChapter : '';
      const previous = params.get('class') || rememberClass();
      if (classes.length) await chooseClass(classes.find(item => item.id === previous)?.id ?? classes[0].id);
      else state.classData = null;
    } catch (error) {
      display();
      showError(error.message);
      return;
    }
  }
  display('', Boolean(session.user));
}

async function logout() {
  await api('/logout', 'POST', {});
  location.reload();
}

function formalLessonAssignments(classLesson) {
  return classLesson?.assignments.filter(item => !item.practice && !item.archived) ?? [];
}

async function selectedLessonAssignment(classId, classLesson, selectedId = '') {
  const assignments = formalLessonAssignments(classLesson);
  const selected = assignments.find(item => item.id === selectedId) ?? assignments[0];
  return selected ? api(`/classes/${classId}/assignments/${selected.id}`) : null;
}

function pinnedAssignmentId() {
  return new URLSearchParams(location.search).get('assignment') ?? '';
}

async function chooseClass(id) {
  const firstClass = !state.classId;
  const switching = !firstClass && state.classId !== id;
  const query = new URLSearchParams(location.search);
  const askedView = query.get('view');
  const initialTeacherView = teacherPageNames.has(askedView) && !['assignment', 'lesson', 'publish-lesson'].includes(askedView)
    ? askedView : 'overview';
  const teacherView = switching && teacher()
    ? teacherDestinations.find(([view]) => view === state.view)?.[0] ?? 'assignments'
    : initialTeacherView;
  const loadLesson = state.lesson && !(teacher() && switching);
  const [classData, classLesson] = await Promise.all([
    api(`/classes/${id}`), loadLesson ? api(`/classes/${id}${pathLesson(state.lesson.id)}`) : null,
  ]);
  const wantsDiscussion = !teacher() && (['topics', 'discussion'].includes(state.view) || Boolean(state.chapter) && !classLesson);
  const selectedId = teacher() && switching ? '' : pinnedAssignmentId();
  let assignment = null;
  if (classLesson) {
    state.lessonError = '';
    if (!wantsDiscussion) {
      try {
        assignment = await selectedLessonAssignment(id, classLesson, selectedId);
      } catch (error) {
        state.lessonError = error.message;
      }
    }
  } else if (selectedId && [...classData.assignments, ...(classData.archivedAssignments ?? [])]
    .some(item => item.id === selectedId)) {
    assignment = await api(`/classes/${id}/assignments/${selectedId}`);
  }
  const publish = teacher() && !switching && askedView === 'publish' && !assignment && !formalLessonAssignments(classLesson).length;
  if (publish || teacher() && teacherView === 'lesson-catalog') await loadLessonCatalog();
  const wantsSemester = !loadLesson && !assignment && !wantsDiscussion && !publish && (teacher() ? teacherView === 'semester'
    : state.view === 'semester' || firstClass && isWorkbenchEntry && classData.hasPublishedSemester);
  const publishWeek = publish && !classLesson && Number.isInteger(requestedWeek) && requestedWeek >= 1 && requestedWeek <= 16;
  const semester = wantsSemester || publishWeek ? await loadSemester(id) : null;
  let semesterCompose = null;
  if (publishWeek) {
    const lessonIds = semester.draft.weeks[requestedWeek - 1].meetings.flatMap(meeting => meeting.lessonIds);
    semesterCompose = await weekAssignmentSelection(id, classData.assignments, lessonIds, requestedWeek);
  }
  const analytics = teacher() && teacherView === 'analytics' && !assignment && !classLesson && !publish
    ? await api(`/classes/${id}/analytics`) : null;
  state.classData = classData;
  state.classLesson = classLesson;
  if (state.classId !== id) state.homeworkFilter = null;
  state.classId = id;
  rememberClass(id);
  if (switching && teacher()) {
    state.lesson = null;
    state.lessonError = '';
    state.chapter = '';
  }
  state.view = wantsSemester ? 'semester' : wantsDiscussion ? 'topics' : assignment ? 'assignment'
    : publish ? 'publish-lesson' : classLesson ? 'lesson' : teacher() ? teacherView : 'assignments';
  state.semester = semester;
  state.semesterWeek = semester ? (firstClass && (requestedSemester || publishWeek) && Number.isInteger(requestedWeek) && requestedWeek >= 1 && requestedWeek <= 16
    ? requestedWeek : semester.currentWeek ?? (semester.period === 'ended' ? 16 : 1)) : 1;
  state.semesterEditing = false;
  state.semesterCompose = semesterCompose;
  state.assignment = assignment;
  state.lessonHistory = false;
  state.discussion = null;
  state.analytics = analytics;
  state.transcriptLimit = 30;
  if (switching && teacher()) history.replaceState(null, '', teacherHref(state.view));
}

async function refreshClass() {
  state.classData = await api(classPath());
}

async function loadLessonCatalog() {
  if (!state.lessonCatalog) state.lessonCatalog = (await api('/lessons')).lessons;
}

async function loadSemester(id = state.classId) {
  const [schedule, plan] = await Promise.all([api(`/classes/${id}/semester`),
    fetch('/learn/study-plan.json', {cache:'no-cache'}).then(r => r.json()).catch(() => null),
    teacher() ? loadLessonCatalog() : null]);
  state.studyPlan = plan;
  return schedule;
}

let refreshingAssignments = false;

async function refreshStudentList(automatic = false) {
  const { classId, view, lessonHistory } = state;
  if (teacher() || !state.classData || !['assignments', 'lesson', 'semester'].includes(view)) return;
  const interacting = () => state.working || document.hidden || (root.contains(document.activeElement)
    && document.activeElement.matches('input, textarea, select, button, a, summary'));
  if (automatic && (refreshingAssignments || interacting())) return;
  const lessonView = view === 'lesson';
  const previous = lessonView ? state.classLesson : state.classData;
  const previousSemester = state.semester;
  refreshingAssignments = true;
  try {
    const [latest, semester] = await Promise.all([api(classPath() + (lessonView ? pathLesson(state.lesson.id) : '')),
      view === 'semester' ? loadSemester(classId) : null]);
    const assignment = lessonView && !lessonHistory
      ? await selectedLessonAssignment(classId, latest, pinnedAssignmentId()) : null;
    if (state.classId !== classId || state.view !== view || state.lessonHistory !== lessonHistory || (automatic && interacting())) return;
    if (lessonView) state.classLesson = latest;
    else state.classData = latest;
    if (semester) {
      if (semester.currentWeek && state.semesterWeek === previousSemester?.currentWeek) state.semesterWeek = semester.currentWeek;
      state.semester = semester;
    }
    if (assignment) {
      state.assignment = assignment;
      state.view = 'assignment';
      display('', true);
    } else if (!automatic) display('已更新作业。', true);
    else if (JSON.stringify(previous.assignments) !== JSON.stringify(latest.assignments)
      || JSON.stringify(previous.archivedAssignments) !== JSON.stringify(latest.archivedAssignments)
      || semester && JSON.stringify(previousSemester) !== JSON.stringify(semester)) render();
  } catch (error) {
    if (!automatic) throw error;
  } finally {
    refreshingAssignments = false;
  }
}

async function navigate(view, { keepLessonList = false } = {}) {
  if (view === 'semester') {
    const [semester] = await Promise.all([loadSemester(), refreshClass()]);
    state.semester = semester;
    state.semesterCompose = null;
  } else if (view === 'analytics') {
    const [report] = await Promise.all([api(`${classPath()}/analytics`), refreshClass()]);
    state.analytics = report;
  } else if (['overview', 'assignments', 'students', 'topics', 'manage-topics'].includes(view)) {
    await refreshClass();
    if (['topics', 'manage-topics'].includes(view) && !state.chapters.some(chapter => chapter.id === state.chapter)) state.chapter = '';
  } else if (view === 'lesson' || (view === 'publish-lesson' && state.lesson)) {
    const lesson = await api(classPath() + pathLesson(state.lesson.id));
    const assignment = keepLessonList ? null : await selectedLessonAssignment(state.classId, lesson, pinnedAssignmentId());
    state.classLesson = lesson;
    state.assignment = assignment;
    state.lessonHistory = keepLessonList;
    if (view === 'lesson' && new URLSearchParams(location.search).get('view') === 'publish') {
      history.replaceState(null, '', hrefLesson(state.lesson.id));
    }
    if (assignment) view = 'assignment';
    else if (view === 'publish-lesson') await loadLessonCatalog();
  } else if (view === 'lesson-catalog' || view === 'publish-lesson') {
    await Promise.all([loadLessonCatalog(), refreshClass()]);
  }
  state.view = view;
  if (teacher() && (teacherDestinations.some(([id]) => id === view) || view === 'lesson-catalog')) {
    state.lesson = null;
    state.classLesson = null;
    state.lessonError = '';
    const url = view === 'semester' ? semesterHref(state.semesterWeek) : teacherHref(view);
    if (location.pathname + location.search !== url) history.pushState(null, '', url);
  } else if (teacher() && view === 'publish-lesson') {
    const url = state.lesson ? hrefLesson(state.lesson.id, { publish: true }) : teacherHref(view);
    if (location.pathname + location.search !== url) history.pushState(null, '', url);
  }
  display('', true);
}

function classPicker() {
  return state.classes.length ? field('当前班级', select('class', state.classes.map(item => [item.id, item.name]), state.classId, {
    onchange: async event => {
      const control = event.currentTarget;
      if (!beginWork()) {
        control.value = state.classId;
        return;
      }
      control.disabled = true;
      try {
        await chooseClass(control.value);
        display('', true);
      } catch (error) {
        control.value = state.classId;
        showError(error.message);
      } finally {
        control.disabled = false;
        endWork();
      }
    },
  })) : null;
}

const teacherNarrow = window.matchMedia('(max-width: 760px)');

function teacherWorkbench() {
  const hasClass = Boolean(state.classData);
  const active = teacherDestinations.find(([view]) => view === state.view)?.[0] ?? 'assignments';
  const createClass = form(field('班级名称', input('name', { maxlength: 100, required: true })), '创建班级', async values => {
    const { id } = await api('/classes', 'POST', { name: values.get('name') });
    const list = await api('/classes');
    state.classes = list.classes;
    await chooseClass(id);
    await navigate('overview');
    display('班级已创建。', true);
  });
  const menu = el('nav', { id: 'teacher-sections', 'aria-label': '教师后台', hidden: teacherNarrow.matches },
    teacherDestinations.map(([id, label]) => link(label, teacherHref(id), 'teacher-nav-link', {
      'aria-current': active === id ? 'page' : null,
    })));
  const toggle = el('button', { type: 'button', class: 'teacher-menu-toggle', 'aria-controls': menu.id, 'aria-expanded': 'false',
    onclick: event => {
      menu.hidden = !menu.hidden;
      event.currentTarget.setAttribute('aria-expanded', String(!menu.hidden));
    } }, '工作台导航', el('span', { class: 'teacher-chevron', 'aria-hidden': 'true' }));
  const sidebar = el('aside', { class: 'teacher-sidebar', 'aria-label': '教师工作台导航' },
    box('teacher-class-context', hasClass ? classPicker() : muted('教师工作台'), hasClass ? toggle : null),
    hasClass ? [menu, details('新建班级', createClass)] : null);
  const title = !hasClass ? '创建第一个班级' : state.view === 'assignment' ? assignmentTitle(state.assignment.assignment)
    : state.view === 'lesson' && state.lesson ? state.lesson.title : teacherPageNames.get(state.view) ?? '教学概览';
  const hasParent = hasClass && ['assignment', 'publish-lesson', 'lesson-catalog', 'lesson'].includes(state.view);
  const header = el('header', { class: 'teacher-heading' },
    box('teacher-heading-text', hasParent ? link('返回作业管理', teacherHref('assignments'), 'teacher-back') : null,
      heading(title, 'h1'), hasClass && state.view === 'overview'
        ? muted(new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())) : null),
    hasClass && ['overview', 'assignments'].includes(state.view) ? link('布置作业', teacherHref('publish-lesson'), 'primary teacher-compose') : null);
  const body = hasClass ? currentView(state.view === 'assignment') : panel(muted('创建班级后即可添加学生、安排课表和发放作业。'), createClass);
  return box('workbench teacher-workbench', sidebar, box('surface teacher-surface', header,
    state.notice ? el('p', { class: 'notice', role: 'status' }, state.notice) : null,
    state.lessonError ? errorBox(state.lessonError) : null, body));
}
teacherNarrow.addEventListener('change', () => {
  const menu = root.querySelector('#teacher-sections');
  if (menu) {
    menu.hidden = teacherNarrow.matches;
    root.querySelector('.teacher-menu-toggle').setAttribute('aria-expanded', String(!menu.hidden));
  }
});
window.addEventListener('popstate', () => {
  if (teacher() && lastTeacherAddress && lastTeacherAddress !== location.pathname + location.search) location.reload();
});

function workbench() {
  if (teacher()) return teacherWorkbench();
  const role = '学生工作台';
  const lessonAssignment = includesSection(state.assignment?.assignment, state.lesson?.id);
  const studentLesson = state.lesson
    && (!state.classData || ['lesson', 'topics', 'discussion'].includes(state.view) || state.view === 'assignment' && lessonAssignment);
  const otherAssignmentViews = lessonAssignment ? [] : ['assignment'];
  const items = [['semester', '本周课程', []], ['assignments', '我的作业', otherAssignmentViews], ['topics', state.lesson ? '本节讨论' : '章节讨论', ['discussion']]];
  if (state.lesson) items.unshift(['lesson', '本节作业', lessonAssignment ? ['assignment', 'publish-lesson'] : ['publish-lesson']]);
  const viewLabel = items.find(item => item[0] === state.view || item[2].includes(state.view))?.[1] ?? role;
  const picker = classPicker();
  const notice = state.notice ? el('p', { class: 'notice', role: 'status' }, state.notice) : null;
  if (studentLesson) {
    const classContext = state.classes.length > 1 ? picker : state.classData ? muted(state.classData.classroom.name) : null;
    const discussion = ['topics', 'discussion'].includes(state.view);
    const title = state.view === 'assignment' ? assignmentTitle(state.assignment.assignment) : state.lesson.title;
    const header = lessonHeading(state.lesson, {
      title, discussion, context: [classContext, box('controls', link('本周课程', semesterHref()), link('我的作业', assignmentsHref()))],
      keepDraft: Boolean(state.classData),
    });
    const body = state.classData ? currentView(true) : panel(empty('当前账号还没有加入班级，请联系课程教师。'));
    return box('workbench lesson-focus', box('surface', header, notice, state.lessonError ? errorBox(state.lessonError) : null, body));
  }
  const navigation = state.classData ? el('nav', { 'aria-label': role }, items.map(([view, label, children]) => {
    const current = { 'aria-current': view === state.view || children.includes(state.view) ? 'page' : null };
    if (view === 'semester' && state.view !== 'semester') {
      return link(label, semesterHref(state.semester ? state.semesterWeek : undefined), null, current);
    }
    return view === 'assignments' && (state.lesson || pinnedAssignmentId() || requestedPublish)
      ? link(label, assignmentsHref(), null, current)
      : action(label, () => navigate(view), null, current);
  })) : null;
  if (navigation && !teacher()) navigation.append(link('我的复习本',notebookUrl(state.classId)));
  const accountSettings = box('stack compact', muted(state.user.username),
    details('修改密码', passwordForm()), action('退出登录', logout));
  if (state.view === 'semester' && state.classData) {
    return box('workbench student-workbench workbench-semester', box('surface',
      box('student-workbench-bar', navigation, details('账号设置', accountSettings)),
      state.classes.length > 1 ? picker : null, notice, livePoll({path:classPath(),selected:{id:state.classId},user:state.user}), showSemester()));
  }
  if (state.view === 'assignments' && state.classData) {
    const classContext = state.classes.length > 1 ? picker : muted(state.classData.classroom.name);
    return box('workbench student-workbench', box('surface',
      box('student-workbench-bar', navigation, details('账号设置', accountSettings)),
      el('header', { class: 'homework-heading' }, heading('我的作业', 'h1'), classContext),
      notice, state.lessonError ? errorBox(state.lessonError) : null, assignmentList()));
  }
  const sidebar = el('aside', { class: 'sidebar', 'aria-label': '班级和账号' },
    state.view !== 'semester' || state.classes.length > 1 ? picker || null : null,
    navigation, details(state.user.name + ' · 账号', accountSettings));
  const body = state.classData ? currentView() : panel(heading('我的班级'), empty('当前账号还没有加入班级，请联系课程教师。'));
  const header = state.lesson && (['lesson', 'publish-lesson'].includes(state.view) || state.view === 'assignment' && lessonAssignment)
    ? lessonHeading(state.lesson, { context: muted(state.classData?.classroom.name ?? '大学物理') })
    : el('header', { class: 'page-heading' }, muted(state.classData?.classroom.name ?? '大学物理'), heading(viewLabel, 'h1'));
  return box(state.view === 'semester' ? 'workbench workbench-semester' : 'workbench', sidebar, box('surface',
    header, notice,
    state.lessonError ? errorBox(state.lessonError) : null, body));
}

function currentView(compactLesson = false) {
  switch (state.view) {
    case 'overview': return teacherOverview();
    case 'semester': return showSemester();
    case 'lesson': return lessonPage();
    case 'lesson-catalog': return lessonCatalog();
    case 'publish-lesson': return publishAssignment(state.classLesson?.lesson ?? null, state.semesterCompose);
    case 'students': return studentRoster();
    case 'assignment': return assignmentDetail(compactLesson);
    case 'analytics': return analyticsPage();
    case 'manage-topics': return manageTopics();
    case 'topics': return topicList();
    case 'discussion': return discussionPage();
    default: return assignmentList();
  }
}

function newSemesterEdit() {
  return { plan: structuredClone(state.semester.draft), revision: state.semester.revision, dirty: false };
}

async function saveSemester(publish) {
  const draft = state.semesterEdits.get(state.classId);
  if (!draft || draft.revision !== state.semester.revision) return;
  if (publish && !draft.plan.startDate) {
    root.querySelector('input[name="startDate"]')?.focus();
    throw new Error('请先填写第 1 周周一，再发布课表。');
  }
  try {
    state.semester = await api(`${classPath()}/semester`, 'PUT', {
      plan: draft.plan, expectedRevision: draft.revision, publish,
    });
  } catch (error) {
    if (error.status === 409) {
      state.semester = await loadSemester();
      display();
      return;
    }
    throw error;
  }
  state.semesterEdits.delete(state.classId);
  state.semesterEditing = !publish;
  if (!publish) state.semesterEdits.set(state.classId, newSemesterEdit());
  display(publish ? '学期课表已发布给本班学生。' : '课表草稿已保存。', true);
}

async function weekAssignmentSelection(classId, assignments, ids, week) {
  const covered = new Set(assignments.filter(item => !item.archived && !item.practice)
    .flatMap(item => assignmentSections(item).map(section => section.id)));
  const candidates = [...new Set(ids)].filter(id => !covered.has(id));
  const lessons = await Promise.all(candidates.map(async id => (await api('/classes/' + classId + pathLesson(id))).lesson));
  return { week, lessons };
}

async function composeSemesterWeek(ids) {
  await refreshClass();
  const selection = await weekAssignmentSelection(state.classId, state.classData.assignments, ids, state.semesterWeek);
  if (!selection.lessons.length) {
    display('本周这些课节已有作业，可打开关联作业管理。');
    return;
  }
  state.semesterCompose = selection;
  state.view = 'publish-lesson';
  history.pushState(null, '', teacherHref('publish-lesson') + '&week=' + state.semesterWeek);
  display('', true);
}

function reuseTerm() {
  const target = state.classId;
  const version = state.semester.revision;
  const host = box('stack compact',muted('正在查找其他班的课表…'));
  const wrap = details('复用其他班的学期课表',host);
  wrap.addEventListener('toggle',async()=>{
    if (!wrap.open) return;
    try {
      const {sources} = await api('/classes/'+target+'/reflections');
      const choices=sources.flatMap(c=>[...(c.hasPublished?['published']:[]),'draft'].map(source=>({...c,source})));
      if (!choices.length) {
        host.replaceChildren(muted('其他班级有已保存的课表后，就可以在这里复用。'));
        return;
      }
      const picker=select('copy-source',choices.map((c,i)=>[String(i),c.className+(c.source==='published'?' · 已发布':' · 草稿')]),'0');
      host.replaceChildren(field('来源班级与版本',picker),
        muted('用来源班的 16 周安排替换本班草稿。保留本班开课日期和已发布课表，不复制学生、成绩或作业。'),
        action('复制为本班草稿',async()=>{
          const selected=choices[Number(picker.value)];
          if (!confirm('确认用「'+selected.className+'」的课表替换「'+state.classData.classroom.name+'」的草稿？')) return;
          const result=await api('/classes/'+target+'/semester/copy','POST',{
            sourceClassId:selected.classId,sourceRevision:selected.revision,source:selected.source,expectedRevision:version});
          if (state.classId!==target) return;
          state.semester=result;
          state.semesterEdits.delete(target);
          display('已复制到本班草稿。请检查开课日期与各周安排，再决定是否发布。',true);
        }));
    } catch(error){host.replaceChildren(errorBox(error.message));}
  });
  return wrap;
}

function showSemester() {
  const page = semesterPlanPage({
    schedule: state.semester, week: state.semesterWeek, edit: state.semesterEditing, classId: state.classId,
    className: state.classData.classroom.name, studyPlan: state.studyPlan,
    working: state.semesterEdits.get(state.classId), teacher: teacher(), catalog: teacher() ? state.lessonCatalog : [],
    assignments: state.classData.assignments, ui: { el, box, panel, heading, muted, paragraph, empty, link, field,
      input, textarea, action, select, tag, details },
    changeWeek(week) {
      const controls = root.querySelector('.semester-week-controls');
      const focus = controls?.contains(document.activeElement) ? document.activeElement?.dataset.weekControl : null;
      state.semesterWeek = week;
      history.replaceState(null, '', semesterHref(week));
      display('', !focus);
      if (focus) (root.querySelector(`[data-week-control="${focus}"]:not(:disabled)`) ??
        root.querySelector('[data-week-control="select"]'))?.focus({ preventScroll: true });
    },
    toggleEdit(edit) {
      if (edit && !state.semesterEdits.has(state.classId)) state.semesterEdits.set(state.classId, newSemesterEdit());
      state.semesterEditing = edit;
      display('', true);
    },
    save: saveSemester,
    discard() {
      state.semesterEdits.delete(state.classId);
      if (state.semesterEditing) state.semesterEdits.set(state.classId, newSemesterEdit());
      display('已载入最新课表。', true);
    },
    async refresh() {
      await navigate('semester');
    },
    composeWeek: composeSemesterWeek, assignmentSections, assignmentCards, chapterName,
  });
  if (!teacher() || state.semesterEditing) return page;
  return [page, state.semesterEdits.get(state.classId)?.dirty
    ? muted('请先处理未保存的修改，再复用其他班课表。') : reuseTerm()];
}

function studentRoster() {
  const search = input(null, { type: 'search', placeholder: '输入姓名或账号', autocomplete: 'off' });
  const searchField = field('查找学生', search);
  searchField.classList.add('teacher-roster-search');
  const count = el('p', { class: 'muted', role: 'status' });
  const notice = el('p', { class: 'notice', role: 'status', hidden: true });
  const list = el('ul', { class: 'teacher-roster-list', 'aria-label': '班级名单' });
  const noMatch = empty('');
  const step = 40;
  let limit = step;
  const more = action('显示更多学生', () => {
    const next = limit;
    limit += step;
    renderRows();
    list.children[next]?.querySelector('summary')?.focus();
  });

  function announce(message) {
    notice.hidden = false;
    notice.textContent = message;
  }
  function makeRow(student) {
    const reset = details('重设临时密码');
    reset.addEventListener('toggle', () => {
      if (!reset.open || reset.querySelector('form')) return;
      const password = passwordField('新临时密码（至少 10 个字符）', 'password', true);
      const resetForm = form([muted(`重设后，${student.name} 的现有登录将失效。`), password], '确认重设', async values => {
        await api(`${classPath()}/students/${student.id}`, 'PATCH', Object.fromEntries(values));
        resetForm.reset();
        reset.open = false;
        announce(`已为 ${student.name}（${student.username}）重设临时密码。`);
        reset.querySelector('summary').focus();
      });
      reset.append(resetForm);
    });
    reset.querySelector('summary').setAttribute('aria-label', `为 ${student.name} 重设临时密码`);
    return el('li', null, box('teacher-student-identity', el('strong', null, student.name), el('small', { class: 'muted' }, student.username)), reset);
  }
  function renderRows() {
    const term = search.value.trim().toLocaleLowerCase();
    const students = state.classData.students;
    const rows = term ? students.filter(person => `${person.name} ${person.username}`.toLocaleLowerCase().includes(term)) : students;
    list.replaceChildren(...rows.slice(0, limit).map(makeRow));
    count.textContent = term ? `找到 ${rows.length} 人 · 全班 ${students.length} 人` : `全班 ${students.length} 人`;
    noMatch.hidden = rows.length > 0;
    noMatch.textContent = students.length ? '没有找到匹配的学生。' : '本班尚未添加学生。';
    more.hidden = rows.length <= limit;
  }
  search.addEventListener('input', () => { limit = step; renderRows(); });

  const add = details('添加学生');
  add.classList.add('teacher-enroll');
  const kind = select(null, [['create', '新建学生账号'], ['enroll', '添加已有账号']], 'create');
  const create = form([
    box('grid-two', field('学生姓名', input('name', { maxlength: 80, required: true })), usernameField()),
    passwordField('临时密码（至少 10 个字符）', 'password', true),
  ], '创建学生账号', async values => {
    await saveStudent(values, create, '账号已创建。学生首次登录时需要修改临时密码。');
  });
  const enroll = form([muted('可加入由你创建的学生账号。'), usernameField()], '加入本班', async values => {
    await saveStudent(values, enroll, '学生已加入本班。');
  });
  async function saveStudent(values, formNode, message) {
    const username = String(values.get('username')).trim();
    await api(`${classPath()}/students`, 'POST', Object.fromEntries(values));
    formNode.reset();
    await refreshClass();
    search.value = username;
    limit = step;
    renderRows();
    add.open = false;
    announce(`${username} · ${message}`);
    search.focus();
  }
  kind.addEventListener('change', () => { create.hidden = kind.value !== 'create'; enroll.hidden = kind.value !== 'enroll'; });
  enroll.hidden = true;
  add.append(box('stack', field('添加方式', kind), create, enroll));
  renderRows();
  return panel(box('row', heading('班级名单'), count), add, searchField, notice, list, noMatch, more);
}

function assignmentFacts(assignment) {
  return `${assignment.itemCount ?? assignment.items?.length} 题 · 满分 ${assignment.totalPoints} 分`;
}

function assignmentScope(assignment) {
  return assignmentSections(assignment).map(section => section.title).join('、') || chapterName(assignment.chapter);
}

function assignmentMeta(assignment) {
  return `${assignmentScope(assignment)} · ${assignmentFacts(assignment)}`;
}

const assignmentRelease = assignment => assignment.releaseAt ?? assignment.createdAt;

function assignmentDates(assignment) {
  if (assignment.practice || assignment.archived) return null;
  const release = assignmentRelease(assignment);
  return box('assignment-dates muted', release ? el('span', null, `${teacher() ? '发放' : '收到'} ${dateLabel(release)}`) : null,
    el('span', null, assignment.dueAt ? `正常截止 ${dateLabel(assignment.dueAt)}` : '未设提交截止'),
    assignment.dueAt && assignment.allowLate ? el('span', null, assignment.lateUntil ? `补交截止 ${dateLabel(assignment.lateUntil)}` : '补交无固定截止') : null);
}

const assignmentCutoff = assignment => assignment.phase === 'late' ? assignment.lateUntil : assignment.dueAt;

function homeworkOrder(a, b, order) {
  const releaseA = assignmentRelease(a);
  const releaseB = assignmentRelease(b);
  const releaseOrder = (releaseA ? Date.parse(releaseA) : Infinity) - (releaseB ? Date.parse(releaseB) : Infinity);
  const batchOrder = (a.batchNumber ?? Infinity) - (b.batchNumber ?? Infinity);
  return (order === 'batch' ? batchOrder || releaseOrder : releaseOrder || batchOrder) || a.id.localeCompare(b.id);
}

async function openAssignment(id, { gradeNext = false } = {}) {
  const entry = state.classData.assignments.find(item => item.id === id);
  const firstSection = assignmentSections(entry)[0];
  if (!teacher() && firstSection && !entry.practice && !includesSection(entry, state.lesson?.id)) {
    location.assign(hrefLesson(firstSection.id, { assignmentId: id }));
    return;
  }
  state.assignment = await api(pathAssignment(id));
  if (teacher()) {
    const url = new URL(teacherHref('assignments'), location.origin);
    url.searchParams.delete('view');
    url.searchParams.set('assignment', id);
    if (gradeNext) url.searchParams.set('grade', 'pending');
    if (includesSection(state.assignment.assignment, state.lesson?.id)) url.searchParams.set('lesson', state.lesson.id);
    else { state.lesson = null; state.classLesson = null; }
    if (url.href !== location.href) history.pushState(null, '', url);
    state.lessonError = '';
    await navigate('assignment');
    return;
  }
  if (includesSection(state.assignment.assignment, state.lesson?.id) && !state.assignment.assignment.practice) {
    state.lessonError = '';
    history.replaceState(null, '', hrefLesson(state.lesson.id, { assignmentId: id }));
  } else {
    state.lesson = null;
    state.classLesson = null;
    state.lessonHistory = false;
    const query = new URLSearchParams({ role: state.user.role, assignment: id });
    history.replaceState(null, '', `/classroom/?${query}`);
  }
  await navigate('assignment');
}

function assignmentCards(rows) {
  return el('ul', { class: 'item-list' }, rows.map(assignment => {
    const pending = assignment.myStatus === 'pending';
    const status = pending ? { open: '待交', late: '可补交', closed: '已截止未交' }[assignment.phase]
      : { graded: '已批改', submitted: '已提交' }[assignment.myStatus];
    const historical = assignment.archived || assignment.practice;
    const count = historical ? `已交 ${assignment.submissionCount} 人` : `已交 ${assignment.submissionCount}/${state.classData.students.length}`;
    let actionLabel = '查看作业';
    if (teacher()) actionLabel = assignment.phase === 'scheduled' && !historical ? '管理发放设置' : '查看与批改';
    else if (pending && canSubmit(assignment)) actionLabel = assignment.phase === 'late' ? '补交作业' : '开始作答';
    else if (assignment.myStatus === 'graded') actionLabel = '查看批改反馈';
    else if (assignment.myStatus === 'submitted') actionLabel = '查看作答与解析';
    return el('li', { class: 'record' }, box('row', heading(assignmentTitle(assignment), 'h3'),
      box('controls', assignment.archived ? tag('历史作业') : assignment.practice ? tag('历史课后练习') : null,
        teacher() && !historical ? tag(phaseLabel[assignment.phase], assignment.phase === 'scheduled' ? 'tag-scheduled' : '') : null,
        teacher() ? tag(count + ` · 已批 ${assignment.gradedCount}`) : tag(status, pending ? assignment.phase === 'closed' ? 'tag-closed' : 'tag-due' : ''),
        teacher() && assignment.lateCount ? tag(`补交 ${assignment.lateCount} 人`, 'tag-due') : null,
        !teacher() && assignment.myLate ? tag('补交', 'tag-due') : null)),
      muted(assignmentMeta(assignment)), assignmentDates(assignment), action(actionLabel, () => openAssignment(assignment.id)));
  }));
}

function studentHomeworkRows(rows, filter) {
  return el('ul', { class: 'item-list homework-list' }, rows.map((assignment, index) => {
    const late = assignment.phase === 'late';
    const graded = assignment.myStatus === 'graded';
    const release = assignmentRelease(assignment);
    let status = graded ? '已批改' : '待批改';
    let label = graded ? '查看批改反馈' : '查看作答与解析';
    let tone = graded ? 'graded' : 'submitted';
    let time = '';
    if (filter === 'todo') {
      const deadline = assignmentCutoff(assignment);
      status = late ? '可补交' : '待提交';
      label = late ? '补交作业' : '开始作答';
      tone = late ? 'late' : 'due';
      time = deadline ? `${late ? '补交截止' : '提交截止'} ${dateLabel(deadline)}` : late ? '补交无固定截止' : '无固定截止时间';
    } else if (filter === 'missed') {
      const deadline = (assignment.allowLate && assignment.lateUntil) || assignment.dueAt;
      status = '已截止未交';
      label = '查看作业';
      tone = 'closed';
      time = deadline ? `已于 ${dateLabel(deadline)} 截止` : '';
    }
    return el('li', { class: 'record homework-record' },
      box('homework-record-copy', box('homework-record-title', heading(assignmentTitle(assignment), 'h3'),
        el('span', { class: 'homework-status', 'data-status': tone }, filter === 'done' && assignment.myLate ? `已补交 · ${status}` : status)),
      box('homework-meta', el('span', null, assignmentScope(assignment)), el('span', null, assignmentFacts(assignment))),
      box('homework-meta', release ? el('time', { datetime: release }, `发放 ${dateLabel(release)}`) : null,
        time ? el('span', { class: `homework-deadline${filter === 'todo' && late ? ' is-late' : ''}` }, time) : null)),
      action(label, () => openAssignment(assignment.id), `${filter === 'todo' && index === 0 ? 'primary' : 'secondary'} homework-action`));
  }));
}

function studentHomeworkList(assigned, history) {
  const incomplete = assigned.filter(row => row.myStatus === 'pending');
  const todo = incomplete.filter(canSubmit);
  const done = assigned.filter(row => row.myStatus !== 'pending');
  const missed = incomplete.filter(row => row.phase === 'closed');
  const lateCount = todo.filter(row => row.phase === 'late').length;
  const stats = [['已收到', assigned.length], ['已完成', done.length], ['未完成', incomplete.length], ['可补交', lateCount]];
  const summary = el('dl', { class: 'homework-summary', 'aria-label': '本班正式作业进度' }, stats.map(([label, count]) =>
    box('stat', el('dt', null, label), el('dd', null, el('strong', null, `${count} 份`)))));
  const filters = [
    { id: 'todo', label: '待办', title: '待办作业', rows: todo, empty: '目前没有待提交或可补交的作业。' },
    { id: 'done', label: '已完成', title: '已完成的作业', rows: done, empty: '你还没有提交过本班的正式作业。' },
    { id: 'missed', label: '已截止未交', title: '已截止未交的作业', rows: missed, empty: '目前没有已截止未交的作业。' },
  ];
  const results = el('section', { class: 'homework-results', id: 'student-homework-results' });
  let active = filters.find(filter => filter.id === state.homeworkFilter) ?? filters.find(filter => filter.rows.length) ?? filters[0];
  const order = select('homework-order', [['release', '按发放时间'], ['batch', '按作业次数']], state.homeworkOrder, {
    'aria-label': '作业排序', onchange: event => {
      state.homeworkOrder = event.currentTarget.value;
      show(active);
    },
  });
  const buttons = filters.map(filter => el('button', { type: 'button', 'aria-controls': results.id, onclick: () => {
    state.homeworkFilter = filter.id;
    show(filter);
  } }, filter.label));
  function show(filter) {
    active = filter;
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(filters[index] === filter)));
    results.setAttribute('aria-label', filter.title);
    const ordered = [...filter.rows].sort((a, b) => homeworkOrder(a, b, state.homeworkOrder));
    results.replaceChildren(ordered.length ? studentHomeworkRows(ordered, filter.id)
      : el('p', { class: 'homework-empty' }, assigned.length ? filter.empty : '本班目前还没有发放作业。'));
  }
  show(active);
  const archive = history.length ? details('历史归档', assignmentCards(history)) : null;
  if (archive) archive.classList.add('homework-archive');
  return box('student-homework', summary, box('homework-panel',
    box('homework-toolbar', el('div', { class: 'homework-filters', role: 'group', 'aria-label': '按作业状态查看' }, buttons),
      box('homework-tools', box('homework-order', order), action('刷新作业', () => refreshStudentList(), 'text-button homework-refresh'))),
    results, archive));
}

function assignmentList() {
  const rows = state.classData.assignments;
  const assigned = rows.filter(row => !row.practice);
  const history = [...(state.classData.archivedAssignments ?? []), ...rows.filter(row => row.practice)];
  if (!teacher()) return studentHomeworkList(assigned, history);
  return teacherAssignments(assigned, history);
}

const teacherBatchFilters = new Map();
const pendingGrading = item => item.submissionCount - item.gradedCount;
const collectingBatch = item => item.phase === 'open' || item.phase === 'late';
const pastBatch = item => item.archived || item.practice;

function teacherFilter() {
  if (!teacherBatchFilters.has(state.classId)) {
    teacherBatchFilters.set(state.classId, { status: '', search: '', order: 'batch' });
  }
  return teacherBatchFilters.get(state.classId);
}

function showTeacherBatches(status = '') {
  Object.assign(teacherFilter(), { status, search: '' });
  return navigate('assignments');
}

function teacherBatchBadge(item) {
  return el('span', { class: 'te-batch-phase', 'data-phase': pastBatch(item) ? 'archived' : item.phase },
    item.practice ? '历史练习' : item.archived ? '历史作业' : phaseLabel[item.phase]);
}

function teacherBatchName(item) {
  return box('te-batch-name', el('strong', null, assignmentTitle(item)), teacherBatchBadge(item));
}

function teacherBatchDate(item) {
  if (item.phase === 'scheduled') return [assignmentRelease(item), '发放'];
  if (item.phase === 'open') return [item.dueAt, '正常截止'];
  if (item.phase === 'late') return [item.lateUntil, '补交截止'];
  return [null, ''];
}

function weekStudio() {
  const target=state.classId;
  const studio=box('te-card week-studio',muted('正在读取本周教学安排…'));
  const term=teacherHref('semester',target);
  Promise.all([api('/classes/'+target+'/semester'),api('/classes/'+target+'/reflections')]).then(([schedule,review])=>{
    if (!studio.isConnected || target!==state.classId) return;
    const plan=schedule.published ?? schedule.draft;
    const week=schedule.currentWeek ?? (schedule.period==='ended'?16:1);
    const waiting=review.reflections.filter(r=>!r.outcome).length;
    const published=!!schedule.published;
    const classes=plan.weeks[week-1].meetings.map((m,i)=>{
      const lesson=m.lessonIds.find(k=>!k.startsWith('reading-') && !['analytical-mechanics','special'].includes(k));
      const query=new URLSearchParams({class:target,week,meeting:i+1,lesson,...(!published && {preview:1})});
      return link('第 '+(i+1)+' 次　'+m.title,lesson?'/learn/study.html?'+query+'#teaching':term+'&week='+week,'studio-slot');
    });
    const intro=box('te-card-heading',heading((published?'第 '+week+' 周':'开课准备')+' · 4 次课'),
      link(published?'查看课表':'设置开课日期',term+'&week='+week,'te-link'));
    studio.replaceChildren(intro,...(!published?[muted('先核对第一周周一和教学进度，发布课表，再添加学生。可先打开任一课次预习教案。')]:[]),
      box('week-sessions',classes),box('controls',link('课后复盘 · '+waiting+' 条待复测',teacherHref('analytics',target)+'#teaching-notes'),
        link('导学反馈',teacherHref('analytics',target)+'#study-analysis'),
        link('班级名单',teacherHref('students',target))),handoff('/classes/'+target,review.reflections));
  }).catch(error=>studio.replaceChildren(errorBox(error.message),link('打开课表',term)));
  return studio;
}

function teacherOverview() {
  const current = state.classData.assignments.filter(row => !pastBatch(row));
  const archive = [...(state.classData.archivedAssignments ?? []), ...state.classData.assignments.filter(row => row.practice)];
  const grading = [...current, ...archive].filter(row => pendingGrading(row) > 0)
    .sort((a, b) => homeworkOrder(a, b, 'release'));
  const collecting = current.filter(collectingBatch);
  const scheduled = current.filter(row => row.phase === 'scheduled');
  const pending = grading.reduce((total, item) => total + pendingGrading(item), 0);
  const missing = collecting.reduce((count, item) => count + Math.max(0, state.classData.students.length - item.submissionCount), 0);
  const nextRelease = [...scheduled].sort((a, b) => homeworkOrder(a, b, 'release'))[0];
  const stats = [
    ['待批答卷', pending, '份', 'grading', grading.length ? '分布在 ' + grading.length + ' 份作业' : '答卷已批清'],
    ['收交中', collecting.length, '次', 'collecting', '尚待提交 ' + missing + ' 人次'],
    ['计划发放', scheduled.length, '次', 'scheduled', nextRelease ? '下次 ' + dateLabel(assignmentRelease(nextRelease)) : '暂无预约'],
  ];
  const metrics = el('div', { class: 'te-stats', role: 'group', 'aria-label': '班级作业概况' }, stats.map(([title, value, unit, filter, hint]) =>
    action(box('te-stat-body', el('span', { class: 'te-stat-label' }, title),
      el('span', { class: 'te-stat-value' }, el('strong', null, value), unit), el('span', { class: 'te-stat-hint' }, hint)),
    () => showTeacherBatches(filter), 'te-stat', { 'data-filter': filter, 'aria-label': title + '，' + value + unit + '，查看作业' })));
  const queue = grading.slice(0, 4);
  const queuePanel = el('section', { class: 'te-card' },
    box('te-card-heading', heading('待批作业'), grading.length > queue.length
      ? action('查看全部 ' + grading.length + ' 份', () => showTeacherBatches('grading'), 'te-link') : null),
    queue.length ? el('ul', { class: 'te-grade-list' }, queue.map(item =>
      el('li', null, box('te-task-copy', teacherBatchName(item), muted(assignmentScope(item))),
        box('te-task-actions', el('span', null, pendingGrading(item) + ' 份待批'),
          action('开始批改', () => openAssignment(item.id, { gradeNext: true }), 'te-inline-action',
            { 'aria-label': '开始批改：' + assignmentTitle(item) })))))
      : el('p', { class: 'te-empty' }, '当前没有待批答卷。学生交卷后，对应批次会出现在这里。'));
  const events = current.map(item => {
    const [at, label] = teacherBatchDate(item);
    return { at, label, item };
  }).filter(event => event.at).sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || homeworkOrder(a.item, b.item, 'batch'));
  const shortMonth = new Intl.DateTimeFormat('zh-CN', { month: 'short' });
  const shortTime = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const schedule = el('section', { class: 'te-card' }, box('te-card-heading', heading('近期收发')),
    events.length ? el('ol', { class: 'te-event-list' }, events.slice(0, 4).map(({ item, at, label }) => {
      const instant = new Date(at);
      return el('li', null, el('time', { class: 'te-calendar-date', datetime: at, 'aria-label': dateLabel(at) },
        el('span', null, shortMonth.format(instant)), el('strong', null, instant.getDate())),
      box('te-event-copy', action(assignmentTitle(item), () => openAssignment(item.id), 'te-event-title'),
        muted(label + ' · ' + shortTime.format(instant))));
    })) : el('p', { class: 'te-empty' }, '目前没有预约发放或即将到期的作业。'));
  return box('te-overview', weekStudio(), metrics, box('te-overview-columns', queuePanel, schedule));
}

function teacherBatchRow(item) {
  const historical = pastBatch(item);
  const pending = pendingGrading(item);
  const scheduled = !historical && item.phase === 'scheduled';
  const release = assignmentRelease(item);
  const cutoff = item.allowLate && item.lateUntil && ['closed', 'late'].includes(item.phase) ? item.lateUntil : item.dueAt;
  const cutoffLabel = item.allowLate && item.lateUntil && cutoff === item.lateUntil ? '补交截止' : '截止';
  const roster = state.classData.students.length;
  const actionLabel = pending ? '批改答卷' : scheduled ? '管理发放' : historical ? '查看记录' : '查看收交';
  return el('li', { class: 'te-batch-row' },
    box('te-task-copy', teacherBatchName(item), el('p', { class: 'te-scope' }, assignmentScope(item)), muted(assignmentFacts(item))),
    box('te-row-timing', release ? el('time', { datetime: release }, '发放 ' + dateLabel(release)) : null,
      cutoff ? el('time', { datetime: cutoff }, cutoffLabel + ' ' + dateLabel(cutoff)) : !historical && muted('无固定截止')),
    box('te-row-progress', scheduled ? muted('尚未开放提交') :
      [el('span', null, '已交 ' + item.submissionCount + (historical ? ' 份' : ' / ' + roster + ' 人')),
        !historical && roster > 0 ? el('progress', { max: roster, value: item.submissionCount, 'aria-label': '提交人数' }) : null,
        el('small', { class: pending ? 'te-pending' : '' }, pending ? '待批 ' + pending + ' 份' : '已批 ' + item.gradedCount + ' 份')]),
    action(actionLabel, () => openAssignment(item.id, { gradeNext: pending > 0 }), 'te-inline-action',
      { 'aria-label': actionLabel + '：' + assignmentTitle(item) }));
}

function teacherAssignments(assigned, history) {
  const saved = teacherFilter();
  const results = box('te-batch-results');
  const resultCount = el('p', { class: 'te-result-count', role: 'status' });
  const statuses = [
    ['', '全部正式作业'], ['grading', '有待批改'], ['collecting', '收交中'], ['scheduled', '待发放'], ['closed', '已结束'], ['history', '历史归档'],
  ];
  const search = input('assignment-search', { type: 'search', value: saved.search, placeholder: '搜索批次、作业名称或课节', oninput: update });
  const status = select('assignment-status', statuses, saved.status, { onchange: update });
  const order = select('teacher-assignment-order', [['batch', '按次数，由新到旧'], ['release', '按发放时间，由近到远']],
    saved.order, { onchange: update });
  function update() {
    Object.assign(saved, { status: status.value, search: search.value, order: order.value });
    const term = search.value.trim().toLowerCase().replace(/\s+/g, '');
    const source = status.value === 'history' ? history : status.value === 'grading' ? [...assigned, ...history] : assigned;
    const rows = source.filter(item => {
      if (term && !(assignmentTitle(item) + ' ' + assignmentScope(item)).toLowerCase().replace(/\s+/g, '').includes(term)) return false;
      if (status.value === 'grading') return pendingGrading(item) > 0;
      if (status.value === 'collecting') return collectingBatch(item);
      return !status.value || status.value === 'history' || item.phase === status.value;
    }).sort((a, b) => {
      if (order.value === 'batch' && a.batchNumber !== b.batchNumber) return (b.batchNumber ?? 0) - (a.batchNumber ?? 0);
      return Date.parse(assignmentRelease(b)) - Date.parse(assignmentRelease(a)) || (b.batchNumber ?? 0) - (a.batchNumber ?? 0) || a.id.localeCompare(b.id);
    });
    resultCount.textContent = '共 ' + rows.length + ' 份作业';
    results.replaceChildren(rows.length ? el('ul', { class: 'te-batch-list' }, rows.map(teacherBatchRow))
      : el('p', { class: 'te-empty' }, !assigned.length && !history.length ? '本班还没有作业。' :
        search.value || status.value ? '没有符合当前筛选条件的作业。' : '本班暂无正式作业。'));
  }
  update();
  return el('section', { class: 'te-card te-batch-manager', 'aria-label': '作业批次列表' },
    box('te-card-heading', heading('作业批次'), action('按小节查看', () => navigate('lesson-catalog'), 'te-link')),
    box('te-batch-toolbar', field('搜索作业', search), field('筛选状态', status), field('排序', order)),
    resultCount, results);
}

function lessonCatalog() {
  const list = box('stack compact');
  const existing = new Map();
  for (const assignment of state.classData.assignments) {
    if (assignment.practice) continue;
    for (const section of assignmentSections(assignment)) {
      if (!existing.has(section.id)) existing.set(section.id, assignment);
    }
  }
  const chapter = chapterSelect(state.chapter, { all: true, assignmentGroups: true, onChange: update });
  const search = input('lesson-search', { type: 'search', placeholder: '例如：圆周运动、1-2', oninput: update });
  const results = el('p', { class: 'muted', role: 'status' });
  function update() {
    const term = search.value.trim().toLowerCase();
    const matching = state.lessonCatalog.filter(lesson => (!chapter.value || lesson.chapter === chapter.value) &&
      (!term || lesson.title.toLowerCase().includes(term) || lesson.id.toLowerCase().includes(term)));
    results.textContent = `${matching.length} 节课`;
    list.replaceChildren(matching.length ? el('ul', { class: 'item-list' }, matching.map(lesson => {
      const assignment = existing.get(lesson.id);
      const target = hrefLesson(lesson.id, { assignmentId: assignment?.id, publish: !assignment });
      return el('li', { class: 'record' }, box('row', el('strong', null, lesson.title),
        box('controls', assignment ? tag(assignmentTitle(assignment)) : tag('未布置'),
          link(assignment ? '管理已有作业' : '选题布置', target, 'text-button', { 'aria-label': `${lesson.title} · ${assignment ? '管理已有作业' : '选题布置'}` }))),
      muted(`${chapterName(lesson.chapter)} · 教材习题 ${lesson.bankCount} 题`));
    })) : empty('没有匹配的课节。'));
  }
  update();
  return panel(heading('按小节查看作业'),
    box('grid-two', field('章节筛选', chapter), field('搜索课节', search)), results, list);
}

function hrefLesson(id, { discussion = false, assignmentId, publish = false } = {}) {
  const query = new URLSearchParams({ lesson: id });
  if (explicitRole) query.set('role', explicitRole);
  if (teacher() && state.classId) query.set('class', state.classId);
  if (discussion) query.set('view', 'discussion');
  if (publish) query.set('view', 'publish');
  if (assignmentId) query.set('assignment', assignmentId);
  return `/classroom/?${query}`;
}

function lessonHeading(lesson, { title = lesson.title, discussion = false, context, keepDraft = false } = {}) {
  function tab(label, target, selected) {
    if (selected) return el('span', { 'aria-current': 'page' }, label);
    const assignmentId = pinnedAssignmentId();
    const href = hrefLesson(lesson.id, { discussion: target === 'topics', assignmentId });
    return link(label, href, null, keepDraft ? { onclick: async event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!beginWork()) return;
      try {
        await navigate(target);
        history.replaceState(null, '', href);
      } catch (error) {
        showError(error.message);
      } finally {
        endWork();
      }
    } } : {});
  }

  return el('header', { class: 'lesson-heading' }, context ? box('lesson-context', context) : null, heading(title, 'h1'),
    el('nav', { class: 'lesson-nav', 'aria-label': '课节导航' },
      lesson.id.startsWith('reading-') ? null : link('交互课堂', '/?course=' + encodeURIComponent(lesson.id) + '&resume=1'),
      lesson.textbookUrl ? link('课本内容', lesson.textbookUrl) : null,
      tab('作业', 'lesson', !discussion),
      !teacher() && explicitRole !== 'teacher' ? tab('本节讨论', 'topics', discussion) : null));
}

function lessonQuestions(lesson) {
  const templates = lesson.items.filter(item => !item.originalId);
  return panel(details(`查看本节教材习题（${lesson.bankExercises.length} 题）`,
    exerciseBankPicker(lesson, state.library, null, new Map()).content),
    templates.length ? details(`查看本节配套练习（${templates.length} 题）`,
      el('ol', { class: 'item-list' }, templates.map((item, index) =>
        el('li', { class: 'record' }, question(item, index), solutionView(item))))) : null);
}

function lessonPage() {
  const { lesson, assignments } = state.classLesson;
  const [current, ...earlier] = formalLessonAssignments(state.classLesson);
  const previous = assignments.filter(item => item.practice && (teacher() ? item.submissionCount > 0 : item.myStatus !== 'pending'));
  if (current) {
    return [
      panel(box('row', heading(teacher() ? '本节当前作业' : '本节最近发放'), !teacher() ? action('刷新作业', () => refreshStudentList()) : null),
        assignmentCards([current])),
      earlier.length ? panel(heading('本节较早作业'), assignmentCards(earlier)) : null,
      previous.length ? panel(details('历史课后练习', assignmentCards(previous))) : null,
      teacher() ? lessonQuestions(lesson) : null,
    ];
  }
  return [
    panel(box('row', heading('本班作业'), teacher() ? action('布置本节作业', () => navigate('publish-lesson'), 'primary')
      : action('刷新作业', () => refreshStudentList())),
    empty(teacher() ? '本班尚未布置这节课的作业。' : '本班尚未发放这节课的作业。')),
    previous.length ? panel(details('历史课后练习', assignmentCards(previous))) : null,
    teacher() ? lessonQuestions(lesson) : null,
  ];
}

function localDateTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, -1).replace(/\.000$/, '');
}

function assignmentTimingForm(assignment = null) {
  const zone = dateFormatter.resolvedOptions().timeZone;
  const releaseEditable = !assignment || assignment.phase === 'scheduled';
  const dateInput = (name, iso) => input(name, { type: 'datetime-local', step: assignment ? '.001' : '60', value: localDateTime(iso) });
  const release = dateInput('releaseAt', assignment?.releaseAt);
  const due = dateInput('dueAt', assignment?.dueAt);
  const allowLate = input('allowLate', { type: 'checkbox', checked: assignment?.allowLate ?? true });
  const lateUntil = dateInput('lateUntil', assignment?.lateUntil);
  const lateField = field('补交截止时间（可留空）', lateUntil);
  function syncControls() {
    allowLate.disabled = !due.value;
    lateUntil.disabled = !due.value || !allowLate.checked;
    lateField.hidden = lateUntil.disabled;
  }
  due.addEventListener('input', syncControls);
  due.addEventListener('change', syncControls);
  allowLate.addEventListener('change', syncControls);
  syncControls();

  return {
    fields: el('fieldset', { class: 'inner stack compact assignment-timing' }, el('legend', null, '发放和提交时间'),
      muted(`时间按当前浏览器时区显示（${zone}）。`),
      box('grid-two', releaseEditable ? field('发放时间（留空立即发放）', release)
        : box('stack compact', el('strong', null, '发放时间'), muted(dateLabel(assignment.releaseAt ?? assignment.createdAt))),
      field('正常提交截止时间（可留空）', due)),
      el('label', { class: 'check compact-check' }, allowLate, el('span', null, '允许补交')),
      lateField),
    payload() {
      const iso = control => control.value ? new Date(control.value).toISOString() : null;
      return {
        releaseAt: releaseEditable ? iso(release) : assignment.releaseAt,
        dueAt: iso(due),
        allowLate: Boolean(due.value && allowLate.checked),
        lateUntil: lateUntil.disabled ? null : iso(lateUntil),
      };
    },
  };
}

function bankReviewNotes(exercise) {
  return exercise.reviewNotes?.length ? el('ul', { class: 'exercise-bank-notes' },
    exercise.reviewNotes.map(note => el('li', null, note))) : null;
}

function bankFigures(exercise) {
  if (!exercise.media?.length) return null;
  return box('exercise-bank-figures', exercise.media.map(figure => el('figure', null,
    link(el('img', { src: figure.url, alt: figure.alt, loading: 'lazy', decoding: 'async' }), figure.url,
      'exercise-bank-figure', { target: '_blank', rel: 'noopener' }))));
}

function gradingExamples(exercise) {
  if (!exercise.gradingExamples?.length) return null;
  return details('查看配套题与评分参考', exercise.gradingExamples.map(example =>
    box('stack compact', mathText(example.prompt, { legacy: true }),
      el('strong', null, `此配套题的评分参考（${example.points} 分）`), mathText(example.rubric, { legacy: true }))));
}

function solutionView({ solution: value, solutionFigure }, expanded = false) {
  if (!value?.trim()) return null;
  const body = box('worked-solution-body');
  const disclosure = details('参考答案与解析', body);
  disclosure.className = 'worked-solution';
  const render = () => {
    if (!disclosure.open || body.hasChildNodes()) return;
    body.append(mathText(value, { legacy: true }));
    if (solutionFigure) {
      body.append(el('figure', { class: 'solution-figure' },
        link(el('img', { src: solutionFigure.url, alt: solutionFigure.alt, decoding: 'async' }),
          solutionFigure.url, 'exercise-bank-figure', { target: '_blank', rel: 'noopener', title: '在新窗口查看解题图' }),
        el('figcaption', null, solutionFigure.alt)));
    }
  };
  disclosure.open = expanded;
  render();
  disclosure.addEventListener('toggle', render);
  return disclosure;
}

function solutionEditor(value = '') {
  const input = textarea('solution', 5, value, {
    maxlength: 24000, placeholder: '写出结论、所用物理规律和主要推导步骤。',
  });
  return { input, control: mathEditor(field('答案与解析（学生提交后可见）', input), input) };
}

function exerciseChoice(key, title, exercise, selection, selectable = true, sectionLabel = '') {
  const check = selectable ? input(null, {
    type: 'checkbox', 'aria-label': title,
    onchange: event => {
      try {
        if (!state.working) selection.toggle(key, title, exercise, event.currentTarget.checked);
      } catch (error) {
        showError(error.message);
      }
      refresh();
    },
  }) : null;
  const duplicate = tag('同题已选');
  const name = el('strong', null, title);
  const stem = mathText(exercise.prompt, { legacy: true });
  stem.classList.add('exercise-stem');
  const row = el('li', { class: 'exercise-option' },
    check ? el('label', { class: 'exercise-option-label' }, check,
      el('span', null, name, stem)) : box('exercise-option-label read-only', box('', name, stem)),
    box('exercise-option-meta',
      exercise.incomplete ? tag('发布前需补充条件', 'tag-due') : null,
      check ? duplicate : null,
      sectionLabel ? tag(sectionLabel) : null,
      !exercise.bankExerciseId && exercise.source ? muted(exercise.source) : null),
    bankReviewNotes(exercise), bankFigures(exercise), solutionView(exercise), gradingExamples(exercise));

  function refresh() {
    if (!check) return;
    const isSelected = selection.has(key);
    const hasDuplicate = !isSelected && selection.duplicate(exercise);
    check.checked = isSelected;
    check.disabled = !isSelected && (!selection.available() || Boolean(hasDuplicate));
    duplicate.hidden = !hasDuplicate;
    row.classList.toggle('is-selected', isSelected);
    row.classList.toggle('is-duplicate', Boolean(hasDuplicate));
  }

  refresh();
  return { row, refresh };
}

function exerciseBankPicker(lesson, library, selection, cache, crossSection = null) {
  const local = lesson.bankExercises;
  const chapters = library.exerciseChapters ?? [];
  const scope = select(null, [
    ['lesson', `本小节（${local.length} 题）`],
    ...chapters.map(({ chapter, count }) => [chapter, `${chapterName(chapter)} · 全章 ${count} 题`]),
  ], 'lesson');
  const search = input(null, { type: 'search', placeholder: '输入题号或题目关键字', autocomplete: 'off',
    onkeydown: event => { if (event.key === 'Enter') event.preventDefault(); } });
  const results = el('ul', { class: 'exercise-bank-results item-list', 'aria-label': '教材习题列表' });
  const matches = el('p', { class: 'muted', role: 'status', tabindex: '-1' });
  const pager = box('composer-pagination');
  const scans = box('exercise-bank-documents');
  let exercises = local;
  let choices = [];
  let version = 0;
  let page = 0;

  function render() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = exercises.filter(exercise => {
      const text = `${exercise.problemRef} ${exercise.title} ${exercise.prompt} ${exercise.lessonTitle}`.toLowerCase();
      return terms.every(term => text.includes(term));
    });
    const fullChapter = scope.value !== 'lesson';
    results.classList.toggle('chapter-overview', fullChapter);
    const perPage = selection ? 6 : Math.max(1, visible.length);
    const pages = Math.ceil(visible.length / perPage);
    page = Math.max(0, Math.min(page, pages - 1));
    matches.textContent = terms.length ? (visible.length ? `匹配 ${visible.length} 题` : '没有找到符合条件的题目。')
      : exercises.length ? '' : '本小节暂无上传的教材习题。';
    choices = visible.slice(page * perPage, (page + 1) * perPage).map(exercise => {
      const belongs = exercise.lessonId === lesson.id;
      const choice = exerciseChoice(`bank-${exercise.id}`, exercise.title || exercise.problemRef,
        { ...exercise, bankExerciseId: exercise.id }, selection, Boolean(selection) && belongs,
        fullChapter ? exercise.lessonTitle : '');
      if (belongs || !crossSection) return choice;
      const selectOther = action('选入本次作业', async () => {
        await crossSection.add(exercise);
        render();
        matches.textContent = `${exercise.title} 已加入「${exercise.lessonTitle}」。`;
        matches.focus({ preventScroll: true });
      }, 'secondary');
      choice.row.append(box('composer-cross-choice', selectOther));
      const refresh = () => {
        const status = crossSection.status(exercise);
        selectOther.disabled = Boolean(status);
        selectOther.textContent = status || '选入本次作业';
        selectOther.setAttribute('aria-label', `${exercise.title} · ${selectOther.textContent}`);
        choice.row.classList.toggle('is-selected', status === '已选入');
      };
      refresh();
      return { row: choice.row, refresh };
    });
    results.replaceChildren(...choices.map(choice => choice.row));
    results.scrollTop = 0;
    pager.hidden = pages <= 1;
    const turn = (text, delta, disabled) => el('button', { type: 'button', class: 'text-button', disabled,
      onclick: () => {
        page += delta;
        render();
        (pager.querySelector(delta > 0 ? 'button:last-child:not(:disabled)' : 'button:first-child:not(:disabled)')
          ?? pager.querySelector('button:not(:disabled)'))?.focus();
      } }, text);
    pager.replaceChildren(turn('上一页', -1, page === 0), el('span', { role: 'status' }, `第 ${page + 1} / ${pages} 页`),
      turn('下一页', 1, page + 1 >= pages));
  }

  async function changeScope() {
    page = 0;
    const id = scope.value;
    const request = ++version;
    const docs = library.documents.filter(doc => id === 'lesson'
      ? local.some(item => item.documentId === doc.id) : doc.chapter === id);
    scans.replaceChildren(...(docs.length ? [details('查看原始习题文档',
      el('ul', { class: 'link-list' }, docs.map(doc => el('li', null, link(doc.title, doc.url)))))] : []));
    search.value = '';
    if (id === 'lesson') {
      exercises = local;
      search.disabled = false;
      render();
      return;
    }
    choices = [];
    exercises = [];
    pager.hidden = true;
    results.replaceChildren();
    search.disabled = true;
    matches.textContent = '正在加载全章习题…';
    try {
      if (!cache.has(id)) cache.set(id, api(`/library/bank/${encodeURIComponent(id)}`).then(data => data.exercises));
      const loaded = await cache.get(id);
      if (request !== version) return;
      exercises = loaded;
      search.disabled = false;
      render();
    } catch (error) {
      cache.delete(id);
      if (request !== version) return;
      matches.textContent = error.message;
      results.replaceChildren(el('li', null, el('button', { type: 'button', class: 'secondary',
        onclick: changeScope }, '重新加载题库')));
    }
  }

  search.addEventListener('input', () => { page = 0; render(); });
  scope.addEventListener('change', changeScope);
  const content = el('section', { class: 'exercise-bank stack compact', 'aria-label': '本节教材习题' },
    box('grid-two', field('题目范围', scope), field('题号或关键字', search)), matches, results, pager, scans);
  void changeScope();
  return { content, refresh: () => choices.forEach(choice => choice.refresh()) };
}

function publishAssignment(initialLesson = null, semester = null) {
  const catalog = state.lessonCatalog ?? (initialLesson ? [initialLesson] : []);
  const library = state.library ?? { documents: [] };
  const bankCache = new Map();
  const drafts = new Map();
  const coverage = new Map();
  const groups = box('stack compact');
  const removed = box('stack compact assignment-removed');
  const total = el('p', { class: 'assignment-draft-total', role: 'status' });
  const scoreTotal = el('strong', { class: 'composer-total-score' });
  const summaryList = el('ul', { class: 'item-list composer-paper-list' });
  const paper = details('本次作业清单', summaryList);
  paper.className = 'composer-paper';
  paper.open = window.matchMedia('(min-width: 940px)').matches;
  const deliveryInfo = el('p', { class: 'composer-delivery-info' });
  const availableLessons = el('ul', { class: 'item-list assignment-lesson-list', 'aria-label': '可选小节' });
  const catalogStatus = el('p', { class: 'muted', role: 'status' });
  const chapter = chapterSelect('', { all: true, assignmentGroups: true, onChange: renderCatalog });
  const search = input('lesson-search', { type: 'search', placeholder: '例如 1-2、圆周运动', oninput: renderCatalog,
    onkeydown: event => { if (event.key === 'Enter') event.preventDefault(); } });
  const showIssued = input(null, { type: 'checkbox', onchange: renderCatalog });
  const chooser = details('添加作业小节', box('stack compact',
    box('grid-two', field('章节筛选', chapter), field('搜索课节', search)),
    box('row', catalogStatus, el('label', { class: 'check compact-check' }, showIssued, '显示已布置小节')), availableLessons));
  chooser.classList.add('composer-chooser');
  const timing = assignmentTimingForm();
  const included = () => [...drafts.values()].filter(group => group.included);
  const itemCount = () => included().reduce((sum, group) => sum + group.picked.size, 0);

  function refreshCoverage() {
    coverage.clear();
    for (const assignment of state.classData.assignments) {
      if (assignment.archived || assignment.practice) continue;
      for (const { id } of assignmentSections(assignment)) if (!coverage.has(id)) coverage.set(id, assignment);
    }
  }

  function existingLink(lesson, assignment) {
    return link('查看现有作业', hrefLesson(lesson.id, { assignmentId: assignment.id }), 'text-button',
      { target: '_blank', rel: 'noopener', 'aria-label': `${lesson.title} · 查看现有作业（在新标签页打开）` });
  }

  function renderCatalog() {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = catalog.filter(lesson => (!coverage.has(lesson.id) || showIssued.checked) && (!chapter.value || lesson.chapter === chapter.value) &&
      words.every(word => `${lesson.title} ${lesson.id} ${chapterName(lesson.chapter)}`.toLowerCase().includes(word)));
    catalogStatus.textContent = matches.length ? `${showIssued.checked ? '匹配' : '可布置'} ${matches.length} 个小节` : '没有匹配的小节，可更换筛选条件。';
    availableLessons.replaceChildren(...matches.map(lesson => {
      const existing = coverage.get(lesson.id);
      const entry = drafts.get(lesson.id);
      const control = existing ? existingLink(lesson, existing)
        : entry?.included ? action('查看已选小节', () => showGroup(entry), 'text-button',
          { 'aria-label': `${lesson.title} · 查看已选小节` })
          : action('加入小节', () => addSection(lesson), 'secondary', { 'aria-label': `${lesson.title} · 加入小节` });
      return el('li', { class: 'record assignment-lesson-option' },
        box('row', box('stack compact', el('strong', null, lesson.title), muted(`${chapterName(lesson.chapter)} · 教材习题 ${lesson.bankCount} 题`)),
          box('controls', existing ? tag(`已布置 · ${assignmentTitle(existing)}`, 'tag-scheduled')
            : entry?.included ? tag('已加入') : null, control)));
    }));
  }

  function renderSelection() {
    const selected = included();
    total.textContent = `已选 ${selected.length} 节 · ${itemCount()} / 20 题`;
    updateScore();
    summaryList.replaceChildren(...(selected.length ? selected.map(group => {
      const choose = action(group.lesson.title, () => showGroup(group), 'composer-paper-section');
      const rows = [...group.picked.values()].map(draft => {
        const go = action(draft.title, () => {
          showGroup(group);
          draft.edit.open = true;
          draft.edit.querySelector('summary').focus();
        }, 'composer-paper-question', { 'aria-label': `编辑${group.lesson.title} · ${draft.title}` });
        return el('li', null, go, draft.scoreLabel);
      });
      return el('li', null, choose, rows.length ? el('ol', { class: 'item-list' }, rows) : muted('本节待选题'));
    }) : [el('li', null, muted('加入小节并勾选题目后，可在这里核对整份作业。'))]));
    selected.forEach(group => group.refresh());
  }

  function updateScore() {
    let sum = 0;
    for (const group of included()) {
      for (const draft of group.picked.values()) {
        const { points, scoreLabel, prompt, solution, supplement, exercise } = draft;
        const value = points.valueAsNumber;
        let status = '';
        if (!prompt.value.trim()) status = '待写题干';
        else if (supplement && !supplement.value.trim()) status = '待补条件';
        else if (!solution.value.trim() || (draft.needsNewSolution() && solution.value.trim() === exercise.solution?.trim())) status = '待补解析';
        else if (!points.validity.valid) status = '待填分值';
        scoreLabel.textContent = status || `${value} 分`;
        scoreLabel.classList.toggle('needs-attention', Boolean(status));
        sum += points.validity.valid ? Math.round(value * 100) : NaN;
      }
    }
    scoreTotal.textContent = Number.isFinite(sum) ? `总分 ${sum / 100}` : '分值待补全';
  }

  function updateDelivery() {
    const { releaseAt, dueAt, allowLate, lateUntil } = timing.payload();
    const pending = releaseAt && new Date(releaseAt).getTime() > Date.now();
    const parts = [pending ? `${dateLabel(releaseAt)} 发放` : '立即发放', dueAt ? `${dateLabel(dueAt)} 截止` : '不限截止时间'];
    if (dueAt) parts.push(allowLate ? lateUntil ? `可补交至 ${dateLabel(lateUntil)}` : '允许补交' : '截止后停止收取');
    deliveryInfo.textContent = parts.join(' · ');
  }

  function renderGroups() {
    const selected = included();
    groups.replaceChildren(...(selected.length ? selected.map(group => group.element)
      : [empty('请先加入至少一个小节。')]));
    const inactive = [...drafts.values()].filter(group => !group.included);
    removed.hidden = !inactive.length;
    removed.replaceChildren(heading('已移除的小节', 'h4'),
      ...inactive.map(group => box('row', el('span', null, `${group.lesson.title} · 保留 ${group.picked.size} 题`),
        coverage.has(group.lesson.id) ? existingLink(group.lesson, coverage.get(group.lesson.id))
          : action('恢复小节', () => addSection(group.lesson), 'text-button',
            { 'aria-label': `${group.lesson.title} · 恢复小节` }))));
    renderCatalog();
    renderSelection();
  }

  function showGroup(group) {
    group.disclosure.open = true;
    chooser.open = false;
    group.disclosure.querySelector('summary').focus();
  }

  function bankAlreadyPicked(exercise, groupId) {
    return exercise.bankExerciseId && included().some(group => group.lesson.id !== groupId &&
      [...group.picked.values()].some(({ exercise: item }) => item.bankExerciseId === exercise.bankExerciseId));
  }

  async function addSection(entry, open = true) {
    if (coverage.has(entry.id)) throw new Error('这个小节已有作业，请查看现有作业。');
    const known = drafts.get(entry.id);
    if (known?.included) {
      if (open) showGroup(known);
      return known;
    }
    if (included().length >= 20) throw new Error('每份作业至多 20 题，各小节至少要选 1 题。');
    if (known && itemCount() + known.picked.size > 20) throw new Error('恢复会超过 20 题，请先移除部分题目。');
    if (known && [...known.picked.values()].some(({ exercise }) => bankAlreadyPicked(exercise, known.lesson.id))) {
      throw new Error('恢复的小节有其他小节已选的原题，请先移除重复题目。');
    }
    const lesson = known?.lesson ?? (entry.items ? entry : (await api(classPath() + pathLesson(entry.id))).lesson);
    const group = known ?? sectionDraft(lesson);
    group.included = true;
    drafts.set(group.lesson.id, group);
    renderGroups();
    if (open) showGroup(group);
    return group;
  }

  const crossSection = {
    status(exercise) {
      if (coverage.has(exercise.lessonId)) return '本节已布置';
      const group = drafts.get(exercise.lessonId);
      if (group?.included && group.selection.has(`bank-${exercise.id}`)) return '已选入';
      if (group?.included && group.selection.duplicate(exercise)) return '同题已选';
      return itemCount() >= 20 ? '已达题数上限' : '';
    },
    async add(exercise) {
      const existing = this.status(exercise);
      if (existing) throw new Error(existing);
      const entry = catalog.find(lesson => lesson.id === exercise.lessonId);
      if (!entry) throw new Error('找不到题目所属的小节，请重新载入课程目录。');
      const group = await addSection(entry, false);
      const key = `bank-${exercise.id}`;
      if (group.selection.has(key)) return;
      if (group.selection.duplicate(exercise)) throw new Error('本节已有相同题号的题目。');
      group.selection.toggle(key, exercise.title || exercise.problemRef, { ...exercise, bankExerciseId: exercise.id }, true);
      if (exercise.incomplete) showGroup(group);
    },
  };

  function sectionDraft(lesson) {
    const picked = new Map();
    const items = el('ol', { class: 'stack compact item-list' });
    const anchor = `assignment-selection-${lesson.id}`;
    const questionCount = link('已选 0 题', '#' + anchor, 'text-button', { 'aria-live': 'polite' });
    const countTag = tag('0 题');
    const noItems = empty('勾选题目后可在这里调整分值和评分参考。');
    const conflict = box('notice stack compact');
    let customCount = 0;
    const canSelect = () => !coverage.has(lesson.id);
    const addBlank = action('添加自编题', () => {
      const next = customCount + 1;
      append(`custom-${next}`, `自编题 ${next}`, {}, true);
      customCount = next;
    });
    const selection = {
      available: () => canSelect() && itemCount() < 20,
      has: key => picked.has(key),
      duplicate: exercise => bankAlreadyPicked(exercise, lesson.id) || [...picked.values()].some(({ exercise: item }) =>
        exercise.documentId && exercise.problemRef &&
        item.documentId === exercise.documentId && item.problemRef === exercise.problemRef),
      toggle(key, title, exercise, selected) {
        if (selected) append(key, exercise.templateIndex == null ? title : `本节${title}`, exercise);
        else removeItem(key);
      },
    };
    const choices = lesson.items.map((exercise, index) => {
      const label = `第 ${index + 1} 题` + (exercise.originalId ? ` · 关联 ${exercise.problemRef}` : '');
      return exerciseChoice(`lesson-${exercise.templateIndex}`, label, exercise, selection);
    });
    const picker = exerciseBankPicker(lesson, library, selection, bankCache, crossSection);
    const extras = choices.length ? details(`本节配套练习（${choices.length} 题）`,
      el('ul', { class: 'lesson-exercises item-list' }, choices.map(choice => choice.row))) : null;
    if (extras && !lesson.bankExercises.length) extras.open = true;
    const disclosure = el('details', { class: 'assignment-group-editor', name: 'composer-sections' },
      el('summary', null, el('strong', null, lesson.title), countTag),
      box('stack assignment-group-questions',
        box('row', heading('本节教材习题', 'h3'), questionCount), picker.content,
        extras,
        el('section', { id: anchor, class: 'exercise-assignment stack compact', 'aria-label': '已选题目' },
          box('row', heading('已选题目', 'h3'), addBlank), noItems, items)));
    const group = { lesson, picked, selection, disclosure, included: false, refresh };
    group.element = el('section', { class: 'inner stack compact assignment-group', 'aria-label': lesson.title },
      box('assignment-group-controls', action('移除小节', () => {
        group.included = false;
        renderGroups();
        const next = included()[0];
        if (next) showGroup(next);
        else chooser.querySelector('summary').focus();
      }, 'text-button', { 'aria-label': `${lesson.title} · 移除小节` })), disclosure, conflict);
    return group;

    function refresh() {
      questionCount.textContent = `已选 ${picked.size} 题`;
      countTag.textContent = picked.size ? `已选 ${picked.size} 题` : '待选题';
      noItems.hidden = picked.size > 0;
      const existing = coverage.get(lesson.id);
      addBlank.hidden = Boolean(existing);
      conflict.hidden = !existing;
      if (existing) conflict.replaceChildren(muted(`本班已在「${assignmentTitle(existing)}」覆盖本节。草稿已保留，请移除此小节再发布。`),
        existingLink(lesson, existing));
      choices.forEach(choice => choice.refresh());
      picker.refresh();
    }

    function removeItem(key) {
      picked.get(key).row.remove();
      picked.delete(key);
      renderSelection();
    }

    function append(key, title, exercise, editNow = false) {
      if (!canSelect()) throw new Error('本节已有作业，请移除此小节。');
      if (itemCount() >= 20) throw new Error('整份作业至多 20 道题，请先移除部分题目。');
      const prompt = textarea('prompt', 3, exercise.prompt ?? '', { maxlength: 3000, required: true });
      const supplement = exercise.incomplete ? textarea('supplement', 2, '', {
        required: true, minlength: 4, maxlength: 800, placeholder: '写明缺失的条件，或用文字给出图中的信息',
      }) : null;
      const points = input('points', { type: 'number', min: .01, max: 100, step: .01, value: exercise.points ?? 10, required: true });
      const rubric = textarea('rubric', 2, exercise.rubric ?? '', { maxlength: 3000 });
      const originalSolution = exercise.solution?.trim() ?? '';
      const solution = solutionEditor(originalSolution);
      const solutionHint = muted('请按调整后的题目更新答案与推导。');
      function needsNewSolution() {
        return prompt.value.trim() !== (exercise.prompt ?? '').trim() || Boolean(supplement?.value.trim());
      }
      function updateSolutionHint() {
        solutionHint.hidden = !originalSolution || !needsNewSolution() || solution.input.value.trim() !== originalSolution;
      }
      prompt.addEventListener('input', updateSolutionHint);
      supplement?.addEventListener('input', updateSolutionHint);
      solution.input.addEventListener('input', updateSolutionHint);
      updateSolutionHint();
      const responseMode = select('responseMode', [['', '自动识别'], ['choice', '选择题'], ['fill', '填空题'],
        ['written', '解答题']], exercise.responseMode ?? '');
      const response = () => questionResponse({ ...exercise, prompt: prompt.value, responseMode: responseMode.value });
      const format = tag('', 'assignment-type-badge');
      const edit = details(title, box('stack compact', mathEditor(field('题目', prompt), prompt),
        supplement ? mathEditor(field('补充条件（随题发给学生）', supplement), supplement) : null,
        box('grid-two', field('题型', responseMode), field('分值（分）', points)),
        muted('选择题每个选项单独一行（如 A.、B.）。填空题用 ____ 或 [[blank]] 标出空格。'),
        solution.control, solutionHint,
        gradingExamples(exercise), mathEditor(field('评分参考（仅教师可见）', rubric), rubric)));
      edit.querySelector('summary').append(format);
      edit.addEventListener('invalid', () => { disclosure.open = true; edit.open = true; }, true);
      const row = el('li', { class: 'exercise-picked' }, edit, action('移除此题', () => {
        removeItem(key);
        (addBlank.hidden ? questionCount : addBlank).focus();
      }, 'text-button'));
      function updateFormat() {
        const { kind, groups, blanks } = response();
        const missingOptions = kind === 'choice' && groups.length === 0;
        format.textContent = kind === 'choice' ? missingOptions ? '选择题 · 缺少完整选项'
          : groups.length > 1 ? `选择题 · ${groups.length} 组` : '选择题'
          : kind === 'fill' ? `填空题 · ${blanks} 空` : '解答题';
        format.classList.toggle('tag-closed', missingOptions);
      }
      prompt.addEventListener('input', updateFormat);
      responseMode.addEventListener('change', updateFormat);
      updateFormat();
      const scoreLabel = el('span', { class: 'composer-paper-score' });
      for (const control of [points, prompt, supplement, solution.input]) control?.addEventListener('input', updateScore);
      picked.set(key, { exercise, title, prompt, supplement, points, scoreLabel, rubric, solution: solution.input,
        needsNewSolution, responseMode, response, edit, row });
      items.append(row);
      renderSelection();
      if (editNow) { edit.open = true; prompt.focus(); }
      if (supplement) { edit.open = true; supplement.focus(); }
    }
  }

  refreshCoverage();
  for (const lesson of semester?.lessons ?? (initialLesson ? [initialLesson] : [])) {
    if (coverage.has(lesson.id)) continue;
    const group = sectionDraft(lesson);
    group.included = true;
    group.disclosure.open = drafts.size === 0;
    drafts.set(lesson.id, group);
  }
  chooser.open = !included().length;
  renderGroups();
  const settingsTitle = el('h3', { tabindex: '-1', id: 'composer-release' }, '发布设置');
  const settings = el('section', { class: 'composer-settings stack' }, settingsTitle,
    field('作业名称（可选）', input('title', {
      maxlength: 150, placeholder: '例如：运动学综合练习', value: semester ? `第 ${semester.week} 周练习` : '',
    })), timing.fields);
  const summary = el('aside', { class: 'composer-overview stack', 'aria-label': '整份作业概览' },
    heading('本次作业', 'h3'), box('composer-totals', total, scoreTotal), paper,
    box('composer-delivery stack compact', el('strong', null, state.classData.classroom.name), deliveryInfo,
      action('前往发布设置', () => settingsTitle.focus(), 'text-button')));
  timing.fields.addEventListener('input', updateDelivery);
  timing.fields.addEventListener('change', updateDelivery);
  updateDelivery();
  const shell = box('composer-columns', summary, box('composer-content stack', chooser, groups, removed, settings));
  const editor = form([shell], '发布给本班', async values => {
      const selected = included();
      if (!selected.length) throw new Error('请先加入至少一个小节。');
      if (selected.some(group => coverage.has(group.lesson.id))) {
        throw new Error('请移除已有作业的小节，其他小节的选题仍已保留。');
      }
      const unfilled = selected.find(group => !group.picked.size);
      if (unfilled) {
        showGroup(unfilled);
        throw new Error(`请为「${unfilled.lesson.title}」至少选 1 题。`);
      }
      const title = values.get('title').trim();
      const items = selected.flatMap(group => [...group.picked.values()].map(draft => {
        const { exercise, prompt, supplement, points, rubric, responseMode } = draft;
        const solution = draft.solution.value.trim();
        const original = exercise.solution?.trim() ?? '';
        if (!solution || (draft.needsNewSolution() && solution === original)) {
          showGroup(group);
          draft.edit.open = true;
          draft.solution.focus();
          throw new Error(`请为「${group.lesson.title}」的${draft.title}${solution ? '更新与题目条件对应的解析' : '填写答案与推导步骤'}。`);
        }
        const format = draft.response();
        if (format.kind === 'choice' && !format.groups.length) {
          showGroup(group);
          draft.edit.open = true;
          throw new Error(`「${group.lesson.title}」的${draft.title}缺少完整选项，请依次添加 A.、B. 等选项。`);
        }
        return { lessonId: group.lesson.id, prompt: prompt.value, points: Number(points.value),
          ...(supplement && { supplement: supplement.value }),
          ...(solution !== original && { solution }),
          ...(rubric.value.trim() && { rubric: rubric.value }),
          ...(responseMode.value && { responseMode: responseMode.value }),
          templateIndex: exercise.templateIndex, bankExerciseId: exercise.bankExerciseId };
      }));
      let created;
      try {
        created = await api(`${classPath()}/assignments`, 'POST', {
          lessonIds: selected.map(group => group.lesson.id),
          ...(selected.length === 1 && { lessonId: selected[0].lesson.id }),
          ...(title && { title }), ...timing.payload(), items,
        });
      } catch (error) {
        if (error.status !== 409) throw error;
        await refreshClass();
        refreshCoverage();
        renderGroups();
        const names = selected.filter(group => coverage.has(group.lesson.id)).map(group => group.lesson.title);
        if (!names.length) throw error;
        throw new Error(`以下小节已有作业：${names.join('、')}。选题已保留，可查看现有作业或移除冲突小节后重试。`);
      }
      await refreshClass();
      state.semesterCompose = null;
      await openAssignment(created.id);
      const { phase, releaseAt, batchTitle, batchNumber } = state.assignment.assignment;
      const label = batchTitle ?? (batchNumber ? `第 ${batchNumber} 次作业` : '作业');
      display(phase === 'scheduled' ? `${label}已排定，将于 ${dateLabel(releaseAt)} 发放。` : `${label}已发布给本班。`);
    }, '正在发布…');
  settings.append(...[...editor.children].slice(1));
  return el('section', { class: 'panel stack assignment-composer' },
    box('row composer-heading', heading('选择作业题目'),
      semester ? action(`返回第 ${semester.week} 周课表`, () => navigate('semester'), 'text-button')
        : initialLesson ? action('返回本节作业', () => navigate('lesson'), 'text-button') : null),
    editor);
}

function question(item, index, response = questionResponse(item), interactive = false) {
  const type = { choice: '选择题', fill: '填空题' }[response.kind];
  const staffView = teacher();
  // Published records may already contain a generated textbook label before the question.
  const stem = staffView ? response.stem : response.stem.replace(
    /^\s*(?:完成(?:扫描件)?)?(?:马文蔚版)?教材(?:原题|习题)\s*\d{1,2}[-–－]\d{1,3}[a-z]?(?:\s*[。．.：:]\s*|\s+的(?=\S)|\s+(?=第[（(]))/iu, '');
  return box('stack compact',
    box('row', heading(`第 ${index + 1} 题`, 'h3'), box('controls', type ? tag(type) : null, tag(`${item.points} 分`))),
    mathText(stem, { legacy: true }), item.media?.map(image => el('figure', { class: 'assignment-figure' },
      el('a', { href: image.url, target: '_blank', rel: 'noopener', 'aria-label': `${image.alt}（打开原图）` },
        el('img', { src: image.url, alt: image.alt, loading: 'lazy' })))),
    !interactive && response.groups?.map(group => box('stack compact',
      group.prompt ? mathText(group.prompt, { legacy: true }) : null,
      el('ul', { class: 'response-static-options' }, group.options.map(option => el('li', null,
        el('strong', null, option.key), option.text ? mathText(option.text, { legacy: true }) : null))))),
    staffView && item.source ? el('p', { class: 'question-source' }, item.source) : null);
}

function assignmentItems(assignment, renderItem) {
  const sections = assignmentSections(assignment);
  if (sections.length < 2) return assignment.items.map(renderItem);
  const groups = new Map(sections.map(section => [section.id, []]));
  assignment.items.forEach((item, index) => {
    if (!groups.has(item.lessonId)) groups.set(item.lessonId, []);
    groups.get(item.lessonId).push({ item, index });
  });
  const titles = new Map(sections.map(section => [section.id, section.title]));
  return [...groups].filter(([, items]) => items.length).map(([lessonId, items]) => {
    const title = titles.get(lessonId) ?? '其他题目';
    return el('section', { class: 'stack compact assignment-section', 'aria-label': title },
      heading(title, 'h3'), items.map(({ item, index }) => renderItem(item, index)));
  });
}

const uploadTypes = new Map([
  ['jpg', 'image/jpeg'], ['jpeg', 'image/jpeg'], ['png', 'image/png'], ['webp', 'image/webp'], ['pdf', 'application/pdf'],
]);
const uploadTypeSet = new Set(uploadTypes.values());
const mebibyte = 1024 * 1024;
const maxUploads = 5;
const maxUploadBytes = 8 * mebibyte;
const maxAllUploadBytes = 20 * mebibyte;
const uploadAccept = [...uploadTypes.keys()].map(type => '.' + type).concat([...uploadTypeSet]).join(',');
const uploadDraftKey = assignment => `${state.user.id}:${assignment.id}`;

function clearUploadDraft(assignment) {
  const key = uploadDraftKey(assignment);
  for (const file of state.attachmentDrafts.get(key) ?? []) if (file.url) URL.revokeObjectURL(file.url);
  state.attachmentDrafts.delete(key);
}

const formatFileSize = size => size >= mebibyte
  ? `${(size / mebibyte).toFixed(1)} MB` : `${Math.max(1, Math.ceil(size / 1024))} KB`;

function attachmentList(files, remove) {
  return el('ul', { class: 'item-list attachment-list' }, files.map(file => {
    const image = file.type.startsWith('image/');
    const filename = file.url && !file.file
      ? link(file.name, file.url, 'attachment-filename', image ? { target: '_blank', rel: 'noopener' } : {})
      : el('strong', { class: 'attachment-filename' }, file.name);
    const preview = image && file.url ? el('img', { alt: file.name, src: file.url, loading: 'lazy' }) : null;
    return el('li', { class: 'attachment-file' },
      preview ? file.file ? box('attachment-image', preview)
        : link(preview, file.url, 'attachment-image', {
          'aria-label': `查看原图 ${file.name}`, target: '_blank', rel: 'noopener',
        }) : null,
      box('attachment-info', filename, muted(`${image ? '照片' : 'PDF 扫描件'} · ${formatFileSize(file.size)}`)),
      remove ? action('移除', () => remove(file), 'text-button', { 'aria-label': `移除附件 ${file.name}` }) : null);
  }));
}

function attachmentPicker(draft, itemId, onChange) {
  const files = box('stack compact');
  const warning = errorBox('');
  warning.classList.add('attachment-warning');
  warning.hidden = true;
  const selectPhotos = input(null, { type: 'file', accept: uploadAccept, multiple: true, onchange: selectFiles });
  const takePhoto = input(null, { type: 'file', accept: 'image/*', capture: 'environment', onchange: selectFiles });
  const control = (label, input) => el('label', { class: 'secondary attachment-control' }, input, el('span', null, label));

  function refresh() {
    const chosen = draft.filter(file => file.itemId === itemId);
    if (chosen.length) files.replaceChildren(attachmentList(chosen, removeFile));
    else files.replaceChildren();
    files.hidden = !chosen.length;
    onChange();
  }

  function removeFile(file) {
    draft.splice(draft.indexOf(file), 1);
    if (file.url) URL.revokeObjectURL(file.url);
    warning.hidden = true;
    refresh();
    selectPhotos.focus();
  }

  function selectFiles(event) {
    const picker = event.currentTarget;
    const incoming = [...picker.files];
    picker.value = '';
    if (!incoming.length || state.working) return;
    try {
      const selected = incoming.map(file => {
        const extension = file.name.split('.').at(-1).toLowerCase();
        const type = uploadTypeSet.has(file.type) ? file.type : uploadTypes.get(extension);
        if (!type) throw new Error(`「${file.name}」请选择 JPG、PNG、WebP 或 PDF 格式。`);
        if (!file.size || file.size > maxUploadBytes) throw new Error(`「${file.name}」需要有内容且不能超过 8 MB。`);
        return { file, itemId, type, name: file.name, size: file.size };
      });
      if (draft.length + selected.length > maxUploads) throw new Error('整份作业最多上传 5 个附件。');
      if ([...draft, ...selected].reduce((sum, file) => sum + file.size, 0) > maxAllUploadBytes) {
        throw new Error('整份作业的附件合计不能超过 20 MB。');
      }
      draft.push(...selected.map(entry => ({ ...entry,
        url: entry.type.startsWith('image/') ? URL.createObjectURL(entry.file.slice(0, entry.size, entry.type)) : null })));
      warning.hidden = true;
      refresh();
    } catch (error) {
      warning.textContent = error.message;
      warning.hidden = false;
    }
  }

  refresh();
  return box('stack compact assignment-upload',
    box('controls', control('选择照片或扫描件', selectPhotos), control('拍照上传', takePhoto)), warning, files);
}

function receiptAttachments(files, title) {
  if (!files.length) return null;
  return el('section', { class: 'stack compact attachment-receipt', 'aria-label': title },
    heading(title, 'h3'), attachmentList(files));
}

const responseName = (item, index) => `response:${index}:${item.id}`;
const choiceLabel = (groupCount, index) => groupCount > 1 ? `第 ${index + 1} 小问` : '所选选项';
const blankLabel = index => `第 ${index + 1} 空`;

function studentAnswerField(item, index, response, draftKey) {
  const label = `第 ${index + 1} 题的答案`;
  if (response.kind === 'written') {
    const control = draftText(draftKey, item.id, 4, '', { maxlength: 5000 });
    return answerMathEditor(field(label, control), control);
  }

  const count = response.kind === 'choice' ? response.groups.length : response.blanks;
  const saved = state.drafts.get(draftKey);
  const draft = Array.from({ length: count }, (_, position) => Array.isArray(saved) ? saved[position] ?? '' : '');
  function save(position, value) {
    draft[position] = value;
    state.drafts.set(draftKey, draft);
  }

  if (response.kind === 'fill') {
    return el('div', { class: 'response-fill', role: 'group', 'aria-label': label }, draft.map((value, position) => {
      const preview = el('div', { class: 'response-fill-preview', hidden: true });
      function updatePreview(value) {
        const formatted = mathText(value, { legacy: true });
        preview.hidden = !formatted.querySelector('math');
        preview.replaceChildren(...(preview.hidden ? [] : [formatted]));
      }
      updatePreview(value);
      return box('response-blank', field(blankLabel(position), input(responseName(item, position), {
        type: 'text', value, maxlength: 300, autocomplete: 'off', oninput: event => {
          const next = event.currentTarget.value;
          save(position, next);
          updatePreview(next);
        },
      })), preview);
    }));
  }

  return box('stack compact', response.groups.map((group, position) => {
    const name = responseName(item, position);
    const selected = new Set(draft[position].split(','));
    const choices = group.options.map(option => input(name, {
      type: group.multiple ? 'checkbox' : 'radio', value: option.key, checked: selected.has(option.key), onchange: saveGroup,
    }));
    const clear = el('button', { type: 'button', class: 'text-button response-clear', disabled: !draft[position], onclick: () => {
      for (const choice of choices) choice.checked = false;
      saveGroup();
      choices[0]?.focus();
    } }, '清除所选');
    function saveGroup() {
      const value = choices.filter(choice => choice.checked).map(choice => choice.value).join(',');
      save(position, value);
      clear.disabled = !value;
    }
    return el('fieldset', { class: 'response-choice' },
      el('legend', null, count > 1 ? choiceLabel(count, position) : label),
      group.prompt ? mathText(group.prompt, { legacy: true }) : null,
      group.multiple ? muted('可选择多项') : null,
      box('response-options' + (group.options.every(option => !option.text) ? ' response-options-letters' : ''),
        group.options.map((option, optionIndex) => el('label', { class: 'response-option' },
          choices[optionIndex], el('strong', null, option.key), option.text ? mathText(option.text, { legacy: true }) : null))),
      clear);
  }));
}

function answerView(item, reply, files, wholeFiles) {
  if (reply?.values?.some(value => value.trim())) {
    const choice = questionResponse(item).kind === 'choice';
    return el('dl', { class: 'response-receipt' }, reply.values.map((value, index) => box('response-receipt-row',
      el('dt', null, choice ? choiceLabel(reply.values.length, index) : blankLabel(index)),
      el('dd', null, value.trim()
        ? choice ? value.split(',').join('、') : mathText(value, { legacy: true })
        : el('span', { class: 'muted' }, choice ? '未选择' : '未填写')))));
  }
  if (reply?.text) return mathText(reply.text, { legacy: true });
  return muted(files.length ? '作答见本题附件。' : wholeFiles.length ? '作答见整份作业附件。' : '未作答');
}

function publishedSolution(assignment, item) {
  const area = box('stack compact');
  function show() {
    const existing = item.solution ?? '';
    const edit = details(existing ? '编辑本题解析' : '为本题补充解析');
    function buildEditor() {
      if (!edit.open) return;
      edit.removeEventListener('toggle', buildEditor);
      const entry = solutionEditor(existing);
      const status = el('p', { class: 'muted', role: 'status' });
      edit.append(form([entry.control], '保存本题解析', async () => {
        const solution = entry.input.value.trim();
        if (!solution) throw new Error('请填写本题的答案与推导步骤。');
        if (solution === item.solution) { status.textContent = '当前解析已保存。'; return; }
        await api(pathAssignment(assignment.id) + '/solutions', 'PATCH',
          { items: [{ id: item.id, solution, previousSolution: existing }] });
        item.solution = solution;
        delete item.solutionFigure;
        show();
        const saved = el('p', { class: 'muted', role: 'status', tabindex: '-1' }, '本题解析已保存，已提交的学生可查看。');
        area.append(saved);
        saved.focus();
      }), status);
    }
    edit.addEventListener('toggle', buildEditor);
    area.replaceChildren(...[solutionView(item), edit].filter(Boolean));
  }
  show();
  return area;
}

function assignmentDetail(compactLesson = false) {
  const { assignment, submissions } = state.assignment;
  const sameLesson = includesSection(assignment, state.lesson?.id);
  const historical = assignment.archived || assignment.practice;
  const earlier = sameLesson && formalLessonAssignments(state.classLesson).length > 1
    ? action('本节其他作业', async () => {
      await navigate('lesson', { keepLessonList: true });
      history.replaceState(null, '', hrefLesson(state.lesson.id));
    }, 'text-button') : null;
  const intro = compactLesson ? box('stack compact',
    muted(`本次小节 · ${assignmentScope(assignment)}`),
    box('assignment-brief', muted(assignmentFacts(assignment)), assignmentDates(assignment), earlier))
    : panel(heading(assignmentTitle(assignment)),
    box('controls', assignment.archived ? tag('历史作业') : assignment.practice ? tag('历史课后练习') : teacher() ? tag(phaseLabel[assignment.phase]) : null, muted(assignmentMeta(assignment)),
      earlier), assignmentDates(assignment));
  if (teacher()) {
    const timing = historical ? null : assignmentTimingForm(assignment);
    const setup = timing ? details('调整发放与截止时间', form(timing.fields, '保存时间设置', async () => {
      await api(`${pathAssignment(assignment.id)}/timing`, 'PATCH', timing.payload());
      await refreshClass();
      await openAssignment(assignment.id);
      display('已保存作业时间设置。', true);
    })) : null;
    const preview = details('查看作业题目、解析与评分参考', box('stack compact',
      assignmentItems(assignment, (item, index) => box('inner stack compact', question(item, index),
        publishedSolution(assignment, item), item.rubric ? details('查看评分参考', mathText(item.rubric, { legacy: true })) : null))));
    return [intro, gradingRoster(assignment, historical, setup), panel(preview), sameLesson ? lessonQuestions(state.classLesson.lesson) : null];
  }
  const submission = submissions[0];
  if (submission || !canSubmit(assignment)) {
    if (submission) clearUploadDraft(assignment);
    return [intro, studentReview(assignment, submission)];
  }
  const isLate = assignment.phase === 'late';
  const draftKey = item => `${classPath()}:assignment:${assignment.id}:${item.id}`;
  const responses = new Map(assignment.items.map(item => [item.id, questionResponse(item)]));
  const uploadKey = uploadDraftKey(assignment);
  const uploads = state.attachmentDrafts.get(uploadKey) ?? [];
  state.attachmentDrafts.set(uploadKey, uploads);
  const count = el('span', { class: 'muted', role: 'status' });
  const updateUploadCount = () => { count.textContent = `已选 ${uploads.length} / ${maxUploads} 个附件`; };
  const written = details('上传整份手写作业', el('section', { class: 'stack compact', 'aria-label': '上传整份手写作业' }, count,
    muted('可上传 JPG、PNG、WebP 照片或 PDF 扫描件。整份合计最多 5 个附件，每个不超过 8 MB，合计不超过 20 MB。'),
    attachmentPicker(uploads, null, updateUploadCount)));
  written.open = uploads.some(file => file.itemId == null);
  const answerFields = assignmentItems(assignment, (item, index) => {
    const response = responses.get(item.id);
    const files = details(`为第 ${index + 1} 题添加附件`, attachmentPicker(uploads, item.id, updateUploadCount));
    files.open = uploads.some(file => file.itemId === item.id);
    return box('inner stack compact', question(item, index, response, true),
      studentAnswerField(item, index, response, draftKey(item)), files);
  });
  return [intro, panel(box('row', heading(isLate ? '补交作答' : '在线作答'), action('刷新提交状态', () => openAssignment(assignment.id))),
    isLate ? muted('正常提交已截止，本次作答将记为补交。') : null,
    muted('可在网页作答或上传手写答案。每份作业可提交一次，提交后即可查看各题解析。'),
    form([written, answerFields], isLate ? '提交补交作业' : '提交作业', async values => {
    const answers = assignment.items.map(item => {
      const response = responses.get(item.id);
      let answer;
      if (response.kind === 'choice') answer = response.groups.map((_, index) => values.getAll(responseName(item, index)).join(','));
      else if (response.kind === 'fill') answer = Array.from({ length: response.blanks }, (_, index) => values.get(responseName(item, index)) ?? '');
      else return { itemId: item.id, text: values.get(item.id) };
      return { itemId: item.id, values: answer };
    });
    if (!uploads.length && !answers.some(answer => (answer.values ?? [answer.text]).some(value => value.trim()))) {
      throw new Error('请至少填写一道题或添加一个附件。');
    }
    const multipart = uploads.length ? new FormData() : null;
    if (multipart) {
      multipart.set('submission', JSON.stringify({ answers }));
      for (const upload of uploads) multipart.append(upload.itemId ? 'attachment:' + upload.itemId : 'attachment', upload.file);
    }
    try {
      await api(`${pathAssignment(assignment.id)}/submit`, 'POST', multipart ?? { answers });
    } catch (error) {
      if (error.status !== 409) throw error;
      const latest = await api(pathAssignment(assignment.id));
      if (!latest.submissions.length && canSubmit(latest.assignment)) throw error;
      state.assignment = latest;
      if (latest.submissions.length) {
        assignment.items.forEach(item => state.drafts.delete(draftKey(item)));
        clearUploadDraft(assignment);
      }
      display(latest.submissions.length ? '已打开你的提交记录。' : '提交时间已结束，草稿仍可在本页查看。', true);
      return;
    }
    assignment.items.forEach(item => state.drafts.delete(draftKey(item)));
    clearUploadDraft(assignment);
    await refreshClass();
    await openAssignment(assignment.id);
    display(state.assignment.submissions[0]?.late ? '作业已补交，可逐题查看解析。' : '作业已提交，可逐题查看解析。');
  }, '正在提交作业…'))];
}

function studentReview(assignment, submission) {
  const grade = submission?.grade;
  const files = submission?.attachments ?? [];
  const wholeFiles = files.filter(file => file.itemId == null);
  const pendingFiles = submission ? [] : state.attachmentDrafts.get(uploadDraftKey(assignment)) ?? [];
  const status = grade ? score(grade.total, assignment.totalPoints) : submission ? submission.late ? '已补交，待批改' : '已提交，待批改' : '已截止未交';
  return panel(box('row', heading(grade ? '批改反馈' : submission ? '作答与解析' : '我的作答'), box('controls', tag(status, grade ? '' : 'tag-due'), grade && submission.late ? tag('已补交', 'tag-due') : null)),
    action(submission ? '刷新批改反馈' : '刷新提交状态', () => openAssignment(assignment.id)),
    submission ? muted(`提交于 ${dateLabel(submission.submittedAt)}`) : null,
    receiptAttachments(wholeFiles, '整份作业附件'),
    receiptAttachments(pendingFiles.filter(file => file.itemId == null), '未提交的整份作业附件'),
    grade?.feedback ? box('inner stack compact', heading('教师总评', 'h3'), mathText(grade.feedback)) : null,
    assignmentItems(assignment, (item, index) => {
      const reply = submission?.answers.find(answer => answer.itemId === item.id);
      const itemGrade = grade?.items.find(entry => entry.itemId === item.id);
      const draft = !submission ? state.drafts.get(`${classPath()}:assignment:${assignment.id}:${item.id}`) : null;
      const itemFiles = files.filter(file => file.itemId === item.id);
      const hasInductionExperiment = submission && item.problemRef === '6-2' &&
        item.media?.some(image => image.id === 'ch06-2-1.png');
      const id=item.lessonId ?? assignment.lessonId;
      return el('div',{class:'inner stack compact',id:'question-'+item.id}, question(item, index),
        submission ? el('h4', { class: 'review-answer-heading' }, '我的作答') : null,
        (Array.isArray(draft) ? draft.some(value => value.trim()) : draft?.trim())
          ? box('stack compact', muted('尚未提交的草稿'), answerView(item, Array.isArray(draft) ? { values: draft } : { text: draft }, [], []))
          : answerView(item, reply, itemFiles, wholeFiles),
        receiptAttachments(itemFiles, '本题附件'),
        receiptAttachments(pendingFiles.filter(file => file.itemId === item.id), '本题未提交的附件'),
        submission ? solutionView(item, index === 0) ?? muted('本题解析待教师补充。') : null,
        itemGrade ? box('stack compact', tag(score(itemGrade.score, item.points)), itemGrade.feedback ? mathText(itemGrade.feedback) : null) : null,
        submission && id && /^(kin|opt|pre_vector|shm|rotvec|pendulum|energy|compose|damping|emosc|nonlinear)/.test(id)
          ? noteEditor({path:classPath(),selected:{id:state.classId},user:state.user},id,assignment.id,item.id) : null,
        hasInductionExperiment ? link('静电感应与接地三维实验', '/labs/experiment-3d.html?lab=electrostatic-induction', 'secondary',
          { target: '_blank', rel: 'noopener' }) : null);
    }));
}

function compareMarking(assignment,remote,grade) {
  return box('stack compact',assignment.items.map((item,index)=>{
    const entry=grade?.items.find(value=>value.itemId===item.id);
    const mark=remote?.values['score-'+item.id];
    const comment=remote?.values['feedback-'+item.id];
    return box('stack compact',el('strong',null,'第 '+(index+1)+' 题'),
      entry && paragraph('已发布　'+score(entry.score,item.points)+'　'+(entry.feedback || '')),
      remote && paragraph('最新草稿　'+(mark==null || mark===''?'未评分':mark+' 分')+'　'+(comment || '')));
  }),grade?.feedback && paragraph('已发布总评　'+grade.feedback),
    remote?.values.feedback && paragraph('草稿总评　'+remote.values.feedback));
}

function gradingRoster(assignment, historical, timing) {
  const pageSize = 30;
  let limit = pageSize;
  let selected = 'all';
  let readingId = null;
  let matchingPending = [];
  let byQuestion = false;
  let itemIndex = 0;
  const gradePrefix = 'grade:' + state.user.id + ':' + state.classId + ':' + assignment.id + ':';
  const draftPath=pathAssignment(assignment.id)+'/grade-drafts';
  const drafts=gradingDrafts(state.drafts,gradePrefix,(method,payload)=>api(draftPath,method,payload),state.user.id);
  const draftMessage=el('small',{role:'status',class:'muted'});
  const draftButton=el('button',{type:'button',class:'secondary',onclick:async()=>{
    if(!beginWork()) return;
    draftButton.disabled=true;
    try {await saveDrafts();} finally {endWork();}
  }},'保存批改草稿');
  const draftBar=box('grade-draft-tools',draftMessage,draftButton);
  const draftConflict=box('stack compact');
  draftConflict.hidden=true;
  async function compareDrafts() {
    const [{drafts:latest},{submissions}]=await Promise.all([api(draftPath),api(pathAssignment(assignment.id))]);
    const conflicts=[];
    for(const paper of submissions) {
      const local=state.drafts.get(gradePrefix+paper.id);
      if(!local?.dirty) continue;
      const remote=latest.find(row=>row.submissionId===paper.id);
      if(local.draftRevision===(remote?.revision ?? null) && local.revision===gradeRevision(paper.grade)) continue;
      const group=box('stack compact',heading(paper.studentName+' · 另一窗口的记录','h4'),
        compareMarking(assignment,remote,paper.grade),
        action('已核对，保留本页评分',()=>{
          const current=state.drafts.get(gradePrefix+paper.id);
          if(!current?.dirty) return;
          current.draftRevision=remote?.revision ?? null;
          current.revision=gradeRevision(paper.grade);
          if(readingId===paper.id) {editors.get(readingId)?.setOpen(false);render();}
          group.remove();
          draftConflict.hidden=!draftConflict.childElementCount;
          draftStatus();
        }));
      conflicts.push(group);
    }
    draftConflict.replaceChildren(...conflicts);
    draftConflict.hidden=!conflicts.length;
    if(conflicts.length) draftConflict.scrollIntoView({block:'center'});
  }
  function draftStatus() {
    const {dirty,count}=drafts.stats();
    draftMessage.textContent=dirty?'有 '+dirty+' 份草稿尚未保存，离开前请保存。':
      count?'已保存 '+count+' 份批改草稿，仅教师可见。':'保存草稿可稍后继续，学生仅能看到已发布的批改。';
    draftButton.disabled=!dirty;
    for(const label of list.querySelectorAll('.grade-draft')) {
      const key=gradePrefix+label.closest('li[data-submission]').dataset.submission;
      label.hidden=!state.drafts.get(key)?.dirty;
    }
  }
  function rememberDraft(id,revision,values) {
    drafts.remember(id,revision,values);
    draftStatus();
  }
  async function saveDrafts() {
    draftMessage.textContent='正在保存…';
    try {
      await drafts.save();
      draftConflict.hidden=true;
      draftStatus();
    } catch(error) {
      draftMessage.textContent=error.message+' 当前输入已保留，尚未发布。';
      if(error.status===409) draftMessage.append(action('核对其他窗口的评分',compareDrafts));
    }
    finally {draftButton.disabled=!drafts.stats().dirty;}
  }
  const phrasesKey = 'grade-comments:' + state.user.id;
  const phrases = state.drafts.get(phrasesKey) ?? [];
  state.drafts.set(phrasesKey, phrases);
  const questionArea = box('grade-question-area stack');
  const papers = box('grade-question-papers stack');
  const modes = el('div', { class: 'grade-filters grade-modes', role: 'group', 'aria-label': '批改方式' });
  const modeButtons = ['按学生批改', '按题批改'].map((label, index) =>
    el('button', { type: 'button', onclick: () => {
      if (state.working || byQuestion === Boolean(index)) return;
      byQuestion = Boolean(index);
      limit = pageSize;
      render();
    } }, label));
  modes.append(...modeButtons);
  const editors = new Map();
  const metrics = box('grade-intake-progress');
  const list = el('ul', { class: 'item-list grading-list', 'aria-label': '学生收交名单' });
  const notice = el('p', { class: 'notice grading-notice', role: 'status', tabindex: '-1', hidden: true });
  const summary = el('p', { class: 'muted', role: 'status', tabindex: '-1' });
  const filters = [
    ['all', historical ? '全部记录' : '全部'], ['pending', '待批改'], ['graded', '已批改'],
    ...(historical ? [] : [['missing', '未提交']]), ['late', '补交'],
  ];
  const tabs = el('div', { class: 'grade-filters', role: 'group', 'aria-label': '提交状态' });
  const buttons = new Map();
  for (const [id, label] of filters) {
    const count = el('span', { class: 'grade-filter-count' });
    const button = el('button', { type: 'button', onclick: () => {
      if (state.working) return;
      closeAnswer();
      selected = id;
      limit = pageSize;
      render();
    } }, label, count);
    buttons.set(id, { button, count });
    tabs.append(button);
  }
  const search = input(null, { type: 'search', placeholder: '搜索姓名或学号', 'aria-label': '姓名或账号',
    oninput: () => { closeAnswer(); limit = pageSize; render(); } });
  const toolbar = box('grade-roster-controls', tabs, search);
  const more = action('查看更多学生', () => {
    const firstNew = limit;
    limit += pageSize;
    render();
    if (byQuestion) papers.children[firstNew]?.querySelector('input')?.focus();
    else list.children[firstNew]?.querySelector('summary, .grading-unsubmitted')?.focus();
  });
  const begin = action('开始批改', () => selectAnswer(matchingPending[0]), 'primary grade-start');
  const refresh = action('刷新收交名单', async () => {
    await reload();
    announce('已刷新收交名单。');
  }, 'text-button');
  const header = box('row grade-roster-header', heading('作业收集与批改'), modes, refresh);

  function announce(message) {
    notice.textContent = message;
    notice.hidden = false;
  }

  // Only text explicitly saved by this teacher is offered to another paper.
  // Keep it in page memory, never in another account's browser storage.
  function feedbackTools(comment) {
    const defaults = [
      '请标明正方向，再核对各项符号。',
      '请补充所用定律的适用条件。',
      '请检查单位换算，并用量纲验证结果。',
      '推导完整，试着用一个极限情形验证结论。',
    ];
    const palette = details('常用评语');
    palette.classList.add('grade-feedback-tools');
    const choices = box('grade-phrases');
    const status = el('small', { role: 'status', class: 'muted' });
    function show() {
      choices.replaceChildren(...[...phrases, ...defaults].map(text => {
        const insert = el('button', { type: 'button', class: 'grade-phrase', onclick: () => {
          const combined = [comment.value.trimEnd(), text].filter(Boolean).join('\n');
          if (combined.length > comment.maxLength) {
            status.textContent = '评语过长，请先精简。';
            return;
          }
          comment.value = combined;
          comment.dispatchEvent(new Event('input', { bubbles: true }));
          palette.open = false;
          comment.focus();
        } }, text);
        const remove = phrases.includes(text) ? el('button', { type: 'button', class: 'text-button',
          'aria-label': '移除常用评语 ' + text, onclick: () => {
            const index = phrases.indexOf(text);
            if (index >= 0) phrases.splice(index, 1);
            status.textContent = '已移除。';
            show();
          } }, '移除') : null;
        return box('grade-phrase-row', insert, remove);
      }));
    }
    const add = el('button', { type: 'button', class: 'text-button', onclick: () => {
      const text = comment.value.trim();
      if (!text || text.length > 300) status.textContent = '请先输入 1 至 300 字的评语。';
      else if (phrases.includes(text) || defaults.includes(text)) status.textContent = '这条评语已在列表中。';
      else {
        phrases.unshift(text);
        show();
        status.textContent = '已加入本页常用评语。';
      }
    } }, '存为常用');
    palette.append(box('stack compact', box('controls', add, muted('仅本页可用，请勿保存个人信息。')), status, choices));
    palette.addEventListener('toggle', () => {
      if (palette.open) { status.textContent = ''; show(); }
    });
    return palette;
  }

  function closeAnswer() {
    if (readingId) editors.get(readingId)?.setOpen(false);
    readingId = null;
  }

  function selectAnswer(id) {
    if (!id) return;
    if (readingId === id) {
      closeAnswer();
      render();
      if (byQuestion) papers.querySelector('[data-submission="' + id + '"] .grade-open-paper')?.focus();
      else (editors.get(id)?.row.querySelector('summary') ?? summary).focus();
      return;
    }
    closeAnswer();
    readingId = id;
    render();
    editors.get(id)?.focus();
  }

  async function reload() {
    const [, latest] = await Promise.all([refreshClass(), api(pathAssignment(assignment.id))]);
    state.assignment = latest;
    render();
    return latest;
  }

  function save(graded, advance) {
    const nextId = matchingPending.find(id => id !== graded.id);
    const current = state.assignment;
    const submissions = current.submissions.map(previous => previous.id === graded.id ? graded : previous);
    state.assignment = { ...current, submissions, assignment: {
      ...current.assignment, gradedCount: submissions.filter(item => item.grade).length,
    } };
    closeAnswer();
    render();
    draftStatus();
    announce(`已保存 ${graded.studentName} 的批改。`);
    if (byQuestion) (papers.querySelector('.grade-open-paper:not(:disabled)') ?? notice).focus();
    else if (advance && nextId) selectAnswer(nextId);
    else (list.querySelector(`[data-submission="${graded.id}"] summary`) ?? list.querySelector('summary') ?? summary).focus();
  }

  function renderQuestion(matches) {
    const item = assignment.items[itemIndex];
    const number = itemIndex + 1;
    const key = paper => gradePrefix + paper.id;
    const marks = paper => state.drafts.get(key(paper))?.values ?? {};
    const marked = (paper, problem) => {
      const raw = marks(paper)['score-' + problem.id];
      const value = Number(raw);
      return raw != null && raw !== '' && value >= 0 && value <= problem.points &&
        Math.abs(value * 100 - Math.round(value * 100)) <= 1e-7;
    };
    const complete = paper => assignment.items.every(problem => marked(paper, problem));
    const progress = el('small', { class: 'grade-question-progress', role: 'status' });
    function count() {
      const scored = matches.filter(paper => marked(paper, item)).length;
      progress.textContent = '本题已评分 ' + scored + ' / ' + matches.length + ' 份 · 可核对整卷 ' +
        matches.filter(complete).length + ' 份';
    }
    function move(index) {
      if (state.working) return;
      itemIndex = index;
      render();
      const title = questionArea.querySelector('h3');
      if (title) {
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
        questionArea.scrollIntoView({ block: 'start' });
      }
    }
    const picker = select(null, assignment.items.map((entry, i) =>
      [String(i), '第 ' + (i + 1) + ' 题 · ' + entry.points + ' 分']), String(itemIndex),
    { 'aria-label': '选择批改题目', onchange: event => move(Number(event.target.value)) });
    const step = (label, offset) => el('button', { type: 'button', class: 'secondary',
      disabled: !assignment.items[itemIndex + offset], onclick: () => move(itemIndex + offset) }, label);
    const navigate = box('grade-question-navigation',
      box('grade-question-switch', step('上一题', -1), picker, step('下一题', 1)), progress);
    const reference = box('grade-references', solutionView(item),
      item.rubric ? details('评分参考', mathText(item.rubric, { legacy: true })) : null);
    const intro = box('grade-question-intro stack compact', question(item, itemIndex), reference,
      muted('只显示待批答卷。可先保存部分评分，完成整卷后请逐份核对并发布。'));
    count();
    const visible = matches.slice(0, limit);
    papers.replaceChildren(...visible.map(paper => {
      const draft = marks(paper);
      const files = paper.attachments ?? [];
      const itemFiles = files.filter(file => file.itemId === item.id);
      const wholeFiles = files.filter(file => file.itemId == null);
      const label = paper.studentName + ' 第 ' + number + ' 题';
      const scoreName = 'score-' + item.id;
      const feedbackName = 'feedback-' + item.id;
      const points = input(scoreName, { type: 'number', min: 0, max: item.points, step: .01, inputmode: 'decimal',
        value: draft[scoreName], 'aria-label': label + '得分' });
      const comment = textarea(feedbackName, 2, draft[feedbackName] ?? '',
        { maxlength: 3000, 'aria-label': label + '评语' });
      const total = el('span', { class: 'muted grade-paper-progress' });
      const review = el('button', { type: 'button', class: 'secondary grade-open-paper',
        onclick: () => { if (!state.working && complete(paper)) selectAnswer(paper.id); } }, '核对整卷');
      function update() {
        const done = assignment.items.filter(problem => marked(paper, problem)).length;
        total.textContent = '已评 ' + done + ' / ' + assignment.items.length + ' 题';
        review.disabled = done !== assignment.items.length;
      }
      function remember() {
        // Reuse the individual editor's draft. Never rebase a stale revision here.
        const record = state.drafts.get(key(paper)) ?? { revision: gradeRevision(paper.grade), values: {} };
        record.values[scoreName] = points.value;
        record.values[feedbackName] = comment.value;
        rememberDraft(paper.id,record.revision,record.values);
        update();
        count();
      }
      points.addEventListener('input', remember);
      comment.addEventListener('input', remember);
      const full = el('button', { type: 'button', class: 'grade-full', 'aria-label': label + '给满分', onclick: () => {
        points.value = String(item.points);
        remember();
        points.focus();
      } }, '满分');
      update();
      return el('section', { class: 'grade-question-paper stack compact', 'data-submission': paper.id },
        box('row', gradingStudent(paper.studentName, paper.username),
          box('controls', paper.late ? tag('补交', 'tag-due') : null, total, review)),
        box('grade-answer stack compact',
          answerView(item, paper.answers.find(answer => answer.itemId === item.id), itemFiles, wholeFiles),
          receiptAttachments(itemFiles, '本题附件'), receiptAttachments(wholeFiles, '整份作业附件')),
        box('grade-item-marks', box('grade-points-field', field('得分（满分 ' + item.points + '）', points), full),
          box('grade-comment-field', field('本题评语', comment), feedbackTools(comment))));
    }));
    questionArea.replaceChildren(navigate, intro, papers);
  }

  function render() {
    const { assignment: latest, submissions } = state.assignment;
    const submitted = new Set(submissions.map(item => item.studentId));
    const missing = historical ? [] : state.classData.students.filter(student => !submitted.has(student.id));
    const pending = submissions.filter(item => !item.grade).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
    const graded = submissions.filter(item => item.grade);
    const late = submissions.filter(item => item.late);
    const groups = { all: [...pending, ...graded, ...missing], pending, graded, missing, late };
    const term = search.value.trim().toLowerCase();
    const matches = (byQuestion ? pending : groups[selected]).filter(student =>
      `${student.studentName ?? student.name} ${student.username}`.toLowerCase().includes(term));
    const matchingIds = new Set(matches.filter(item => item.studentId).map(item => item.id));
    matchingPending = pending.filter(item => matchingIds.has(item.id)).map(item => item.id);
    const active = readingId && submissions.find(item => item.id === readingId);
    if (!active) readingId = null;
    if (timing) timing.hidden = Boolean(active) || byQuestion;
    for (const [index, button] of modeButtons.entries()) {
      button.setAttribute('aria-pressed', String(byQuestion === Boolean(index)));
    }
    tabs.hidden = byQuestion;
    questionArea.hidden = !byQuestion || Boolean(active);
    toolbar.hidden = Boolean(active);
    metrics.hidden = Boolean(active) || byQuestion;
    header.hidden = Boolean(active);
    summary.hidden = Boolean(active);
    more.hidden = Boolean(active) || matches.length <= limit;
    begin.hidden = Boolean(active) || !matchingPending.length;
    for (const [id, controls] of buttons) {
      controls.button.setAttribute('aria-pressed', String(id === selected));
      controls.count.textContent = groups[id].length;
    }
    list.hidden = byQuestion && !active;
    if (list.hidden) {
      list.replaceChildren();
      summary.textContent = matches.length ? '待批答卷 · 显示 ' + Math.min(matches.length, limit) + ' / ' + matches.length + ' 份'
        : term ? '没有符合条件的待批答卷。' : '暂无待批答卷。已发布的评分可在按学生批改中查看。';
      if (matches.length) renderQuestion(matches);
      else questionArea.replaceChildren();
      return;
    }
    questionArea.replaceChildren();
    const total = submissions.length + missing.length;
    const label = historical ? '历史提交' : '收交进度';
    metrics.replaceChildren(box('grade-intake-numbers', muted(label),
      el('strong', null, historical ? `${submissions.length} 份` : `${submissions.length} / ${total} 人`),
      historical ? null : el('progress', { value: submissions.length, max: Math.max(1, total), 'aria-label': '已提交人数' })),
      box('grade-intake-action', muted(`已批 ${graded.length} 份 · 待批 ${pending.length} 份`), begin));
    const shown = active ? [active] : matches.slice(0, limit);
    list.classList.toggle('grade-reading', Boolean(active));
    list.replaceChildren(...shown.map(student => {
      if (!student.studentId) {
        const missingLabel = { scheduled: '尚未发放', late: '未提交 · 可补交', closed: '已截止未交' }[latest.phase] ?? '未提交';
        return el('li', null, el('div', { class: 'grading-unsubmitted grading-summary', tabindex: '-1' },
          gradingStudent(student.name, student.username), tag(missingLabel, latest.phase === 'closed' ? 'tag-closed' : 'tag-due')));
      }
      if (!editors.has(student.id)) editors.set(student.id,
        gradeEditor(assignment, student, selectAnswer, save, reload, feedbackTools, () => byQuestion,rememberDraft,saveDrafts));
      const editor = editors.get(student.id);
      editor.update(student);
      editor.setOpen(student.id === readingId, !byQuestion && matchingPending.some(id => id !== student.id));
      return editor.row;
    }));
    summary.textContent = matches.length ? `显示 ${Math.min(matches.length, limit)} / ${matches.length} 人`
      : term ? '没有符合条件的学生。' : selected === 'pending' ? '当前没有待批答卷。'
        : selected === 'missing' ? '当前没有未提交的学生。' : selected === 'late' ? '当前没有补交记录。'
          : selected === 'graded' ? '尚无已批改的答卷。' : historical ? '这份历史作业没有提交记录。' : '班级名册为空。';
  }

  const roster = el('section', { class: 'panel stack grading-roster', 'aria-label': '作业收集与批改' },
    header, draftBar, draftConflict, metrics, toolbar, notice, summary, questionArea, list, more, timing);
  const url = new URL(location.href);
  const startPending = url.searchParams.get('grade') === 'pending';
  if (startPending) {
    selected = state.assignment.submissions.some(item => !item.grade) ? 'pending' : 'all';
    url.searchParams.delete('grade');
    history.replaceState(history.state, '', url);
  }
  // Do not open a blank editor while a saved private draft is still loading.
  async function restore() {
    header.inert=true;
    draftButton.disabled=true;
    draftMessage.textContent='正在读取批改草稿…';
    try {
      if (!await drafts.load(()=>roster.isConnected)) return;
      notice.hidden=true;
      header.inert=false;
      render();
      draftStatus();
      if (startPending) {
        if (matchingPending.length) selectAnswer(matchingPending[0]);
        else announce('当前没有待批答卷。');
      }
    } catch(error) {
      draftMessage.replaceChildren(error.message,' ',action('重新读取草稿',restore));
    }
  }
  restore();
  return roster;
}

function gradingStudent(name, username) {
  return el('span', { class: 'grading-student' }, el('strong', null, name), el('span', { class: 'muted' }, username));
}

const gradeRevision = grade => grade?.revision ?? grade?.gradedAt ?? null;

function gradeEditor(assignment, initial, onSelect, onSave, reload, feedbackTools, byQuestion,rememberDraft,saveDrafts) {
  let submission = initial;
  let editor = null;
  let canAdvance = false;
  const draftKey = `grade:${state.user.id}:${state.classId}:${assignment.id}:${submission.id}`;
  const summary = el('summary', { class: 'grading-summary', onclick: event => {
    event.preventDefault();
    if (!state.working) onSelect(submission.id);
  } });
  const disclosure = el('details', { class: 'grading-editor' }, summary);
  const row = el('li', { 'data-submission': submission.id }, disclosure);

  function update(latest) {
    if (editor && gradeRevision(latest.grade) !== gradeRevision(submission.grade) && !state.drafts.has(draftKey)) {
      editor.node.remove();
      editor = null;
    }
    submission = latest;
    const { grade, late, submittedAt } = submission;
    summary.replaceChildren(
      el('span', { class: 'grading-summary-person' }, gradingStudent(submission.studentName, submission.username),
        muted(`提交于 ${dateLabel(submittedAt)}`)),
      el('span', { class: 'grading-status' },
        tag(grade ? '已批改' : '待批改', grade ? '' : 'tag-due'), late ? tag('补交', 'tag-due') : null,
        submission.attachments?.length ? tag(`${submission.attachments.length} 个附件`) : null,
        grade ? muted(score(grade.total, assignment.totalPoints)) : null,
        el('span', { class: 'grading-open-label' }, state.drafts.has(draftKey) ? '继续批改' : grade ? '查看批改' : '批改答卷')));
  }

  function setOpen(open, advance = false) {
    canAdvance = advance;
    disclosure.open = open;
    if (open && !editor) {
      editor = openEditor();
      disclosure.append(editor.node);
    }
    if (editor) editor.next.hidden = !advance;
    if (!open && editor) {
      editor.node.remove();
      editor = null;
    }
  }

  function openEditor() {
    const { grade, answers } = submission;
    const files = submission.attachments ?? [];
    const wholeFiles = files.filter(file => file.itemId == null);
    const draft = state.drafts.get(draftKey);
    let expectedRevision = draft ? draft.revision : gradeRevision(grade);
    const conflict = el('div', { class: 'notice stack compact grading-conflict', hidden: true });
    const scoreInputs = [];
    const sections = [];
    const counters = el('span', { class: 'grade-tally' });
    const progress = el('small', { class: 'grade-checked' });
    const dirty = el('small', { class: 'grade-draft', hidden: !draft?.dirty }, '有未保存的修改');
    const jump = select(null, assignment.items.map((_, index) => [String(index), `第 ${index + 1} 题`]), '0',
      { 'aria-label': '定位题目', onchange: () => {
        scoreInputs[Number(jump.value)].focus({ preventScroll: true });
        sections[Number(jump.value)].scrollIntoView({ block: 'start' });
      } });
    const studentSheet = assignmentItems(assignment, (item, index) => {
      const saved = grade?.items.find(entry => entry.itemId === item.id);
      const itemFiles = files.filter(file => file.itemId === item.id);
      const points = input(`score-${item.id}`, { type: 'number', inputmode: 'decimal', min: 0, max: item.points,
        step: .01, required: true, value: draft?.values[`score-${item.id}`] ?? saved?.score });
      const comment = textarea(`feedback-${item.id}`, 2, draft?.values[`feedback-${item.id}`] ?? saved?.feedback ?? '', { maxlength: 3000 });
      scoreInputs[index] = points;
      const full = el('button', { type: 'button', class: 'grade-full', 'aria-label': `第 ${index + 1} 题给满分`, onclick: () => {
        points.value = String(item.points);
        points.dispatchEvent(new Event('input', { bubbles: true }));
        points.focus();
      } }, '满分');
      const controls = box('grade-item-marks', box('grade-points-field', field(`第 ${index + 1} 题得分（满分 ${item.points}）`, points), full),
        box('grade-comment-field', field(`第 ${index + 1} 题评语`, comment), feedbackTools(comment)));
      const questionBlock = box('grade-item stack compact', question(item, index),
        box('grade-answer stack compact', heading('学生答案', 'h4'),
          answerView(item, answers.find(answer => answer.itemId === item.id), itemFiles, wholeFiles),
          receiptAttachments(itemFiles, '本题附件')),
        box('grade-references', solutionView(item), item.rubric ? details('评分参考', mathText(item.rubric, { legacy: true })) : null),
        controls);
      sections[index] = questionBlock;
      questionBlock.addEventListener('focusin', () => { jump.value = String(index); });
      return questionBlock;
    });
    const fields = box('stack grade-sheet', receiptAttachments(wholeFiles, '整份作业附件'), studentSheet,
      field('教师总评', textarea('feedback', 3, draft?.values.feedback ?? grade?.feedback ?? '', { maxlength: 3000 })));
    let advanceAfterSave = false;
    const formNode = form(fields, byQuestion() ? '确认发布批改' : grade ? '更新批改' : '保存批改', async values => {
      if (!conflict.hidden) throw new Error('请先核对最新批改，当前输入已保留。');
      if (scoreInputs.some(points => !points.value || !points.validity.valid)) throw new Error('请逐题填写有效分数后再提交。');
      fields.inert = true;
      next.disabled = true;
      let saved;
      try {
        const result = await api(`${pathAssignment(assignment.id)}/submissions/${submission.id}/grade`, 'PUT', {
          expectedRevision,
          expectedDraftRevision:state.drafts.get(draftKey)?.draftRevision ?? null,
          items: assignment.items.map(item => ({ itemId: item.id, score: Number(values.get(`score-${item.id}`)),
            feedback: values.get(`feedback-${item.id}`) })),
          feedback: values.get('feedback'),
        });
        saved = result.grade;
      } catch (error) {
        if (error.status === 409) {
          conflict.hidden = false;
          remember();
          conflict.replaceChildren(muted('当前评分和评语已保留。请先核对另一处保存的批改。'),
            action('查看最新批改', async () => {
              const latest = (await reload()).submissions.find(item => item.id === submission.id)?.grade;
                const remote = (await api(pathAssignment(assignment.id)+'/grade-drafts')).drafts.find(v=>v.submissionId===submission.id);
              const title = el('strong', { tabindex: '-1' }, '最新评分与评语');
                conflict.replaceChildren(title, latest || remote ? compareMarking(assignment,remote,latest) : muted('当前没有已保存的批改。'),
                action('已核对，保留当前输入', () => {
                  expectedRevision = gradeRevision(latest);
                  remember();
                  state.drafts.get(draftKey).draftRevision=remote?.revision ?? null;
                  conflict.hidden = true;
                  formNode.querySelector('.notice.error').hidden = true;
                  scoreInputs[0]?.focus();
                }));
              title.focus();
            }));
        }
        throw error;
      } finally {
        fields.inert = false;
        next.disabled = false;
      }
      state.drafts.delete(draftKey);
      onSave({ ...submission, grade: saved }, advanceAfterSave);
    });
    function tally() {
      const marked = scoreInputs.filter(control => control.value !== '' && control.validity.valid);
      const total = marked.reduce((sum, control) => sum + Math.round(control.valueAsNumber * 100), 0) / 100;
      counters.textContent = `合计 ${total} / ${assignment.totalPoints} 分`;
      progress.textContent = `已评分 ${marked.length} / ${scoreInputs.length} 题`;
    }
    function remember() {
      rememberDraft(submission.id,expectedRevision,Object.fromEntries(new FormData(formNode)));
      dirty.textContent='有未保存的修改';
      dirty.hidden = false;
    }
    tally();
    formNode.addEventListener('input', () => { remember(); tally(); });
    if (byQuestion()) {
      // Editing a score and pressing Enter should never implicitly publish the paper.
      formNode.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.target.type === 'number') event.preventDefault();
      });
      formNode.prepend(muted('请核对整份答卷的分数和评语。确认发布后，该学生即可查看批改结果。'));
    }
    const save = formNode.querySelector('[type="submit"]');
    const next = el('button', { type: 'submit', class: 'primary', hidden: !canAdvance }, '保存并批改下一份');
    formNode.addEventListener('submit', event => { advanceAfterSave = event.submitter === next; }, true);
    const draftSave=action('暂存草稿',async()=>{
      if (!state.drafts.has(draftKey)) {
        dirty.textContent='请先填写评分或评语';
        dirty.hidden=false;
        return;
      }
      await saveDrafts();
      if(!state.drafts.get(draftKey)?.dirty) {
        dirty.textContent='草稿已保存，尚未发布';
        dirty.hidden=false;
      } else {
        dirty.textContent='尚未保存，请查看页面上方提示';
        dirty.hidden=false;
      }
    });
    const dock = box('grade-submit-bar', box('grade-score-counter', counters, progress, dirty), box('grade-save-actions', draftSave,save, next));
    formNode.append(conflict, dock);
    const backLabel = byQuestion() ? '返回按题批改' : '返回收交名单';
    const back = el('button', { type: 'button', class: 'text-button grade-back', 'aria-label': backLabel, onclick: () => {
      if (!state.working) onSelect(submission.id);
    } }, backLabel);
    const head = box('grade-sheet-controls', back, assignment.items.length > 1 ? jump : null);
    return { node: box('stack grading-editor-content', head, formNode), next };
  }

  return { row, update, setOpen, focus: () => requestAnimationFrame(() => {
    if (!disclosure.open || !row.isConnected) return;
    summary.focus({ preventScroll: true });
    row.scrollIntoView({ block: 'start' });
  }) };
}

function chapterFilter(assignmentGroups = false) {
  return field('章节筛选', chapterSelect(state.chapter, { all: true, assignmentGroups, onChange: event => {
    if (state.working) {
      event.currentTarget.value = state.chapter;
      return;
    }
    state.chapter = event.currentTarget.value;
    state.transcriptLimit = 30;
    display();
    root.querySelector('[name="chapter"]')?.focus();
  } }));
}

const inChapter = item => !state.chapter || item.chapter === state.chapter;

function topicList() {
  const lesson = state.lesson;
  const book = lesson?.textbookUrl ? new URL(lesson.textbookUrl, location.href).searchParams : null;
  const chapter = lesson ? book?.get('ch') : state.chapter;
  const section = lesson ? book?.get('sec') : '';
  const topics = lesson
    ? section ? state.classData.topics.filter(topic => topic.chapter === chapter && topic.section === section) : []
    : state.classData.topics.filter(inChapter);
  const browse = lesson && (chapter ? link('本章讨论记录', `/classroom/?chapter=${encodeURIComponent(chapter)}`, 'text-button')
    : link('各章讨论记录', '/classroom/?view=discussion', 'text-button'));
  const canStart = chapter && (!lesson || section) && state.classData.startableSections?.some(item =>
    item.chapter === chapter && (!section || item.section === section));
  const start = canStart ? action(lesson ? '开始本节讨论' : '开始本章讨论', async () => {
    state.discussion = await api(`${classPath()}/topics/start`, 'POST', { chapter, ...(section && { section }) });
    await refreshClass();
    await navigate('discussion');
  }, 'primary') : null;
  return panel(lesson ? box('row', heading('本节苏格拉底式讨论'), browse)
    : box('row', heading('苏格拉底式讨论'), chapterFilter()),
    start ? box('controls', start) : lesson && !topics.length && !['analytical','special'].includes(lesson.chapter)
      ? box('controls',muted('本节暂时没有新讨论，可先独立练习。'),
        link('去做本节自测','/learn/study.html?' + new URLSearchParams({lesson:lesson.id,class:state.classId}) + '#check','secondary')) : null,
    heading('我的讨论记录', 'h3'),
    topics.length ? el('ul', { class: 'item-list' }, topics.map(topic => el('li', { class: 'record' },
      box('row', heading(topic.title, 'h4'), lesson ? null : tag(chapterName(topic.chapter))),
      action('继续讨论', async () => {
        state.discussion = await api(pathTopic(topic.id));
        await navigate('discussion');
      })))) : empty('还没有讨论记录。'));
}

function manageTopics() {
  const list = box('stack');
  const filter = chapterSelect(state.chapter, { all: true, onChange: event => {
    if (state.working) {
      event.currentTarget.value = state.chapter;
      return;
    }
    state.chapter = event.currentTarget.value;
    renderTopics();
  } });
  function renderTopics() {
    const topics = state.classData.topics.filter(inChapter);
    const custom = topics.filter(topic => topic.custom);
    const builtIn = topics.filter(topic => !topic.custom);
    const rows = entries => el('ul', { class: 'item-list' }, entries.map(topic => el('li', { class: 'record' },
      box('row', heading(topic.title, 'h3'), tag(chapterName(topic.chapter))), muted(topic.concept), paragraph(topic.prompt))));
    list.replaceChildren(
      heading(`本班自编讨论（${custom.length} 题）`, 'h3'), custom.length ? rows(custom) : empty('当前筛选范围内还没有本班自编讨论。'),
      ...(builtIn.length ? [details(`课程内置讨论（${builtIn.length} 题）`, rows(builtIn))] : []));
  }
  renderTopics();
  return [panel(heading('班级讨论题'), muted('课程内置题和本班自编题均可在学生的章节对话中使用。'), details('新建班级讨论', topicEditor())),
    panel(box('row', heading('可用讨论'), field('章节筛选', filter)), list)];
}

function topicEditor() {
  const sectionPicker = box('stack compact');
  const chapter = chapterSelect(state.chapter || state.chapters[0]?.id, { onChange: updateSections });
  function updateSections() {
    const items = state.chapters.find(item => item.id === chapter.value)?.sections ?? [];
    sectionPicker.replaceChildren(field('选择小节（可选）', select('section', [['', '本章导学'], ...items.map(item => [item.id, item.title])], '')));
  }
  updateSections();
  const questions = [
    ['condition', '适用条件追问'], ['evidence', '证据追问'], ['transfer', '反例或迁移追问'],
  ];
  return form([
    box('grid-two', field('章节', chapter), sectionPicker),
    box('grid-two', field('讨论标题', input('title', { required: true, maxlength: 150 })), field('知识点', input('concept', { required: true, maxlength: 150 }))),
    field('起始问题', textarea('prompt', 4, '', { required: true, maxlength: 3000 })),
    field('教学目标', textarea('goal', 3, '', { required: true, maxlength: 1000 })),
    el('fieldset', { class: 'inner stack compact' }, el('legend', null, '助教可选的追问'),
      muted('请写可直接向学生提出的问题，每条以问号结尾。'),
      questions.map(([name, label]) => field(label, textarea(name, 2, '', { required: true, maxlength: 500 })))),
    details('添加讨论线索（可选）', box('stack compact', muted('设置值得关注的推理和相应追问。AI 可识别这条线索，帮助教师回看记录。'),
      field('线索名称', input('signalLabel', { maxlength: 120 })),
      field('对应追问', textarea('signalQuestion', 2, '', { maxlength: 500 })),
      field('教学建议', textarea('signalSuggestion', 2, '', { maxlength: 600 })))),
  ], '发布给本班', async values => {
    const take = name => values.get(name).trim();
    const scaffold = questions.map(([name]) => take(name));
    if (new Set(scaffold).size !== 3 || !scaffold.every(text => /[?？]$/u.test(text))) {
      throw new Error('请提供三条不同的追问，并以问号结尾。');
    }
    const signal = { label: take('signalLabel'), question: take('signalQuestion'), suggestion: take('signalSuggestion') };
    const hasSignal = Object.values(signal).some(Boolean);
    if (hasSignal && (!Object.values(signal).every(Boolean) || !/[?？]$/u.test(signal.question))) {
      throw new Error('请完整填写讨论线索，并让对应追问以问号结尾。');
    }
    const chapterId = take('chapter');
    await api(`${classPath()}/topics`, 'POST', {
      chapter: chapterId, section: take('section'), title: take('title'), concept: take('concept'),
      prompt: take('prompt'), goal: take('goal'), scaffold, ...(hasSignal && { signal }),
    });
    await refreshClass();
    if (state.chapter) state.chapter = chapterId;
    display('讨论题已发布给本班。', true);
  });
}

function transcript(messages, studentName) {
  return el('ol', { class: 'item-list thread', 'aria-label': '对话记录' }, messages.map(message => {
    const isStudent = message.role === 'student';
    return el('li', { class: `turn ${isStudent ? 'student' : 'tutor'}` },
      el('span', { class: 'turn-label' }, isStudent ? studentName : message.source === 'ai' ? 'AI 助教' : '章节引导'), paragraph(message.text));
  }));
}

function discussionPage() {
  const { topic, conversation } = state.discussion;
  const messages = conversation?.messages ?? [];
  const mode = state.aiEnabled
    ? '课程后台会保存对话供教师分析。课程 AI 服务可能根据本题对话选择追问。请勿在发言中填写个人联系方式。'
    : '课程后台会保存对话供教师分析。当前使用章节引导题。请勿在发言中填写个人联系方式。';
  const consent = el('label', { class: 'check' }, input('consent', { type: 'checkbox', required: true }),
    el('span', null, '我已了解对话记录的用途，愿意开始讨论。'));
  const book = new URLSearchParams({ ch: topic.chapter, sec: topic.section || 'intro' });
  const limits = messages.length >= 48;
  const messageDraft = `${pathTopic(topic.id)}:draft`;
  const reflectionDraft = `${pathTopic(topic.id)}:reflection`;
  return [panel(box('row', heading(topic.title), action(state.lesson ? '返回本节讨论' : '返回章节讨论', () => navigate('topics'), 'text-button')),
    box('row', muted(`${chapterName(topic.chapter)} · ${topic.concept}`), link(topic.section ? '回看本节教材' : '回看本章导学', `/learn/textbook.html?${book}`)),
    box('prompt', paragraph(topic.prompt))),
  panel(box('row', heading('我的讨论'), messages.length ? link('写下我的结论', '#my-reflection') : null),
    muted(mode), messages.length ? transcript(messages, '我') : null,
    limits ? empty('已达到本题追问上限，仍可保存或修订个人结论。') : form([
      !messages.length ? consent : null,
      field(messages.length ? '继续你的推理' : '写下你的初步判断和理由', draftText(messageDraft, 'text', 4, '', { maxlength: 3000, required: true })),
    ], '发送', async values => {
      const latest = await api(`${pathTopic(topic.id)}/messages`, 'POST', { text: values.get('text'), turnCount: messages.length });
      state.discussion.conversation = latest.conversation;
      state.drafts.delete(messageDraft);
      display();
      const latestTurn = root.querySelector('.thread li:last-child');
      latestTurn?.setAttribute('tabindex', '-1');
      latestTurn?.focus();
    }, '正在选择追问…')),
  el('section', { class: 'panel stack', id: 'my-reflection' }, heading('我的结论'), muted('用自己的话概括结论，并说明用到了哪些假设、证据或物理规律。'),
    messages.length ? form(field('结论与理由', draftText(reflectionDraft, 'text', 4, conversation.reflection ?? '', { maxlength: 3000, required: true })), conversation.reflection ? '更新结论' : '提交结论', async values => {
      const latest = await api(`${pathTopic(topic.id)}/reflection`, 'POST', { text: values.get('text') });
      state.discussion.conversation = latest.conversation;
      state.drafts.delete(reflectionDraft);
      display('个人结论已保存。');
      root.querySelector('[role="status"]')?.scrollIntoView({ block: 'nearest' });
    }) : empty('参与至少一轮讨论后即可提交结论。'))];
}

function metrics(...values) {
  return box('metric-list', values.map(value => el('span', null, value)));
}

function analyticsSection(id, ...content) {
  const section = panel(content);
  section.id = id;
  section.tabIndex = -1;
  return section;
}

function transcriptRecord(summary) {
  const content = box('stack compact');
  const user = `${summary.studentName}（${summary.username}）`;
  const status = summary.hasReflection ? '已提交结论' : '待提交结论';
  const record = details(`${user} · ${summary.title} · ${status}`, content);
  const endpoint = `${classPath()}/analytics/conversations/${summary.topicId}/${summary.studentId}`;
  let requested = false;
  async function load() {
    content.replaceChildren(el('p', { class: 'muted', role: 'status' }, '正在读取对话…'));
    try {
      const { conversation } = await api(endpoint);
      content.replaceChildren(muted(`更新于 ${dateLabel(conversation.updatedAt)} · 发言 ${summary.studentTurnCount} 次`),
        ...(conversation.signals?.length ? [metrics(...conversation.signals)] : []),
        transcript(conversation.messages, summary.studentName),
        box('inner stack compact', heading('学生结论', 'h3'), paragraph(conversation.reflection || '尚未提交')));
    } catch (error) {
      content.replaceChildren(errorBox(error.message), action('重试读取对话', load));
    }
  }
  record.addEventListener('toggle', () => {
    if (!record.open || requested) return;
    requested = true;
    void load();
  });
  return record;
}

function studyAnalysis() {
  const list = box('stack', muted('正在读取导学反馈…'));
  const selected = state.classId;
  const chapter = state.chapter;
  api(classPath() + '/checks').then(report => {
    if (!list.isConnected || selected !== state.classId || chapter !== state.chapter) return;
    const lessons = report.lessons.filter(inChapter);
    list.replaceChildren(...lessons.map(item => {
      const [week,meeting] = item.meetingKey?.split('-') ?? [];
      const query = new URLSearchParams({ lesson:item.lessonId, class:selected, ...(week && {week,meeting}) });
      const top = item.wrongOptions[0];
      return box('record stack compact', box('row',heading(item.title,'h3'),
        tag(week ? '第 ' + week + ' 周 · 第 ' + meeting + ' 次' : '自主学习')),
        item.meetingTitle && muted(item.meetingTitle), paragraph(item.prediction),
        metrics('已反馈 ' + item.participants + '/' + report.studentCount, '未反馈 ' + (report.studentCount-item.participants),
          '首次答对 ' + item.firstCorrect, '最近答对 ' + item.correct, '改对 ' + item.corrected,
          '自评能独立解释 ' + item.independent, '还需练习 ' + item.retry),
        top ? details('首次错选分布',item.wrongOptions.map(option => paragraph(option.text + '（' + option.count + ' 人）'))) : null,
        paragraph(top ? (top.count/item.participants >= .2 ? '可用 5 分钟重讲。' : '') + '建议先讨论“' + top.text + '”。请学生指出判断依据，再改变一个条件复测。'
          : item.retry ? '仍有学生希望再练习。请一位同学说明推理中最容易漏掉的条件。'
          : '试着改变边界条件，请学生说明原来的结论是否仍成立。'),
        item.evidence.length ? details('查看推理与观察（' + item.evidence.length + '）',
          item.evidence.map(entry => box('inner',tag(entry.assessment === 'retry' ? '还需练习' : '能独立解释'),paragraph(entry.text)))) : null,
        item.followups?.length ? details('变式复测 · ' + item.followups.length + ' 人反馈 · ' +
          item.followups.filter(entry => entry.assessment === 'independent').length + ' 人自评能独立解释',
          item.followups.map(entry => box('inner', muted(entry.question),
            tag(entry.assessment === 'retry' ? '还需练习' : '能独立解释'),paragraph(entry.evidence || '仅分享自评')))) : null,
        box('controls',link('打开本节导学','/learn/study.html?'+query,'secondary'),link('查看复盘','#teaching-notes','text-button')),
        reflectionForm('/classes/'+selected,{...item,misconception:top?'首选中有 '+top.count+' 人选择「'+top.text+'」。':''}));
    }));
    if (!lessons.length) list.append(empty('暂无反馈。学生在导学页主动分享后，这里会显示统计。'));
  }).catch(error => list.replaceChildren(errorBox(error.message),action('重新读取',display,'secondary')));
  return analyticsSection('study-analysis',heading('导学反馈'),
    muted('只统计主动分享的预测和自评。同一小节按课次分开，更新后保留首选。自测不计分，文字仅供本班教学参考。'),list);
}

function analyticsPage() {
  const report = state.analytics;
  const assignments = report.assignments.filter(assignment => inChapter(assignment) ||
    assignmentSections(assignment).some(inChapter));
  const conversations = report.conversations.filter(inChapter);
  const topics = report.topics.filter(topic => inChapter(topic) && (state.chapter || state.allTopics || topic.participants > 0));
  const notes = state.classData.notes.filter(inChapter);
  const sections = [
    ['assignment-analysis', '作业分析'], ['study-analysis', '导学反馈'], ['discussion-analysis', '讨论分析'],
    ['conversation-history', '对话原文'], ['teaching-notes', '教学调整'],
  ];
  const activeCheck = el('label', { class: 'check compact-check' }, input('allTopics', {
    type: 'checkbox', checked: state.allTopics, onchange: event => {
      if (state.working) {
        event.currentTarget.checked = state.allTopics;
        return;
      }
      state.allTopics = event.currentTarget.checked;
      display();
      root.querySelector('[name="allTopics"]')?.focus();
    },
  }), el('span', null, '显示未开始的讨论题'));
  const totals = [
    ['班级人数', report.studentCount],
    ['累计作业提交', assignments.reduce((total, item) => total + item.submitted, 0)],
    ['讨论参与人数', new Set(conversations.map(item => item.studentId)).size],
    ['收到个人结论', conversations.filter(item => item.hasReflection).length],
  ];
  const selected = sections.some(([id]) => id === location.hash.slice(1)) ? location.hash.slice(1) : 'assignment-analysis';
  function setChapter(chapter) {
    state.chapter = chapter;
    const url = new URL(location.href);
    if (chapter) url.searchParams.set('chapter', chapter);
    else url.searchParams.delete('chapter');
    history.replaceState(history.state, '', url);
    state.transcriptLimit = 30;
  }
  const filter = chapterSelect(state.chapter, { all: true, assignmentGroups: true, onChange: event => {
    if (state.working) { event.currentTarget.value = state.chapter; return; }
    setChapter(event.currentTarget.value);
    display();
    root.querySelector('.teacher-analysis-filter select')?.focus();
  } });
  const intro = panel(box('row', heading('班级学情'), box('teacher-analysis-filter', field('章节筛选', filter))),
    box('summary-grid', totals.map(([label, value]) => box('stat', muted(label), el('strong', null, value)))),
    el('nav', { class: 'teacher-analysis-nav', 'aria-label': '学情分析导航' }, sections.map(([id, label]) =>
      link(label, '#' + id, null, { 'aria-current': id === selected ? 'page' : null }))));
  if (selected === 'study-analysis') return [intro,studyAnalysis()];
  if (selected === 'assignment-analysis') return [intro,
    analyticsSection('assignment-analysis', heading('作业分析'), muted('平均分按已批改的作答计算。'), assignments.length ? el('ul', { class: 'item-list' }, assignments.map(assignment =>
      el('li', { class: 'record' }, box('row', heading(assignmentTitle(assignment), 'h3'), box('controls',
        assignment.practice ? tag('历史课后练习') : tag(phaseLabel[assignment.phase], assignment.phase === 'scheduled' ? 'tag-scheduled' : ''))),
        muted(assignmentScope(assignment)),
        assignmentDates(assignment),
        metrics(assignment.practice ? `已交 ${assignment.submitted} 人` : `已交 ${assignment.submitted}/${report.studentCount}`,
          `补交 ${assignment.lateCount ?? 0} 人`, `已批 ${assignment.graded}`, assignment.average == null ? '暂无评分' : `平均 ${score(assignment.average, assignment.totalPoints)}`),
        details('逐题统计', box('stack compact', assignmentItems(assignment, item =>
          box('inner stack compact', mathText(item.prompt, { legacy: true }), muted(score(item.average, item.points)))))),
        action('查看批改详情', () => openAssignment(assignment.id), 'text-button')))) : empty('当前筛选范围内还没有作业。'))];
  if (selected === 'discussion-analysis') return [intro,
    analyticsSection('discussion-analysis', box('row', heading('章节讨论分析'), state.chapter ? null : activeCheck),
      muted('每条讨论线索按出现该线索的学生人数统计。教学调整可结合对话原文与学生结论。'),
      topics.length ? el('ul', { class: 'item-list' }, topics.map(topic => {
        const observed = topic.signals.filter(signal => signal.count > 0);
        return el('li', { class: 'record' }, box('row', heading(topic.title, 'h3'), tag(chapterName(topic.chapter))), muted(topic.concept),
          metrics(`参与 ${topic.participants} 人`, `提交结论 ${topic.reflections} 人`, `发言 ${topic.turns} 次`),
          observed.length ? details('讨论线索与教学建议', el('ul', { class: 'link-list' }, observed.map(signal => el('li', null,
            el('strong', null, `${signal.label}（${signal.count} 人）`), paragraph(signal.suggestion))))) : null);
      })) : empty(state.chapter || state.allTopics ? '当前筛选范围内没有讨论题。' : '还没有学生参与讨论。勾选上方选项可查看全部讨论题。'))];
  if (selected === 'conversation-history') return [intro,
    analyticsSection('conversation-history', heading(`对话原文（${conversations.length} 份）`),
      conversations.length ? box('stack compact', conversations.slice(0, state.transcriptLimit).map(transcriptRecord)) : empty('当前筛选范围内还没有学生对话。'),
      state.transcriptLimit < conversations.length ? action('查看更多对话', () => {
        const firstNew = state.transcriptLimit;
        state.transcriptLimit += 30;
        display();
        root.querySelectorAll('#conversation-history summary')[firstNew]?.focus();
      }) : null)];
  const noteKey = classPath() + ':teaching-note';
  const draft = state.drafts.get(noteKey);
  const chapter = chapterSelect(draft?.chapter ?? (state.chapters.some(ch => ch.id === state.chapter) ? state.chapter : state.chapters[0]?.id));
  const text = textarea('text', 4, draft?.text ?? '', { maxlength: 3000, required: true });
  function keepNote() { state.drafts.set(noteKey, { chapter: chapter.value, text: text.value }); }
  text.addEventListener('input', keepNote);
  chapter.addEventListener('change', keepNote);
  return [intro,
    analyticsSection('teaching-notes', heading('教学调整记录'), reviewArchive(classPath(),state.chapter),heading('按章补充记录','h3'),form([
      field('章节', chapter),
      field('下次教学的调整', text),
    ], '保存教学调整', async values => {
      const note = Object.fromEntries(values);
      await api(`${classPath()}/notes`, 'POST', note);
      state.drafts.delete(noteKey);
      if (state.chapter) setChapter(note.chapter);
      await refreshClass();
      display('已保存教学调整。');
    }), notes.length ? el('ul', { class: 'item-list' }, notes.map(note => el('li', { class: 'record' }, box('row', tag(chapterName(note.chapter)), muted(dateLabel(note.createdAt))),
      paragraph(note.text)))) : empty('当前筛选范围内暂无教学调整记录。'))];
}

window.addEventListener('hashchange', () => {
  if (state.view === 'analytics' && teacher() && state.analytics) {
    display();
    root.querySelector('.teacher-analysis-nav a[aria-current]')?.focus({ preventScroll: true });
  }
});

try {
  const [session] = await Promise.all([api('/session'), requestedLesson && api(pathLesson(requestedLesson)).then(result => {
    state.lesson = result.lesson;
  }).catch(error => { state.lessonError = error.message; })]);
  await enter(session);
} catch (error) {
  state.error = error.message;
  render();
}

const refreshVisibleAssignments = () => { void refreshStudentList(true); };
window.setInterval(refreshVisibleAssignments, 15_000);
window.addEventListener('focus', refreshVisibleAssignments);
document.addEventListener('visibilitychange', refreshVisibleAssignments);
window.addEventListener('beforeunload', event => {
  if ([...state.semesterEdits.values()].some(edit => edit.dirty) ||
      [...state.drafts].some(([key,v])=>key.startsWith('grade:') && v.dirty)) {
    event.preventDefault();
    event.returnValue = true;
  }
});
observeCourseSession(user => {
  if (state.working) return;
  if (user?.id !== state.user?.id || user?.mustChangePassword !== state.user?.mustChangePassword) location.reload();
}, { immediate: false });
