import { MUSIC_TIMELINE_MIN_PLAY_MS } from './music-timeline-core.js';

const VALID_PROVIDERS = new Set(['youtube', 'audius', 'spotify']);
const identity = snapshot => snapshot && VALID_PROVIDERS.has(snapshot.provider) && typeof snapshot.trackId === 'string' && snapshot.trackId
  ? `${snapshot.provider}:${snapshot.trackId}` : '';

export class PlaybackObserver {
  constructor({ onQualified = () => {}, minPlayMs = MUSIC_TIMELINE_MIN_PLAY_MS, clock = () => Date.now() } = {}) {
    this.onQualified = onQualified;
    this.minPlayMs = minPlayMs;
    this.clock = clock;
    this.session = null;
    this.ignoredKey = null;
    this.sequence = 0;
  }

  observe(snapshot, now = this.clock()) {
    const key = identity(snapshot);
    if (!key) { this.ignoredKey = null; this.finish(); return null; }
    if (snapshot.ended === true) {
      if (this.ignoredKey === key) this.ignoredKey = null;
      this.finish();
      return null;
    }
    if (this.ignoredKey) {
      if (this.ignoredKey === key) return null;
      this.ignoredKey = null;
    }
    const isAdvancingCandidate = snapshot.playing === true && Number.isFinite(snapshot.positionSeconds) && snapshot.positionSeconds >= 0;
    if (!this.session || this.session.key !== key) {
      this.finish();
      if (!isAdvancingCandidate) return null;
      this.session = {
        key, provider: snapshot.provider, trackId: snapshot.trackId,
        title: String(snapshot.title || 'Unknown track').slice(0, 120),
        artist: String(snapshot.artist || 'Unknown artist').slice(0, 120),
        artwork: String(snapshot.artwork || '').slice(0, 2048),
        playedAt: now, listenedMs: 0, qualified: false, finalized: false,
        lastPosition: null, lastObservedAt: null,
        id: `${key}:${now}:${++this.sequence}`
      };
    }
    const session = this.session;
    session.title = String(snapshot.title || session.title).slice(0, 120);
    session.artist = String(snapshot.artist || session.artist).slice(0, 120);
    session.artwork = String(snapshot.artwork || session.artwork).slice(0, 2048);
    if (!isAdvancingCandidate) {
      if (session.qualified && session.lastPosition !== null && !session.finalized) {
        this.onQualified({ id: session.id, provider: session.provider, trackId: session.trackId,
          title: session.title, artist: session.artist, artwork: session.artwork,
          playedAt: session.playedAt, listenedMs: Math.floor(session.listenedMs), finalized: true });
        session.finalized = true;
      }
      session.lastPosition = null;
      session.lastObservedAt = now;
      return this.snapshot();
    }
    session.finalized = false;
    if (session.lastPosition !== null && session.lastObservedAt !== null) {
      const elapsed = Math.max(0, Math.min(15000, now - session.lastObservedAt));
      const positionDelta = (snapshot.positionSeconds - session.lastPosition) * 1000;
      if (positionDelta > 0 && elapsed > 0) session.listenedMs += Math.min(positionDelta, elapsed * 1.25);
    }
    session.lastPosition = snapshot.positionSeconds;
    session.lastObservedAt = now;
    const durationMs = Number.isFinite(snapshot.durationSeconds) && snapshot.durationSeconds > 0
      ? snapshot.durationSeconds * 1000 : 0;
    const threshold = durationMs > 0 && durationMs < this.minPlayMs
      ? durationMs * .8 : this.minPlayMs;
    if (session.listenedMs >= threshold) {
      const newlyQualified = !session.qualified;
      session.qualified = true;
      this.onQualified({
        id: session.id, provider: session.provider, trackId: session.trackId,
        title: session.title, artist: session.artist, artwork: session.artwork,
        playedAt: session.playedAt, listenedMs: Math.floor(session.listenedMs), newlyQualified
      });
    }
    return this.snapshot();
  }

  snapshot() {
    if (!this.session) return null;
    const { id, provider, trackId, title, artist, artwork, playedAt, listenedMs, qualified } = this.session;
    return { id, provider, trackId, title, artist, artwork, playedAt, listenedMs: Math.floor(listenedMs), qualified };
  }

  finish() {
    const finished = this.snapshot();
    if (finished?.qualified && !this.session.finalized) this.onQualified({ ...finished, finalized: true });
    this.session = null;
    return finished;
  }

  discardCurrent(track = null) {
    const key = identity(track) || this.session?.key || '';
    if (key) this.ignoredKey = key;
    this.session = null;
  }

  reset() { return this.finish(); }
}
