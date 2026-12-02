/* BreezeTokens — configuração opcional, antes do arranque do BreezeCSS. */
(function(root){
  'use strict';
  function theme(options = {}) {
    const result = {};
    for (const [key, section] of Object.entries({spacing:'escala', radius:'raios', typography:'tipografia'})) {
      if (options[key] === undefined) continue;
      const map = options[key];
      if (!map || typeof map !== 'object' || Array.isArray(map)) throw new TypeError(key + ': expected token map');
      result[section] = Object.create(null);
      for (const [name, value] of Object.entries(map)) {
        if (!/^[A-Za-z0-9_-]+$/.test(name) || typeof value !== 'string' || !value.trim() || /[;{}<>]/.test(value)) throw new TypeError('Invalid token: ' + key + '.' + name);
        result[section][name] = value;
      }
    }
    return result;
  }
  const api = {theme, init(options) {
    if (root.BreezeCSS) throw new Error('BreezeTokens.init must run before breeze.bundle.js');
    const config = root.BreezeConfig || {};
    const tema = {...config.tema};
    for (const [section, map] of Object.entries(theme(options))) tema[section] = {...tema[section], ...map};
    root.BreezeConfig = {...config, tema};
    return root.BreezeConfig;
  }};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BreezeTokens = api;
})(typeof window !== 'undefined' ? window : globalThis);
