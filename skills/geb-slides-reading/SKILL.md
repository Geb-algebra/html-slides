---
name: geb-slides-reading
description: 配布・事前共有など、説明なしで読める資料をHTMLスライドで作成・編集するときに使う。geb の Reading テンプレートと記述規則を提供する。
---

# geb Reading

[reading.html](assets/reading.html) は単体で開ける原本。個別資料にはコピーを使う。CSS、SVG、ページ操作は埋め込み済みで、追加画像もインライン SVG やデータ URL で埋め込める。

## 編集箇所

- 文書名は `title`、表紙は `.cover` の `h1`、著者は `.meta span`、日付は `time` の表示と `datetime`。マークと図は差し替え可能。
- 通常ページは `main[data-deck]` 内の `output#slide-count` の前に並べる。下記は記述例。サンプルの文章と数値は架空。ページ数は自動計算される。

```html
<section class="slide content">
  <h2>作業時間の推移</h2>
  <p class="lead">作業時間は初稿の半分になった</p>
  <div class="body">
    <div class="bars">
      初稿<span><i style="width:100%"></i></span>60 分
      最終版<span><i class="key" style="width:50%"></i></span><strong>30 分</strong>
    </div>
  </div>
</section>
```

## 章扉

通常ページの前に `section.slide.chapter` を追加すると章扉になる。タイトルは表紙と同じ位置と48px。導入文は `.chapter-summary` に入れ、タイトルと左端を揃えた18ptのテキストとして、スライド幅の61%・高さ132pxの領域に収める。章扉にもGebMoonが表示される。

## 表示規則

- h2 は主題を示す18ptの見出し。リード文は結論を示す18pt、最大2行。1行でも80pxを確保する。
- 1280 × 720px 基準で本文は 1216 × 478px。標準は 16pt、許容範囲は 12〜18pt。SVG 内の文字も変換後の実効サイズで判定する。
- 本文内の HTML と SVG の配置は自由。ブラウザで各領域に収まる量に限る。余った行の転用、自動縮小、切り取り、スクロールでの調整は不可。長い内容には要約やページ分割が適する。
- 青みの薄いグレーを基調に、強調箇所には CSS 変数 `var(--geb)` を使う。

## ページ操作とアニメーション

← / → で前後移動、F で全画面を切り替える。下部のボタンでも操作できる。

隣接ページで同じ対象に同じ `data-morph="layers"` のような識別子を付けると、位置とサイズが補間され、外観がクロスフェードする。値はページ内で一意。SVG は外側の svg 要素が対象。View Transitions 非対応時と動きを減らす設定では即時に切り替わる。

## PDF保存

下部の「PDFに保存」を押し、印刷ダイアログで保存先をPDFに設定する。「ヘッダーとフッター」をオフにすると、スライドだけを余白なしの16:9で1枚ずつ保存できる。
