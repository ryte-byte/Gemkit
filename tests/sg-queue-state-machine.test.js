const test = require('node:test');
const assert = require('node:assert/strict');
const SGQueueStateMachine = require('../sg-queue-state-machine.js');

test('normal queued→waiting→sending→verifying→sent transitions', () => {
  const result = SGQueueStateMachine.reduce(SGQueueStateMachine.createItem({ text: 'hello', conversationId: 'abc' }), ['wait', 'send', 'verify', 'sent']);
  assert.equal(result.status, 'sent');
  assert.equal(result.attempts, 1);
  assert.equal(result.conversationId, 'abc');
  assert.equal(result.note, '');
});

test('invalid transitions, failure, retry, pause, resume, blocked, cancel', () => {
  assert.throws(() => SGQueueStateMachine.transition({ status: 'queued' }, 'verify'), /Invalid/);
  let item = SGQueueStateMachine.createItem({ text: 'x' });
  item = SGQueueStateMachine.transition(item, 'wait');
  item = SGQueueStateMachine.transition(item, 'send');
  item = SGQueueStateMachine.transition(item, { type: 'fail', note: 'not ack' });
  assert.equal(item.status, 'failed');
  assert.equal(item.note, 'not ack');
  item = SGQueueStateMachine.transition(item, 'retry');
  assert.equal(item.status, 'queued');
  item = SGQueueStateMachine.transition(item, 'pause');
  item = SGQueueStateMachine.transition(item, 'resume');
  item = SGQueueStateMachine.transition(item, { type: 'blocked', reason: 'rate limited' });
  assert.equal(item.status, 'paused');
  assert.equal(item.note, 'rate limited');
  item = SGQueueStateMachine.transition(item, 'cancel');
  assert.equal(item.status, 'cancelled');
  assert.throws(() => SGQueueStateMachine.transition(item, 'retry'), /Invalid/);
});

test('attempts increment only on sending, not waiting or verifying', () => {
  let item = SGQueueStateMachine.createItem({ attempts: 'bad' });
  item = SGQueueStateMachine.reduce(item, ['wait']);
  assert.equal(item.attempts, 0);
  item = SGQueueStateMachine.transition(item, 'send');
  item = SGQueueStateMachine.transition(item, { type: 'fail', note: 'x' });
  item = SGQueueStateMachine.transition(item, 'retry');
  item = SGQueueStateMachine.reduce(item, ['wait', 'send', 'verify', 'sent']);
  assert.equal(item.attempts, 2);
});
