// RSS のないサイトのページから記事へのリンクを読み取り、RSS の形にする。
// Worker と vite.config.ts が使う。public/api/_page.php も同じ決まりにそろえる

const MAX_HTML = 1024 * 1024;
const MAX_ITEMS = 30;
const MIN_ITEMS = 3;

// 画面側（src/lib/parseFeed.ts の isPageFeed）が、本物の RSS と見分けるための印
const GENERATOR = 'signal-page';

type Item = {
  link: string;
  path: string;
  title: string;
  rank: number;
  summary: string;
  image: string;
  inside: string;
  before: string;
  after: string;
};

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';
const DATE = new RegExp(
  [
    '\\b(20\\d\\d)\\s?[-./年]\\s?(\\d{1,2})\\s?[-./月]\\s?(\\d{1,2})(?!\\d)',
    `\\b${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)\\b`,
    `\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${MONTH},?\\s+(20\\d\\d)\\b`,
  ].join('|'),
  'gi',
);

// 一覧・会員・会社案内など、記事ではないページ
const NOT_ARTICLE =
  /\/(?:tags?|categor(?:y|ies)|authors?|page)(?:\/[^/]+)?\/?$|\/(?:log-?in|sign-?in|sign-?up|register|search|privacy[^/]*|terms[^/]*|contact[^/]*|about[^/]*|careers?|cart|account|feed|rss)\/?$|\.(?:jpe?g|png|gif|webp|svg|pdf|zip|xml|mp4)$/i;
const NOT_TITLE =
  /^(?:続きを読む|もっと(?:見る|読む)|詳しく(?:見る|はこちら)?|詳細(?:を見る)?|一覧(?:を見る|へ)?|read (?:more|article|the .*)|learn more|view (?:more|all|.*project)|see (?:more|all)|more)\W*$/i;

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const decodeUrl = (s: string) =>
  s
    .trim()
    .replace(/&amp;|&#0?38;|&#x26;/gi, '&')
    .replace(/&quot;/g, '"');

// 文字参照（&amp; など）は残す。画面側が RSS の本文と同じように HTML として読むため
const textOf = (html: string) =>
  html
    .replace(/<\/?(?:wbr|b|i|em|strong|mark)\b[^>]*>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const lengthOf = (text: string) => text.replace(/&#?\w+;/g, 'x').length;

function attr(tag: string, name: string) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i'));
  return m?.[1] ?? m?.[2] ?? m?.[3] ?? '';
}

function toIso(year: string, month: number, day: string, now: number) {
  const time = Date.UTC(Number(year), month - 1, Number(day));
  const date = new Date(time);
  // 2月31日などのありえない日付と、イベントの開催日などの先の日付は使わない
  if (date.getUTCMonth() !== month - 1 || time > now + 86_400_000) return '';
  return date.toISOString().slice(0, 10);
}

function findDate(html: string, now: number, last = false) {
  const times = html.match(/<time\b[^>]*>/gi) ?? [];
  const datetime = attr((last ? times.at(-1) : times[0]) ?? '', 'datetime').trim();
  if (/^20\d\d-\d\d-\d\dT[\d:.]+(?:Z|[+-]\d\d:?\d\d)$/i.test(datetime)) {
    const time = Date.parse(datetime);
    if (time <= now + 86_400_000) return new Date(time).toISOString();
  }
  const found = [...`${datetime} ${textOf(html)}`.matchAll(DATE)]
    .map((m) => {
      if (m[1]) return toIso(m[1], Number(m[2]), m[3]!, now);
      if (m[4]) return toIso(m[6]!, MONTHS.indexOf(m[4].toLowerCase()) + 1, m[5]!, now);
      return toIso(m[9]!, MONTHS.indexOf(m[8]!.toLowerCase()) + 1, m[7]!, now);
    })
    .filter(Boolean);
  return (last ? found.at(-1) : found[0]) ?? '';
}

function dateInPath(path: string, now: number) {
  const m = path.match(/\/(20\d\d)[/-](\d\d)[/-](\d\d)(?!\d)/);
  return m ? toIso(m[1]!, Number(m[2]), m[3]!, now) : '';
}

const HEADING = /<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i;
const TITLE_CLASS =
  /<(p|div|span|dd|dt)\b[^>]*\bclass=["'][^"']*(?:title|ttl|headline|heading)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/i;

const BLOCK = /<\/?(?:p|div|li|ul|dl|dt|dd|br|header|section|figure|figcaption|time)\b[^>]*>/i;
const SEP = '[\\s·・|/–—-]*';
const EDGE_DATE = new RegExp(
  `^${SEP}(?:${DATE.source})${SEP}|${SEP}(?:${DATE.source})${SEP}$|^[·・|]\\s*`,
  'gi',
);

// リンクの中に日付・分類・題名・説明が並んでいるときは、題名らしい長さの最初のものを選ぶ
function mainText(inner: string) {
  const pieces = inner
    .split(BLOCK)
    .map((html) => textOf(html).replace(EDGE_DATE, '').trim())
    .filter((text) => text && !NOT_TITLE.test(text));
  const isLong = (text: string) => lengthOf(text) >= (/[ぁ-んァ-ヶ一-龠]/.test(text) ? 8 : 12);
  return pieces.find(isLong) ?? pieces.sort((a, b) => b.length - a.length)[0] ?? '';
}

// 見出し(3) → クラス名が title などの要素(2) → リンクの文字(1) → 画像の説明など(0) の順に信用する
function findTitle(tag: string, inner: string, before: string): [string, number] {
  const heading = textOf(inner.match(HEADING)?.[1] ?? '');
  if (heading) return [heading, 3];
  const text = mainText(inner);
  if (text && /<h[1-6]\b[^>]*>(?:\s|<[a-z][^>]*>)*$/i.test(before.slice(-400))) return [text, 3];
  const titled = textOf(inner.match(TITLE_CLASS)?.[2] ?? '');
  if (titled) return [titled, 2];
  if (text) return [text, 1];
  const img = inner.match(/<img\b[^>]*>/i)?.[0] ?? '';
  return [textOf(attr(tag, 'aria-label') || attr(tag, 'title') || attr(img, 'alt')), 0];
}

function findSummary(inner: string, title: string) {
  const texts = [...inner.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => textOf(m[1]!));
  return texts.find((t) => t !== title && lengthOf(t) >= 30) ?? '';
}

function findImage(inner: string, base: string) {
  for (const tag of inner.match(/<img\b[^>]*>/gi) ?? []) {
    for (const name of ['data-src', 'data-lazy-src', 'src', 'srcset']) {
      const src = decodeUrl(attr(tag, name)).split(/\s/)[0];
      if (!src || /^(?:data|blob):/i.test(src)) continue;
      try {
        return new URL(src, base).href;
      } catch {
        // 読めない URL は飛ばす
      }
    }
  }
  return '';
}

const bareHost = (host: string) => host.toLowerCase().replace(/^www\./, '');

function sameSite(a: string, b: string) {
  const [x, y] = [bareHost(a), bareHost(b)];
  return x === y || x.endsWith(`.${y}`) || y.endsWith(`.${x}`);
}

const pathKey = (url: URL) => bareHost(url.hostname) + url.pathname.replace(/\/+$/, '');

function collectItems(html: string, base: URL, now: number) {
  const items = new Map<string, Item>();
  // <a で区切り、リンクの中身と、次のリンクまでの間（日付がよく書かれる）に分ける
  const chunks = html.split(/<a(?=\s)/i);
  let before = chunks[0] ?? '';
  for (const chunk of chunks.slice(1)) {
    const tag = chunk.match(/^(?:[^>"']|"[^"]*"|'[^']*')*>/)?.[0] ?? '';
    const close = chunk.search(/<\/a\s*>/i);
    const gapBefore = before;
    const gapAfter = close === -1 ? '' : chunk.slice(close);
    // 分類などの記事でないリンクは、日付と記事の間にあってもないものとして読む
    before = (gapBefore + gapAfter).slice(-1500);
    if (!tag || close < tag.length) continue;

    let url: URL;
    try {
      url = new URL(decodeUrl(attr(` ${tag}`, 'href')), base);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(url.protocol) || !sameSite(url.hostname, base.hostname)) continue;
    url.hash = '';
    const query = url.search && !/^\?(?:utm_|ref=)/i.test(url.search) ? url.search : '';
    const key = pathKey(url) + query;
    if (key === pathKey(base) + base.search) continue;
    if (url.pathname === '/' && !query) continue;
    if (NOT_ARTICLE.test(url.pathname)) continue;

    const inner = chunk.slice(tag.length, close);
    const [title, rank] = findTitle(tag, inner, gapBefore);
    if (isCategory(url.pathname, title)) continue;
    before = gapAfter;

    const item: Item = items.get(key) ?? {
      link: url.href,
      path: url.pathname,
      title: '',
      rank: -1,
      summary: '',
      image: '',
      inside: '',
      before: findDate(gapBefore.slice(-1500), now, true),
      after: '',
    };
    if (rank > item.rank && lengthOf(title) >= 4 && !NOT_TITLE.test(title)) {
      item.title = title;
      item.rank = rank;
    }
    item.summary ||= rank >= 1 ? findSummary(inner, title) : '';
    item.image ||= findImage(inner, base.href);
    item.inside ||= findDate(inner, now);
    item.after = findDate(gapAfter.slice(0, 1500), now) || item.after;
    items.set(key, item);
  }
  return [...items.values()].filter((i) => i.title);
}

// /news/policy に「Policy」と書いたリンクは、記事ではなく分類の一覧とみなす
const isCategory = (path: string, title: string) =>
  /^[\w-]+$/.test(title) &&
  path.toLowerCase().replace(/\/+$/, '').endsWith(`/${title.toLowerCase()}`);

const parentPath = (path: string) => path.replace(/\/+$/, '').replace(/[^/]*$/, '');

export function extractArticles(html: string, pageUrl: string, now = Date.now()) {
  const base = new URL(pageUrl);
  const body = html
    .slice(0, MAX_HTML)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|svg|nav|footer|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, ' ');
  let items = collectItems(body, base, now);

  // /news/ のような一覧ページなら、その下のページと、日付のある見出しだけを記事とみなす
  const dir = base.pathname.replace(/\/?(?:index\.\w+)?$/, '/');
  const under = items.filter((i) => i.path.startsWith(dir));
  if (dir !== '/' && under.length >= MIN_ITEMS)
    items = items.filter((i) => under.includes(i) || (i.rank >= 2 && (i.before || i.after)));

  // 日付はリンクの前に書くサイトと後に書くサイトがあるので、多く見つかるほうを使う
  const count = (key: 'before' | 'after') => items.filter((i) => i[key]).length;
  const side = count('before') > count('after') ? 'before' : 'after';
  const dated = items.map((i) => ({
    ...i,
    date: i.inside || dateInPath(i.path, now) || i[side],
  }));

  // 見出しか日付のあるリンクを記事とみなす。少なければ、同じ階層に3つ以上並ぶリンクで補う
  const strong = dated.filter((i) => i.rank >= 2 || i.date);
  if (strong.length >= MIN_ITEMS) return strong.slice(0, MAX_ITEMS);
  const siblings = new Map<string, number>();
  const long = dated.filter((i) => lengthOf(i.title) >= 8);
  for (const i of long)
    siblings.set(parentPath(i.path), (siblings.get(parentPath(i.path)) ?? 0) + 1);
  return long
    .filter((i) => parentPath(i.path) !== '/' && siblings.get(parentPath(i.path))! >= MIN_ITEMS)
    .slice(0, MAX_ITEMS);
}

// 記事が読み取れなければ null
export function pageToFeed(html: string, pageUrl: string, now = Date.now()): string | null {
  const items = extractArticles(html, pageUrl, now);
  if (items.length === 0) return null;
  const siteName = (html.match(/<meta\b[^>]*>/gi) ?? []).find(
    (tag) => attr(tag, 'property').toLowerCase() === 'og:site_name',
  );
  const title =
    (siteName && attr(siteName, 'content')) ||
    textOf(html.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1] ?? '');
  const entries = items.map((i) =>
    [
      '<item>',
      `<title>${escapeXml(i.title)}</title>`,
      `<link>${escapeXml(i.link)}</link>`,
      i.date && `<pubDate>${i.date}</pubDate>`,
      i.summary && `<description>${escapeXml(i.summary)}</description>`,
      i.image && `<enclosure type="image/*" url="${escapeXml(i.image)}"/>`,
      '</item>',
    ]
      .filter(Boolean)
      .join(''),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${escapeXml(title)}</title><link>${escapeXml(pageUrl)}</link><generator>${GENERATOR}</generator>\n${entries.join('\n')}\n</channel></rss>\n`;
}
