// 下書きを公開用のフォルダへ移す。公開用のビルドが通らなければ、元に戻す。
// 使い方: npm run publish:article -- <スラッグ>
// 画面パターンは、npm run publish:article -- patterns/<スラッグ>
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

const stop = (message) => {
  console.error(message);
  process.exit(1);
};
const [, section = 'articles', slug] = (process.argv[2] ?? '').match(/^(?:(patterns)\/)?(.*)$/);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) stop('公開する記事のスラッグを指定してください。例: npm run publish:article -- my-article');

const from = section === 'patterns' ? `drafts/patterns/${slug}` : `drafts/${slug}`;
const to = `src/content/${section}/${slug}`;
if (!existsSync(`${from}/index.mdx`)) stop(`下書きがありません: ${from}/index.mdx`);
if (existsSync(to)) stop(`同じ名前の記事がすでに公開用にあります: ${to}`);

const original = readFileSync(`${from}/index.mdx`, 'utf8');
const service = original.match(/^service:\s*["']?([\w-]+)/m)?.[1];
// 公開日時を「いま」にする（日本時間）
const now = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 19) + '+09:00';
const updated = original.replace(/^publishedAt:.*$/m, `publishedAt: ${now}`);

const moves = [[from, to]];
const serviceDraft = `drafts/services/${service}.json`;
const serviceLive = `src/content/services/${service}.json`;
if (existsSync(serviceDraft) && !existsSync(serviceLive)) moves.push([serviceDraft, serviceLive]);

writeFileSync(`${from}/index.mdx`, updated);
mkdirSync(`src/content/${section}`, { recursive: true });
for (const [a, b] of moves) renameSync(a, b);

const build = spawnSync('npm', ['run', 'build'], { encoding: 'utf8' });
if (build.status !== 0 || !existsSync(`dist/${section}/${slug}/index.html`)) {
  for (const [a, b] of moves.toReversed()) renameSync(b, a);
  writeFileSync(`${from}/index.mdx`, original);
  stop(`${build.stdout}\n${build.stderr}\nビルドが通らなかったので、下書きに戻しました。`);
}
console.log(`公開用に移しました: ${to}\nまだ外には出ていません。コミットしてサイトを公開すると、誰でも読めるようになります。`);
