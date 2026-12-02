/**
 * asset_version()：主题静态资源的版本号。
 *
 * 模板里把它接在资源地址后面（main.css?v=1a2b3c4d）。CDN 和浏览器按完整地址缓存，
 * 样式或脚本一改，地址跟着变，旧缓存就不会再被用到；没改的时候地址不变，缓存照常生效。
 * 不这样做的话，页面结构和样式一起改的那次部署之后，访客会在几个小时内拿到新页面配旧样式。
 *
 * 版本号是主题 css、js 目录下所有文件，加上会影响样式的两份主题配置的内容哈希。
 */

'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

let version = null;

function hashDirectory(hash, dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      hashDirectory(hash, full);
    } else {
      hash.update(entry.name);
      hash.update(fs.readFileSync(full));
    }
  }
}

function compute() {
  const hash = crypto.createHash('sha1');
  hashDirectory(hash, path.join(hexo.theme_dir, 'source', 'css'));
  hashDirectory(hash, path.join(hexo.theme_dir, 'source', 'js'));
  // stylus 里的 hexo-config() 读这两份配置：主题自带的默认值，和站点目录下的覆盖
  const configs = [
    path.join(hexo.theme_dir, '_config.yml'),
    path.join(hexo.base_dir, `_config.${hexo.config.theme}.yml`),
  ];
  for (const file of configs) {
    if (fs.existsSync(file)) hash.update(fs.readFileSync(file));
  }
  return hash.digest('hex').slice(0, 8);
}

hexo.extend.helper.register('asset_version', function() {
  if (version === null) version = compute();
  return version;
});
