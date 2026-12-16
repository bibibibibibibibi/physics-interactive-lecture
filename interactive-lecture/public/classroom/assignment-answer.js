import { explicitFormulas, renderFormula } from './assignment-math.js';
import { formulaDialog } from './assignment-formula-dialog.js';

const formulaSelector = '[data-answer-formula]';
const editableStop = '\u200b';

function plainText(text) {
  return text.replaceAll(editableStop, '').replace(/\u00a0/g, ' ');
}

function answerSource(node) {
  if (node.nodeType === Node.TEXT_NODE) return plainText(node.data);
  if (node.matches?.(formulaSelector)) return node.dataset.answerFormula;
  if (node.nodeName === 'BR') return '\n';
  if (node.childNodes.length === 1 && node.firstChild.nodeName === 'BR') return '';
  let text = '';
  let previousLine = false;
  node.childNodes.forEach((child, index) => {
    const line = child.matches?.('div, p');
    if (index > 0 && (line || previousLine)) text += '\n';
    text += answerSource(child);
    previousLine = line;
  });
  return text;
}

function formulaChip(source, tex, display) {
  const rendered = renderFormula(tex, display);
  if (!rendered) return null;
  const chip = document.createElement('span');
  chip.className = display ? 'answer-formula answer-formula-block' : 'answer-formula';
  chip.dataset.answerFormula = source;
  chip.contentEditable = 'false';
  chip.tabIndex = 0;
  chip.setAttribute('role', 'button');
  chip.setAttribute('aria-label', '编辑公式 ' + tex);
  chip.title = '编辑公式';
  chip.append(rendered);
  return chip;
}

function answerContent(text) {
  const content = [];
  let cursor = 0;
  for (const { offset, start, finish, end, display } of explicitFormulas(text)) {
    const chip = formulaChip(text.slice(offset, end), text.slice(start, finish), display);
    if (!chip) continue;
    if (offset > cursor) content.push(document.createTextNode(text.slice(cursor, offset)));
    content.push(chip, document.createTextNode(editableStop));
    cursor = end;
  }
  if (cursor < text.length) content.push(document.createTextNode(text.slice(cursor)));
  return content;
}

function setCaretAfter(range, node) {
  if (node.nodeType === Node.TEXT_NODE) {
    range.setStart(node, node.length);
    return;
  }
  // The browser may refuse typing at the element boundary of a noneditable formula.
  let following = node.nextSibling;
  if (following?.nodeType !== Node.TEXT_NODE) {
    following = document.createTextNode(editableStop);
    node.after(following);
  } else if (!following.data.startsWith(editableStop)) {
    following.insertData(0, editableStop);
  }
  range.setStart(following, editableStop.length);
}

export function answerMathEditor(field, textarea) {
  field.classList.add('answer-field');
  const label = field.querySelector('label');
  label.id = textarea.id + '-label';
  label.removeAttribute('for');
  const surface = document.createElement('div');
  surface.className = 'answer-surface';
  surface.contentEditable = 'true';
  surface.setAttribute('role', 'textbox');
  surface.setAttribute('aria-multiline', 'true');
  surface.setAttribute('aria-labelledby', label.id);
  surface.dataset.placeholder = '在这里写解题过程，可插入公式。';
  surface.append(...answerContent(textarea.value));
  textarea.hidden = true;
  label.addEventListener('click', () => surface.focus());

  const addFormula = document.createElement('button');
  addFormula.type = 'button';
  addFormula.className = 'secondary answer-add-formula';
  addFormula.textContent = '公式助手';
  addFormula.setAttribute('aria-haspopup', 'dialog');
  const status = document.createElement('p');
  status.className = 'muted answer-editor-status';
  status.setAttribute('role', 'status');
  let caret;
  let editing;

  function selectionInside() {
    const selection = window.getSelection();
    if (!selection?.rangeCount) return null;
    const range = selection.getRangeAt(0);
    return surface.contains(range.startContainer) && surface.contains(range.endContainer) ? range : null;
  }

  function rememberCaret() {
    const range = selectionInside();
    if (range) caret = range.cloneRange();
  }

  function savedRange() {
    if (caret && surface.contains(caret.startContainer) && surface.contains(caret.endContainer)) return caret;
    const range = document.createRange();
    range.selectNodeContents(surface);
    range.collapse(false);
    return range;
  }

  function selectCaret(range) {
    const selection = window.getSelection();
    surface.focus();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(range);
    caret = range.cloneRange();
  }

  function sync() {
    const value = answerSource(surface);
    status.textContent = textarea.maxLength >= 0 && value.length > textarea.maxLength ? '回答过长，请缩短后再提交。' : '';
    if (value === textarea.value) return;
    textarea.value = value;
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function checkRoom(replaced, inserted) {
    if (textarea.maxLength >= 0 && answerSource(surface).length - replaced.length + inserted.length > textarea.maxLength) {
      throw new Error(`回答最多 ${textarea.maxLength} 个字符。`);
    }
  }

  function replace(range, nodes) {
    range.deleteContents();
    if (nodes.length) {
      const fragment = document.createDocumentFragment();
      fragment.append(...nodes);
      range.insertNode(fragment);
      setCaretAfter(range, nodes.at(-1));
    }
    range.collapse(true);
    caret = range;
    sync();
  }

  function editFormula(chip) {
    const source = chip.dataset.answerFormula;
    const [formula] = explicitFormulas(source);
    if (!formula) return;
    editing = chip;
    caret = document.createRange();
    setCaretAfter(caret, chip);
    caret.collapse(true);
    dialog.open({ tex: source.slice(formula.start, formula.finish), display: formula.display, editing: true });
  }

  const dialog = formulaDialog({
    onCommit(tex, display) {
      const source = display ? `\\[${tex}\\]` : `\\(${tex}\\)`;
      const chip = formulaChip(source, tex, display);
      if (!chip) throw new Error('请检查公式语法。');
      const range = savedRange().cloneRange();
      if (editing) range.selectNode(editing);
      checkRoom(answerSource(range.cloneContents()), source);
      replace(range, [chip]);
    },
    onRemove() {
      const range = document.createRange();
      range.selectNode(editing);
      replace(range, []);
    },
    onClose() {
      editing = null;
      selectCaret(savedRange());
    },
  });

  function convertTypedFormula() {
    const range = selectionInside();
    const node = range?.startContainer;
    if (!range?.collapsed || node?.nodeType !== Node.TEXT_NODE || node.parentElement?.closest(formulaSelector)) return;
    if (!/\$|\\[)\]]/u.test(node.data)) return;
    const content = answerContent(plainText(node.data));
    if (!content.some(part => part.nodeType === Node.ELEMENT_NODE)) return;
    let offset = plainText(node.data.slice(0, range.startOffset)).length;
    node.replaceWith(...content);
    for (const part of content) {
      const length = answerSource(part).length;
      if (offset > length) {
        offset -= length;
        continue;
      }
      if (part.nodeType === Node.TEXT_NODE) range.setStart(part, offset);
      else if (offset === 0) range.setStartBefore(part);
      else setCaretAfter(range, part);
      range.collapse(true);
      selectCaret(range);
      break;
    }
  }

  addFormula.addEventListener('pointerdown', rememberCaret);
  addFormula.addEventListener('click', () => {
    rememberCaret();
    editing = null;
    dialog.open();
  });
  for (const event of ['keyup', 'pointerup', 'blur']) surface.addEventListener(event, rememberCaret);
  surface.addEventListener('input', event => {
    if (!event.isComposing) convertTypedFormula();
    rememberCaret();
    sync();
  });
  surface.addEventListener('paste', event => {
    event.preventDefault();
    const text = event.clipboardData?.getData('text/plain').replace(/\r\n?/g, '\n');
    if (!text) return;
    const range = selectionInside() ?? savedRange();
    try {
      checkRoom(answerSource(range.cloneContents()), text);
      replace(range, answerContent(text));
      selectCaret(range);
    } catch (error) { status.textContent = error.message; }
  });
  surface.addEventListener('drop', event => event.preventDefault());
  for (const type of ['copy', 'cut']) surface.addEventListener(type, event => {
    const range = selectionInside();
    if (!range || range.collapsed || !event.clipboardData) return;
    const picked = range.cloneContents();
    if (!picked.querySelector(formulaSelector) && !picked.textContent.includes(editableStop)) return;
    event.preventDefault();
    event.clipboardData.setData('text/plain', answerSource(picked));
    if (type === 'cut') {
      replace(range, []);
      selectCaret(range);
    }
  });
  surface.addEventListener('click', event => {
    const chip = event.target.closest(formulaSelector);
    if (chip) editFormula(chip);
  });
  surface.addEventListener('keydown', event => {
    const chip = event.target.closest(formulaSelector);
    if (chip && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      editFormula(chip);
    }
  });
  field.append(addFormula, surface, status, dialog.element);
  return field;
}
