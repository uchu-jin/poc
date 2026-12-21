import type { IconName } from '../icons';
import { Icon } from './Icon';

export interface ServiceItem {
  id: string;
  icon: IconName;
  name: string;
  /** 何を、どこまでしてもらえるか */
  text: string;
}

/** 頼めることの一覧。黒い円のしるし → 名前 → 説明 */
export function Services({
  items,
  headingLevel = 3,
}: {
  items: ServiceItem[];
  headingLevel?: 2 | 3 | 4;
}) {
  const Tag = `h${headingLevel}` as const;
  return (
    <ul className="br-services">
      {items.map((s) => (
        <li key={s.id}>
          <span className="br-service-mark">
            <Icon name={s.icon} size="large" />
          </span>
          <Tag className="br-heading" data-align="center" data-size="item">
            {s.name}
          </Tag>
          <p>{s.text}</p>
        </li>
      ))}
    </ul>
  );
}
