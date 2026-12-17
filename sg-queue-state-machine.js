(function (global) {
  const STATES = new Set(['queued', 'waiting', 'sending', 'verifying', 'sent', 'failed', 'paused', 'cancelled']);
  const TERMINAL = new Set(['sent', 'cancelled']);
  const PAUSEABLE = new Set(['queued', 'waiting', 'failed', 'paused']);
  const PENDING = new Set(['queued', 'waiting', 'sending', 'verifying', 'paused', 'failed']);

  function createItem(input) {
    const source = typeof input === 'string' ? { text: input } : (input || {});
    return {
      id: source.id || 'queue_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11),
      conversationId: source.conversationId || 'new',
      text: String(source.text || ''),
      createdAt: source.createdAt || Date.now(),
      status: STATES.has(source.status) ? source.status : 'queued',
      attempts: Number(source.attempts) || 0,
      note: source.note ? String(source.note) : '',
      ...source,
      status: STATES.has(source.status) ? source.status : 'queued',
      attempts: Number(source.attempts) || 0,
      note: source.note ? String(source.note) : ''
    };
  }

  function transition(item, event, details) {
    const current = createItem(item || {});
    const type = event && event.type ? event.type : event;
    const data = event && event.type ? event : (details || {});
    const next = { ...current };
    const invalid = () => { throw new Error('Invalid queue transition: ' + current.status + ' + ' + type); };

    if (type === 'cancel') {
      if (TERMINAL.has(current.status)) invalid();
      next.status = 'cancelled';
      next.note = data.note || '';
      return next;
    }
    if (current.status === 'cancelled' || current.status === 'sent') invalid();

    if (type === 'pause') {
      if (!PAUSEABLE.has(current.status)) invalid();
      next.status = 'paused';
      next.note = data.note || current.note || '';
      return next;
    }
    if (type === 'resume' || type === 'retry') {
      if (current.status !== 'paused' && current.status !== 'failed' && type !== 'retry') invalid();
      if (type === 'retry' && current.status !== 'failed' && current.status !== 'paused') invalid();
      next.status = 'queued';
      next.note = '';
      return next;
    }

    if (current.status === 'paused' || current.status === 'failed') invalid();

    if (type === 'wait') {
      if (current.status !== 'queued') invalid();
      next.status = 'waiting';
      return next;
    }
    if (type === 'send' || type === 'startSend') {
      if (current.status !== 'waiting' && current.status !== 'queued') invalid();
      next.status = 'sending';
      next.attempts += 1;
      next.note = '';
      return next;
    }
    if (type === 'verify' || type === 'startVerify') {
      if (current.status !== 'sending') invalid();
      next.status = 'verifying';
      return next;
    }
    if (type === 'sent' || type === 'ack' || type === 'complete') {
      if (current.status !== 'verifying' && current.status !== 'sending') invalid();
      next.status = 'sent';
      next.note = '';
      return next;
    }
    if (type === 'fail' || type === 'error') {
      if (current.status === 'queued' || current.status === 'waiting' || current.status === 'sending' || current.status === 'verifying') {
        next.status = 'failed';
        next.note = data.note || data.error || 'Unknown error';
        return next;
      }
      invalid();
    }
    if (type === 'blocked' || type === 'rateLimited') {
      if (!PENDING.has(current.status)) invalid();
      next.status = 'paused';
      next.note = data.note || data.reason || (type === 'rateLimited' ? 'Rate limited' : 'Blocked');
      return next;
    }
    return invalid();
  }

  function reduce(item, events) {
    let current = createItem(item || {});
    for (const event of events || []) current = transition(current, event);
    return current;
  }

  const api = { STATES, PENDING, createItem, transition, reduce };
  global.SGQueueStateMachine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
