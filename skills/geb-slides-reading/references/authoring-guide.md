# Reading資料の書き方

**Reading資料では表紙の直後に最初の章扉を置く。**
各章の最初にも章扉を置く。
これらの配置はReadingの資料構成に適用する。

| マスター | Directive内の記述 |
|---|---|
| `title` | H1に題名を書く。続けて著者と日付を別々の段落に書く。 |
| `chapter` | H1に章題を書く。導入文を入れる場合は次の段落に書く。 |
| `content` | H1に主題を書く。最初の段落に結論を書く。続けて図解や根拠を置く。 |

```mdx
import Evidence from './Evidence'

export const design = 'geb-slides-reading'

:::title
# 週次定例の見直し

Geb

2026-12-30
:::

:::chapter
# 試行案
:::

:::content
# 会議枠の比較

週次定例を30分に短縮する。

<Evidence />
:::
```
