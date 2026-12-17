// One-time migration of legacy "superpower*" storage keys to "gemkit*".
// Idempotent: safe to run on every page load, dashboard load and service-worker start.
// No DOM, no innerHTML — pure chrome.storage.
(function (global) {
  var LOCAL_KEYS = {
    superpowerGeminiFolders: 'gemkitFolders',
    superpowerGeminiPrompts: 'gemkitPrompts',
    superpowerGeminiChains: 'gemkitChains',
    superpowerGeminiMessageQueue: 'gemkitMessageQueue'
  };
  var SYNC_KEYS = {
    superpowerDropdownExpanded: 'gemkitDropdownExpanded'
  };

  function migrateArea(area, mapping) {
    if (!area || typeof area.get !== 'function') return;
    var oldKeys = Object.keys(mapping);
    if (!oldKeys.length) return;
    try {
      area.get(oldKeys, function (oldValues) {
        if (!oldValues) return;
        var pairs = [];
        for (var i = 0; i < oldKeys.length; i++) {
          var oldKey = oldKeys[i];
          if (!Object.prototype.hasOwnProperty.call(oldValues, oldKey)) continue;
          pairs.push({ oldKey: oldKey, newKey: mapping[oldKey], value: oldValues[oldKey] });
        }
        if (!pairs.length) return;
        var newNames = pairs.map(function (p) { return p.newKey; });
        area.get(newNames, function (newValues) {
          if (!newValues) newValues = {};
          var toSet = {};
          var toRemove = [];
          for (var j = 0; j < pairs.length; j++) {
            var pair = pairs[j];
            var hasNew = Object.prototype.hasOwnProperty.call(newValues, pair.newKey) && newValues[pair.newKey] != null;
            if (!hasNew) toSet[pair.newKey] = pair.value;
            toRemove.push(pair.oldKey);
          }
          var finish = function () {
            if (toRemove.length && typeof area.remove === 'function') area.remove(toRemove);
          };
          var keysToSet = Object.keys(toSet);
          if (keysToSet.length && typeof area.set === 'function') area.set(toSet, finish);
          else finish();
        });
      });
    } catch (e) { /* ignore: never break page startup because of migration */ }
  }

  function migrate() {
    var api = (typeof chrome !== 'undefined' && chrome) || global.chrome;
    if (!api || !api.storage) return;
    migrateArea(api.storage.local, LOCAL_KEYS);
    migrateArea(api.storage.sync, SYNC_KEYS);
  }

  global.SGMigrate = migrate;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { migrate: migrate, LOCAL_KEYS: LOCAL_KEYS, SYNC_KEYS: SYNC_KEYS };
  } else {
    try { migrate(); } catch (e) { /* ignore */ }
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
