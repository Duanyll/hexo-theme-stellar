# 图标

`icons.json` 是模板里 `icon('名字')` 用到的全部图标，每个图标只留 `<svg>` 里面的图形。

- 线条图标来自 [Lucide](https://lucide.dev)，ISC 许可，全文见 `LICENSE-lucide.txt`。
- 带 `"fill": true` 的是品牌图标（github、wechat、weibo），来自 [Simple Icons](https://simpleicons.org)，CC0。

要加图标时，从这两个项目里取 24×24 的 SVG，把里面的图形元素抄进 `icons.json`。
样式表里画成遮罩的那几个图标（提示框、箭头）在 `source/css/_defines/icons.styl`，也是 Lucide 的。
