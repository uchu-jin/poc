import { Heading, Hero } from '../src';
import { HeroBridge } from './HeroBridge';
import { pageSpans } from './pageSpans';
import { Sidebar } from './Sidebar';
import { Span } from './Span';
import { spans } from './spans';
import { ColorTokens } from './tokens/ColorTokens';
import { IconTokens } from './tokens/IconTokens';
import { LineShapeTokens } from './tokens/LineShapeTokens';
import { MotionTokens } from './tokens/MotionTokens';
import { SpaceTokens } from './tokens/SpaceTokens';
import { TypeTokens } from './tokens/TypeTokens';

export function Catalog() {
  return (
    <div className="cat-layout" id="top">
      <Sidebar />
      <main>
        <Hero name="Bridge UI">人の考えと、データのあいだに橋を架けるデザインシステム</Hero>
        <header className="cat-intro">
          <Heading align="start">デザイントークン</Heading>
          <p>
            Bridge UI で使う見た目の値の一覧です。どの値にも意味が1つあります。名前を押すと、CSS
            で使う形をコピーします。
          </p>
        </header>
        <ColorTokens />
        <TypeTokens />
        <SpaceTokens />
        <LineShapeTokens />
        <MotionTokens />
        <IconTokens />

        <section id="components" className="cat-page cat-bridge" data-spy>
          <h2>
            <span>UIは、</span>
            <span>人の考えと</span>
            <span>データのあいだに</span>
            <span>架ける橋。</span>
          </h2>
          <p className="cat-lead">
            人は「いつまでに返せばいい？」と思い、データは <code>due_on</code>{' '}
            を持っています。Bridge UI の部品は、どれもその2つを1本の線でつなぐためにあります。
          </p>
          <HeroBridge />
        </section>

        <div className="cat-spans">
          <p className="cat-lead">
            ここから先は部品の一覧です。右のデータを選ぶと、人が思うことと UI が一緒に変わります。
          </p>
          <div className="cat-columns" aria-hidden="true">
            <span>人が思うこと</span>
            <span>UI</span>
            <span>データが持つこと</span>
          </div>
          {spans.map((s) => (
            <Span key={s.id} span={s} />
          ))}
        </div>

        <div className="cat-spans">
          <Heading align="start">ページの部品</Heading>
          <p className="cat-lead">
            紹介ページや読み物をつくる時の部品です。sorano design のサイトの形をもとにしています。
          </p>
          {pageSpans.map((s) => (
            <Span key={s.id} span={s} />
          ))}
        </div>
      </main>
    </div>
  );
}
