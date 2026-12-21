import { useEffect, useState } from 'react';
import { Icon } from './Icon';

/** 先頭へ戻る。読み進めた時だけ右下に出る。文字のない操作はこれだけ */
export function PageTop({ href = '#top', after = 600 }: { href?: string; after?: number }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(window.scrollY > after);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [after]);
  return (
    <a className="br-page-top" href={href} aria-label="ページの先頭へ" hidden={!shown}>
      <Icon name="up" size="large" />
    </a>
  );
}
