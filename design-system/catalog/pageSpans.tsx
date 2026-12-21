import {
  Heading,
  Hero,
  Label,
  PageTop,
  Services,
  SiteFooter,
  SiteHeader,
  Works,
  type PageLink,
  type ServiceItem,
  type Work,
} from '../src';
import type { SpanDef } from './Span';
import logo from './sorano-logo.svg';
import moon from './works/moon.svg';
import orbit from './works/orbit.svg';
import planet from './works/planet.svg';
import star from './works/star.svg';

const here = '#site-header';
const pages = (current?: string): PageLink[] =>
  ['About', 'Graphic', 'Logo', 'Web', 'Contact'].map((label) => ({
    label,
    href: `${here}?${label}`,
    current: label === current,
  }));

const services: ServiceItem[] = [
  {
    id: 'logo',
    icon: 'logo',
    name: 'Logo',
    text: '会社のロゴから、ゲームや本のタイトルまで作ります。',
  },
  {
    id: 'graphic',
    icon: 'graphic',
    name: 'Graphic',
    text: '印刷物や広告バナーなど、絵で伝えるものを作ります。',
  },
  {
    id: 'web',
    icon: 'web',
    name: 'Web',
    text: '会社のサイトやLPを、情報の整理から考えて作ります。',
  },
  { id: 'code', icon: 'code', name: 'Coding', text: 'スマホでも読みやすいページに組み立てます。' },
];

const works: Work[] = [
  { id: '1', name: '惑星のロゴ', href: '#works', image: planet },
  { id: '2', name: '星のアイコン', href: '#works', image: star },
  { id: '3', name: '月のポスター', href: '#works', image: moon },
  { id: '4', name: '軌道の図', href: '#works', image: orbit },
];

/** sorano design のサイトの形をもとにした、ページをつくる部品 */
export const pageSpans: SpanDef[] = [
  {
    id: 'site-header',
    name: 'SiteHeader',
    role: '上の案内',
    rule: 'いまいるページに橋を架けます。幅が足りない所では、押すと開くメニューになります。',
    wide: true,
    variants: [
      {
        ask: 'どこに何がある？',
        data: `pages: Page[]`,
        ui: <SiteHeader name="sorano design" home={here} pages={pages()} />,
      },
      {
        ask: 'いま、どこにいる？',
        data: `pages: Page[]\ncurrent: "Logo"`,
        ui: <SiteHeader name="sorano design" home={here} pages={pages('Logo')} />,
      },
    ],
  },
  {
    id: 'hero',
    name: 'Hero',
    role: '最初の面',
    rule: '名前と1文だけを、橋のグラデーションに載せます。1ページに1つです。',
    wide: true,
    variants: [
      {
        ask: 'ここは何の場所？',
        data: `site {\n  name, logo, description\n}`,
        ui: (
          <Hero name="sorano design" logo={<img src={logo} alt="" />} headingLevel={2}>
            石川県金沢市、東京でグラフィックデザイン、UI/UXデザインをしています。
          </Hero>
        ),
      },
      {
        ask: 'ロゴがない時は？',
        data: `site {\n  name, description\n  logo: null\n}`,
        ui: (
          <Hero name="工具の貸し出し" headingLevel={2}>
            倉庫の工具を、みんなで使えます。
          </Hero>
        ),
      },
    ],
  },
  {
    id: 'heading',
    name: 'Heading',
    role: '見出し',
    rule: '下の線は、人の側から記録の側へ架ける橋です。読ませるページは中央、道具の画面は左にそろえます。',
    variants: [
      { ask: 'ここから何の話？', data: `section.title`, ui: <Heading>Service</Heading> },
      {
        ask: '仕事の画面でも同じ？',
        data: `section.title\n// 道具の画面`,
        ui: <Heading align="start">今週返ってくる工具</Heading>,
      },
      { ask: 'その中のどれ？', data: `item.title`, ui: <Heading level={3}>Logo</Heading> },
    ],
  },
  {
    id: 'services',
    name: 'Services',
    role: '頼めること',
    rule: '黒い円はしるしです。押せないので、詳しいページへは文の中のリンクで案内します。',
    wide: true,
    variants: [
      {
        ask: '何をしてもらえる？',
        data: `services: Service[]\n  { icon, name, text }`,
        ui: <Services items={services} headingLevel={4} />,
      },
    ],
  },
  {
    id: 'works',
    name: 'Works',
    role: '作ったもの',
    rule: '重ねると黒い面が広がります。名前は重ねなくても読めるように、いつも下に出します。',
    wide: true,
    variants: [
      {
        ask: 'どんなものを作った？',
        data: `works: Work[]\n  { name, image, href }`,
        ui: <Works items={works} />,
      },
    ],
  },
  {
    id: 'label',
    name: 'Label',
    role: '決まった事実',
    rule: '日付や分類を1つだけ示します。四角いので押せません。いまの状態には State を使います。',
    variants: [
      {
        ask: 'いつの？',
        data: `published_on: "2022-06-22"`,
        ui: <Label dateTime="2022-06-22">2022年6月22日</Label>,
      },
      { ask: '何の仕事？', data: `category: "logo"`, ui: <Label>ロゴ</Label> },
    ],
  },
  {
    id: 'site-footer',
    name: 'SiteFooter',
    role: '下の案内',
    rule: '黒い面で、ページの終わりを伝えます。',
    wide: true,
    variants: [
      {
        ask: 'これで終わり？ 次はどこへ？',
        data: `pages: Page[]\nsite.name`,
        ui: (
          <SiteFooter name="sorano design" home="#site-footer" pages={pages()}>
            © sorano design
          </SiteFooter>
        ),
      },
    ],
  },
  {
    id: 'page-top',
    name: 'PageTop',
    role: '先頭へ戻る',
    rule: '読み進めた時だけ、右下に出ます。文字のない操作はこれだけです。',
    variants: [
      {
        ask: '最初に戻るには？',
        data: `scrollY > 600`,
        ui: (
          <>
            <p>この画面の右下に出ています。</p>
            <PageTop />
          </>
        ),
      },
    ],
  },
];
