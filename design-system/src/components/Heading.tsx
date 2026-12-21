interface HeadingProps {
  /** ここから何の話か */
  children: string;
  /** 見出しの段。1〜2 は大きい見出し、3 は項目の見出し */
  level?: 1 | 2 | 3;
  /** 読ませるページは center、道具の画面は start */
  align?: 'center' | 'start';
  id?: string;
}

/** 見出し。下の短い線は、人の側（マゼンタ）から記録の側（青）へ架ける橋 */
export function Heading({ children, level = 2, align = 'center', id }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      id={id}
      className="br-heading"
      data-align={align}
      data-size={level === 3 ? 'item' : 'page'}
    >
      {children}
    </Tag>
  );
}
