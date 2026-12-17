(function (global) {
  const SECRET_KEYS = new Set([
    'sgDriveWebToken',
    'DRIVE_WEB_TOKEN_KEY',
    'accessToken',
    'refreshToken',
    'token',
    'tokens',
    'password',
    'secret',
    'apiKey',
    'clientSecret'
  ]);
  const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const EPHEMERAL_KEYS = new Set([
    'SG_PENDING_RELOAD_TAB',
    'pendingQuickAction',
    'driveSyncInitialConfirmPending',
    'sgDriveWebToken'
  ]);
  const SYNC_BACKUP_KEYS = [
    'extensionEnabled',
    'sidebarDropdownEnabled',
    'foldersEnabled',
    'settingsInMenuEnabled',
    'promptsEnabled',
    'showExportButton',
    'showInfoButton',
    'showWideChatButton',
    'optimizeEnabled',
    'optimizeUseThinking',
    'counterEnabled',
    'dailyCounterVisible',
    'usageCounterShowPct',
    'usageCounterShowTime',
    'scrollButtonsEnabled',
    'hideUpgradeButtons',
    'hideLocationInfo',
    'hideActivity',
    'hidePremadeGemsGallery',
    'hideGemsSidebarButton',
    'downloadAudioEnabled',
    'bookmarksEnabled',
    'queueingEnabled',
    'showQueueWindow',
    'trashcanEnabled',
    'pinnedSectionExpanded',
    'collapsiblePinnedEnabled',
    'dragChatToInputEnabled',
    'hideFolderedChats',
    'hideFolderedInChatsTab',
    'timestampsEnabled',
    'driveSyncEnabled',
    'quickActions'
  ];
  const LOCAL_BACKUP_KEYS = [
    'gemkitFolders',
    'gemkitPrompts',
    'gemkitChains',
    'sgBookmarks',
    'gemkitMessageQueue',
    'sg_chat_notes',
    'sgAddChatsSortAZ',
    'sgModePickerShape'
  ];

  function safeClone(value) {
    if (value == null) return value;
    if (Array.isArray(value)) return value.map(safeClone);
    if (typeof value === 'object') {
      const output = {};
      for (const key of Object.keys(value)) {
        if (UNSAFE_KEYS.has(key)) throw new Error('Unsafe key: ' + key);
        output[key] = safeClone(value[key]);
      }
      return output;
    }
    if (['string', 'number', 'boolean'].includes(typeof value)) return value;
    throw new Error('Unsupported value in backup');
  }

  function sanitizeObject(value, depth) {
    if (depth > 50) throw new Error('Backup nesting is too deep');
    if (value == null) return value;
    if (Array.isArray(value)) return value.map(item => sanitizeObject(item, depth + 1));
    if (typeof value !== 'object') {
      if (['string', 'number', 'boolean'].includes(typeof value)) return value;
      throw new Error('Unsupported value in backup');
    }
    const output = {};
    for (const key of Object.keys(value)) {
      if (UNSAFE_KEYS.has(key)) throw new Error('Unsafe key: ' + key);
      if (SECRET_KEYS.has(key)) continue;
      output[key] = sanitizeObject(value[key], depth + 1);
    }
    return output;
  }

  function pick(storage, keys, excludeSecrets) {
    const output = {};
    for (const key of keys || Object.keys(storage || {})) {
      if (!Object.prototype.hasOwnProperty.call(storage || {}, key)) continue;
      if (EPHEMERAL_KEYS.has(key)) continue;
      if (SECRET_KEYS.has(key)) continue;
      output[key] = sanitizeObject(storage[key], 0);
    }
    return output;
  }

  function validateBackup(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Backup must be an object');
    if (UNSAFE_KEYS.has(Object.keys(input).find(key => UNSAFE_KEYS.has(key)) || '')) throw new Error('Unsafe key');
    if (input.schemaVersion != null && input.schemaVersion !== 1) throw new Error('Unsupported schemaVersion');
    if (input.sync != null && (typeof input.sync !== 'object' || Array.isArray(input.sync))) throw new Error('sync must be an object');
    if (input.local != null && (typeof input.local !== 'object' || Array.isArray(input.local))) throw new Error('local must be an object');
    sanitizeObject(input, 0);
    return true;
  }

  function merge(existing, incoming) {
    return Object.assign({}, sanitizeObject(existing || {}, 0), sanitizeObject(incoming || {}, 0));
  }

  async function exportData(areas) {
    const source = areas || {};
    const sync = source.sync || {};
    const local = source.local || {};
    return {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      sync: pick(sync, null),
      local: pick(local, null)
    };
  }

  async function importData(backup, options) {
    validateBackup(backup);
    const mode = options && options.mode === 'replace' ? 'replace' : 'merge';
    const syncIn = sanitizeObject(backup.sync || {}, 0);
    const localIn = sanitizeObject(backup.local || {}, 0);
    return { mode, sync: syncIn, local: localIn };
  }

  const api = { exportData, importData, validateBackup, merge, safeClone, sanitizeObject, SECRET_KEYS, UNSAFE_KEYS, SYNC_BACKUP_KEYS, LOCAL_BACKUP_KEYS };
  global.SGData = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
