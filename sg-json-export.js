(function (global) {
  function buildDocument(options) {
    const settings = options || {};
    const inputTurns = Array.isArray(settings.turns) ? settings.turns : [];
    const turns = inputTurns.map((turn, index) => {
      const source = turn || {};
      const rawRole = String(source.role || source.author || 'model').toLowerCase();
      const role = rawRole === 'user' || rawRole === 'human' ? 'user' : 'model';
      const output = {
        index,
        role,
        text: String(source.text || source.content || '')
      };
      if (settings.includeTimestamps && source.timestamp) output.timestamp = String(source.timestamp);
      if (source.timeSec !== undefined && source.timeSec !== null) output.timeSec = Number(source.timeSec);
      if (Array.isArray(source.images) && source.images.length > 0) {
        output.images = source.images.map((image) => {
          if (typeof image === 'string') return { url: image };
          const safe = {};
          if (image && image.url) safe.url = String(image.url);
          if (image && image.alt) safe.alt = String(image.alt);
          if (image && image.title) safe.title = String(image.title);
          return safe;
        });
      }
      return output;
    });

    return {
      schemaVersion: 1,
      title: String(settings.title || 'Gemini Chat'),
      conversationId: settings.conversationId ? String(settings.conversationId) : '',
      sourceUrl: settings.sourceUrl ? String(settings.sourceUrl) : '',
      exportedAt: settings.exportedAt || new Date().toISOString(),
      turns,
      messages: turns
    };
  }

  function renderDocument(document) {
    return JSON.stringify(document, null, 2);
  }

  function safeFilename(value, fallback) {
    const replaced = String(value || fallback || 'Gemini Chat')
      .replace(/[^a-z0-9]/gi, '_')
      .replace(/^_+|_+$/g, '')
      .substring(0, 50);
    return replaced || String(fallback || 'Gemini_Chat').replace(/[^a-z0-9]/gi, '_').substring(0, 50) || 'Gemini_Chat';
  }

  const api = { buildDocument, renderDocument, safeFilename };
  global.SGJsonExport = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
