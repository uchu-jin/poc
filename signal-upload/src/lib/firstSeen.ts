import type { Article } from '../types';

// RSS のないサイトの日付のない記事を、いつ見つけたか。媒体の id → 記事の id → 日時
// 登録したときからあった記事は、いつのものかわからないので '' にしておく
type FirstSeen = Record<string, Record<string, string>>;

const KEY = 'firstSeen';
const MAX_PER_SOURCE = 200;

function read(): FirstSeen {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) || '{}');
    return typeof stored === 'object' && stored !== null ? (stored as FirstSeen) : {};
  } catch {
    return {};
  }
}

function write(value: FirstSeen) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // 保存できなければ、日付なしのまま出す
  }
}

export function stampFound(sourceId: string, articles: Article[], now = new Date()): Article[] {
  const all = read();
  const known = all[sourceId];
  const seen = { ...known };
  for (const a of articles) seen[a.id] ??= known ? now.toISOString() : '';
  write({ ...all, [sourceId]: Object.fromEntries(Object.entries(seen).slice(-MAX_PER_SOURCE)) });
  return articles.map((a) => {
    const found = seen[a.id];
    return a.date || !found ? a : { ...a, date: found, found: true };
  });
}

// 削除した媒体の記録を消す
export function forgetSources(keep: Set<string>) {
  const all = read();
  const kept = Object.entries(all).filter(([id]) => keep.has(id));
  if (kept.length < Object.keys(all).length) write(Object.fromEntries(kept));
}
