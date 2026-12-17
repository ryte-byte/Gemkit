(function (global) {
  const operators = new Set([
    'always',
    'never',
    'contains',
    'notContains',
    'equals',
    'notEquals',
    'isEmpty',
    'notEmpty',
    'startsWith',
    'endsWith'
  ]);

  function shorthand(condition) {
    if (typeof condition !== 'string') return condition;
    const trimmed = condition.trim();
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    if (trimmed === 'isEmpty' || trimmed === 'notEmpty' || trimmed === 'always' || trimmed === 'never') {
      return { op: trimmed };
    }
    const match = trimmed.match(/^(contains|notContains|equals|notEquals|startsWith|endsWith):([\s\S]*)$/);
    if (match) return { op: match[1], value: match[2] };
    throw new Error('Unsupported chain condition: ' + trimmed);
  }

  function sourceValue(condition, context) {
    const source = condition.source || condition.field || 'prev';
    const values = context || {};
    if (source === 'prev') return values.prev == null ? '' : String(values.prev);
    if (source === 'input') return values.input == null ? '' : String(values.input);
    if (Object.prototype.hasOwnProperty.call(values, source)) return values[source] == null ? '' : String(values[source]);
    return '';
  }

  function evaluate(condition, context) {
    if (condition == null) return true;
    if (condition === false) return false;
    if (condition === true) return true;

    const normalized = shorthand(condition);
    if (!normalized || typeof normalized !== 'object') throw new Error('Unsupported chain condition');

    const op = normalized.op || normalized.type || 'contains';
    if (!operators.has(op)) throw new Error('Unsupported chain condition operator: ' + op);
    if (op === 'always') return true;
    if (op === 'never') return false;

    const rawHaystack = sourceValue(normalized, context || {});
    const rawNeedle = normalized.value == null ? '' : String(normalized.value);
    const haystack = normalized.caseSensitive ? rawHaystack : rawHaystack.toLowerCase();
    const needle = normalized.caseSensitive ? rawNeedle : rawNeedle.toLowerCase();

    if (op === 'isEmpty') return rawHaystack.trim().length === 0;
    if (op === 'notEmpty') return rawHaystack.trim().length > 0;
    if (op === 'contains') return haystack.includes(needle);
    if (op === 'notContains') return !haystack.includes(needle);
    if (op === 'equals') return haystack === needle;
    if (op === 'notEquals') return haystack !== needle;
    if (op === 'startsWith') return haystack.startsWith(needle);
    if (op === 'endsWith') return haystack.endsWith(needle);
    throw new Error('Unsupported chain condition operator: ' + op);
  }

  const api = { evaluate };
  global.SGChainConditions = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
