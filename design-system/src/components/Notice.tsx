import type { ReactNode } from 'react';
import type { IconName } from '../icons';
import { Icon } from './Icon';

interface NoticeProps {
  /** trouble: 止まっている／caution: 判断が要る／record: 知っておくとよい */
  tone: 'trouble' | 'caution' | 'record';
  /** 何が起きたか */
  happened: string;
  /** データはどうなっているか。失敗の時は「何が無事か」を書く */
  now?: string;
  /** 次にできること（Action） */
  next?: ReactNode;
}

const marks: Record<NoticeProps['tone'], IconName> = {
  trouble: 'trouble',
  caution: 'caution',
  record: 'info',
};

/** 画面の流れの外で起きたことを伝える。起きたこと → いまの状態 → 次の一手 */
export function Notice({ tone, happened, now, next }: NoticeProps) {
  return (
    <div className="br-notice" data-tone={tone} role={tone === 'trouble' ? 'alert' : 'status'}>
      <span className="br-notice-mark">
        <Icon name={marks[tone]} />
      </span>
      <p className="br-notice-happened">{happened}</p>
      {now && <p>{now}</p>}
      {next}
    </div>
  );
}
