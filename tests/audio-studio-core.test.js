import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_STUDIO_LIMITS, AUDIO_STUDIO_PRESETS, validateAudioFile,
  normalizeAudioSettings, loadAudioSettings, saveAudioSettings, detectAudioExportSupport, encodeWav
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
  assert.equal(AUDIO_STUDIO_LIMITS.exportDurationSeconds, 30);
});
test('normalizes bounded settings and preset defaults', () => {
  assert.deepEqual(normalizeAudioSettings({ preset: 'Warm' }).low, 3);
  assert.equal(normalizeAudioSettings({ preset: 'Custom', gain: 1.4 }).preset, 'Custom');
  const value = normalizeAudioSettings({ gain: 99, low: -99, ratio: 0, bypass: true });
  assert.equal(value.gain, 2);
  assert.equal(value.low, -12);
  assert.equal(value.ratio, 1);
  assert.equal(value.bypass, true);
  assert.deepEqual(normalizeAudioSettings({ order: ['high', 'gain', 'high', 'bad'] }).order, ['high', 'gain', 'low', 'mid', 'compressor', 'limiter']);
});
test('stores only normalized settings and tolerates unavailable storage', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) || null, setItem: (key, value) => data.set(key, value) };
  assert.equal(saveAudioSettings({ preset: 'Clear', high: 7 }, storage), true);
  assert.equal(loadAudioSettings(storage).high, 7);
  assert.equal(saveAudioSettings({ gain: 1 }, { setItem() { throw new Error('blocked'); } }), false);
});
test('export capability reports only formats with an implemented renderer', () => {
  const result = detectAudioExportSupport({ MediaRecorder: { isTypeSupported: type => type.startsWith('audio/webm') } });
  assert.deepEqual(result.supported, []);
  assert.equal(result.fallback, 'none');
  const wavSupport = detectAudioExportSupport({ OfflineAudioContext: class {} });
  assert.deepEqual(wavSupport.supported, ['audio/wav']);
  assert.equal(wavSupport.fallback, null);
});

test('local session owns and releases its object URL and audio graph', async () => {
  const created = [], revoked = [];
  const makeNode = () => ({ connections: [], connect(target) { this.connections.push(target); return this; }, disconnect() { this.connections = []; }, gain: { value: 1 }, frequency: { value: 0 }, Q: { value: 0 }, threshold: { value: 0 }, ratio: { value: 1 }, attack: { value: 0 }, release: { value: 0 }, type: '' });
  class FakeAudio extends EventTarget {
    duration = 30;
    preload = '';
    src = '';
    load() { queueMicrotask(() => this.dispatchEvent(new Event('loadedmetadata'))); }
    pause() {}
    play() { return Promise.resolve(); }
    removeAttribute() { this.src = ''; }
  }
  class FakeContext {
    destination = {};
    createMediaElementSource() { return makeNode(); }
    createGain() { return makeNode(); }
    createBiquadFilter() { return makeNode(); }
    createDynamicsCompressor() { return makeNode(); }
    close() { return Promise.resolve(); }
    resume() { return Promise.resolve(); }
  }
  const { LocalAudioStudio } = await import('../public/audio-studio-core.js');
  const studio = new LocalAudioStudio({
    AudioContextClass: FakeContext,
    AudioClass: FakeAudio,
    URLApi: { createObjectURL() { const url = 'blob:test'; created.push(url); return url; }, revokeObjectURL(url) { revoked.push(url); } }
  });
  await studio.load({ size: 4096, type: 'audio/wav' });
  assert.ok(studio.nodes);
  studio.applySettings({ gain: 1.5, low: 4 });
  assert.equal(studio.nodes.gain.gain.value, 1.5);
  studio.setABMode('original');
  assert.equal(studio.nodes.low.gain.value, 0);
  assert.deepEqual(studio.nodes.source.connections, [studio.context.destination]);
  studio.setABMode('processed');
  assert.equal(studio.nodes.low.gain.value, 4);
  assert.deepEqual(studio.nodes.source.connections, [studio.nodes.gain]);
  studio.destroy();
  assert.deepEqual(created, ['blob:test']);
  assert.deepEqual(revoked, ['blob:test']);
  assert.equal(studio.nodes, null);
});

test('encodes rendered audio as a valid 16-bit PCM WAV blob', async () => {
  const samples = new Float32Array([-1, 0, 1]);
  const blob = encodeWav({ numberOfChannels: 1, length: 3, sampleRate: 24000, getChannelData: () => samples });
  assert.equal(blob.type, 'audio/wav');
  const bytes = new DataView(await blob.arrayBuffer());
  assert.equal(String.fromCharCode(...new Uint8Array(await blob.slice(0, 4).arrayBuffer())), 'RIFF');
  assert.equal(bytes.getUint32(24, true), 24000);
  assert.equal(bytes.getUint16(34, true), 16);
  assert.equal(bytes.getInt16(44, true), -32768);
  assert.equal(bytes.getInt16(48, true), 32767);
});
