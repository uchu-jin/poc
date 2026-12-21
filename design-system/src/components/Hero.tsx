import type { ReactNode } from 'react';

interface HeroProps {
  /** 何の場所か。ロゴを出す時も、読み上げのために必ず書く */
  name: string;
  /** 白い絵柄のロゴ。渡すと name の文字の代わりに出る */
  logo?: ReactNode;
  /** 誰に何をする所か。1〜2文 */
  children: string;
  headingLevel?: 1 | 2;
}

/** ページの最初の面。ここが何の場所かを、名前と1文で伝える。1ページに1つ */
export function Hero({ name, logo, children, headingLevel = 1 }: HeroProps) {
  const Tag = `h${headingLevel}` as const;
  return (
    <div className="br-hero">
      <div className="br-hero-inner">
        <Tag className="br-hero-name">
          {logo ? (
            <>
              <span className="br-hero-logo" aria-hidden="true">
                {logo}
              </span>
              <span className="br-sr">{name}</span>
            </>
          ) : (
            name
          )}
        </Tag>
        <p className="br-hero-lead">{children}</p>
      </div>
    </div>
  );
}
