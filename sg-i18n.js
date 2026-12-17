(function (global) {
  function translate(key, fallback, substitutions) {
    let message = '';
    try {
      if (global.chrome && chrome.i18n && typeof chrome.i18n.getMessage === 'function') {
        message = chrome.i18n.getMessage(key, substitutions) || '';
      }
    } catch (e) {}
    message = message || fallback || key;
    if (substitutions && typeof substitutions === 'object' && !Array.isArray(substitutions)) {
      for (const name of Object.keys(substitutions)) {
        message = message.replace(new RegExp('\\$' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\$', 'gi'), String(substitutions[name]));
        message = message.replace(new RegExp('\\{\\{\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\}\\}', 'g'), String(substitutions[name]));
      }
    }
    return message;
  }

  function createCatalog(messages) {
    const catalog = Object.assign(Object.create(null), messages || {});
    return {
      t(key, fallback, substitutions) { return translateFrom(catalog, key, fallback, substitutions); },
      has: key => Object.prototype.hasOwnProperty.call(catalog, key),
      keys: () => Object.keys(catalog).sort(),
      validate(requiredKeys) {
        return (requiredKeys || []).filter(key => !Object.prototype.hasOwnProperty.call(catalog, key));
      }
    };
  }

  function translateFrom(catalog, key, fallback, substitutions) {
    const entry = catalog[key];
    let message = typeof entry === 'string' ? entry : entry && entry.message ? entry.message : fallback || key;
    if (substitutions && typeof substitutions === 'object' && !Array.isArray(substitutions)) {
      for (const name of Object.keys(substitutions)) message = message.replace(new RegExp('\\{\\{\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\}\\}', 'g'), String(substitutions[name]));
    }
    return message;
  }

  const api = { translate, createCatalog };
  global.SGI18n = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
