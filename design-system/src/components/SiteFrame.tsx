import { useId, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

export interface PageLink {
  label: string;
  href: string;
  /** いま開いているページ */
  current?: boolean;
}

interface SiteFrameProps {
  /** サイトの名前。ロゴを出す時も、読み上げのために必ず書く */
  name: string;
  logo?: ReactNode;
  /** 名前を押した時の行き先 */
  home?: string;
  pages: PageLink[];
}

function SiteName({ name, logo, home = '/' }: Omit<SiteFrameProps, 'pages'>) {
  return (
    <a className="br-site-name" href={home} aria-label={name}>
      {logo ?? name}
    </a>
  );
}

function PageLinks({ pages }: { pages: PageLink[] }) {
  return (
    <ul>
      {pages.map((p) => (
        <li key={p.href}>
          <a href={p.href} aria-current={p.current ? 'page' : undefined}>
            {p.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** 上の案内。狭い所では、押すと開くメニューになる */
export function SiteHeader({ pages, ...site }: SiteFrameProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <header className="br-site-header" data-open={open || undefined}>
      <div className="br-site-header-inner">
        <SiteName {...site} />
        <button
          type="button"
          className="br-site-menu"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} size="large" />
          {open ? '閉じる' : 'メニュー'}
        </button>
        <nav id={id} aria-label="ページ" onClick={() => setOpen(false)}>
          <PageLinks pages={pages} />
        </nav>
      </div>
    </header>
  );
}

/** 下の案内。黒い面で、ページの終わりを伝える */
export function SiteFooter({
  pages,
  children,
  ...site
}: SiteFrameProps & { children?: ReactNode }) {
  return (
    <footer className="br-site-footer">
      <SiteName {...site} />
      <nav aria-label="ページ（下）">
        <PageLinks pages={pages} />
      </nav>
      {children && <p className="br-site-note">{children}</p>}
    </footer>
  );
}
