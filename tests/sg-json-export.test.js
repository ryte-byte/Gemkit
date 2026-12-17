const test = require('node:test');
const assert = require('node:assert/strict');
const SGJsonExport = require('../sg-json-export.js');

test('buildDocument normalizes turns and preserves safe content', () => {
  const malicious = '<img src=x onerror="alert(1)">\n{{x}} [[Prompt]]';
  const output = SGJsonExport.buildDocument({
    title: '<script>alert(1)</script>',
    conversationId: 'abc123',
    sourceUrl: 'https://gemini.google.com/app/abc123',
    exportedAt: '2026-12-09T00:00:00.000Z',
    includeTimestamps: true,
    turns: [
      { role: 'User', text: malicious, timestamp: '1:02 PM' },
      { role: 'Gemini', text: 'Response', timestamp: '1:03 PM' },
      { role: 'model', text: '', extra: 'ignored' }
    ]
  });

  assert.equal(output.schemaVersion, 1);
  assert.equal(output.title, '<script>alert(1)</script>');
  assert.equal(output.turns.length, 3);
  assert.equal(output.turns[0].role, 'user');
  assert.equal(output.turns[0].text, malicious);
  assert.equal(output.turns[0].timestamp, '1:02 PM');
  assert.equal(output.turns[1].role, 'model');
  assert.equal(output.messages, output.turns);
  assert.equal(Object.prototype.hasOwnProperty.call(output.turns[0], '__proto__'), false);
});

test('renderDocument emits valid JSON with inert markup as string data', () => {
  const rendered = SGJsonExport.renderDocument(SGJsonExport.buildDocument({
    title: 'Test',
    turns: [{ role: 'user', text: '<img onerror="x">' }]
  }));
  const parsed = JSON.parse(rendered);
  assert.equal(parsed.turns[0].text, '<img onerror="x">');
  assert.equal(parsed.turns[0].role, 'user');
});

test('safeFilename sanitizes path separators and falls back', () => {
  assert.equal(SGJsonExport.safeFilename('a/b\\c:d*e?', 'Gemini_Chat'), 'a_b_c_d_e');
  assert.equal(SGJsonExport.safeFilename('???', 'Gemini_Chat'), 'Gemini_Chat');
});
