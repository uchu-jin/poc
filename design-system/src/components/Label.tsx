import type { ReactNode } from 'react';

/** 日付や分類など、決まった事実を1つだけ示す黒い札。四角いので押せない */
export function Label({ children, dateTime }: { children: ReactNode; dateTime?: string }) {
  return dateTime ? (
    <time className="br-label" dateTime={dateTime}>
      {children}
    </time>
  ) : (
    <span className="br-label">{children}</span>
  );
}
