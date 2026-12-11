/**
 * reading_time(post)：估计读完一篇文章要几分钟。
 *
 * 中文按每分钟 400 字、西文按每分钟 220 词算。代码块、公式和图里的字不算。
 */

'use strict';

const { stripHTML } = require('hexo-util');

const cache = new Map();

hexo.extend.helper.register('reading_time', function(post) {
  const html = post.content || '';
  const key = (post.path || '') + ':' + html.length;
  if (cache.has(key)) return cache.get(key);

  const text = stripHTML(html
    .replace(/<pre[\s\S]*?<\/pre>/g, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<mjx-container[\s\S]*?<\/mjx-container>/g, ' '));
  const han = /[㐀-䶿一-鿿]/g;
  const chars = (text.match(han) || []).length;
  const words = (text.replace(han, ' ').match(/[A-Za-z0-9][A-Za-z0-9_'’-]*/g) || []).length;
  const minutes = Math.max(1, Math.round(chars / 400 + words / 220));

  cache.set(key, minutes);
  return minutes;
});
