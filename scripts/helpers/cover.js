/**
 * 每篇文章的封面和 accent 色。
 *
 *   post_look(post)  -> { id, hue, image, style, layout, icons }
 *     id     这篇文章的短标识，页面切换时用它把列表里的封面和文章页的封面对上
 *     hue    accent 的色相（OKLCH，0-360）
 *     image  front-matter 里 cover 写的图片地址，没写就是 null
 *     style  写到元素 style 上的变量：--accent-h，没有图片时还有 --cover / --cover-dark
 *     layout 封面在列表卡片上怎么摆：fade / side / top / none，见下
 *     icons  画在占位封面上的图标，一段 HTML，放进 div.cover-art 里；没有就是空字符串，见下
 *   accent_hue(text) -> 由一段文字算出的色相，文档按项目名取色用
 *
 * 没写 cover 的文章用占位封面：几层 CSS 渐变叠出来的色块，和内容无关，
 * 由文章路径算出来，所以同一篇文章每次构建、每个页面上都是同一张。
 * 不满意可以在 front-matter 里写 cover_seed 换一张。
 *
 * accent 默认取占位封面的主色相。用了图片的文章可以写 cover_color（色相数字，或 #rrggbb），
 * 让 accent 和图片配得上。
 *
 * 列表卡片上封面有几种摆法（样式在 css/_layouts/list.styl）：
 *   fade  铺在卡片右半边，左侧淡出，字可以压在上面。占位封面用这种
 *   side  在右边单独占一栏，字不压图。图片封面默认用这种（主题配置 article.cover_layout 可以改）
 *   top   横在卡片顶上，字在下面
 *   none  卡片上不放封面。front-matter 写了 cover: false 的文章是这种，文章页也不显示头图
 * front-matter 里写 cover_layout 可以给单篇文章指定。
 *
 * 占位封面上可以画一到三个图标，让封面和内容沾点边。front-matter 里写 cover_icons，第一个是主角：
 *   cover_icons:
 *     - simple-icons:nvidia
 *     - lucide:gpu
 * 名字是 Iconify 的写法「图标集:图标名」，在 https://icon-sets.iconify.design 上能搜。
 * 图标集就是站点装的 @iconify-json/<图标集> 包，装了哪套就能用哪套；要单色的图标集，彩色的不会跟着封面变色。
 * 画法有两种（样式在 css/_common/cover.styl），主题配置 article.cover_icon_style 定默认的，
 * front-matter 里写 cover_icon_style 可以给单篇文章指定：
 *   tiles  每个图标装在一块磨砂玻璃方块里，几块叠在一起
 *   bleed  图标本身放大、倾斜，伸出封面的部分被裁掉
 * 用了图片的封面不画图标。
 *
 * 模板里把 style 写在带 accent-scope 类的元素上，颜色怎么从色相算出来见 css/_defines/theme.styl，
 * 封面怎么画见 css/_common/cover.styl。
 */

'use strict';

// FNV-1a
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32
function random(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n, digits = 1) => +n.toFixed(digits);
const wrap = hue => ((hue % 360) + 360) % 360;

function generate(seed) {
  const r = random(hash(seed));
  const h = r() * 360;
  // 只用邻近色，再加一块偏开一些的点缀。色相跨得太开，叠起来会发灰
  const spread = 18 + r() * 28;
  const pop = (r() < 0.5 ? 1 : -1) * (55 + r() * 35);
  const hues = [h, h + spread, h - spread * 0.8, h + pop, h + spread * 0.4];
  const style = Math.floor(r() * 3); // 0 只有色团，1 加一道光束，2 加一条色带
  const blobs = hues.map((hue, i) => ({
    hue: wrap(hue),
    x: r() * 100,
    y: r() * 100,
    w: 45 + r() * 45,
    h: 40 + r() * 50,
    l: r(),
    c: i === 3 ? 0.6 + r() * 0.3 : 0.75 + r() * 0.25,
  }));
  const angle = r() * 360;
  const cx = r() * 100;
  const cy = 100 + r() * 40;

  function render(dark) {
    // 黄绿一带同样的明度看起来发暗，浅色下提亮一点
    const yellowish = hue => Math.max(0, 1 - Math.abs(((hue - 100 + 540) % 360) - 180) / 45);
    const L = (t, hue = 0) => f((dark ? 0.34 + t * 0.22 : 0.74 + t * 0.14) + (dark ? 0 : 0.07 * yellowish(hue)), 3);
    const C = t => f((dark ? 0.13 : 0.15) * t, 3);
    const layers = blobs.map(b => {
      const color = `oklch(${L(b.l, b.hue)} ${C(b.c)} ${f(b.hue)}`;
      return `radial-gradient(ellipse ${f(b.w)}% ${f(b.h)}% at ${f(b.x)}% ${f(b.y)}% in oklab,${color}) 0%,${color}/0) 100%)`;
    });
    if (style === 1) {
      const a = `oklch(${L(0.9)} ${C(0.8)} ${f(blobs[1].hue)}`;
      const b = `oklch(${L(0.2)} ${C(1)} ${f(blobs[2].hue)}`;
      layers.push(`conic-gradient(from ${f(angle)}deg at ${f(cx)}% ${f(cy)}% in oklab,${a}/0),${a}/.9) 12%,${b}/.7) 22%,${a}/0) 34%,${b}/.8) 48%,${a}/0) 60%)`);
    } else if (style === 2) {
      const a = `oklch(${L(0.8)} ${C(0.9)} ${f(blobs[1].hue)})`;
      const b = `oklch(${L(0.3)} ${C(1)} ${f(blobs[0].hue)})`;
      const c = `oklch(${L(0.6)} ${C(0.6)} ${f(blobs[3].hue)})`;
      layers.push(`linear-gradient(${f(angle)}deg in oklab,${a},${b} 38%,${c} 62%,${a})`);
    }
    const base = dark ? `oklch(.22 .04 ${f(h)})` : `oklch(.94 .03 ${f(h)})`;
    layers.push(`linear-gradient(${base},${base})`);
    return layers.join(',');
  }

  return { hue: f(h), light: render(false), dark: render(true) };
}

// #rgb / #rrggbb -> OKLCH 的色相
function hueOfHex(hex) {
  let s = hex.replace('#', '');
  if (s.length === 3) s = s.replace(/./g, ch => ch + ch);
  const [r, g, b] = [0, 2, 4].map(i => {
    const v = parseInt(s.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const t = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * t;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * t;
  return f(wrap(Math.atan2(B, A) * 180 / Math.PI));
}

function parseHue(value) {
  if (typeof value === 'number' && isFinite(value)) return f(wrap(value));
  if (typeof value === 'string') {
    if (/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim())) return hueOfHex(value.trim());
    if (/^-?\d+(\.\d+)?$/.test(value.trim())) return f(wrap(parseFloat(value)));
  }
  return null;
}

const LAYOUTS = ['fade', 'side', 'top', 'none'];
const ICON_STYLES = ['tiles', 'bleed'];
const MAX_ICONS = 3;

const iconSets = new Map();

// 一个图标的 <svg>。找不到就是 null，原因写在日志里
function iconSvg(id, where) {
  const m = /^([a-z0-9-]+):([a-z0-9-]+)$/.exec(id);
  if (!m) {
    hexo.log.warn(`cover_icons 里的图标要写成「图标集:图标名」，比如 lucide:cpu：${id}（${where}）`);
    return null;
  }
  const [, prefix, name] = m;
  if (!iconSets.has(prefix)) {
    let set = null;
    try {
      set = require(`@iconify-json/${prefix}/icons.json`);
    } catch (e) {
      hexo.log.warn(`cover_icons 用到的图标集没有装，yarn add @iconify-json/${prefix} 之后才能用`);
    }
    iconSets.set(prefix, set);
  }
  const set = iconSets.get(prefix);
  if (!set) return null;
  // 改过名的图标，旧名字记在 aliases 里
  let icon = set.icons[name];
  for (let alias = name; !icon && set.aliases && set.aliases[alias];) {
    alias = set.aliases[alias].parent;
    icon = set.icons[alias];
  }
  if (!icon) {
    hexo.log.warn(`cover_icons：${prefix} 里没有叫 ${name} 的图标（${where}）`);
    return null;
  }
  const box = ['left', 'top', 'width', 'height'].map(k => icon[k] ?? set[k] ?? (k === 'width' || k === 'height' ? 16 : 0));
  return `<svg viewBox="${box.join(' ')}" aria-hidden="true">${icon.body}</svg>`;
}

function iconLayer(post, where) {
  if (post.cover_icons == null) return '';
  let ids = [].concat(post.cover_icons).map(String);
  if (ids.length > MAX_ICONS) {
    hexo.log.warn(`cover_icons 最多 ${MAX_ICONS} 个，多出来的不画：${where}`);
    ids = ids.slice(0, MAX_ICONS);
  }
  const svgs = ids.map(id => iconSvg(id.trim(), where)).filter(Boolean);
  if (!svgs.length) return '';

  let style = post.cover_icon_style;
  if (style != null && !ICON_STYLES.includes(style)) {
    hexo.log.warn(`cover_icon_style 应该是 ${ICON_STYLES.join(' / ')} 之一：${where}`);
    style = null;
  }
  if (style == null) {
    const preferred = hexo.theme.config.article && hexo.theme.config.article.cover_icon_style;
    style = ICON_STYLES.includes(preferred) ? preferred : ICON_STYLES[0];
  }
  return `<div class="cover-icons ${style}">${svgs.map(svg => `<span class="cover-icon">${svg}</span>`).join('')}</div>`;
}

const cache = new Map();

function look(post) {
  const seed = String(post.cover_seed || post.path || post.title || '');
  const key = [seed, post.cover, post.cover_color, post.cover_layout, post.cover_icons, post.cover_icon_style].join('|');
  if (cache.has(key)) return cache.get(key);

  const art = generate(seed);
  // cover 以前也可以写成搜图的关键词，那个服务已经关了，只认地址
  const image = typeof post.cover === 'string' && post.cover.includes('/') ? post.cover : null;
  const custom = parseHue(post.cover_color);
  if (post.cover_color != null && custom === null) {
    hexo.log.warn(`cover_color 应该是色相数字或 #rrggbb：${post.source || seed}`);
  }
  const hue = custom === null ? art.hue : custom;
  let style = `--accent-h:${hue}`;
  if (!image) style += `;--cover:${art.light};--cover-dark:${art.dark}`;

  let layout = post.cover_layout;
  if (layout != null && !LAYOUTS.includes(layout)) {
    hexo.log.warn(`cover_layout 应该是 ${LAYOUTS.join(' / ')} 之一：${post.source || seed}`);
    layout = null;
  }
  if (layout == null) {
    if (post.cover === false) {
      layout = 'none';
    } else if (image) {
      const preferred = hexo.theme.config.article && hexo.theme.config.article.cover_layout;
      layout = LAYOUTS.includes(preferred) ? preferred : 'side';
    } else {
      layout = 'fade';
    }
  }

  const icons = image ? '' : iconLayer(post, post.source || seed);
  const result = { id: hash(seed).toString(36), hue, image, style, layout, icons };
  cache.set(key, result);
  return result;
}

hexo.extend.helper.register('post_look', look);

hexo.extend.helper.register('accent_hue', function(text) {
  return f(random(hash(String(text)))() * 360);
});
