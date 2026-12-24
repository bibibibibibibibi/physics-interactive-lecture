const weekCount = 16;
const dayMs = 86_400_000;
const dateLabel = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', timeZone: 'UTC' });

function weekDates(startDate, week) {
  if (!startDate) return '';
  const start = Date.parse(startDate + 'T00:00:00Z') + (week - 1) * 7 * dayMs;
  return `${dateLabel.format(start)}至${dateLabel.format(start + 6 * dayMs)}`;
}

export function semesterPlanPage({ schedule, week, edit, working, teacher, catalog, assignments, ui, changeWeek, classId,
  toggleEdit, save, discard, refresh, composeWeek, assignmentSections, assignmentCards, chapterName, className, studyPlan }) {
  const { el, box, panel, heading, muted, paragraph, empty, link, field, input, textarea, action, select, tag, details } = ui;
  const plan = teacher ? working?.plan ?? schedule.draft : schedule.published;
  if (!plan) return panel(heading('本班还没有发布学期课表'),
    muted('发布后可在这里查看每周课程、课堂资料和关联作业。'));

  const lessons = new Map([...catalog, ...schedule.resources].map(lesson => [lesson.id, lesson]));
  const meetings = plan.weeks[week - 1].meetings;
  const lessonIds = [...new Set(meetings.flatMap(meeting => meeting.lessonIds))];
  const weekAssignments = assignments.filter(assignment => !assignment.practice && !assignment.archived &&
    assignmentSections(assignment).some(section => lessonIds.includes(section.id)));
  const assigned = new Set(weekAssignments.flatMap(assignment => assignmentSections(assignment).map(section => section.id)));
  const unassigned = lessonIds.filter(id => !assigned.has(id));
  const conflict = working && working.revision !== schedule.revision;
  const published = schedule.published && JSON.stringify(schedule.published) === JSON.stringify(schedule.draft);
  const upcoming = schedule.period === 'upcoming';
  const ended = schedule.period === 'ended';
  const currentWeek = teacher && plan.startDate !== schedule.published?.startDate ? null : schedule.currentWeek;
  const weekPicker = select('week', plan.weeks.map(({ number }) => [String(number),
    `第 ${number} 周${number === currentWeek ? '（本周）' : ''}`]), String(week), {
    'data-week-control': 'select', onchange: event => changeWeek(Number(event.currentTarget.value)),
  });
  const status = teacher ? working?.dirty ? '有未保存修改' : published ? '已发布给学生'
    : schedule.published ? '有未发布调整' : schedule.revision ? '草稿' : '示例课表'
    : upcoming ? '尚未开课' : ended ? '本学期已结束' : null;
  const range = weekDates(plan.startDate, week);
  const statusTag = status ? tag(status, ['草稿', '示例课表', '有未发布调整', '有未保存修改'].includes(status) ? 'tag-due' : '') : null;

  const titleRow = panel(box('row', box('semester-title', heading(`第 ${week} 周`, teacher ? 'h2' : 'h1'), currentWeek === week ? tag('本周') : null,
    statusTag),
    teacher ? box('controls', !edit && !conflict && unassigned.length ? action('按本周布置作业', () => composeWeek(unassigned), 'primary') : null,
      action(edit ? '返回课表' : '编辑课表', () => toggleEdit(!edit), 'secondary'))
      : weekAssignments.length ? link(`本周关联作业 · ${weekAssignments.length} 份`, '#week-assignments', 'text-button') : null),
  box('semester-summary muted', !teacher && el('span', null, className), range ? el('span', null, range) : null, el('span', null, '4 次课 × 45 分钟')),
  box('semester-week-controls',
    el('button', { type: 'button', class: 'secondary', 'data-week-control': 'previous',
      disabled: week === 1, onclick: () => changeWeek(week - 1) }, '上一周'),
    field('教学周', weekPicker),
    el('button', { type: 'button', class: 'secondary', 'data-week-control': 'next',
      disabled: week === weekCount, onclick: () => changeWeek(week + 1) }, '下一周'),
    currentWeek && currentWeek !== week ? action('回到本周', () => changeWeek(currentWeek), 'text-button') : null),
  teacher ? (schedule.published ? muted(`学生课表从 ${schedule.published.startDate} 开始。草稿保存后可继续修改，发布后学生才会看到更新。`)
    : muted('这份 16 周课表是可编辑的教学示例。确认本班开课日期与进度后，即可发布给学生。'))
    : upcoming ? muted(`学期从 ${plan.startDate} 开始，可先查看各周内容。`) : null,
  conflict ? el('p', { class: 'notice error', role: 'alert' }, '另一个窗口已保存课表。本页未保存的修改仍保留。载入最新版本后可以继续编辑。') : null,
  conflict ? action('放弃本页修改并载入最新版', discard, 'secondary') : null);

  if (teacher && edit && working) {
    const markChanged = () => {
      working.dirty = true;
      statusTag.textContent = '有未保存修改';
      statusTag.classList.add('tag-due');
    };
    const start = input('startDate', { type: 'date', value: plan.startDate, oninput: event => {
      plan.startDate = event.currentTarget.value;
      markChanged();
    } });
    const catalogGroups = Map.groupBy(catalog, lesson => lesson.chapter);
    const editorControls = panel(heading('编辑本周课表'),
    field('第 1 周周一', start), muted('日期按北京时间确定教学周。发布前请填写实际开课周的周一。'));

    const editorMeetings = el('ol', { class: 'semester-meetings' }, meetings.map((meeting, index) => {
      const order = index + 1;
      const selected = el('ul', { class: 'semester-selected-lessons', 'aria-label': `第 ${order} 次课已选小节` });
      const picker = el('select', { name: `meeting-${order}-lesson` },
        el('option', { value: '' }, '选择课程小节'),
        [...catalogGroups].map(([chapter, entries]) => el('optgroup', { label: chapterName(chapter) },
          entries.map(lesson => el('option', { value: lesson.id }, lesson.title)))));
      const add = el('button', { type: 'button', class: 'secondary', disabled: true, onclick: () => {
        if (!picker.value || meeting.lessonIds.includes(picker.value) || meeting.lessonIds.length >= 4) return;
        meeting.lessonIds.push(picker.value);
        markChanged();
        picker.value = '';
        updateResources();
        picker.focus();
      } }, '添加小节');
      function updateResources() {
        const full = meeting.lessonIds.length === 4;
        for (const option of picker.options) option.disabled = meeting.lessonIds.includes(option.value);
        picker.disabled = full;
        add.disabled = full || !picker.value || meeting.lessonIds.includes(picker.value);
        selected.replaceChildren(...meeting.lessonIds.map(id => {
          const title = lessons.get(id)?.title ?? id;
          return el('li', null, el('span', null, title), el('button', { type: 'button', class: 'text-button',
            'aria-label': `移除 ${title}`, onclick: () => {
              meeting.lessonIds = meeting.lessonIds.filter(value => value !== id);
              markChanged();
              updateResources();
              picker.focus();
            } }, '移除'));
        }));
      }
      picker.addEventListener('change', updateResources);
      updateResources();
      return el('li', { class: 'semester-meeting stack compact' }, heading(`第 ${order} 次课`, 'h3'),
        field(`第 ${order} 次课标题`, input(`meeting-${order}-title`, { value: meeting.title, maxlength: 120, oninput: event => {
          meeting.title = event.currentTarget.value;
          markChanged();
        } })),
        field(`第 ${order} 次课学习任务`, textarea(`meeting-${order}-activity`, 2, meeting.activity, { maxlength: 1000, oninput: event => {
          meeting.activity = event.currentTarget.value;
          markChanged();
        } })), selected,
      box('semester-lesson-picker', field(`第 ${order} 次课关联小节`, picker), add));
    }));
    return [titleRow, editorControls, editorMeetings, panel(box('controls semester-save',
      action('保存草稿', () => save(false), 'secondary', { disabled: Boolean(conflict) }),
      action('发布给学生', () => save(true), 'primary', { disabled: Boolean(conflict) })))];
  }

  function activity(meeting, index) {
    const original = studyPlan?.meetings.find(m => m.week === week && m.number === index + 1);
    if (!teacher && original?.lessonIds.join('|') === meeting.lessonIds.join('|') && original.activity === meeting.activity) {
      return paragraph(original.check.goal);
    }
    return meeting.activity ? paragraph(meeting.activity) : null;
  }
  const scheduleContent = panel(box('row',heading('本周四次课'), link('学习计划','/learn/study.html?' +
    new URLSearchParams({class:classId,week,...(teacher && !published && {preview:1})}), 'text-button')),
    el('ol', { class: 'semester-meetings' }, meetings.map((meeting, index) =>
    el('li', { class: 'semester-meeting stack compact' },
      box('row', heading(meeting.title || '未命名课次', 'h3'), muted(`第 ${index + 1} 次 · 45 分钟`)),
      activity(meeting,index),
      meeting.lessonIds.length ? el('ul', { class: 'semester-resources' }, meeting.lessonIds.map(id => {
        const lesson = lessons.get(id);
        return el('li', null, el('strong', null, lesson?.title ?? id), box('controls',
          !['analytical', 'special'].includes(lesson?.chapter) && !working?.dirty ? link(teacher ? '备课导学' : '开始导学',
            '/learn/study.html?' + new URLSearchParams({ lesson:id, class:classId, week, meeting:index + 1,
              ...(teacher && !published && {preview:'1'}) })+(teacher?'#teaching':''), 'primary') : null,
          id.startsWith('reading-') ? null : link('交互课堂', '/?course=' + encodeURIComponent(id), 'secondary'),
          lesson?.textbookUrl ? link('课本内容', lesson.textbookUrl, 'text-button') : null));
      })) : null))));
  const connected = panel(heading('与本周课节关联的作业'),
  weekAssignments.length ? assignmentCards(weekAssignments) : empty(teacher ? '本周课节还没有关联作业。' : '本周课节暂时没有已发放的作业。'));
  connected.id = 'week-assignments';
  const overview = panel(details('查看 16 周总览', el('ol', { class: 'semester-overview' }, plan.weeks.map(entry =>
    el('li', null, action(`第 ${entry.number} 周`, () => changeWeek(entry.number), 'text-button'),
      muted(entry.meetings.map(meeting => meeting.title || '未命名课次').join('；')))))));
  const prior = week > 1 && plan.weeks[week-2].meetings.some(slot => studyPlan?.meetings.some(
    m => m.recall && slot.lessonIds.join('|') === m.lessonIds.join('|')));
  return [titleRow, scheduleContent, connected, prior && link('上周的变式复测 →',
    '/learn/study.html?' + new URLSearchParams({class:classId,week,...(teacher && !published && {preview:1})}) + '#last-week',
    'text-button'),overview, teacher ? action('刷新课表', refresh, 'text-button') : null];
}
