export const site = {
  name: 'BridgeUI',
  tagline: '設計の「なぜ」をたどる',
  description:
    '身近なサービスの画面や体験を、課題と仮説から読み解きます。答えを覚えるのではなく、判断の仕方を学ぶためのサイトです。',
  operator: 'takumi',
  operatorLinks: [
    { label: 'note', url: 'https://note.com/takumi_uchu' },
    { label: 'sorano design', url: 'https://sorano-design.com/' },
  ],
  /** 連絡先の Google フォーム */
  contactUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLScbrQh_DxkeVq4sKe2xVVpWkXrRRisMb9ggEjylKJQzRZwRsw/viewform',
};

/** Google タグマネージャーの ID（GTM- で始まる）。GA4 はこの中で設定してある。公開ページに出る値で、秘密ではない。
 *  空にすると計測せず、プライバシーポリシーも「使っていません」になる */
export const gtmId: string = 'GTM-MG52GFP7';
if (gtmId && !/^GTM-[A-Z0-9]+$/.test(gtmId)) throw new Error(`タグマネージャーの ID の形が違います：${gtmId}`);

export const themes = [
  { id: 'ai', label: 'AI' },
  { id: 'ui', label: 'UI' },
  { id: 'ux', label: 'UX' },
  { id: 'ia', label: '情報設計' },
] as const;
export type ThemeId = (typeof themes)[number]['id'];
export const themeLabel = (id: string) => themes.find((t) => t.id === id)?.label ?? id;

export const hypothesisLabel = (by: 'author' | 'official') => (by === 'official' ? '仮説（公式の説明をもとに要約）' : '仮説（筆者の考察）');

/** 下書きの記事も出すか。公開ビルドでは必ず false */
export const isPreview = import.meta.env.DEV || import.meta.env.PUBLIC_PREVIEW === '1';

const dateFormat = new Intl.DateTimeFormat('ja-JP', {
  dateStyle: 'long',
  timeZone: 'Asia/Tokyo',
});
const dateTimeFormat = new Intl.DateTimeFormat('ja-JP', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Asia/Tokyo',
});
export const formatDate = (date: Date) => dateFormat.format(date);
export const formatDateTime = (date: Date) => dateTimeFormat.format(date);
