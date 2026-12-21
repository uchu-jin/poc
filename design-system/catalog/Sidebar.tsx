import { useEffect, useState } from 'react';
import { Action } from '../src';
import { pageSpans } from './pageSpans';
import { spans } from './spans';

const tokenPages = [
  ['color', 'カラー'],
  ['type', 'タイポグラフィ'],
  ['space', '余白'],
  ['line', '線と形'],
  ['motion', '動きと重なり'],
  ['icon', 'アイコン'],
] as const;

const themes = [
  { value: 'auto', label: '自動' },
  { value: 'light', label: '明るい' },
  { value: 'dark', label: '暗い' },
];

export function Sidebar() {
  const [theme, setTheme] = useState('auto');
  const [open, setOpen] = useState(false);
  const current = useCurrentSection();

  const changeTheme = (next: string) => {
    setTheme(next);
    if (next === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
  };

  const link = (id: string, label: string, role?: string) => (
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={current === id ? 'location' : undefined}
        onClick={() => setOpen(false)}
      >
        {label}
        {role && <span>{role}</span>}
      </a>
    </li>
  );

  return (
    <header className="cat-side" data-open={open || undefined}>
      <div className="cat-side-head">
        <a href="#top" className="cat-logo">
          Bridge UI
        </a>
        <div className="cat-side-menu">
          <Action weight="quiet" icon={open ? 'close' : 'menu'} onAct={() => setOpen(!open)}>
            {open ? '閉じる' : '目次'}
          </Action>
        </div>
      </div>
      <nav aria-label="目次">
        <h2>デザイントークン</h2>
        <ul>{tokenPages.map(([id, label]) => link(id, label))}</ul>
        <h2>コンポーネント</h2>
        <ul>
          {link('components', '部品の考え方')}
          {spans.map((s) => link(s.id, s.name, s.role))}
        </ul>
        <h2>ページの部品</h2>
        <ul>{pageSpans.map((s) => link(s.id, s.name, s.role))}</ul>
      </nav>
      <label className="cat-theme">
        <span>配色</span>
        <select className="br-input" value={theme} onChange={(e) => changeTheme(e.target.value)}>
          {themes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}

/** いま読んでいる節の id。画面の上から1割〜2割の帯に入った節を「いまいる所」とする */
function useCurrentSection() {
  const [current, setCurrent] = useState('color');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const inside = entries.find((e) => e.isIntersecting);
        if (inside) setCurrent(inside.target.id);
      },
      { rootMargin: '-10% 0px -80% 0px' },
    );
    document.querySelectorAll('[data-spy]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return current;
}
