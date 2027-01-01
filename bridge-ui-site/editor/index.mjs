// npm run dev の時だけ、/edit/ に記事の編集画面を出す。ビルドには何も入らない。
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { readTexts, writeTexts } from './text.mjs';

const root = new URL('../', import.meta.url);
const folders = [['drafts/', 'articles'], ['src/content/articles/', 'articles'], ['drafts/patterns/', 'patterns'], ['src/content/patterns/', 'patterns']];
const hash = (text) => createHash('sha256').update(text).digest('hex');

async function listArticles() {
  const all = [];
  for (const [folder, section] of folders) {
    const names = await readdir(new URL(folder, root)).catch(() => []);
    for (const slug of names) {
      const file = new URL(`${folder}${slug}/index.mdx`, root);
      if (!existsSync(file)) continue;
      all.push({ slug, file, path: `/${section}/${slug}/`, title: readTexts(await readFile(file, 'utf8')).find((t) => t.label === '題')?.value ?? slug });
    }
  }
  return all;
}

const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());

async function save({ slug, file }, body) {
  const source = await readFile(file, 'utf8');
  // 画面を開いた後にファイルが変わっていたら、上書きしない
  if (hash(source) !== body.hash) return [409, { message: 'この記事は、開いた後に別の場所で変更されています。' }];
  const result = writeTexts(source, body.values ?? {});
  if (result.errors.length) return [422, { errors: result.errors }];
  if (result.source !== source) {
    // その日の最初の保存の前に、元の文を控えておく
    const backup = new URL(`drafts/_backup/edits/${slug}-${today()}.mdx`, root);
    await mkdir(new URL('./', backup), { recursive: true });
    if (!existsSync(backup)) await copyFile(file, backup);
    await writeFile(file, result.source);
  }
  return [200, { hash: hash(result.source), texts: readTexts(result.source) }];
}

async function readJson(req) {
  let text = '';
  for await (const chunk of req.setEncoding('utf8')) {
    text += chunk;
    if (text.length > 1e6) throw new Error('too large');
  }
  return JSON.parse(text);
}

async function handle(req, res) {
  const send = (status, body, type = 'application/json') => {
    res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' });
    res.end(type === 'application/json' ? JSON.stringify(body) : body);
  };
  // このパソコンの画面からだけ受け付ける。ほかのサイトからの読み書きは断る
  const host = req.headers.host ?? '';
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return send(403, { message: 'このパソコンからだけ使えます。' });

  const url = new URL(req.originalUrl ?? req.url, `http://${host}`);
  if (url.pathname !== '/edit/api/') return send(200, await readFile(new URL('./page.html', import.meta.url), 'utf8'), 'text/html');

  const articles = await listArticles();
  const slug = url.searchParams.get('article');
  if (!slug) return send(200, articles.map(({ slug, title, path }) => ({ slug, title, path })));
  const article = articles.find((a) => a.slug === slug);
  if (!article) return send(404, { message: '記事が見つかりません。' });

  if (req.method === 'POST') {
    if (req.headers.origin !== `http://${host}` || !req.headers['content-type']?.startsWith('application/json')) {
      return send(403, { message: '編集画面からだけ保存できます。' });
    }
    return send(...(await save(article, await readJson(req))));
  }
  const source = await readFile(article.file, 'utf8');
  return send(200, { hash: hash(source), texts: readTexts(source) });
}

export default function editor() {
  return {
    name: 'article-editor',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use((req, res, next) => {
          if (!/^\/edit(\/|\?|$)/.test(req.url ?? '')) return next();
          handle(req, res).catch(next);
        });
      },
    },
  };
}
