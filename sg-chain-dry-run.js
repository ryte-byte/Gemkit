(function (global) {
  const reserved = new Set(['prev', 'input']);

  function render(stepsInput, context) {
    const steps = Array.isArray(stepsInput)
      ? stepsInput
      : Array.isArray(stepsInput && stepsInput.steps)
        ? stepsInput.steps
        : [];
    const settings = (stepsInput && !Array.isArray(stepsInput) ? stepsInput : {}) || {};
    const values = context || settings.values || {};
    const variables = new Set();
    const rendered = [];

    for (let index = 0; index < steps.length; index += 1) {
      const step = typeof steps[index] === 'string' ? { text: steps[index] } : (steps[index] || {});
      let text = String(step.text || '');
      const original = text;

      for (const match of original.matchAll(/\{\{\s*([^{}]+)\s*\}\}/g)) {
        const name = match[1].trim();
        if (!reserved.has(name.toLowerCase())) variables.add(name);
      }

      text = text.replace(/\{\{\s*prev\s*\}\}/gi, values.prev == null ? '[previous response]' : String(values.prev));
      text = text.replace(/\{\{\s*input\s*\}\}/gi, values.input == null ? '' : String(values.input));
      for (const name of variables) {
        if (!Object.prototype.hasOwnProperty.call(values, name)) continue;
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        text = text.replace(new RegExp(`\\{\\{\\s*${escaped}\\s*\\}\\}`, 'g'), String(values[name]));
      }

      rendered.push({
        index,
        title: `Step ${index + 1}`,
        text,
        mode: step.mode || '',
        tool: step.tool || '',
        waitMs: Math.max(0, Math.min(300000, Number(step.waitMs) || 0)),
        condition: step.condition == null ? null : step.condition
      });
    }

    return {
      title: settings.title || '',
      conversationId: settings.conversationId || '',
      variables: [...variables].sort(),
      steps: rendered,
      wouldSend: rendered.length,
      noSends: true
    };
  }

  const api = { render };
  global.SGChainDryRun = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
