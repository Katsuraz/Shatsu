// Isolated local-file Audio Studio. Provider players are never accepted by this API.
export const AUDIO_STUDIO_LIMITS = Object.freeze({
  fileBytes: 20 * 1024 * 1024,
  durationSeconds: 120,
  channels: 2,
  decodedBytes: 48 * 1024 * 1024,
  sampleRate: 48000
});
export const AUDIO_STUDIO_STORAGE_KEY = 'shatsu.audio-studio.v1';
export const AUDIO_STUDIO_PRESETS = Object.freeze({
  Flat: Object.freeze({ gain: 1, low: 0, mid: 0, high: 0, threshold: -12, ratio: 2, limiter: -1 }),
  Warm: Object.freeze({ gain: 1, low: 3, mid: -1, high: -2, threshold: -16, ratio: 2.5, limiter: -1 }),
  Clear: Object.freeze({ gain: 1, low: -2, mid: 2, high: 3, threshold: -12, ratio: 2, limiter: -1 }),
  Soft: Object.freeze({ gain: .85, low: 1, mid: -1, high: -2, threshold: -20, ratio: 3, limiter: -2 })
});
const EFFECT_ORDER = Object.freeze(['gain', 'low', 'mid', 'high', 'compressor', 'limiter']);
const clamp = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallback;

export function validateAudioFile(file, metadata = {}) {
  if (!file || typeof file !== 'object' || typeof file.size !== 'number') return { ok: false, reason: 'invalid-file' };
  if (file.size <= 0 || file.size > AUDIO_STUDIO_LIMITS.fileBytes) return { ok: false, reason: 'file-size' };
  if (typeof file.type !== 'string' || !file.type.toLowerCase().startsWith('audio/')) return { ok: false, reason: 'unsupported-type' };
  const duration = Number(metadata.duration);
  if (Number.isFinite(duration) && duration > 0) {
    if (duration > AUDIO_STUDIO_LIMITS.durationSeconds) return { ok: false, reason: 'duration' };
    const channels = Number(metadata.channels || 2);
    const sampleRate = Number(metadata.sampleRate || AUDIO_STUDIO_LIMITS.sampleRate);
    if (!Number.isFinite(channels) || channels < 1 || channels > AUDIO_STUDIO_LIMITS.channels) return { ok: false, reason: 'channels' };
    const decodedBytes = duration * sampleRate * channels * 4;
    if (decodedBytes > AUDIO_STUDIO_LIMITS.decodedBytes) return { ok: false, reason: 'decoded-memory' };
    return { ok: true, duration, channels, sampleRate, decodedBytes };
  }
  return { ok: true, metadataPending: true };
}

export function normalizeAudioSettings(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const preset = Object.hasOwn(AUDIO_STUDIO_PRESETS, source.preset) ? source.preset : 'Flat';
  const defaults = AUDIO_STUDIO_PRESETS[preset];
  return {
    version: 1,
    preset,
    bypass: source.bypass === true,
    gain: clamp(source.gain, 0, 2, defaults.gain),
    low: clamp(source.low, -12, 12, defaults.low),
    mid: clamp(source.mid, -12, 12, defaults.mid),
    high: clamp(source.high, -12, 12, defaults.high),
    threshold: clamp(source.threshold, -40, 0, defaults.threshold),
    ratio: clamp(source.ratio, 1, 20, defaults.ratio),
    limiter: clamp(source.limiter, -6, 0, defaults.limiter),
    order: Array.isArray(source.order) ? [...new Set(source.order.filter(id => EFFECT_ORDER.includes(id))), ...EFFECT_ORDER.filter(id => !source.order.includes(id))] : [...EFFECT_ORDER]
  };
}

export function loadAudioSettings(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(AUDIO_STUDIO_STORAGE_KEY);
    return normalizeAudioSettings(raw ? JSON.parse(raw) : null);
  } catch { return normalizeAudioSettings(null); }
}

export function saveAudioSettings(settings, storage = globalThis.localStorage) {
  const normalized = normalizeAudioSettings(settings);
  try { storage?.setItem(AUDIO_STUDIO_STORAGE_KEY, JSON.stringify(normalized)); return true; }
  catch { return false; }
}

export function detectAudioExportSupport(scope = globalThis) {
  const supported = [];
  if (scope.MediaRecorder?.isTypeSupported?.('audio/webm;codecs=opus')) supported.push('audio/webm;codecs=opus');
  if (scope.MediaRecorder?.isTypeSupported?.('audio/mp4')) supported.push('audio/mp4');
  return { supported, fallback: 'audio/wav', note: 'WAV export is available only when the offline renderer is supported.' };
}

export class LocalAudioStudio {
  constructor({ AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext, AudioClass = globalThis.Audio, URLApi = globalThis.URL } = {}) {
    if (!AudioContextClass) throw new Error('Web Audio is not supported on this device.');
    this.AudioContextClass = AudioContextClass;
    this.AudioClass = AudioClass;
    this.URLApi = URLApi;
    this.audio = null;
    this.objectUrl = null;
    this.context = null;
    this.nodes = null;
    this.settings = normalizeAudioSettings(null);
    this.abMode = 'processed';
  }

  async load(file, metadata = {}) {
    const preliminary = validateAudioFile(file);
    if (!preliminary.ok) throw new Error(`Audio file rejected: ${preliminary.reason}.`);
    this.destroy();
    const url = this.URLApi.createObjectURL(file);
    if (!this.AudioClass) { this.URLApi.revokeObjectURL(url); throw new Error('Local audio playback is not supported on this device.'); }
    const audio = new this.AudioClass();
    audio.preload = 'metadata';
    audio.src = url;
    this.objectUrl = url;
    this.audio = audio;
    try {
      await new Promise((resolve, reject) => {
        audio.addEventListener('loadedmetadata', resolve, { once: true });
        audio.addEventListener('error', () => reject(new Error('This audio format could not be decoded.')), { once: true });
        audio.load();
      });
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) throw new Error('The audio duration could not be read.');
      const result = validateAudioFile(file, {
        duration: audio.duration,
        channels: metadata.channels || 2,
        sampleRate: metadata.sampleRate || AUDIO_STUDIO_LIMITS.sampleRate
      });
      if (!result.ok) throw new Error(`Audio file rejected: ${result.reason}.`);
      this.context = new this.AudioContextClass();
      const source = this.context.createMediaElementSource(audio);
      const gain = this.context.createGain();
      const low = this.context.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 180;
      const mid = this.context.createBiquadFilter(); mid.type = 'peaking'; mid.frequency.value = 1000; mid.Q.value = .8;
      const high = this.context.createBiquadFilter(); high.type = 'highshelf'; high.frequency.value = 5000;
      const compressor = this.context.createDynamicsCompressor();
      const limiter = this.context.createDynamicsCompressor(); limiter.ratio.value = 20; limiter.attack.value = .003; limiter.release.value = .08;
      source.connect(gain).connect(low).connect(mid).connect(high).connect(compressor).connect(limiter).connect(this.context.destination);
      this.nodes = { source, gain, low, mid, high, compressor, limiter };
      this.applySettings(this.settings);
      return { audio, duration: audio.duration };
    } catch (error) { this.destroy(); throw error; }
  }

  setABMode(mode) {
    this.abMode = mode === 'original' ? 'original' : 'processed';
    return this.applySettings({ ...this.settings, bypass: this.abMode === 'original' });
  }

  applySettings(input) {
    this.settings = normalizeAudioSettings(input);
    if (!this.nodes) return this.settings;
    const s = this.settings, n = this.nodes;
    n.gain.gain.value = s.bypass ? 1 : s.gain;
    n.low.gain.value = s.bypass ? 0 : s.low;
    n.mid.gain.value = s.bypass ? 0 : s.mid;
    n.high.gain.value = s.bypass ? 0 : s.high;
    n.compressor.threshold.value = s.bypass ? 0 : s.threshold;
    n.compressor.ratio.value = s.bypass ? 1 : s.ratio;
    n.limiter.threshold.value = s.bypass ? 0 : s.limiter;
    for (const node of Object.values(n)) { try { node.disconnect(); } catch {} }
    let previous = n.source;
    for (const id of s.order) { previous.connect(n[id]); previous = n[id]; }
    previous.connect(this.context.destination);
    return s;
  }

  async play() {
    if (!this.audio || !this.context) throw new Error('Load a local audio file first.');
    await this.context.resume();
    return this.audio.play();
  }
  pause() { this.audio?.pause(); }
  destroy() {
    this.audio?.pause();
    if (this.audio) { this.audio.removeAttribute('src'); this.audio.load(); }
    try { for (const node of Object.values(this.nodes || {})) node.disconnect(); } catch {}
    this.nodes = null;
    if (this.context) this.context.close().catch(() => {});
    this.context = null;
    if (this.objectUrl) this.URLApi.revokeObjectURL(this.objectUrl);
    this.objectUrl = null;
    this.audio = null;
  }
}
