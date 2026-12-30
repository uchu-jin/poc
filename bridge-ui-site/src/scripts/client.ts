import { matches, paginate, type Entry, type Filters } from '../lib/filter';

const all = <T extends HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];
const one = <T extends HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector);

const toEntry = (el: HTMLElement): Entry => ({
  category: el.dataset.category ?? '',
  tags: (el.dataset.tags ?? '').split(' ').filter(Boolean),
  text: el.dataset.text ?? '',
});

// ---- 狭い画面のメニュー。押すと開き、もう一度押すか Esc で閉じる ----
const head = one('[data-site-head]')!;
const menu = one('.br-site-menu', head)!;
const openMenu = (open: boolean) => {
  head.toggleAttribute('data-open', open);
  menu.setAttribute('aria-expanded', String(open));
};
menu.addEventListener('click', () => openMenu(!head.hasAttribute('data-open')));
head.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !head.hasAttribute('data-open')) return;
  openMenu(false);
  menu.focus();
});
// 「戻る」で戻ってきた時に、開いたまま残さない
addEventListener('pageshow', (event) => {
  if (event.persisted) openMenu(false);
});

// ---- 一覧（検索・絞り込み・ページ送り）。状態は URL に持つ ----
const list = one('[data-list]');
if (list) {
  const perPage = Number(list.dataset.perPage);
  const items = all('.item', list).map((el) => ({ el, entry: toEntry(el) }));
  const input = one<HTMLInputElement>('#q', list); // 記事が少ない間は無い
  const choices = all<HTMLInputElement>('[data-filters] .br-choice input', list);
  const pager = one('[data-pager]', list)!;
  const prev = one('[data-prev]', list)!;
  const next = one('[data-next]', list)!;

  /** 押せない時は、理由も一緒に出す */
  const block = (button: HTMLElement, blocked: boolean) => {
    button.setAttribute('aria-disabled', String(blocked));
    document.getElementById(button.getAttribute('aria-describedby') ?? '')!.hidden = !blocked;
  };

  const params = () => new URLSearchParams(location.search);
  const filters = (p: URLSearchParams): Filters => ({
    q: input ? (p.get('q') ?? '') : '',
    category: p.get('category') ?? '',
    tag: p.get('tag') ?? '',
  });

  const paint = () => {
    const p = params();
    const f = filters(p);
    const hits = items.filter(({ entry }) => matches(entry, f));
    const { page, pages, start, end } = paginate(hits.length, perPage, Number(p.get('page') ?? 1));
    const visible = new Set(hits.slice(start, end).map(({ el }) => el));
    for (const { el } of items) el.hidden = !visible.has(el);

    if (input && input.value !== f.q && document.activeElement !== input) input.value = f.q;
    for (const el of choices) el.checked = (p.get(el.name) ?? '') === el.value;

    one('[data-count]', list)!.textContent =
      pages > 1 ? `${hits.length}件中 ${start + 1}〜${Math.min(end, hits.length)}件` : `${hits.length}件`;
    pager.hidden = pages <= 1;
    one('[data-page-label]', list)!.textContent = `${page} / ${pages}ページ`;
    block(prev, page <= 1);
    block(next, page >= pages);
    pager.dataset.page = String(page);

    one('[data-empty]', list)!.hidden = hits.length > 0;
    one('[data-reset]', list)!.hidden = items.length === 0;
    one('[data-empty-text]', list)!.textContent =
      items.length === 0
        ? '記事はまだありません。'
        : '条件に合う記事がありません。';
  };

  const go = (change: Record<string, string>, push = true) => {
    const p = params();
    for (const [key, value] of Object.entries({ page: '', ...change }))
      if (value) p.set(key, value);
      else p.delete(key);
    const query = p.toString();
    history[push ? 'pushState' : 'replaceState'](null, '', query ? `?${query}` : location.pathname);
    paint();
  };

  one('[data-filters]', list)!.addEventListener('submit', (event) => event.preventDefault());
  input?.addEventListener('input', () => go({ q: input.value.trim() }, false));
  for (const el of choices)
    el.addEventListener('change', () => go({ [el.name]: el.checked ? el.value : '' }));
  const turn = (button: HTMLElement, by: number) =>
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      go({ page: String(Number(pager.dataset.page) + by) });
      list.scrollIntoView();
    });
  turn(prev, -1);
  turn(next, 1);
  one('[data-reset]', list)!.addEventListener('click', () => {
    if (input) input.value = '';
    go({ q: '', category: '', tag: '' });
  });
  addEventListener('popstate', () => {
    if (input) input.value = params().get('q') ?? '';
    paint();
  });
  addEventListener('pageshow', paint);
  paint();
}

// ---- 記事の目次。いま読んでいる章に印を付ける ----
const toc = one('[data-toc]');
if (toc) {
  const links = all<HTMLAnchorElement>('a', toc);
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))!);
  const mark = () => {
    // 見出しが画面の上から4分の1を過ぎたら、その章に入ったとみなす
    const current = heads.findLastIndex((h) => h.getBoundingClientRect().top <= innerHeight / 4);
    links.forEach((a, i) => {
      if (i === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  mark();
}
