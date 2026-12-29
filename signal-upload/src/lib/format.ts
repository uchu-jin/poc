export function timeAgo(iso: string | null) {
  if (!iso) return '';
  const sec = (Date.now() - new Date(iso).getTime()) / 1000;
  if (sec < 60) return 'たった今';
  if (sec < 3600) return `${Math.floor(sec / 60)}分前`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}時間前`;
  if (sec < 604800) return `${Math.floor(sec / 86400)}日前`;
  return new Date(iso).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// 日付の書かれていない記事は、見つけた日時だとわかるように出す
export function foundAgo(iso: string) {
  const ago = timeAgo(iso);
  return ago === 'たった今' ? `${ago}発見` : `${ago}に発見`;
}

export function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
