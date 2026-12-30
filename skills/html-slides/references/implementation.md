# HTML Slidesの使い方

## 作成と配布

**各コマンドはワークスペースのルートで実行する。**
初回の実行で共有環境を作成する。
ブラウザ検証にはPlaywright Chromiumを使う。
必要に応じて `cd .slides && bun x playwright install chromium` で導入する。
既存のChromiumを使う場合は、実行ファイルのパスを `SLIDES_CHROMIUM` に指定する。

```bash
bun <skill>/scripts/initialize.ts
bun <skill>/scripts/preview.ts <presentation.mdx>
bun <skill>/scripts/validate.ts <presentation.mdx>
bun <skill>/scripts/build.ts <presentation.mdx>
```

**ビルドはMDXの隣に、単体で開けるHTMLを出力する。**
ローカル画像とフォントはTSXのimportまたはCSSのURLで参照する。
画面下のボタンから前後移動と全画面表示を操作できる。
「PDFに保存」はブラウザの印刷画面を開く。
矢印キーは前後移動に使える。
Fキーは全画面を切り替える。

## MDXでのスライド指定

**トップレベルのコンテナDirective一つが、スライド一枚に対応する。**
Directiveの開始行を `:::マスター名` と書く。
終了行には `:::` を置く。
スライドはMDXに現れる順に表示する。
使用できるマスター名と内部の書き方は、冒頭の `design` で選ぶDesign Skillが定義する。

```mdx
import Diagram from './Diagram'

export const design = 'example-design'

:::diagram
## 変更前の構造

<Diagram />
:::
```

## Design Skillの実装

**Design Skillは `assets/design.ts` でマスター名とReactコンポーネントを対応付ける。**
`masters` は名前をキーとするオブジェクトリテラルとして宣言する。
各マスターはコンパイル済みのMDXをReactの `children` として受け取る。
内部の見出し、段落、React要素をどう解釈するかはマスターごとに定義する。
`@/runtime/children` の `takeLeading` は、先頭の指定タグから中身を取得する。
Design Skillの雛形は `assets/design-skill-scaffold` にある。

**Design Skillは配色と文字組みの共通値をCSS変数で提供できる。**
雛形の `theme.css` には、マスターで使用する変数の例がある。
図の配色にも `currentColor` や `var(--primary)` として利用できる。
デザイン固有のコンポーネントは `@design/components/*` から読み込める。
Portalは `@/runtime/portal` の `useSlidePortal()` が返す要素へ描画できる。

**ページ間で同じ要素として遷移させる要素には、同じ `data-id` を付ける。**
遷移にはView Transitions APIを使う。
動きを減らす設定や未対応ブラウザでは即時に切り替える。
ページ切り替え中もReactの状態は保持される。

**デザイン固有の検証は `design.ts` の `validateSlide` で追加できる。**
関数は表示中のスライドとマスター名を受け取る。
検出した不適合は文字列の配列で返す。
共通検証は固定寸法、同一ページ内の遷移IDの重複、オフライン表示を確認する。
`dependencies` を宣言したデザインでは、追加パッケージを共有環境に導入する。
外部APIを意図して使う資料は、依存を資料に明記し、`SLIDES_ALLOW_NETWORK=1` でオフライン時の表示を検証できる。
