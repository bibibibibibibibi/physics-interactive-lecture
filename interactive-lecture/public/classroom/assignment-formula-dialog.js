import { explicitFormulas, formulaTemplates, renderFormula } from './assignment-math.js';

let dialogCount = 0;
const embeddedDelimiter = /(^|[^\\])(?:\\\\)*(?:\$|\\[()[\]])/u;

function unpack(value) {
  const source = value.trim();
  const formulas = explicitFormulas(source);
  const envelope = formulas[0];
  if (formulas.length === 1 && envelope.offset === 0 && envelope.end === source.length) {
    return { tex: source.slice(envelope.start, envelope.finish).trim(), display: envelope.display };
  }
  return { tex: source };
}

function node(tag, className, ...children) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
}

function button(label, className, onClick) {
  const element = node('button', className, label);
  element.type = 'button';
  element.addEventListener('click', onClick);
  return element;
}

export function formulaDialog({ onCommit, onRemove, onClose } = {}) {
  const id = 'assignment-formula-' + ++dialogCount;
  const heading = node('h2');
  heading.id = id + '-title';
  const entry = node('textarea', 'assignment-formula-source');
  entry.id = id + '-tex';
  entry.rows = 4;
  entry.spellcheck = false;
  entry.setAttribute('autocapitalize', 'off');
  entry.setAttribute('autocomplete', 'off');
  const label = node('label', '', 'LaTeX 公式');
  label.htmlFor = entry.id;
  const hint = node('p', 'muted', '输入一条 LaTeX 公式，或从下方选择模板。');
  hint.id = id + '-hint';
  entry.setAttribute('aria-describedby', hint.id);
  const alert = node('p', 'notice error');
  alert.setAttribute('role', 'alert');
  alert.tabIndex = -1;
  alert.hidden = true;
  const preview = node('div', 'assignment-formula-preview');
  preview.setAttribute('role', 'region');
  preview.setAttribute('aria-label', '公式预览');
  const inline = node('input');
  const block = node('input');
  inline.type = block.type = 'radio';
  inline.name = block.name = id + '-mode';
  const modes = node('fieldset', 'assignment-formula-mode',
    node('legend', '', '显示方式'),
    node('label', '', inline, '行内公式'),
    node('label', '', block, '行间公式'));
  const toolbar = node('div', 'assignment-formula-templates');
  toolbar.setAttribute('role', 'group');
  toolbar.setAttribute('aria-label', '插入公式模板');
  const cancel = button('取消', 'secondary', close);
  const remove = button('删除公式', 'text-button', () => attempt(onRemove));
  const commit = button('插入公式', 'primary', () => {
    const { tex, display, output, issue } = inspect();
    if (!output) {
      showIssue(issue);
      return;
    }
    attempt(() => onCommit(tex, display));
  });
  const actions = node('div', 'assignment-formula-actions', remove, cancel, commit);
  const element = node('dialog', 'assignment-formula-dialog', node('div', 'assignment-formula-content',
    heading, node('div', 'field', label, entry, hint), toolbar, modes,
    node('div', 'assignment-formula-preview-section', node('strong', '', '公式预览'), preview), alert, actions));
  element.setAttribute('aria-labelledby', heading.id);
  let modeChosen = false;

  function setMode(display) {
    block.checked = display;
    inline.checked = !display;
  }

  function inspect() {
    const { tex, display: wrappedMode } = unpack(entry.value);
    if (!modeChosen && wrappedMode !== undefined) setMode(wrappedMode);
    const display = block.checked;
    if (!tex) return { issue: '请输入 LaTeX 公式。' };
    if (embeddedDelimiter.test(tex)) return { issue: '请只输入一条公式。定界符应成对放在整条公式外。' };
    const output = renderFormula(tex, display);
    return { tex, display, output, issue: '暂无法解析这条公式，请检查 LaTeX 写法。' };
  }

  function update() {
    alert.hidden = true;
    const { output, issue } = inspect();
    preview.replaceChildren(output ?? node('p', 'muted', entry.value.trim() ? issue : '输入公式后显示预览。'));
  }

  function showIssue(message) {
    alert.textContent = message;
    alert.hidden = false;
    alert.focus();
  }

  function attempt(callback) {
    try {
      callback();
      close();
    } catch (error) {
      showIssue(error.message || '公式暂时无法保存。');
    }
  }

  function close() {
    element.close();
    onClose?.();
  }

  function insertTemplate(tex, slot) {
    const start = entry.selectionStart;
    const end = entry.selectionEnd;
    const selected = entry.value.slice(start, end);
    const slotIndex = slot ? tex.indexOf(slot, tex.startsWith('\\') ? tex.indexOf('{') + 1 : 0) : -1;
    const replacement = slotIndex !== -1 && selected ? tex.slice(0, slotIndex) + selected + tex.slice(slotIndex + slot.length) : tex;
    entry.setRangeText(replacement, slotIndex === -1 && selected ? end : start, end, 'end');
    entry.focus({ preventScroll: true });
    if (slotIndex !== -1) entry.setSelectionRange(start + slotIndex, start + slotIndex + (selected.length || slot.length));
    update();
  }

  for (const [title, tex, slot, display] of formulaTemplates) {
    if (!display) toolbar.append(button(title, 'secondary', () => insertTemplate(tex, slot)));
  }
  for (const input of [inline, block]) input.addEventListener('change', () => {
    modeChosen = true;
    update();
  });
  entry.addEventListener('input', update);
  entry.addEventListener('paste', event => {
    const source = event.clipboardData?.getData('text/plain');
    if (!source) return;
    const { tex, display } = unpack(source);
    if (display === undefined) return;
    event.preventDefault();
    const start = entry.selectionStart;
    const end = entry.selectionEnd;
    if (!modeChosen && !(entry.value.slice(0, start) + entry.value.slice(end)).trim()) setMode(display);
    entry.setRangeText(tex, start, end, 'end');
    update();
  });
  element.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });

  return {
    element,
    open({ tex = '', display = false, editing = false } = {}) {
      const normalized = unpack(tex);
      modeChosen = false;
      heading.textContent = editing ? '编辑公式' : '插入公式';
      commit.textContent = editing ? '保存公式' : '插入公式';
      remove.hidden = !editing || !onRemove;
      entry.value = normalized.tex;
      setMode(normalized.display ?? display);
      update();
      if (!element.open) element.showModal();
      entry.focus();
      entry.setSelectionRange(entry.value.length, entry.value.length);
    },
  };
}
