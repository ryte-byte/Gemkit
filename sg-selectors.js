(function (global) {
  'use strict';

  // Ordered fallback strategies for the Gemini elements GemKit depends on.
  // First match wins; the index of the winning strategy is reported so a
  // drift to a fallback is visible in diagnostics before it becomes a breakage.
  const GEMINI_SELECTORS = {
    composer: ['rich-textarea .ql-editor', 'div.ql-editor[contenteditable="true"]', 'div[contenteditable="true"][role="textbox"]', 'textarea'],
    inputArea: ['input-area-v2', 'input-container', '.input-area-container', 'fieldset.input-area-container'],
    sendButton: ['button.send-button', 'button[aria-label*="Send" i]', 'button[data-test-id="send-button"]'],
    sidebar: ['bard-sidenav', 'side-navigation-v2', 'mat-sidenav', 'nav[role="navigation"]'],
    conversationList: ['conversations-list', '[data-test-id="all-conversations"]', '.chat-history-list', 'gem-nav-list-item[data-test-id="conversation"]'],
    userTurn: ['user-query', '[data-test-id="user-query"]', '.user-query-container'],
    modelTurn: ['model-response', '[data-test-id="model-response"]', '.model-response-container'],
    chatScroller: ['infinite-scroller.chat-history', 'infinite-scroller[data-test-id="chat-history-container"]']
  };
  // Elements that only exist in some states (e.g. inside an open chat).
  const OPTIONAL = { userTurn: true, modelTurn: true, chatScroller: true, sendButton: true, conversationList: true };

  function createSelectorEngine(definitions) {
    const defs = definitions || GEMINI_SELECTORS;
    const stats = {};

    function resolve(name, root) {
      const list = defs[name];
      if (!list) throw new Error('Unknown selector: ' + name);
      const scope = root || (typeof document !== 'undefined' ? document : null);
      if (!scope || typeof scope.querySelector !== 'function') return { element: null, strategy: -1 };
      for (let i = 0; i < list.length; i++) {
        let element = null;
        try { element = scope.querySelector(list[i]); } catch (e) { element = null; }
        if (element) {
          stats[name] = { strategy: i, at: Date.now() };
          return { element, strategy: i };
        }
      }
      stats[name] = { strategy: -1, at: Date.now() };
      return { element: null, strategy: -1 };
    }

    function query(name, root) { return resolve(name, root).element; }

    function health(root) {
      const report = {};
      let ok = true;
      Object.keys(defs).forEach(name => {
        const result = resolve(name, root);
        const status = result.strategy === 0 ? 'ok' : result.strategy > 0 ? 'fallback' : (OPTIONAL[name] ? 'absent' : 'missing');
        if (status === 'missing') ok = false;
        report[name] = { status, strategy: result.strategy, selector: result.strategy >= 0 ? defs[name][result.strategy] : null };
      });
      return { ok, selectors: report };
    }

    return { query, resolve, health, stats: () => Object.assign({}, stats), names: () => Object.keys(defs) };
  }

  const api = { createSelectorEngine, GEMINI_SELECTORS, OPTIONAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SGSelectors = api;

  // In the content script: answer health requests from the dashboard (scrubbed: names + status only).
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage && typeof document !== 'undefined') {
      const engine = createSelectorEngine();
      global.SGSelectorEngine = engine;
      chrome.runtime.onMessage.addListener((message, sender, respond) => {
        if (!message || message.type !== 'GK_SELECTOR_HEALTH') return false;
        if (!sender || sender.id !== chrome.runtime.id) return false;
        const report = engine.health(document);
        report.path = location.pathname.replace(/\/app\/[^/]+/, '/app/:id');
        report.theme = document.body && document.body.classList.contains('dark-theme') ? 'dark' : 'light';
        report.gemkitUi = {
          pills: !!document.getElementById('sg-optimize-prompt-btn'),
          dock: !!document.getElementById('gk-dock'),
          sidebarSection: !!document.querySelector('[data-test-id^="sg-native-"], #sg-gemkit-section')
        };
        respond(report);
        return false;
      });
    }
  } catch (e) { /* extension context invalidated */ }
})(typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : this);
