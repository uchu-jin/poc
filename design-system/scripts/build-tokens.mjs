// tokens/tokens.json（W3C Design Tokens 形式）から src/tokens.css と src/tokens.ts をつくる。
// 使い方: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DARK = 'bridge.dark';

export function readTokens() {
  return JSON.parse(readFileSync(new URL('../tokens/tokens.json', import.meta.url), 'utf8'));
}

/** 入れ子のトークンを [{ path, value, dark, description }] に平らにする */
export function flatten(node, path = []) {
  if (node && typeof node === 'object' && '$value' in node) {
    return [
      {
        path: path.join('.'),
        value: node.$value,
        dark: node.$extensions?.[DARK],
        description: node.$description ?? '',
      },
    ];
  }
  return Object.entries(node).flatMap(([key, child]) =>
    key.startsWith('$') ? [] : flatten(child, [...path, key]),
  );
}

const cssName = (path) => `--br-${path.replaceAll('.', '-')}`;

function cssValue(value, known) {
  if (Array.isArray(value) && typeof value[0] === 'object') {
    // gradient。向きは W3C の形式にないので、全部左上から右下にそろえる
    const stops = value.map((s) => `${cssValue(s.color, known)} ${s.position * 100}%`);
    return `linear-gradient(to bottom right, ${stops.join(', ')})`;
  }
  if (Array.isArray(value)) {
    return value.map((v) => (v.includes(' ') ? `'${v}'` : v)).join(', ');
  }
  if (value && typeof value === 'object') {
    // typography。font: にそのまま渡せる形にする
    const part = (key) => cssValue(value[key], known);
    return `${part('fontWeight')} ${part('fontSize')}/${part('lineHeight')} ${part('fontFamily')}`;
  }
  if (typeof value !== 'string') return String(value);
  return value.replace(/\{([^}]+)\}/g, (_, ref) => {
    if (!known.has(ref)) throw new Error(`参照先のトークンがありません: ${ref}`);
    return `var(${cssName(ref)})`;
  });
}

export function buildCss(tokens) {
  const flat = flatten(tokens);
  const known = new Set(flat.map((t) => t.path));
  const line = (t, value) => `  ${cssName(t.path)}: ${cssValue(value, known)};`;
  const light = flat.map((t) => line(t, t.value));
  const dark = flat.filter((t) => t.dark !== undefined).map((t) => line(t, t.dark));
  return `/* 自動生成。直接編集せず tokens/tokens.json を直して npm run tokens */
:root {
  color-scheme: light;
${light.join('\n')}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    color-scheme: dark;
${dark.map((l) => `  ${l}`).join('\n')}
  }
}

:root[data-theme='dark'] {
  color-scheme: dark;
${dark.join('\n')}
}
`;
}

export function buildTs(tokens) {
  const flat = flatten(tokens).filter((t) => !t.path.startsWith('palette.'));
  const rows = flat.map(
    (t) =>
      `  '${t.path}': { css: 'var(${cssName(t.path)})', description: ${JSON.stringify(t.description)} },`,
  );
  return `// 自動生成。直接編集せず tokens/tokens.json を直して npm run tokens
export const tokens = {
${rows.join('\n')}
} as const;

export type TokenName = keyof typeof tokens;
`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const tokens = readTokens();
  writeFileSync(new URL('../src/tokens.css', import.meta.url), buildCss(tokens));
  writeFileSync(new URL('../src/tokens.ts', import.meta.url), buildTs(tokens));
  console.log('src/tokens.css と src/tokens.ts を更新しました');
}
