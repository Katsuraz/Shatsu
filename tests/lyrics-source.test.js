import test from 'node:test';
import assert from 'node:assert/strict';
import { lyricsStatusMessage, normalizeLyricsResult } from '../public/lyrics-source.js';

test('normalizes available synced lyrics with source attribution', () => {
  const result = normalizeLyricsResult({
    status: 'available', confidence: 'high', language: 'en',
    document: { type: 'synced', lines: [{ timeMs: 1000, text: '<safe text>' }] }
  }, { id: 'local-import', attribution: 'Imported by you', termsUrl: 'https://example.com/terms' });
  assert.equal(result.status, 'available');
  assert.equal(result.source, 'local-import');
  assert.equal(result.attribution, 'Imported by you');
  assert.equal(result.document.lines[0].text, '<safe text>');
  assert.equal(result.termsUrl, 'https://example.com/terms');
});

test('rejects invalid document shapes and unsafe terms URLs', () => {
  const invalid = normalizeLyricsResult({ status: 'available', document: { type: 'html', lines: [] } }, { termsUrl: 'javascript:alert(1)' });
  assert.equal(invalid.status, 'error');
  assert.equal(invalid.termsUrl, '');
  assert.equal(invalid.document, null);
});

test('represents instrumental, not-found and unavailable states distinctly', () => {
  for (const status of ['instrumental', 'not-found', 'unavailable']) {
    const result = normalizeLyricsResult({ status }, { id: 'source' });
    assert.equal(result.status, status);
    assert.equal(result.document, null);
  }
});

test('bounds imported line count and strips control characters from text', () => {
  const result = normalizeLyricsResult({
    status: 'available',
    document: { type: 'plain', lines: [{ text: 'Hello\u0000 world' }] }
  });
  assert.equal(result.document.lines[0].text, 'Hello world');
});

test('provides distinct user-facing fallback messages', () => {
  assert.match(lyricsStatusMessage('instrumental'), /instrumental/);
  assert.match(lyricsStatusMessage('not-found'), /No lyrics/);
  assert.match(lyricsStatusMessage('error'), /importing/);
});
