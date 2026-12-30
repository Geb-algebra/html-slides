# HTML Slides

`html-slides` は、MDXでスライド資料を作り、ブラウザで開ける単一HTMLとして配布するためのAgent Skillです。

## 導入

Bunが使えるワークスペースでスキルを導入します。

```bash
bun x skills add Geb-algebra/html-slides --skill html-slides
```

資料の見た目はDesign Skillで選びます。利用したいDesign Skillを別途導入するか、`html-slides` に同梱の雛形から作成してください。

## 資料の作成

エージェントに「このノートをスライド資料にして」のように依頼します。MDXでは `:::マスター名` で一枚のスライドを指定します。使えるマスター名と、その中に書ける内容はDesign Skillが定義します。

ワークスペースのルートで、スキルの `scripts/preview.ts` をBunで実行するとライブプレビューが開きます。`scripts/validate.ts` は表示を検証し、`scripts/build.ts` は同じ場所に配布用HTMLを生成します。いずれも引数には対象のMDXを指定します。共有環境は初回実行時に作成されます。

配布用HTMLはブラウザで直接開けます。画面下のボタンでページ移動、全画面表示、PDF保存を操作できます。

[スキル本文](skills/html-slides/SKILL.md) · [コマンドとDesign Skillの仕様](skills/html-slides/references/implementation.md)
