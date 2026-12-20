export const MUSIC_TIMELINE_STORAGE_KEY = 'shatsu.musicTimeline.v1';
export const MUSIC_TIMELINE_VERSION = 1;
export const MUSIC_TIMELINE_RETENTION_MS = 90 * 24 * 60 * 60 * 1000;
export const MUSIC_TIMELINE_MAX_EVENTS = 1000;
export const MUSIC_TIMELINE_MIN_PLAY_MS = 15000;
export const MUSIC_TIMELINE_MAX_TRACKS = 500;
const PROVIDERS = new Set(['youtube', 'audius', 'spotify']);
const ARTWORK_HOSTS = new Set(['i.ytimg.com', 'i.scdn.co']);

export function timelineTrackKey(provider, trackId) {
  return PROVIDERS.has(provider) && typeof trackId === 'string' && trackId
    ? `${provider}:${trackId}` : '';
}

export function normalizeTimelineEvent(input, now = Date.now()) {
  if (!input || typeof input !== 'object') return null;
  const { provider } = input;
  const trackId = typeof input.trackId === 'string' ? input.trackId.trim() : '';
  if (provider === 'youtube' && !/^[A-Za-z0-9_-]{11}$/.test(trackId)) return null;
  if (provider === 'spotify' && !/^[A-Za-z0-9]{22}$/.test(trackId)) return null;
  if (provider === 'audius' && !/^[A-Za-z0-9]{2,32}$/i.test(trackId)) return null;
  if (!PROVIDERS.has(provider)) return null;
  const playedAt = Number(input.playedAt);
  const listenedMs = Number(input.listenedMs);
  if (!Number.isFinite(playedAt) || playedAt <= 0 || playedAt > now + 5 * 60 * 1000
    || now - playedAt > MUSIC_TIMELINE_RETENTION_MS
    || !Number.isFinite(listenedMs) || listenedMs <= 0 || listenedMs > 24 * 60 * 60 * 1000) return null;
  let artwork = '';
  if (typeof input.artwork === 'string' && input.artwork.length <= 2048) {
    try {
      const url = new URL(input.artwork);
      if (url.protocol === 'https:' && ARTWORK_HOSTS.has(url.hostname.toLowerCase()) && !url.username && !url.password && !url.port) artwork = url.href;
    } catch {}
  }
  const id = typeof input.id === 'string' && input.id.length <= 160 ? input.id : '';
  if (!id) return null;
  return {
    id, provider, trackId,
    title: String(input.title || 'Unknown track').slice(0, 120),
    artist: String(input.artist || 'Unknown artist').slice(0, 120),
    artwork, playedAt: Math.floor(playedAt), listenedMs: Math.floor(listenedMs)
  };
}

export function normalizeTimelineEvents(input, now = Date.now()) {
  if (!Array.isArray(input)) return [];
  const events = input.map(item => normalizeTimelineEvent(item, now)).filter(Boolean);
  events.sort((a, b) => b.playedAt - a.playedAt);
  const seenIds = new Set(), tracks = new Set(), result = [];
  for (const event of events) {
    if (seenIds.has(event.id)) continue;
    const key = timelineTrackKey(event.provider, event.trackId);
    if (!tracks.has(key) && tracks.size >= MUSIC_TIMELINE_MAX_TRACKS) continue;
    seenIds.add(event.id); tracks.add(key); result.push(event);
    if (result.length >= MUSIC_TIMELINE_MAX_EVENTS) break;
  }
  return result;
}

export function loadTimeline(storage, now = Date.now()) {
  try {
    const target = storage ?? globalThis.localStorage;
    if (!target) return [];
    const raw = target.getItem(MUSIC_TIMELINE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== MUSIC_TIMELINE_VERSION || !Array.isArray(parsed.events)) return [];
    return normalizeTimelineEvents(parsed.events, now);
  } catch { return []; }
}

export function saveTimeline(events, storage, now = Date.now()) {
  const normalized = normalizeTimelineEvents(events, now);
  try {
    const target = storage ?? globalThis.localStorage;
    if (!target) return false;
    target.setItem(MUSIC_TIMELINE_STORAGE_KEY, JSON.stringify({ version: MUSIC_TIMELINE_VERSION, events: normalized }));
    return true;
  } catch { return false; }
}

export function upsertTimelineEvent(events, event, now = Date.now()) {
  const normalized = normalizeTimelineEvent(event, now);
  if (!normalized) return normalizeTimelineEvents(events, now);
  const next = Array.isArray(events) ? events.filter(item => item?.id !== normalized.id) : [];
  next.push(normalized);
  return normalizeTimelineEvents(next, now);
}

export function removeTimelineTrack(events, provider, trackId, now = Date.now()) {
  const key = timelineTrackKey(provider, trackId);
  return normalizeTimelineEvents((Array.isArray(events) ? events : []).filter(item => timelineTrackKey(item?.provider, item?.trackId) !== key), now);
}

export function clearTimeline(storage) {
  try { const target = storage ?? globalThis.localStorage; if (!target) return false; target.removeItem(MUSIC_TIMELINE_STORAGE_KEY); return true; }
  catch { return false; }
}

export function exportTimeline(events, exportedAt = Date.now()) {
  return JSON.stringify({
    version: MUSIC_TIMELINE_VERSION,
    exportedAt,
    events: normalizeTimelineEvents(events, exportedAt)
  }, null, 2);
}

export function getTimelineInsights(events, days = 30, now = Date.now()) {
  const windowMs = Math.max(1, Math.min(90, Number(days) || 30)) * 24 * 60 * 60 * 1000;
  const recent = normalizeTimelineEvents(events, now).filter(event => event.playedAt >= now - windowMs);
  const tracks = new Map(), artists = new Map(), providers = new Map();
  let listenedMs = 0;
  for (const event of recent) {
    listenedMs += event.listenedMs;
    const key = timelineTrackKey(event.provider, event.trackId);
    const track = tracks.get(key) || { provider: event.provider, trackId: event.trackId, title: event.title, artist: event.artist, playCount: 0, listenedMs: 0, lastPlayedAt: event.playedAt };
    track.playCount++; track.listenedMs += event.listenedMs;
    tracks.set(key, track);
    artists.set(event.artist, (artists.get(event.artist) || 0) + event.listenedMs);
    providers.set(event.provider, (providers.get(event.provider) || 0) + event.listenedMs);
  }
  const rank = (a, b) => b.listenedMs - a.listenedMs;
  return {
    days: Math.round(windowMs / (24 * 60 * 60 * 1000)),
    playCount: recent.length,
    uniqueTracks: tracks.size,
    listenedMs,
    topTracks: [...tracks.values()].sort(rank).slice(0, 5),
    topArtists: [...artists].map(([artist, ms]) => ({ artist, listenedMs: ms })).sort(rank).slice(0, 5),
    providers: [...providers].map(([provider, ms]) => ({ provider, listenedMs: ms })).sort(rank)
  };
}
