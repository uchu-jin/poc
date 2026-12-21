// tokens/icons.json に書いたアイコンだけを Lucide から取り寄せ、src/icons.ts をつくる。
// 使い方: npm run icons（アイコンを足した時だけ。ネットワークが要る）
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const { source, groups } = JSON.parse(readFileSync(new URL('tokens/icons.json', root), 'utf8'));

async function get(path) {
  const url = `https://unpkg.com/${source}/${path}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`取得できません（${res.status}）: ${url}`);
  return res.text();
}

const entries = await Promise.all(
  groups
    .flatMap((g) => g.icons)
    .map(async ({ name, lucide }) => {
      const svg = await get(`icons/${lucide}.svg`);
      const shapes = [
        ...svg.matchAll(/<(path|circle|rect|line|polyline|polygon|ellipse)\s([^>]*?)\s*\/>/g),
      ];
      const nodes = shapes.map(([, tag, attrs]) => [
        tag,
        Object.fromEntries(
          [...attrs.matchAll(/([a-z0-9-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]),
        ),
      ]);
      if (nodes.length === 0) throw new Error(`図形が見つかりません: ${lucide}`);
      return `  ${JSON.stringify(name)}: ${JSON.stringify(nodes)},`;
    }),
);

writeFileSync(
  new URL('src/icons.ts', root),
  `// 自動生成。直接編集せず tokens/icons.json を直して npm run icons
// 図形は Lucide（${source}）。ライセンスは src/icons.LICENSE
import type { SVGProps } from 'react';

type Shape = readonly [tag: string, attrs: SVGProps<SVGElement>];

const define = <K extends string>(icons: Record<K, readonly Shape[]>) => icons;

export const icons = define({
${entries.join('\n')}
});

export type IconName = keyof typeof icons;
`,
);
writeFileSync(new URL('src/icons.LICENSE', root), await get('LICENSE'));
console.log(`src/icons.ts に ${entries.length} 個のアイコンを書き出しました`);
