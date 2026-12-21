import { createElement } from 'react';
import { icons, type IconName } from '../icons';

interface IconProps {
  name: IconName;
  /** 並べる文字に合わせる。small: ラベル／plain: 本文・操作／large: 物の名前 */
  size?: 'small' | 'plain' | 'large';
}

/** 言葉の補助。意味は隣の文字が伝えるので、読み上げからは外す */
export function Icon({ name, size = 'plain' }: IconProps) {
  return (
    <svg className="br-icon" data-size={size} viewBox="0 0 24 24" aria-hidden="true">
      {icons[name].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}
