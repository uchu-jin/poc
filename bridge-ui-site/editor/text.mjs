// 記事のファイル（MDX）から、直してよい文章だけを取り出し、直した所だけを書き戻す。
// コードや引用元の題は欄に出さず、そのまま残す。

const LIMITS = {
  title: { label: '題', max: 60, required: true },
  description: { label: '冒頭の文', min: 30, max: 140, required: true },
  summary: { label: '要点', min: 150, max: 200, required: true },
  scene: { label: '画面の場面', max: 30, required: true },
  takeaway: { label: 'この記事で学べること', max: 80, required: true },
  text: { label: 'トップの「課題から探す」に出る考え方', max: 60, required: true },
  example: { label: 'トップの「課題から探す」に出る例', max: 60, required: true },
  environment: { label: '調べた範囲：確かめた方法', required: true },
};

// ペルソナとメンタルモデルの表で、直してよい所
const CELLS = { text: '想定ペルソナ', think: 'メンタルモデル：思っていそうなこと', screen: 'メンタルモデル：画面', why: 'メンタルモデル：判断の理由' };

const readYaml = (raw) => {
  if (raw.startsWith('"')) return JSON.parse(raw);
  if (raw.startsWith("'")) return raw.slice(1, -1).replaceAll("''", "'");
  return raw;
};
// 記号で始まる、「: 」を含むなど、YAML として読み違えられる文は引用符で囲む
const writeYaml = (value) =>
  /^[\s\-?:,[\]{}#&*!|>'"%@`]|:(\s|$)|\s#|^[\x20-\x7e]*$/.test(value) ? JSON.stringify(value) : value;

const readJs = (raw) => raw.replace(/\\(.)/g, '$1');
const writeJs = (value) => value.replace(/[\\']/g, '\\$&');
const same = (value) => value;

/** @returns {{ kind: string, label: string, value: string, start: number, end: number, write: (v: string) => string, max?: number, min?: number, required?: boolean }[]} */
function scan(source) {
  const found = [];
  const add = (kind, label, start, end, read, write, rest = {}) =>
    found.push({ kind, label, start, end, value: read(source.slice(start, end)), write, ...rest });

  const front = source.match(/^---\n[\s\S]*?\n---\n/)?.[0].length ?? 0;
  for (const m of source.slice(0, front).matchAll(/^( *(?:- )?)(title|description|summary|scene|takeaway|text|example|environment|section): (.+)$/gm)) {
    const [, indent, key, raw] = m;
    // 出典（references）や対象ページの title は、引用元と対応しているので出さない
    if (key === 'title' && indent !== '') continue;
    if (/^[|>]/.test(raw)) continue;
    const start = m.index + m[0].length - raw.length;
    if (key === 'section') add('section', '', start, start + raw.length, readYaml, writeYaml);
    else {
      const { label, ...limit } = LIMITS[key];
      add('line', label, start, start + raw.length, readYaml, writeYaml, limit);
    }
  }

  let at = front;
  let wire = false;
  let table = false;
  let official = false;
  let prose = null;
  const flush = () => {
    if (prose) add('prose', official ? '本文（引用元つき）' : '本文', prose.start, prose.end, same, same, { required: official });
    prose = null;
  };
  for (const line of source.slice(front).split('\n')) {
    const start = at;
    at += line.length + 1;
    if (wire) {
      const note = line.match(/^(\s+')((?:[^'\\]|\\.)*)',?\s*$/);
      if (note) add('line', '略図の番号の説明', start + note[1].length, start + note[1].length + note[2].length, readJs, writeJs, { required: true });
      const title = line.match(/^(\s+title=")([^"]*)"$/);
      if (title) add('attr', '略図の題', start + title[1].length, start + title[1].length + title[2].length, same, same, { required: true });
      if (line.startsWith('</Wire>')) wire = false;
    } else if (table) {
      const cell = line.match(/^(\s+(text|think|screen|why): ')((?:[^'\\]|\\.)*)',$/);
      if (cell) add('line', CELLS[cell[2]], start + cell[1].length, start + cell[1].length + cell[3].length, readJs, writeJs, { required: true });
      if (line.startsWith('/>')) table = false;
    } else if (/^(<|import |export )/.test(line)) {
      flush();
      if (/^<(Persona|MentalModel)$/.test(line)) table = true;
      if (line.startsWith('<Wire')) wire = true;
      if (line.startsWith('<Official')) official = true;
      if (line.startsWith('</Official>')) official = false;
    } else if (/^#{2,4} /.test(line)) {
      flush();
      const mark = line.indexOf(' ') + 1;
      add('heading', '見出し', start + mark, start + line.length, same, same, { required: true });
    } else if (line.trim()) {
      prose ??= { start, end: 0 };
      prose.end = start + line.length;
    }
  }
  flush();
  return found;
}

/** 編集画面に出す欄。id は並び順 */
export const readTexts = (source) =>
  scan(source).flatMap(({ kind, label, value, max, min, required }, id) =>
    kind === 'section' ? [] : [{ id, kind, label, value, max, min, required }],
  );

function problem({ kind, max, min, required }, value) {
  if (required && !value) return '空にはできません。';
  if (max && value.length > max) return `${max}字までにしてください（今は${value.length}字）。`;
  if (min && value.length < min) return `${min}字以上にしてください（今は${value.length}字）。`;
  if (['prose', 'heading'].includes(kind)) {
    if (/[<{}]/.test(value)) return '半角の < { } は使えません。全角にしてください。';
    if (/^(import|export)\s/m.test(value)) return '行の頭に import と export は書けません。';
  }
  if (kind === 'attr' && value.includes('"')) return '半角の " は使えません。全角の ” か「」にしてください。';
}

/** 直した欄（id → 文章）を書き戻す。問題があれば errors を返し、source は返さない */
export function writeTexts(source, values) {
  const texts = scan(source);
  const errors = [];
  const edits = [];
  for (const [id, input] of Object.entries(values)) {
    const text = texts[id];
    if (!text || text.kind === 'section' || typeof input !== 'string') return { errors: [{ id: Number(id), message: '欄が見つかりません。' }] };
    let value = input.replaceAll('\r\n', '\n').trim();
    if (text.kind !== 'prose') value = value.replace(/\s*\n\s*/g, '');
    if (value === text.value) continue;
    const message = problem(text, value);
    if (message) errors.push({ id: Number(id), message });
    edits.push({ ...text, next: value });
    // トップページのリンクは見出しの言葉で飛び先を探すので、一緒に変える
    if (text.kind === 'heading') {
      for (const s of texts) if (s.kind === 'section' && s.value === text.value) edits.push({ ...s, next: value });
    }
  }
  if (errors.length) return { errors };
  let result = source;
  for (const e of edits.sort((a, b) => b.start - a.start)) result = result.slice(0, e.start) + e.write(e.next) + result.slice(e.end);
  return { source: result, errors };
}
