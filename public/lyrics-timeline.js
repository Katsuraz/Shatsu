import { activeLyricIndex } from './lyrics.js';

// Room playback.position is seconds; updatedAt and the corrected clock are milliseconds.
export function roomPlaybackPositionMs(playback, nowMs = Date.now(), serverOffsetMs = 0, manualOffsetMs = 0) {
  if (!playback || !Number.isFinite(playback.position)) return 0;
  const baseMs = Math.max(0, playback.position * 1000);
  const elapsedMs = playback.playing && Number.isFinite(playback.updatedAt)
    ? Math.max(0, nowMs + serverOffsetMs - playback.updatedAt) : 0;
  return Math.max(0, baseMs + elapsedMs + manualOffsetMs);
}

export class KaraokeTimeline {
  constructor({ onUpdate = () => {} } = {}) {
    this.document = null;
    this.playback = null;
    this.serverOffsetMs = 0;
    this.manualOffsetMs = 0;
    this.onUpdate = onUpdate;
  }

  setLyrics(document) {
    this.document = document || null;
    return this.update();
  }

  setPlayback(snapshot, serverOffsetMs = this.serverOffsetMs, nowMs = Date.now()) {
    this.playback = snapshot?.playback || snapshot || null;
    this.serverOffsetMs = Number.isFinite(serverOffsetMs) ? serverOffsetMs : 0;
    return this.update(nowMs);
  }

  setManualOffset(offsetMs) {
    this.manualOffsetMs = Math.max(-60000, Math.min(60000, Number.isFinite(offsetMs) ? offsetMs : 0));
    return this.update();
  }

  resetManualOffset() {
    return this.setManualOffset(0);
  }

  update(nowMs = Date.now()) {
    const positionMs = roomPlaybackPositionMs(this.playback, nowMs, this.serverOffsetMs, this.manualOffsetMs);
    const index = activeLyricIndex(this.document, positionMs);
    const result = {
      positionMs,
      index,
      line: index >= 0 ? this.document.lines[index] : null,
      type: this.document?.type || 'unavailable',
      playing: Boolean(this.playback?.playing)
    };
    this.onUpdate(result);
    return result;
  }
}
