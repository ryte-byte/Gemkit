(function (global) {
  'use strict';

  const DEFAULT_PAGE_HOSTS = ['gemini.google.com'];
  const TYPE_PATTERN = /^[A-Z][A-Z0-9_]{1,63}$/;

  function parseUrl(value) {
    try { return new URL(String(value)); } catch (e) { return null; }
  }

  // A sender is trusted when it is this extension (same runtime id) and it is either
  // one of our own extension pages or a content script running on an allowed host.
  function isTrustedSender(sender, runtimeId, allowedHosts) {
    if (!sender || typeof sender !== 'object') return false;
    if (!runtimeId || sender.id !== runtimeId) return false;
    const hosts = Array.isArray(allowedHosts) && allowedHosts.length ? allowedHosts : DEFAULT_PAGE_HOSTS;
    const url = parseUrl(sender.url || (sender.tab && sender.tab.url) || '');
    if (!url) return !sender.tab; // service-worker / offscreen senders have no url and no tab
    if (url.protocol === 'chrome-extension:' || url.protocol === 'moz-extension:') return url.host === runtimeId;
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
    return hosts.indexOf(url.hostname) !== -1;
  }

  function isValidMessage(message) {
    if (!message || typeof message !== 'object' || Array.isArray(message)) return false;
    return typeof message.type === 'string' && TYPE_PATTERN.test(message.type);
  }

  function shouldHandle(message, sender, runtimeId, allowedHosts) {
    return isValidMessage(message) && isTrustedSender(sender, runtimeId, allowedHosts);
  }

  const api = { isTrustedSender, isValidMessage, shouldHandle, DEFAULT_PAGE_HOSTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SGMessageGuard = api;
})(typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : this);
