# HTML Slidesの使い方

## 作成と配布

**Design Skillが見つかるように、ワークスペースのルートから実行する。**
CLIはGitHubのタグから起動する。以下の `v3.0.0` には使用する公開タグを指定する。
既存のChromiumを使う場合は、実行ファイルのパスを `SLIDES_CHROMIUM` に指定する。

```bash
bunx -p 'github:Geb-algebra/html-slides#v3.0.0' html-slides install-browser
bunx -p 'github:Geb-algebra/html-slides#v3.0.0' html-slides preview <presentation.mdx>
bunx -p 'github:Geb-algebra/html-slides#v3.0.0' html-slides validate <presentation.mdx>
bunx -p 'github:Geb-algebra/html-slides#v3.0.0' html-slides build <presentation.mdx>
```

Node.jsでは、同じサブコマンドを以下の形式で実行できる。

```bash
npx --package='github:Geb-algebra/html-slides#v3.0.0' -- html-slides build path/to/presentation.mdx
pnpm --package='github:Geb-algebra/html-slides#v3.0.0' dlx html-slides build path/to/presentation.mdx
```

リポジトリのチェックアウトから開発する場合は、リポジトリで依存をインストールし、`node /path/to/html-slides/cli/cli.mjs` に同じサブコマンドを渡す。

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

## Reactコンポーネントと追加依存

相対importは、importを書いたファイルを基準に解決する。`import Diagram from './Diagram'` で同じディレクトリの `Diagram.tsx` を使える。ReactとローカルのTSX・CSSだけを使う場合は、資料側に `package.json` や `tsconfig.json` を用意する必要はない。

`@/lib/utils` のようなエイリアスを使う場合、CLIは対象MDXのディレクトリから親へ向かって、最初に見つかった `tsconfig.json` のパス設定を読む。たとえば以下の設定では、`@/lib/utils` は設定ファイルと同じディレクトリにある `src/lib/utils.ts` を指す。複数の資料で共有する設定は、必要に応じて共通の親ディレクトリに置ける。

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

追加のブラウザ向けライブラリは、ユーザーが選んだプロジェクトで宣言・インストールする。共通コンポーネントやユーティリティの配置はそのプロジェクトの構成に従う。旧 `.slides` にあるファイルも、相対importやユーザー定義のエイリアスで参照できる。

shadcn/uiのソースを取り込む場合は、ソースが使う依存をプロジェクトに追加し、`@/lib/utils` などが解決するようにする。Tailwind v4を使う例では、資料が読み込むCSSに以下を記述する。`source("./")` はそのCSSから見たクラス名の探索先なので、コンポーネントの実際の配置に合わせる。必要なら `@source` で探索先を追加し、コンポーネントが参照するテーマ変数を定義する。

```css
@import "tailwindcss" source("./");
```

## Design Skillの実装

**Design Skillは `assets/design.ts` でマスター名とReactコンポーネントを対応付ける。**
`masters` は名前をキーとするオブジェクトリテラルとして宣言する。
各マスターはコンパイル済みのMDXをReactの `children` として受け取る。
内部の見出し、段落、React要素をどう解釈するかはマスターごとに定義する。
`html-slides/runtime/children` の `takeLeading` は、先頭の指定タグから中身を取得する。
Design Skillの雛形は `assets/design-skill-scaffold` にある。

**Design Skillは配色と文字組みの共通値をCSS変数で提供できる。**
雛形の `theme.css` には、マスターで使用する変数の例がある。
図の配色にも `currentColor` や `var(--primary)` として利用できる。
デザイン固有のコンポーネントは `@design/components/*` から読み込める。
Portalは `html-slides/runtime/portal` の `useSlidePortal()` が返す要素へ描画できる。

**ページ間で同じ要素として遷移させる要素には、同じ `data-id` を付ける。**
遷移にはView Transitions APIを使う。
動きを減らす設定や未対応ブラウザでは即時に切り替える。
ページ切り替え中もReactの状態は保持される。

**デザイン固有の検証は `design.ts` の `validateSlide` で追加できる。**
関数は表示中のスライドとマスター名を受け取る。
検出した不適合は文字列の配列で返す。
共通検証は固定寸法、同一ページ内の遷移IDの重複、オフライン表示を確認する。
`dependencies` を宣言したデザインでは、追加パッケージを資料側のプロジェクトに導入する。
外部APIを意図して使う資料は、依存を資料に明記し、`SLIDES_ALLOW_NETWORK=1` でオフライン時の表示を検証できる。
