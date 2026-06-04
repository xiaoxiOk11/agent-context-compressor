import test from 'node:test';
import assert from 'node:assert/strict';
import { compressContext } from '../src/compress.js';

test('keeps error lines and nearby context', () => {
  const input = [
    'build started',
    'src/app.js:10:5',
    'TypeError: Cannot read properties of undefined',
    '    at run (/project/src/app.js:10:5)',
    'build failed'
  ].join('\n');

  const result = compressContext(input, { maxLines: 10 });

  assert.equal(result.stats.inputLines, 5);
  assert.ok(result.markdown.includes('TypeError'));
  assert.ok(result.files.includes('src/app.js:10:5'));
});

test('supports fallback when no signal lines exist', () => {
  const result = compressContext('hello\nworld', { maxLines: 1 });

  assert.equal(result.highSignalLines.length, 1);
  assert.ok(result.markdown.includes('hello'));
});

test('respects maxChars', () => {
  const result = compressContext('Error: ' + 'x'.repeat(1000), { maxChars: 120 });

  assert.ok(result.markdown.length <= 160);
  assert.ok(result.markdown.includes('truncated'));
});
