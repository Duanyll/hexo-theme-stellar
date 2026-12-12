/**
 * icon(name, class)：把一个图标内联成 <svg class="ico">。
 * arrow(class)：悬停时会展开的箭头，动画在 css/_common/icon.styl。
 *
 * 图标都在主题目录的 icons/icons.json 里，来源和许可见 icons/README.md。
 * 线条图标跟着文字颜色走（stroke: currentColor），品牌图标是填充的。
 */

'use strict';

const icons = require('../../icons/icons.json');

hexo.extend.helper.register('icon', function(name, cls) {
  const item = icons[name];
  if (!item) {
    hexo.log.warn(`icon: icons.json 里没有 ${name}`);
    return '';
  }
  const paint = item.fill
    ? 'fill="currentColor"'
    : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  // 不是 24×24 画的图标（比如 Creative Commons 的官方图标）在 icons.json 里自带 viewBox
  return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="${item.viewBox || '0 0 24 24'}" ${paint} aria-hidden="true">${item.body}</svg>`;
});

// 横线和箭头尖分开画，悬停时横线从 0 展开、箭头尖右移
hexo.extend.helper.register('arrow', function(cls) {
  return `<svg class="arrow${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`;
});
