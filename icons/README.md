# 图标

`icons.json` 是模板里 `icon('名字')` 用到的全部图标，每个图标只留 `<svg>` 里面的图形。

- 线条图标来自 [Lucide](https://lucide.dev)，ISC 许可，全文见 `LICENSE-lucide.txt`。
- 带 `"fill": true` 的是品牌图标（github、wechat、weibo），来自 [Simple Icons](https://simpleicons.org)，CC0。
- `cc`、`cc-by`、`cc-sa`、`cc-nc`、`cc-nd` 是 Creative Commons 的官方图标，从 <https://creativecommons.org/mission/downloads/> 下载，去掉了白色底圆，保留原来的 viewBox。它们是 CC 的商标，使用要遵守 [Creative Commons Trademark Policy](https://creativecommons.org/policies/#trademark)。用在版权卡片的水印上。

要加图标时，从这两个项目里取 24×24 的 SVG，把里面的图形元素抄进 `icons.json`。不是 24×24 的图标写上自己的 `"viewBox"`。
样式表里画成遮罩的那几个图标（提示框、箭头）在 `source/css/_defines/icons.styl`，也是 Lucide 的。
