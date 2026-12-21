import source from '../../tokens/tokens.json';

/** 一覧に出すトークン。値は tokens.json から読むので、書き写しによるずれが起きない */
export interface TokenInfo {
  path: string;
  cssVar: string;
  description: string;
  /** 参照をたどった後の値 */
  value: string;
  dark: string;
  /** 参照元（palette.blue.60 など） */
  ref: string | null;
  darkRef: string | null;
}

interface Leaf {
  $value: unknown;
  $description?: string;
  $extensions?: { 'bridge.dark'?: unknown };
}

const isLeaf = (node: object): node is Leaf => '$value' in node;

function find(path: string): Leaf {
  let node: unknown = source;
  for (const key of path.split('.')) node = (node as Record<string, unknown> | undefined)?.[key];
  if (!node || typeof node !== 'object' || !isLeaf(node)) {
    throw new Error(`トークンがありません: ${path}`);
  }
  return node;
}

const refOf = (value: unknown) =>
  typeof value === 'string' ? (/^\{(.+)\}$/.exec(value)?.[1] ?? null) : null;

function resolve(value: unknown): string {
  const ref = refOf(value);
  if (ref) return resolve(find(ref).$value);
  return Array.isArray(value) ? value.join(', ') : String(value);
}

export function token(path: string): TokenInfo {
  const leaf = find(path);
  const dark = leaf.$extensions?.['bridge.dark'] ?? leaf.$value;
  return {
    path,
    cssVar: `var(--br-${path.replaceAll('.', '-')})`,
    description: leaf.$description ?? '',
    value: resolve(leaf.$value),
    dark: resolve(dark),
    ref: refOf(leaf.$value),
    darkRef: refOf(dark),
  };
}

const keysOf = (node: object) => Object.keys(node).filter((k) => !k.startsWith('$'));

export function tokensIn(group: keyof typeof source): TokenInfo[] {
  return keysOf(source[group]).map((key) => token(`${group}.${key}`));
}

export const palette = keysOf(source.palette).map((hue) => ({
  hue,
  steps: keysOf(source.palette[hue as 'neutral'])
    .sort((a, b) => Number(a) - Number(b))
    .map((step) => ({ step, hex: token(`palette.${hue}.${step}`).value })),
}));

/** gradient.* の両端の色 */
export const gradients = keysOf(source.gradient).map((key) => {
  const path = `gradient.${key}`;
  const stops = find(path).$value as { color: string }[];
  return { ...token(path), value: stops.map((s) => resolve(s.color)).join(' → ') };
});

/** type.* は複数のトークンの組なので、部品ごとに取り出す */
export const typeStyles = keysOf(source.type).map((key) => {
  const path = `type.${key}`;
  const parts = find(path).$value as Record<string, string>;
  const rem = resolve(parts.fontSize);
  return {
    ...token(path),
    value: '',
    px: `${parseFloat(rem) * 16}px`,
    weight: resolve(parts.fontWeight),
    leading: resolve(parts.lineHeight),
  };
});

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
