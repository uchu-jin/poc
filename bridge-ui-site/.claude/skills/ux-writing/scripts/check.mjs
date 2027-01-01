#!/usr/bin/env node
// 記事の本文から、AIらしい言い回しと、記事どうしの繰り返しを探す。
// 使い方: node .claude/skills/ux-writing/scripts/check.mjs [スラッグ…]   見つけても失敗にはしない。読んで判断するための道具
import { existsSync, readFileSync, readdirSync } from 'node:fs';
const root = new URL('../../../../', import.meta.url);
const dirs = ['src/content/articles/', 'src/content/patterns/', 'drafts/', 'drafts/patterns/'].map((d) => new URL(d, root));
const files = dirs.flatMap((d) => (existsSync(d) ? readdirSync(d) : []).map((s) => [s, new URL(`${s}/index.mdx`, d)])).filter(([, f]) => existsSync(f));
const only = process.argv.slice(2);

// [名前, 形, 1本あたりの目安]
const rules = [
  ['進め方の説明', /もう1つは、|ここで、はじめに|後の節で|次の3つ|見ていきます/g, 0],
  ['評価で締める', /だと読めます|と読めます|が要だ|の要だ|姿勢が/g, 0],
  ['決まり文句', /寄り添|紐解|シームレス|最大化|重要なのは|大切なのは|過言では|まさに|ほかなりません|いかがでした|本記事|さまざまな|において/g, 0],
  ['似ているようで', /似ているようで|反対のことをしているようで/g, 0],
  ['かもしれない', /かもしれま?せ?ん?/g, 4],
  ['問いかけ', /(でしょうか|のか|ないか|ませんか|どうなるか)。|？(?!」)/g, 0],
  ['文の頭の言葉の後の読点', /(?:^|(?<=。))(でも|ただ|そこで|では|それでも|また|さらに|ところが|しかし)、/gm, 0],
  ['架空の人と書いている', /架空の(人|利用者)/g, 0],
  ['ではなく', /ではなく/g, 5],
  ['段落頭の逆接', /^(ただ|でも|それでも|一方で|ところが|しかし)、?/gm, 5],
  ['私は〜考え', /私は[^。]*考えて/g, 2],
];
// 公式の説明、図、表は対象から外す
const plain = (s) => s.replace(/<Official[\s\S]*?<\/Official>/g, '').replace(/<Wire[\s\S]*?<\/Wire>/g, '').replace(/<(Persona|MentalModel)\n[\s\S]*?\n\/>/g, '').replace(/^import .*$/gm, '');
const seen = new Map();
for (const [slug, file] of files) {
  const src = readFileSync(file, 'utf8');
  const body = plain(src.slice(src.indexOf('\n---\n', 4) + 5));
  for (const s of new Set(body.split(/(?<=。)|\n/).map((x) => x.trim()).filter((x) => x.length >= 14))) seen.set(s, [...(seen.get(s) ?? []), slug]);
  if (only.length && !only.includes(slug)) continue;
  console.log(`\n■ ${slug}`);
  for (const [name, re, max] of rules) {
    const hits = [...body.matchAll(re)];
    if (hits.length <= max) continue;
    console.log(`  ${name}：${hits.length}（目安${max}）`);
    for (const h of hits.slice(0, 6)) console.log(`    …${body.slice(Math.max(0, h.index - 18), h.index + h[0].length + 8).replace(/\n/g, ' ')}`);
  }
  const q = [...src.matchAll(/^## .*(か|なぜ.*)$/gm)].length;
  if (q > 0) console.log(`  疑問の形の見出し：${q}（目安0）`);
  // 「」の中は、画面の言葉の引用なので数えない
  const many = body.split(/(?<=。)|\n/).map((x) => x.trim()).filter((x) => x.endsWith('。') && (x.replace(/「[^」]*」/g, '').match(/、/g) ?? []).length >= 3);
  if (many.length > 2) { console.log(`  読点が3つ以上の文：${many.length}（目安2）`); for (const s of many.slice(0, 6)) console.log(`    ${s}`); }
}
// 説明文と本文の終わり方は、並べて読むと型の繰り返しに気づきやすい
console.log('\n■ 説明文の最後の文と、本文の最後の文（同じ終わり方が続いていないか）');
for (const [slug, file] of files) {
  const src = readFileSync(file, 'utf8');
  const last = (s) => s.trim().split(/(?<=。)/).filter((x) => x.trim()).at(-1)?.trim();
  console.log(`  ${slug}\n    説明文：${last(src.match(/^description: (.*)$/m)?.[1] ?? '')}\n    本文：${last(plain(src.slice(src.indexOf('\n---\n', 4) + 5)))}`);
}
console.log('\n■ 2本以上の記事にある同じ文');
for (const [s, list] of seen) if (list.length > 1) console.log(`  ${list.length}本：${s}`);
