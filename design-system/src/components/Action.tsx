import { useId, useRef, useState } from 'react';
import { Icon } from './Icon';
import type { IconName } from '../icons';

interface ActionBase {
  /** 何が起きるかを動詞で書く（「保存する」「返却する」） */
  children: string;
  onAct: () => void | Promise<void>;
  /** main は1つの文脈に1つまで */
  weight?: 'main' | 'plain' | 'quiet';
  /** 言葉の補助。アイコンだけの操作は作れない */
  icon?: IconName;
  /** 押せない時は、理由を必ず渡す。理由なしで押せなくすることはできない */
  blockedBy?: string | undefined;
}

type ActionProps = ActionBase &
  (
    | { effect?: 'reversible' }
    | {
        effect: 'irreversible';
        /** 実行すると何が失われるか。確認画面に出す */
        consequence: string;
      }
  );

/** 操作ひとつ。元に戻せない操作は、失うものを見せてから実行する */
export function Action(props: ActionProps) {
  const { children, onAct, weight = 'plain', icon, blockedBy } = props;
  const irreversible = props.effect === 'irreversible';
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  const run = async () => {
    setBusy(true);
    try {
      await onAct();
    } finally {
      setBusy(false);
    }
  };

  const press = () => {
    if (busy || blockedBy) return;
    if (irreversible) dialog.current?.showModal();
    else void run();
  };

  return (
    <span className="br-action-wrap">
      <button
        type="button"
        className="br-action"
        data-weight={weight}
        data-effect={props.effect ?? 'reversible'}
        aria-disabled={blockedBy ? true : undefined}
        aria-describedby={blockedBy ? `${id}-why` : undefined}
        aria-busy={busy || undefined}
        aria-haspopup={irreversible ? 'dialog' : undefined}
        onClick={press}
      >
        {icon && <Icon name={icon} />}
        {children}
      </button>
      {blockedBy && (
        <span id={`${id}-why`} className="br-action-why">
          {blockedBy}
        </span>
      )}
      {irreversible && (
        <dialog
          ref={dialog}
          className="br-confirm"
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-body`}
        >
          <p id={`${id}-title`} className="br-confirm-title">
            {children}
          </p>
          <p id={`${id}-body`}>{props.consequence}</p>
          <p className="br-confirm-final">この操作は元に戻せません。</p>
          <div className="br-confirm-actions">
            <button
              type="button"
              className="br-action"
              data-weight="plain"
              onClick={() => dialog.current?.close()}
            >
              やめておく
            </button>
            <button
              type="button"
              className="br-action"
              data-weight="main"
              data-effect="irreversible"
              onClick={() => {
                dialog.current?.close();
                void run();
              }}
            >
              {children}
            </button>
          </div>
        </dialog>
      )}
    </span>
  );
}
