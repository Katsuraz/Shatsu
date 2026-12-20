import test from 'node:test';
import assert from 'node:assert/strict';
import { activeLyricIndex, parseLyrics } from '../public/lyrics.js';

test('parses LRC metadata, timestamps and millisecond precision', () => {
  const doc = parseLyrics('[ar:Artist]\n[ti:Song]\n[00:01.2]First line\n[00:02.34]Second line');
  assert.equal(doc.type, 'synced');
  assert.equal(doc.metadata.ar, 'Artist');
  assert.deepEqual(doc.lines, [
    { timeMs: 1200, text: 'First line' },
    { timeMs: 2340, text: 'Second line' }
  ]);
});

test('expands multiple timestamps and applies bounded offset', () => {
  const doc = parseLyrics('[offset:+500]\n[00:01.00][00:02.00]Repeated');
  assert.deepEqual(doc.lines, [
    { timeMs: 1500, text: 'Repeated' },
    { timeMs: 2500, text: 'Repeated' }
  ]);
  assert.equal(doc.offsetMs, 500);
});

test('sorts timed lines and maps playback position to the active line', () => {
  const doc = parseLyrics('[00:03]Third\n[00:01]First\n[00:02]Second');
  assert.equal(activeLyricIndex(doc, 0), -1);
  assert.equal(activeLyricIndex(doc, 1999), 0);
  assert.equal(activeLyricIndex(doc, 2000), 1);
  assert.equal(activeLyricIndex(doc, 9999), 2);
});

test('plain text remains untimed and does not invent timestamps', () => {
  const doc = parseLyrics('[ti:Notes]\nA line\nAnother line');
  assert.equal(doc.type, 'plain');
  assert.deepEqual(doc.lines, [{ text: 'A line' }, { text: 'Another line' }]);
  assert.equal(activeLyricIndex(doc, 5000), -1);
});

test('rejects oversized input, too many lines and malformed timestamps', () => {
  assert.throws(() => parseLyrics('x'.repeat(300000)), /too large/);
  assert.throws(() => parseLyrics(Array(5002).fill('x').join('\n')), /too many lines/);
  assert.throws(() => parseLyrics('[00:99]Bad'), /invalid timestamp/);
  assert.throws(() => parseLyrics('[01:xx]Bad'), /malformed timestamp/);
  assert.throws(() => parseLyrics('[999:59]Too long'), /exceeds/);
});

test('clamps negative offset results to zero and tolerates a UTF-8 BOM', () => {
  const doc = parseLyrics('\uFEFF[offset:-5000]\n[00:01]Start');
  assert.equal(doc.lines[0].timeMs, 0);
});
