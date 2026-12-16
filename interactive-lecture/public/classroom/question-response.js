const optionLine = /^\s*(?:[（(]([A-HＡ-Ｈ])[)）]|([A-HＡ-Ｈ])[.．、)）])\s*(.*)$/u;
const numberedPart = /^\s*[（(]\d+[)）]/u;
const multiple = /多选|多项选择|不定项选择|可选多项|可选择多项/u;
const single = /单选|只选一项|仅选一项/u;
const figureChoice = { '5-1': 'ch05-1-2.jpg', '9-1': 'ch09-1-1.png', '13-7': 'ch13-7-1.png' };
const blanksOrMath = /\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$(?:\\.|[^$\\\r\n])+\$|(?<!\\)\[\[blank\]\]|(?<![\\_A-Za-z0-9])_{2,}|(?<![\p{L}\p{N}\\_])_(?![\p{L}\p{N}_])|＿+/gu;

function usesImage(item, id) {
  const drawing = id.replace(/\.[^.]+$/u, '.svg');
  return item.media?.some(image => image.id === id || image.id === drawing);
}

function readOptions(lines) {
  const runs = [];
  const markers = lines.map(line => {
    const match = optionLine.exec(line);
    const text = match?.[3].trim();
    return match && !/^[=_<>≤≥]/u.test(text) ? { key: (match[1] ?? match[2]).normalize('NFKC'), text } : null;
  });
  for (let index = 0; index < lines.length; index += 1) {
    if (!markers[index]) continue;
    const start = index;
    const options = [];
    for (; index < lines.length; index += 1) {
      if (!lines[index].trim()) continue;
      const option = markers[index];
      if (!option || (options.length && option.key === 'A')) break;
      if (option.key.charCodeAt(0) !== 65 + options.length) return null;
      options.push(option);
    }
    if (options.length < 2) return null;
    runs.push({ start, end: index, options });
    index -= 1;
  }
  return runs;
}

function onlyCaption(options) {
  return options.every(({ text }) => /^(?:图|配图)\s*(?:[（(][a-hA-H\d]+[)）]|\d|$)/u.test(text));
}

function choice(item, source) {
  const lines = source.split(/\r?\n/u);
  const runs = readOptions(lines);
  if (!runs) return null;
  const verifiedFigure = figureChoice[item.problemRef];
  const hasFigureOptions = verifiedFigure && usesImage(item, verifiedFigure);
  if (!runs.length) {
    if (!hasFigureOptions || !/[（(]\s*[)）]$/u.test(source.trim())) return null;
    return { kind: 'choice', stem: source,
      groups: [{ prompt: '', options: ['A', 'B', 'C', 'D'].map(key => ({ key, text: '' })), multiple: false }] };
  }
  if (lines.slice(runs.at(-1).end).some(line => line.trim())) return null;
  const intro = lines.slice(0, runs[0].start);
  const numbered = runs.length > 1 ? intro.findLastIndex(line => numberedPart.test(line)) : -1;
  const stem = (numbered === -1 ? intro : intro.slice(0, numbered)).join('\n').trim();
  const groups = [];
  for (const [index, run] of runs.entries()) {
    const prompt = (index ? lines.slice(runs[index - 1].end, run.start)
      : numbered === -1 ? [] : intro.slice(numbered)).join('\n').trim();
    const options = run.options;
    if (options.some(option => !option.text)) {
      if (!hasFigureOptions || options.length !== 4 || options.some(option => option.text)) return null;
    }
    if (onlyCaption(options) && !/选|正确|[？?]/u.test(stem + prompt)) return null;
    groups.push({ prompt, options, multiple: !single.test(prompt || stem) && multiple.test(stem + '\n' + prompt) });
  }
  return { kind: 'choice', stem, groups };
}

function fill(item, source) {
  let blanks = 0;
  let stem = source.replace(blanksOrMath, token => {
    if (token.startsWith('$') || token.startsWith('\\')) return token;
    blanks += 1;
    return '〔' + blanks + '〕';
  });
  // The final merged cell of the original table asks for the cycle efficiency.
  if (item.problemRef === '13-25' && usesImage(item, 'ch13-25-1.png') &&
      blanks === 8 && /\nABCDA\s*｜\s*循环效率η=\s*$/u.test(stem)) {
    blanks += 1;
    stem = stem.trimEnd() + '〔' + blanks + '〕';
  }
  return { kind: 'fill', stem, blanks };
}

export function questionResponse(item = {}) {
  const stem = String(item.prompt ?? '');
  if (item.responseMode === 'written') return { kind: 'written', stem };
  if (item.responseMode === 'fill') {
    const result = fill(item, stem);
    return { ...result, blanks: result.blanks || 1 };
  }
  const selected = choice(item, stem);
  if (selected) return selected;
  if (item.responseMode === 'choice') return { kind: 'choice', stem, groups: [] };
  const blank = fill(item, stem);
  return blank.blanks ? blank : { kind: 'written', stem };
}
