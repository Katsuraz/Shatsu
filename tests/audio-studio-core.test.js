import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_STUDIO_LIMITS, AUDIO_STUDIO_PRESETS, validateAudioFile,
  normalizeAudioSettings, loadAudioSettings, saveAudioSettings, detectAudioExportSupport
} from '../public/audio-studio-core.js';

test('accepts bounded local audio and reports metadata pending', () => {
  assert.deepEqual(validateAudioFile({ size: 1024, type: 'audio/mpeg' }), { ok: true, metadataPending: true });
});
test('rejects invalid, oversized and non-audio files', () => {
  assert.equal(validateAudioFile(null).reason, 'invalid-file');
  assert.equal(validateAudioFile({ size: AUDIO_STUDIO_LIMITS.fileBytes + 1, type: 'audio/mpeg' }).reason, 'file-size');
  assert.equal(validateAudioFile({ size: 100, type: 'text/plain' }).reason, 'unsupported-type');
});
test('enforces duration, channel and decoded-memory budgets', () => {
  const file = { size: 1000, type: 'audio/wav' };
  assert.equal(validateAudioFile(file, { duration: 121, channels: 2, sampleRate: 48000 }).reason, 'duration');
  assert.equal(validateAudioFile(file, { duration: 10, channels: 3, sampleRate: 48000 }).reason, 'channels');
  assert.equal(validateAudioFile(file, { duration: 120, channels: 2, sampleRate: 96000 }).reason, 'decoded-memory');
  assert.equal(validateAudioFile(file, { duration: 120, channels: 2, sampleRate: 48000 }).ok, true);
});
test('normalizes bounded settings and preset defaults', () => {
  assert.deepEqual(normalizeAudioSettings({ preset: 'Warm' }).low, 3);
  const value = normalizeAudioSettings({ gain: 99, low: -99, ratio: 0, bypass: true });
  assert.equal(value.gain, 2);
  assert.equal(value.low, -12);
  assert.equal(value.ratio, 1);
  assert.equal(value.bypass, true);
});
test('stores only normalized settings and tolerates unavailable storage', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) || null, setItem: (key, value) => data.set(key, value) };
  assert.equal(saveAudioSettings({ preset: 'Clear', high: 7 }, storage), true);
  assert.equal(loadAudioSettings(storage).high, 7);
  assert.equal(saveAudioSettings({ gain: 1 }, { setItem() { throw new Error('blocked'); } }), false);
});
test('export capability reports only detected MediaRecorder formats', () => {
  const result = detectAudioExportSupport({ MediaRecorder: { isTypeSupported: type => type.startsWith('audio/webm') } });
  assert.deepEqual(result.supported, ['audio/webm;codecs=opus']);
  assert.equal(result.fallback, 'audio/wav');
});
