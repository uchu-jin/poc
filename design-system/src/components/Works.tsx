export interface Work {
  id: string;
  /** 作ったものの名前。画像の下にいつも出す */
  name: string;
  href: string;
  image: string;
}

/** 作ったものの一覧。画像で選び、名前で確かめる */
export function Works({ items }: { items: Work[] }) {
  return (
    <ul className="br-works">
      {items.map((w) => (
        <li key={w.id}>
          <a className="br-work" href={w.href}>
            <span className="br-work-image">
              {/* 名前は下に文字で出るので、画像は読み上げない */}
              <img src={w.image} alt="" loading="lazy" />
              <span className="br-work-mask" aria-hidden="true">
                見る
              </span>
            </span>
            <span className="br-work-name">{w.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
