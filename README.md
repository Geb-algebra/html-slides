# HTML Slides

`html-slides` は、MDXでスライド資料を作り、ブラウザで開ける単一HTMLとして配布するためのAgent Skillです。

## 導入

BunまたはNode.js 20.19以降の20系／22.12以降が使えるワークスペースでスキルを導入します。

```bash
bun x skills add Geb-algebra/html-slides --skill html-slides
```

資料の見た目はDesign Skillで選びます。利用したいDesign Skillを別途導入するか、`html-slides` に同梱の雛形から作成してください。

## 資料の作成

エージェントに「このノートをスライド資料にして」のように依頼します。MDXでは `:::マスター名` で一枚のスライドを指定します。使えるマスター名と、その中に書ける内容はDesign Skillが定義します。

ワークスペースのルートからCLIを実行します。初回はブラウザ検証用のChromiumを導入します。

```bash
bunx -p 'github:Geb-algebra/html-slides#v3.0.0' html-slides install-browser
bunx -p 'github:Geb-algebra/html-slides#v3.0.0' html-slides preview path/to/slides.mdx
bunx -p 'github:Geb-algebra/html-slides#v3.0.0' html-slides build path/to/slides.mdx
```

CLIの公開タグを指定してください。Node.jsの環境では同じタグを `npx --package='github:Geb-algebra/html-slides#v3.0.0' -- html-slides` または `pnpm --package='github:Geb-algebra/html-slides#v3.0.0' dlx html-slides` で実行できます。コマンドの後ろに `preview`、`validate`、`build` のいずれかと対象のMDXを指定します。CLIの依存関係はパッケージマネージャーが管理し、資料のワークスペースに `.slides` を作る必要はありません。

配布用HTMLはブラウザで直接開けます。画面下のボタンでページ移動、全画面表示、PDF保存を操作できます。

[スキル本文](skills/html-slides/SKILL.md) · [コマンドとDesign Skillの仕様](skills/html-slides/references/implementation.md)
