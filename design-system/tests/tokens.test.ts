import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { icons } from '../src/icons';
import iconSource from '../tokens/icons.json';
// @ts-expect-error 型定義のないビルドスクリプト
import { buildCss, buildTs, flatten, readTokens } from '../scripts/build-tokens.mjs';

interface FlatToken {
  path: string;
  value: string;
  dark?: string;
}

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const tokens = readTokens();
const flat: FlatToken[] = flatten(tokens);
const byPath = new Map(flat.map((t) => [t.path, t]));

function hex(name: string, mode: 'light' | 'dark'): string {
  const token = byPath.get(`color.${name}`);
  const ref = mode === 'dark' ? token?.dark : token?.value;
  const color = byPath.get(ref?.slice(1, -1) ?? '')?.value;
  if (!color) throw new Error(`色がありません: ${name} (${mode})`);
  return color;
}

function luminance(color: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('生成物', () => {
  it('tokens.json と一致している（ずれていたら npm run tokens）', () => {
    expect(read('../src/tokens.css')).toBe(buildCss(tokens));
    expect(read('../src/tokens.ts')).toBe(buildTs(tokens));
  });
});

describe('アイコン', () => {
  const names = iconSource.groups.flatMap((g) => g.icons.map((i) => i.name));

  it('icons.json と生成物が一致している（ずれていたら npm run icons）', () => {
    expect(Object.keys(icons)).toEqual(names);
    expect(readFileSync(new URL('../src/icons.ts', import.meta.url), 'utf8')).toContain(
      iconSource.source,
    );
  });

  it('名前が重複していない', () => {
    expect(new Set(names).size).toBe(names.length);
  });
});

describe.each(['light', 'dark'] as const)('コントラスト（%s）', (mode) => {
  const faces = ['ground', 'surface', 'sunken'];
  const texts = ['ink', 'ink-soft', 'you', 'record', 'trouble', 'caution'];
  const pairs: [string, string, number][] = [
    ...texts.flatMap((t) => faces.map((f): [string, string, number] => [t, f, 4.5])),
    ...['you', 'record', 'trouble', 'caution'].flatMap((t): [string, string, number][] => [
      [t, `${t}-wash`, 4.5],
      ['ink', `${t}-wash`, 4.5],
      // 知らせの中にも操作を置くため
      ['you', `${t}-wash`, 4.5],
    ]),
    ['on-act', 'act', 4.5],
    ['on-act', 'act-strong', 4.5],
    ['act', 'ground', 4.5],
    ...['act-wash', 'you-wash', 'record-wash', 'caution-wash', 'trouble-wash'].map(
      (f): [string, string, number] => ['act', f, 4.5],
    ),
    ['on-deep', 'night', 4.5],
    ['on-you', 'you', 4.5],
    ['on-you', 'you-strong', 4.5],
    ['on-fill', 'trouble-fill', 4.5],
    ['on-fill', 'trouble-fill-strong', 4.5],
    ['on-fill', 'caution-fill', 4.5],
    ...faces.map((f): [string, string, number] => ['line-strong', f, 3]),
    ...['you-fill', 'record-fill'].flatMap((t): [string, string, number][] => [
      [t, 'ground', 3],
      [t, 'surface', 3],
    ]),
    ['on-you', 'you-fill', 3],
  ];
  it.each(pairs)('%s / %s は %s 以上', (fg, bg, least) => {
    expect(contrast(hex(fg, mode), hex(bg, mode))).toBeGreaterThanOrEqual(least);
  });
});

describe('グラデーションの上の文字', () => {
  // 途中の色は両端のあいだの明るさになるので、両端で足りれば全体で足りる
  it.each([
    ['bridge', 'on-deep', 3],
    ['bridge-deep', 'on-deep', 4.5],
    ['bridge-pale', 'on-fill', 4.5],
  ])('%s / %s は %s 以上', (name, text, least) => {
    const stops = tokens.gradient[name].$value as { color: string }[];
    for (const { color } of stops) {
      const end = byPath.get(color.slice(1, -1))!.value;
      for (const mode of ['light', 'dark'] as const) {
        expect(contrast(hex(text, mode), end)).toBeGreaterThanOrEqual(least);
      }
    }
  });
});

describe('components.css', () => {
  const css = read('../src/components.css');

  it('存在するトークンだけを参照する', () => {
    const used = [...css.matchAll(/var\((--br-[a-z0-9-]+)\)/g)].map((m) => m[1]);
    const defined = new Set(flat.map((t) => `--br-${t.path.replaceAll('.', '-')}`));
    expect(used.filter((name) => !defined.has(name!))).toEqual([]);
  });

  it('生の色と palette を直接使わない', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toContain('--br-palette');
  });
});
