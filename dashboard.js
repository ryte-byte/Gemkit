(function () {
  const FEATURES = [
    { key: 'extensionEnabled', name: 'Extension Enabled', description: 'Master switch for GemKit.', defaultOn: true },
    { key: 'sidebarDropdownEnabled', name: 'GemKit Menu', description: 'Show Folders, Prompts, and Settings in the sidebar.', defaultOn: true },
    { key: 'foldersEnabled', name: 'Folders', description: 'Nested folders, pinned chats, trash, and organization.', defaultOn: true },
    { key: 'trashcanEnabled', name: 'Trashcan', description: 'Recycle bin for chats removed from folders.', defaultOn: true },
    { key: 'promptsEnabled', name: 'Prompt Library', description: 'Prompts, chains, variables, references, and quick actions.', defaultOn: true },
    { key: 'showExportButton', name: 'Export', description: 'Export current chats in supported formats.', defaultOn: true },
    { key: 'showInfoButton', name: 'Chat Info', description: 'Messages, timestamps, and notes.', defaultOn: true },
    { key: 'showWideChatButton', name: 'Wide Chat', description: 'Wider conversation layout.', defaultOn: true },
    { key: 'optimizeEnabled', name: 'Prompt Optimizer', description: 'Rewrite or improve prompts.', defaultOn: true },
    { key: 'counterEnabled', name: 'Word / Character Counter', description: 'Input statistics.', defaultOn: true },
    { key: 'dailyCounterVisible', name: 'Gemini Usage', description: 'Current Gemini quota display.', defaultOn: true },
    { key: 'scrollButtonsEnabled', name: 'Scroll Buttons', description: 'Scroll to top/bottom and optional auto-scroll.', defaultOn: true },
    { key: 'downloadAudioEnabled', name: 'Download Audio', description: 'Generate audio for AI responses where supported.', defaultOn: true },
    { key: 'bookmarksEnabled', name: 'Bookmarks', description: 'Saved responses and bookmark jumping.', defaultOn: true },
    { key: 'queueingEnabled', name: 'Message Queue', description: 'Queue prompts while Gemini is responding.', defaultOn: true },
    { key: 'showQueueWindow', name: 'Queue Window', description: 'Show queued message display.', defaultOn: true },
    { key: 'collapsiblePinnedEnabled', name: 'Collapsible Pinned Chats', description: 'Collapsible pinned sidebar section.', defaultOn: true },
    { key: 'dragChatToInputEnabled', name: 'Reference Chats by Dragging', description: 'Drop sidebar chats as PDF references.', defaultOn: true },
    { key: 'timestampsEnabled', name: 'Message Timestamps', description: 'Show message timestamps.', defaultOn: false },
    { key: 'hideUpgradeButtons', name: 'Hide Upgrade Buttons', description: 'Hide upgrade upsells.', defaultOn: false },
    { key: 'hideLocationInfo', name: 'Hide Location Info', description: 'Hide sidebar location.', defaultOn: false },
    { key: 'hideActivity', name: 'Hide Activity', description: 'Hide sidebar Activity.', defaultOn: false },
    { key: 'hidePremadeGemsGallery', name: 'Hide Premade Gems (Gallery)', description: 'Hide built-in Gems in Gallery.', defaultOn: false },
    { key: 'hideGemsSidebarButton', name: 'Hide Gems', description: 'Hide Gems sidebar section.', defaultOn: false },
    { key: 'driveSyncEnabled', name: 'Google Drive Sync', description: 'Optional appdata backup. Requires authorization.', defaultOn: false }
  ];

  const PRESETS = [
    {
      id: 'queue-only',
      name: 'Queue only',
      description: 'Enable only message queue + queue window; disable other feature toggles.',
      enabled: ['queueingEnabled', 'showQueueWindow']
    },
    {
      id: 'organizer',
      name: 'Organizer',
      description: 'Folders + prompts + bookmarks; disable other feature toggles.',
      enabled: ['foldersEnabled', 'trashcanEnabled', 'promptsEnabled', 'bookmarksEnabled']
    },
    {
      id: 'writer',
      name: 'Writer',
      description: 'Prompts + chains + export + shortcuts; chains share Prompt Library in current repo.',
      enabled: ['promptsEnabled', 'showExportButton', 'sidebarDropdownEnabled']
    },
    {
      id: 'everything',
      name: 'Everything',
      description: 'Enable all except Drive backup until configured.',
      enabled: FEATURES.map(feature => feature.key).filter(key => key !== 'driveSyncEnabled' && key !== 'extensionEnabled')
    },
    { id: 'custom', name: 'Custom', description: 'Your current toggle selection.', enabled: null }
  ];

  const SECRET_KEYS = new Set(['sgDriveWebToken', 'accessToken', 'refreshToken', 'token', 'tokens', 'password', 'secret', 'apiKey', 'clientSecret']);
  const EPHEMERAL_KEYS = new Set(['SG_PENDING_RELOAD_TAB', 'pendingQuickAction', 'driveSyncInitialConfirmPending', 'sgDriveWebToken']);
  const featureKeys = FEATURES.map(feature => feature.key);

  const $ = id => document.getElementById(id);

  function send(type) {
    try {
      const result = chrome.runtime.sendMessage({ type });
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (e) {}
  }

  function featureEnabled(storage, feature) {
    return Object.prototype.hasOwnProperty.call(storage, feature.key) ? storage[feature.key] !== false : feature.defaultOn;
  }

  async function renderFeatures() {
    const stored = await chrome.storage.sync.get(featureKeys.concat(['extensionEnabled']));
    const root = $('feature-list');
    if (!root) return;
    root.replaceChildren();
    for (const feature of FEATURES) {
      const card = document.createElement('div');
      card.className = 'feature-card';
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = featureEnabled(stored, feature);
      input.setAttribute('role', 'switch');
      input.addEventListener('change', async () => {
        await chrome.storage.sync.set({ [feature.key]: input.checked });
        if (feature.key === 'extensionEnabled') send(input.checked ? 'ENABLE_EXTENSION' : 'DISABLE_EXTENSION');
        renderFeatures();
      });
      const text = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = feature.name;
      const status = document.createElement('span');
      status.className = 'feature-status';
      status.textContent = input.checked ? 'Active' : 'Off';
      text.appendChild(name);
      text.appendChild(status);
      label.appendChild(input);
      label.appendChild(text);
      const description = document.createElement('p');
      description.textContent = feature.description;
      card.appendChild(label);
      card.appendChild(description);
      root.appendChild(card);
    }
  }

  async function currentToggles() {
    const stored = await chrome.storage.sync.get(featureKeys);
    return Object.fromEntries(FEATURES.map(feature => [feature.key, featureEnabled(stored, feature)]));
  }

  function presetDiff(preset, current) {
    if (!preset.enabled) return { enable: [], disable: [] };
    const wanted = new Set(['extensionEnabled'].concat(preset.enabled));
    const enable = featureKeys.filter(key => wanted.has(key) && current[key] !== true);
    const disable = featureKeys.filter(key => !wanted.has(key) && key !== 'extensionEnabled' && current[key] === true);
    return { enable, disable };
  }

  async function renderPresets() {
    const root = $('preset-list');
    if (!root) return;
    const current = await currentToggles();
    root.replaceChildren();
    for (const preset of PRESETS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'preset-card';
      const name = document.createElement('strong');
      name.textContent = preset.name;
      const description = document.createElement('p');
      description.textContent = preset.description;
      button.appendChild(name);
      button.appendChild(description);
      button.addEventListener('click', async () => {
        if (!preset.enabled) return;
        const diff = presetDiff(preset, current);
        const message = 'Enable: ' + (diff.enable.join(', ') || 'none') + '\nDisable: ' + (diff.disable.join(', ') || 'none');
        if (!window.confirm(message)) return;
        const changes = { extensionEnabled: true };
        for (const key of featureKeys) {
          if (key === 'extensionEnabled') continue;
          changes[key] = preset.enabled.includes(key);
        }
        await chrome.storage.sync.set(changes);
        await renderFeatures();
        await renderPresets();
      });
      root.appendChild(button);
    }
  }

  async function exportData() {
    const [sync, local] = await Promise.all([
      chrome.storage.sync.get(null),
      chrome.storage.local.get(null)
    ]);
    const payload = await window.SGData.exportData({ sync, local });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gemkit-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }

  function preservedLocal(local) {
    const output = {};
    for (const key of Object.keys(local || {})) {
      if (SECRET_KEYS.has(key) || EPHEMERAL_KEYS.has(key)) output[key] = local[key];
    }
    return output;
  }

  async function restoreSnapshot(sync, local) {
    await chrome.storage.sync.clear();
    await chrome.storage.sync.set(sync || {});
    await chrome.storage.local.clear();
    await chrome.storage.local.set(local || {});
  }

  async function importData(mode, file) {
    if (!file) return;
    const beforeSync = await chrome.storage.sync.get(null);
    const beforeLocal = await chrome.storage.local.get(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const checked = await window.SGData.importData(parsed, { mode });
      if (mode === 'replace' && !window.confirm('Replace current local extension data with this backup? A rollback snapshot is kept only for this operation.')) return;
      if (checked.mode === 'replace') {
        await chrome.storage.sync.clear();
        await chrome.storage.sync.set(checked.sync);
        await chrome.storage.local.clear();
        await chrome.storage.local.set(Object.assign(preservedLocal(beforeLocal), checked.local));
      } else {
        await chrome.storage.sync.set(checked.sync);
        await chrome.storage.local.set(checked.local);
      }
      await renderFeatures();
      setMessage('data-message', 'Import complete: ' + checked.mode);
    } catch (e) {
      try { await restoreSnapshot(beforeSync, beforeLocal); } catch (restoreError) {}
      setMessage('data-message', 'Import failed; rollback attempted: ' + (e && e.message ? e.message : String(e)));
      throw e;
    }
  }

  function setMessage(id, message) {
    const element = $(id);
    if (element) element.textContent = message;
  }

  // Asks each open Gemini tab which page elements GemKit can still find (names + status only, no content).
  async function selectorHealth() {
    let tabs = [];
    try { tabs = await chrome.tabs.query({ url: '*://gemini.google.com/*' }); } catch (e) { return { error: 'tabs unavailable' }; }
    if (!tabs.length) return { note: 'open gemini.google.com to check selector health' };
    const results = [];
    for (const tab of tabs.slice(0, 5)) {
      try {
        const report = await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('timeout')), 2500);
          chrome.tabs.sendMessage(tab.id, { type: 'GK_SELECTOR_HEALTH' }, response => {
            clearTimeout(timer);
            if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
            else resolve(response);
          });
        });
        results.push(report || { error: 'no response (reload the Gemini tab)' });
      } catch (e) {
        results.push({ error: 'content script not reachable (reload the Gemini tab)' });
      }
    }
    return results;
  }

  async function diagnostics() {
    const manifest = chrome.runtime.getManifest();
    let syncBytes = null;
    let localBytes = null;
    try { syncBytes = await chrome.storage.sync.getBytesInUse(); } catch (e) {}
    try { localBytes = await chrome.storage.local.getBytesInUse(); } catch (e) {}
    const permissions = await new Promise(resolve => {
      try { chrome.permissions.getAll(resolve); } catch (e) { resolve({}); }
    });
    return {
      version: manifest.version,
      name: manifest.name,
      manifestVersion: manifest.manifestVersion,
      permissions: (manifest.permissions || []).slice(),
      optionalPermissions: (manifest.optional_permissions || []).slice(),
      grantedPermissions: permissions,
      storageBytes: { sync: syncBytes, local: localBytes },
      featureCount: FEATURES.length,
      geminiTabs: await selectorHealth(),
      diagnosticContent: 'scrubbed; no conversation content, secrets, tokens, personal data, or page dumps',
      checkedAt: new Date().toISOString()
    };
  }

  async function renderDiagnostics() {
    const output = await diagnostics();
    const element = $('diagnostic-output');
    if (element) element.textContent = JSON.stringify(output, null, 2);
    return output;
  }

  async function selfTest() {
    const checks = [];
    function check(name, ok, detail) { checks.push({ name, ok: !!ok, detail: detail || '' }); }
    const manifest = chrome.runtime.getManifest();
    check('manifest version', !!manifest.version);
    check('MV3', manifest.manifestVersion === 3);
    check('content scripts', Array.isArray(manifest.content_scripts) && manifest.content_scripts.length > 0);
    check('no remote code', !JSON.stringify(manifest).includes('https://...'));
    check('SGData', !!window.SGData && typeof window.SGData.exportData === 'function');
    check('FeatureRegistry', !!window.SGFeatureRegistry && typeof window.SGFeatureRegistry.createRegistry === 'function');
    try { await chrome.storage.sync.get('extensionEnabled'); check('sync storage', true); } catch (e) { check('sync storage', false, e.message); }
    try { await chrome.storage.local.get(null); check('local storage', true); } catch (e) { check('local storage', false, e.message); }
    const output = await renderDiagnostics();
    const tabs = output.geminiTabs;
    check('Gemini page selectors', Array.isArray(tabs) && tabs.length > 0 && tabs.every(r => r && r.ok), Array.isArray(tabs) ? tabs.map(r => r && r.ok ? 'ok' : JSON.stringify(r && (r.error || Object.keys(r.selectors || {}).filter(k => r.selectors[k].status === 'missing')))).join('; ') : (tabs && (tabs.note || tabs.error)) || '');
    output.selfTest = checks;
    const element = $('diagnostic-output');
    if (element) element.textContent = JSON.stringify(output, null, 2);
    return checks;
  }

  async function copyDiagnostics() {
    const output = await diagnostics();
    await navigator.clipboard.writeText(JSON.stringify(output, null, 2));
  }

  function wireTabs() {
    document.querySelectorAll('.dashboard-tab').forEach(button => {
      button.addEventListener('click', () => {
        const tab = button.getAttribute('data-tab');
        document.querySelectorAll('.dashboard-tab').forEach(item => {
          const active = item === button;
          item.classList.toggle('active', active);
          item.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.querySelectorAll('.dashboard-panel').forEach(panel => {
          panel.classList.toggle('active', panel.getAttribute('data-panel') === tab);
        });
        if (tab === 'diagnostics') renderDiagnostics().catch(() => {});
        if (tab === 'presets') renderPresets().catch(() => {});
      });
    });
  }

  function wireShortcuts() {
    const button = $('open-shortcuts-btn');
    if (!button) return;
    button.addEventListener('click', () => {
      const frame = $('shortcuts-frame');
      try { frame.contentDocument.getElementById('shortcuts-btn').click(); } catch (e) {}
    });
  }

  function wireData() {
    const input = $('import-file-input');
    let pendingMode = 'merge';
    $('export-data-btn').addEventListener('click', () => exportData().catch(e => setMessage('data-message', e.message)));
    $('import-merge-btn').addEventListener('click', () => { pendingMode = 'merge'; input.value = ''; input.click(); });
    $('import-replace-btn').addEventListener('click', () => { pendingMode = 'replace'; input.value = ''; input.click(); });
    let eraseArmed = null;
    $('erase-data-btn').addEventListener('click', async () => {
      const button = $('erase-data-btn');
      if (!eraseArmed) {
        button.textContent = 'Click again within 5s to erase everything';
        eraseArmed = setTimeout(() => { eraseArmed = null; button.textContent = 'Erase all GemKit data'; }, 5000);
        setMessage('data-message', 'This deletes all folders, prompts, chains and settings on this device. Export a JSON backup first if you may need them.');
        return;
      }
      clearTimeout(eraseArmed);
      eraseArmed = null;
      button.textContent = 'Erase all GemKit data';
      try {
        await chrome.storage.sync.clear();
        await chrome.storage.local.clear();
        setMessage('data-message', 'All GemKit data erased. Reload open Gemini tabs.');
      } catch (e) {
        setMessage('data-message', 'Erase failed: ' + (e && e.message || e));
      }
    });
    input.addEventListener('change', () => { importData(pendingMode, input.files && input.files[0]).catch(() => {}); });
  }

  async function init() {
    const manifest = chrome.runtime.getManifest();
    if ($('dashboard-version')) $('dashboard-version').textContent = 'v' + manifest.version;
    if ($('about-version')) $('about-version').textContent = manifest.name + ' v' + manifest.version;
    try {
      const theme = await chrome.storage.sync.get(['lastTheme']);
      document.body.classList.toggle('dark-theme', theme.lastTheme === 'dark');
    } catch (e) {}
    wireTabs();
    wireShortcuts();
    wireData();
    $('refresh-diagnostics-btn').addEventListener('click', () => renderDiagnostics().catch(() => {}));
    $('copy-diagnostics-btn').addEventListener('click', () => copyDiagnostics().catch(() => {}));
    $('self-test-btn').addEventListener('click', () => selfTest().catch(() => {}));
    await renderFeatures();
    await renderPresets();
    await renderDiagnostics();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init().catch(console.error));
  else init().catch(console.error);
})();
