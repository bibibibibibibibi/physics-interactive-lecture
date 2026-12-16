import katex from '../vendor/katex/katex.mjs';

const delimiters = { '$$': '$$', '$': '$', '\\(': '\\)', '\\[': '\\]' };
const mathOptions = { output: 'mathml', throwOnError: true, strict: 'error', trust: false, maxExpand: 100, maxSize: 20 };
const unsupported = /\\(?:href|url|includegraphics|htmlClass|htmlId|htmlStyle|htmlData|def|gdef|edef|xdef|newcommand|renewcommand|providecommand|let|futurelet)\b/u;

function escaped(text, offset) {
  let backslash = offset;
  while (backslash > 0 && text[backslash - 1] === '\\') backslash -= 1;
  return (offset - backslash) % 2 === 1;
}

function closingDelimiter(text, start, close) {
  for (let offset = text.indexOf(close, start); offset !== -1; offset = text.indexOf(close, offset + close.length)) {
    if (escaped(text, offset)) continue;
    if (close === '$') {
      if (text.slice(start, offset).includes('\n')) return -1;
      // A closing dollar may touch the next inline formula, as in $x$$v$.
      if (text.startsWith('$$', offset) && /\s/u.test(text[offset - 1])) return -1;
      if (/\d/.test(text[offset + 1] ?? '')) continue;
    }
    return offset;
  }
  return -1;
}

export function explicitFormulas(text) {
  const formulas = [];
  const opener = /\$\$|\\\[|\\\(|\$/g;
  for (let match = opener.exec(text); match; match = opener.exec(text)) {
    if (escaped(text, match.index)) continue;
    const close = delimiters[match[0]];
    const start = opener.lastIndex;
    const finish = closingDelimiter(text, start, close);
    if (finish === -1) continue;
    const end = finish + close.length;
    formulas.push({ offset: match.index, start, finish, end, display: close === '$$' || close === '\\]' });
    opener.lastIndex = end;
  }
  return formulas;
}

const letters = 'A-Za-zΑ-Ωα-ωϑϕϵϱ';
const scripts = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱ₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ';
const marks = '\u0304\u20d7';
const greek = /[Α-Ωα-ωϑϕϵϱ]/u;
const scriptExpression = new RegExp('[' + scripts + marks + ']|[_^]', 'u');
const subscript = '(?:_\\([' + letters + '\\d,]+\\)|[_^][' + letters + '\\d]+)';
const variableTail = '(?:[' + scripts + marks + ']|' + subscript + ')';
const quantity = '(?:\\d+(?:\\.\\d+)?|[' + letters + '\\d]+)' + variableTail + '*';
const groupCharacters = letters + '\\d' + scripts + marks + '.,+−*/×·^_√≈=| ≤≥≠\\-';
const innerGroup = '\\([' + groupCharacters + ']+\\)';
const ratioGroup = '\\((?:[' + groupCharacters + ']|' + innerGroup + ')+\\)';
const mathToken = '[' + letters + '\\d' + scripts + marks + '+−=*/×·^_√|().,≈≠⩽⩾≤≥<>→\\-]+';
const relation = /[=＝≠≈⩽⩾≤≥<>→]/u;
const binaryOperator = '[+−=×·*/\\-]';
const spacedTerm = '(?:[ \\t]+' + binaryOperator + '[ \\t]*|' + binaryOperator + '[ \\t]+)' + mathToken;
const equation = '\\|?(?:[Δδd])?[' + letters + ']' + variableTail + '*\\|?(?:\\([' + letters + ']\\))?[ \\t]*'
  + relation.source + '[ \\t]*' + mathToken + '(?:' + spacedTerm + ')*';
const ratio = '(?:' + ratioGroup + '|' + quantity + ')[ \\t]*[/／][ \\t]*(?:' + ratioGroup + '|' + quantity + ')';
const decorated = '[' + letters + '\\d]+' + variableTail + '+|√' + ratioGroup + '|' + greek.source;
const word = '[A-Za-z0-9_' + scripts + marks + ']';
const formulasInText = new RegExp('(?<!' + word + ')(?:' + equation + '|' + ratio + '|' + decorated + ')(?!' + word + ')', 'gu');
const differential = new RegExp('^[Δδd][' + letters + '][' + scripts + marks + ']*$', 'u');
const units = new Set(['m', 'cm', 'mm', 'km', 's', 'ms', 'h', 'd', 'g', 'kg', 'Hz', 'N', 'J', 'W', 'V', 'A', 'C', 'F', 'Pa', 'T', 'rad']);
const number = /^[-+−]?\d+(?:\.\d+)?$/u;
const atomic = new RegExp('^[-+−]?(?:\\d+(?:\\.\\d+)?)?[' + letters + ']' + variableTail + '*$', 'u');

function splitRatio(value) {
  let depth = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === '(') depth += 1;
    else if (value[index] === ')') depth -= 1;
    else if (!depth && (value[index] === '/' || value[index] === '／')) {
      return [value.slice(0, index).trim(), value.slice(index + 1).trim()];
    }
  }
  return null;
}

function enclosingParentheses(value) {
  if (!value.startsWith('(') || !value.endsWith(')')) return false;
  let depth = 1;
  for (let index = 1; index < value.length - 1; index += 1) {
    if (value[index] === '(') depth += 1;
    if (value[index] === ')') depth -= 1;
    if (depth <= 0) return false;
  }
  return depth === 1;
}

function validRatio(left, right, equationContext = false) {
  const leftGroup = enclosingParentheses(left);
  const rightGroup = enclosingParentheses(right);
  const isOperand = value => number.test(value) || atomic.test(value) || differential.test(value);
  if ((!leftGroup && !isOperand(left)) || (!rightGroup && !isOperand(right))) return false;
  if (leftGroup || rightGroup) return !/[A-Za-z]{4,}/u.test(left + right);
  if (differential.test(left) && differential.test(right)) return true;
  if (greek.test(left + right) && /\d/u.test(left + right)) return true;
  if (units.has(left.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+$/u, '')) && units.has(right.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+$/u, ''))) return false;
  if (equationContext && number.test(left) && number.test(right)) return true;
  return scriptExpression.test(left + right) || /^\d+[A-Z]$/u.test(left) && /^\d+$/u.test(right);
}

function mathSymbols(notation) {
  return notation.replace(/[＝⩽⩾]/gu, character => ({ '＝': '=', '⩽': '≤', '⩾': '≥' })[character])
    .replace(/_\(([^()]+)\)/gu, '_{$1}')
    .replace(/([A-Za-zΑ-Ωα-ω])(\u0304)?\u20d7/gu, (_all, letter, overline) =>
      overline ? '\\vec{\\bar{' + letter + '}}' : '\\vec{' + letter + '}')
    .replace(/√\(([^()]+)\)/gu, '\\sqrt{$1}')
    .replace(/(?:sin|cos|tan)(?=[Α-Ωα-ω(])/gu, name => '\\' + name + ' ');
}

function legacyTex(notation, equationContext = false) {
  const parts = splitRatio(notation);
  if (!parts || !validRatio(...parts, equationContext)) return mathSymbols(notation);
  const argument = value => legacyTex(enclosingParentheses(value) ? value.slice(1, -1).trim() : value);
  return '\\frac{' + argument(parts[0]) + '}{' + argument(parts[1]) + '}';
}

export function renderFormula(tex, display = false) {
  if (!tex.trim() || tex.length > 1200 || unsupported.test(tex)) return null;
  const host = document.createElement('span');
  host.className = display ? 'assignment-math-block' : 'assignment-math-inline';
  try {
    katex.render(tex, host, { ...mathOptions, displayMode: display });
    return host;
  } catch {
    return null;
  }
}

function appendFormula(node, tex, raw, display = false) {
  node.append(renderFormula(tex, display) ?? raw);
}

function appendPlain(node, text, legacy) {
  if (!legacy) {
    node.append(text);
    return;
  }
  let cursor = 0;
  for (const match of text.matchAll(formulasInText)) {
    const formula = match[0].replace(/[.,]+$/u, '');
    const parts = splitRatio(formula);
    const operator = relation.exec(formula);
    if (parts && !operator && !validRatio(...parts)) continue;
    node.append(text.slice(cursor, match.index));
    const tex = operator ? mathSymbols(formula.slice(0, operator.index + 1)) + legacyTex(formula.slice(operator.index + 1), true) : legacyTex(formula);
    appendFormula(node, tex, formula);
    cursor = match.index + formula.length;
  }
  node.append(text.slice(cursor));
}

/** Render display text without mutating the stored or editable source. */
export function mathText(value, { legacy = false } = {}) {
  const node = document.createElement('span');
  node.className = 'assignment-math';
  const text = String(value ?? '');
  let cursor = 0;
  for (const { offset, start, finish, end, display } of explicitFormulas(text)) {
    appendPlain(node, text.slice(cursor, offset), legacy);
    appendFormula(node, text.slice(start, finish), text.slice(offset, end), display);
    cursor = end;
  }
  appendPlain(node, text.slice(cursor), legacy);
  return node;
}

export const formulaTemplates = [
  ['分数', '\\frac{a}{b}', 'a'],
  ['上标', 'x^{2}', 'x'],
  ['下标', 'x_{0}', 'x'],
  ['根号', '\\sqrt{x}', 'x'],
  ['矢量', '\\vec{v}', 'v'],
  ['导数', '\\frac{\\mathrm{d}y}{\\mathrm{d}x}', 'y'],
  ['积分', '\\int_{a}^{b} f(x)\\,\\mathrm{d}x', 'a'],
  ['希腊字母 α', '\\alpha'],
  ['希腊字母 θ', '\\theta'],
  ['希腊字母 ω', '\\omega'],
  ['行间公式', 'x=y', 'x', true],
];

function textElement(tagName, className, content) {
  const node = document.createElement(tagName);
  if (className) node.className = className;
  node.textContent = content ?? '';
  return node;
}

/** Keep the original textarea and its existing input listeners in the normal form. */
export function mathEditor(fieldNode, textarea) {
  const wrapper = document.createElement('div');
  wrapper.className = 'assignment-math-editor';
  const helper = textElement('details', 'assignment-math-helper');
  helper.append(textElement('summary', '', '公式助手'));
  const preview = textElement('div', 'assignment-math-preview');
  preview.setAttribute('role', 'region');
  preview.setAttribute('aria-label', '公式预览');
  const previewPanel = textElement('div', 'assignment-math-preview-panel');
  previewPanel.append(textElement('p', 'assignment-math-preview-title', '实时预览'), preview);
  textarea.before(helper);
  wrapper.append(fieldNode, previewPanel);
  let frame;

  function update() {
    const text = textarea.value;
    const rendered = text.trim() ? mathText(text, { legacy: true }) : null;
    previewPanel.hidden = !helper.open && !rendered?.querySelector('math');
    if (!previewPanel.hidden) preview.replaceChildren(rendered ?? textElement('p', 'muted', '输入内容后显示预览。'));
    else preview.replaceChildren();
  }

  textarea.addEventListener('input', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  });
  helper.addEventListener('toggle', update);
  update();

  helper.addEventListener('toggle', function setup() {
    if (!helper.open) return;
    helper.removeEventListener('toggle', setup);
    const toolbar = textElement('div', 'assignment-math-toolbar');
    toolbar.setAttribute('role', 'group');
    toolbar.setAttribute('aria-label', '插入公式模板');
    const notice = textElement('p', 'muted');
    notice.setAttribute('role', 'status');

    function insert(tex, slot, block) {
      if (textarea.disabled || textarea.readOnly) return;
      const value = textarea.value;
      let start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const alreadyMath = explicitFormulas(value).some(part => start >= part.start && end <= part.finish);
      const selected = value.slice(start, end);
      const substitute = slot && selected && (alreadyMath || /^[\p{Script=Greek}A-Za-z0-9^_+.\-]+$/u.test(selected));
      if (selected && !substitute) start = end;
      const position = slot ? tex.indexOf(slot, tex.startsWith('\\') ? tex.indexOf('{') + 1 : 0) : -1;
      const content = substitute ? tex.slice(0, position) + selected + tex.slice(position + slot.length) : tex;
      const mark = alreadyMath ? '' : block ? '$$' : '$';
      const snippet = mark + content + mark;
      if (textarea.maxLength >= 0 && value.length - (end - start) + snippet.length > textarea.maxLength) {
        notice.textContent = '字数超过输入上限，公式未插入。';
        return;
      }
      textarea.setRangeText(snippet, start, end, 'end');
      textarea.focus();
      if (position >= 0) {
        const cursor = start + mark.length + position;
        textarea.setSelectionRange(cursor, cursor + (substitute ? selected.length : slot.length));
      }
      notice.textContent = '';
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }

    for (const [name, tex, slot, block] of formulaTemplates) {
      const button = textElement('button', 'secondary', name);
      button.type = 'button';
      button.addEventListener('click', () => insert(tex, slot, block));
      toolbar.append(button);
    }
    helper.append(textElement('p', 'muted', '可直接输入 $x^2$。独立公式用 $$...$$，也可用下方模板。'),
      toolbar, notice);
  });
  return wrapper;
}
