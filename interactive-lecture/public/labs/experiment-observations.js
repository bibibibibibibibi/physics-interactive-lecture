const LIMIT = 6;

function element(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}

function validRecord(record) {
  return record && Number.isSafeInteger(record.number) && record.number > 0 &&
    Array.isArray(record.rows) && record.rows.every(row => row &&
      ['key', 'label', 'value'].every(field => typeof row[field] === 'string'));
}

export function connectObservations({ id, focus, snapshot, capture, keepPair }) {
  const byId = key => document.getElementById(key);
  const section = byId('observation-section');
  const note = byId('observation-note');
  const comparison = byId('observation-comparison');
  const history = byId('observations');
  const recordButton = byId('record-observation');
  if (capture) {
    recordButton.textContent = '记录读数与画面';
    recordButton.title = '保存此刻的三维画面与读数';
  }
  const storageKey = 'gewu:lab-observations:v1:' + id;
  const focusKey = 'reading:' + focus;
  const headline = record => record.rows.find(row => row.primary) ?? record.rows.find(row => row.key === focusKey);
  let records = [];
  let reference = 0;
  let includeUnchanged = false;
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.records)) {
      records = saved.records.filter(validRecord).slice(-LIMIT);
      reference = saved.reference;
    }
  } catch { /* Recording still works when browser storage is unavailable. */ }

  function save() {
    try {
      if (records.length) sessionStorage.setItem(storageKey, JSON.stringify({ records, reference }));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // If image storage is full, keep the numeric history across reloads.
      try {
        const numeric = records.map(({ number, rows }) => ({ number, rows }));
        sessionStorage.setItem(storageKey, JSON.stringify({ records: numeric, reference }));
      } catch { /* Keep the measurements available for this page. */ }
    }
  }

  function hasPhoto(record) {
    return typeof record.photo === 'string' && /^data:image\/(webp|png);base64,/.test(record.photo);
  }

  function photoFigure(record) {
    const figure = document.createElement('figure');
    const image = new Image();
    image.src = record.photo;
    image.alt = '第 ' + record.number + ' 次观测的三维画面';
    const primary = headline(record);
    const value = primary ? ' · ' + primary.label + ' ' + primary.value : '';
    figure.append(image, element('figcaption', '第 ' + record.number + ' 次' + value));
    return figure;
  }

  function openPhotos(previous, latest, trigger) {
    const dialog = document.createElement('dialog');
    dialog.className = 'observation-gallery';
    const heading = element('h2', '两次观测的画面与读数');
    heading.id = 'observation-gallery-heading';
    dialog.setAttribute('aria-labelledby', heading.id);
    const close = element('button', '关闭');
    close.type = 'button';
    close.className = 'lab-control';
    close.addEventListener('click', () => dialog.close());
    const header = document.createElement('header');
    header.append(heading, close);
    const pair = document.createElement('div');
    pair.className = 'observation-photo-pair';
    pair.append(photoFigure(previous), photoFigure(latest));
    dialog.append(header, pair, compare(previous, latest));
    dialog.addEventListener('close', () => { dialog.remove(); trigger.focus(); }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    close.focus();
  }

  function compare(previous, current) {
    const table = document.createElement('table');
    table.className = 'experiment-comparison';
    table.setAttribute('aria-label', '两次观测的关键读数与变化项');
    const head = table.createTHead().insertRow();
    for (const name of ['观测量', '第 ' + previous.number + ' 次', '第 ' + current.number + ' 次']) {
      const th = element('th', name);
      th.scope = 'col';
      head.append(th);
    }
    const before = new Map(previous.rows.map(row => [row.key, row]));
    const after = new Map(current.rows.map(row => [row.key, row]));
    const primaryKeys = new Set([headline(current)?.key, headline(previous)?.key]);
    const keys = new Set([...primaryKeys, ...after.keys(), ...before.keys()]);
    const body = table.createTBody();
    for (const key of keys) {
      const old = before.get(key), next = after.get(key);
      if (!old && !next) continue;
      if (!primaryKeys.has(key) && old?.value === next?.value && !(includeUnchanged && key.startsWith('reading:'))) continue;
      const tr = body.insertRow();
      const th = element('th', (next ?? old).label);
      th.scope = 'row';
      tr.append(th, element('td', old?.value ?? '—'), element('td', next?.value ?? '—'));
    }
    return table;
  }

  function render() {
    history.replaceChildren();
    comparison.replaceChildren();
    section.hidden = !records.length;
    if (!records.length) return;
    const latest = records.at(-1);
    note.textContent = records.length === 1 ? '改变一个条件，再记录一次，即可并排比较。' : '比较最新记录与参照记录。';
    if (records.length >= 2) {
      const candidates = records.slice(0, -1);
      let selected = candidates.find(record => record.number === reference) ?? candidates[0];
      reference = selected.number;
      let table = compare(selected, latest);
      const enlarge = element('button', '放大画面对照');
      enlarge.type = 'button';
      enlarge.className = 'lab-control observation-enlarge';
      enlarge.hidden = !(hasPhoto(selected) && hasPhoto(latest));
      enlarge.addEventListener('click', () => openPhotos(selected, latest, enlarge));
      function updateTable() {
        const updated = compare(selected, latest);
        table.replaceWith(updated);
        table = updated;
        enlarge.hidden = !(hasPhoto(selected) && hasPhoto(latest));
      }
      if (candidates.length > 1) {
        const label = element('label', '参照记录');
        const select = document.createElement('select');
        select.className = 'lab-control';
        candidates.forEach(record => select.add(new Option('第 ' + record.number + ' 次', record.number)));
        select.value = String(reference);
        select.addEventListener('change', () => {
          reference = Number(select.value);
          selected = candidates.find(record => record.number === reference);
          updateTable();
          save();
        });
        label.append(select);
        comparison.append(label);
      }
      comparison.append(enlarge, table);
      if (keepPair) {
        const keep = element('button', keepPair.label);
        keep.type = 'button';
        keep.className = 'lab-control lab-reset-parameters';
        keep.addEventListener('click', () => {
          const readings = [selected, latest].map(({number, rows}) => ({number, rows}));
          try {
            localStorage.setItem(keepPair.key, JSON.stringify({records: readings}));
            note.textContent = keepPair.message;
          } catch {
            note.textContent = '未能保存在本机，请抄录下方的对照表。';
          }
        });
        comparison.append(keep);
      }
      const display = document.createElement('label');
      display.className = 'observation-show-all';
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = includeUnchanged;
      check.addEventListener('change', () => {
        includeUnchanged = check.checked;
        updateTable();
      });
      display.append(check, '显示其余未变读数');
      comparison.append(display);
    }
    for (const record of records.slice().reverse()) {
      const item = document.createElement('li');
      const details = document.createElement('details');
      const primary = headline(record);
      details.append(element('summary', '第 ' + record.number + ' 次观测' + (primary ? ' · ' + primary.value : '')));
      if (hasPhoto(record)) details.append(photoFigure(record));
      const values = document.createElement('dl');
      for (const row of record.rows) values.append(element('dt', row.label), element('dd', row.value));
      details.append(values);
      item.append(details);
      history.append(item);
    }
  }

  recordButton.addEventListener('click', () => {
    const record = { number: (records.at(-1)?.number ?? 0) + 1, rows: snapshot() };
    if (capture) {
      try { record.photo = capture(); } catch { /* Numeric readings also work without a capture. */ }
    }
    records.push(record);
    if (records.length > LIMIT) records.shift();
    render();
    save();
    section.scrollIntoView({ block: 'nearest' });
  });
  byId('clear-observations').addEventListener('click', () => {
    records = [];
    reference = 0;
    includeUnchanged = false;
    render();
    save();
    recordButton.focus();
  });
  render();
}
