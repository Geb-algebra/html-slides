# HTML Slides

MDXとReactでスライドを作成し、ブラウザで直接開ける単一HTMLとして配布できます。

```bash
bun x skills add Geb-algebra/html-slides
```

| スキル | 用途 |
|---|---|
| [html-slides](skills/html-slides/SKILL.md) | 資料とDesign Skillの作成・修正、プレビュー、配布 |
| [geb-slides-reading](skills/geb-slides-reading/SKILL.md) | 読む資料と事前共有 |
| [geb-slides-talking](skills/geb-slides-talking/SKILL.md) | 登壇と口頭発表 |

AIエージェントに「このノートを geb-slides-reading で資料にして」のように依頼します。資料にはページ順、タイトル、リード文を記述するMDXと、図解やUIを実装するTSXが残ります。編集結果はViteのライブプレビューで確認できます。画面下部のボタンで前後移動、全画面表示、PDF保存を操作できます。矢印キーとFキーも使えます。

ワークスペースのルートから `bun <skill>/scripts/preview.ts <資料.mdx>` でプレビューし、`validate.ts` で検証、`build.ts` で同名のHTMLを生成できます。共有環境は初回に自動構築されます。配布前の検証にはPlaywright Chromiumを使用します。

## サンプル

| 作例 | 編集用MDX | 配布用HTML |
|---|---|---|
| 週次定例の見直し・Reading | [MDX](examples/reading.mdx) | [HTML](examples/reading.html) |
| 週次定例の見直し・Talking | [MDX](examples/talking.mdx) | [HTML](examples/talking.html) |
| React操作デモとページ間アニメーション | [MDX](examples/interactive.mdx) | [HTML](examples/interactive.html) |
