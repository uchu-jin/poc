declare namespace App {
  interface Locals {
    /** いま表示している記事の出典。<Official> が引用元の題からリンク先を探すのに使う */
    references?: { title: string; url?: string }[];
    /** 公式の説明を枠で囲まない形（frontmatter の essay） */
    light?: boolean;
  }
}
