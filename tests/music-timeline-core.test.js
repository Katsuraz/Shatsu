import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUSIC_TIMELINE_STORAGE_KEY, MUSIC_TIMELINE_MAX_EVENTS, MUSIC_TIMELINE_MAX_TRACKS,
  normalizeTimelineEvent, normalizeTimelineEvents, loadTimeline, saveTimeline,
  upsertTimelineEvent, removeTimelineTrack, clearTimeline, exportTimeline, getTimelineInsights
} from '../public/music-timeline-core.js';

const now = 1_800_000_000_000;
const event = (overrides = {}) => ({
  id: 'play-1', provider: 'youtube', trackId: 'abcdefghijk',
  title: 'Track', artist: 'Artist', artwork: 'https://i.ytimg.com/vi/abcdefghijk/mqdefault.jpg',
  playedAt: now - 1000, listenedMs: 15000, ...overrides
});

test('normalizes stable provider identity and rejects invalid IDs', () => {
  assert.equal(normalizeTimelineEvent(event(), now).provider, 'youtube');
  assert.equal(normalizeTimelineEvent(event({ provider: 'spotify', trackId: 'abcdefghijk' }), now), null);
  assert.equal(normalizeTimelineEvent(event({ provider: 'other' }), now), null);
  assert.notEqual(normalizeTimelineEvent(event(), now).provider + ':abcdefghijk',
    normalizeTimelineEvent(event({ provider: 'audius', trackId: 'abcdefghijk' }), now)?.provider + ':abcdefghijk');
});

test('bounds metadata and accepts only allowlisted HTTPS artwork', () => {
  const clean = normalizeTimelineEvent(event({ title: 'x'.repeat(200), artwork: 'http://evil.example/art.jpg' }), now);
  assert.equal(clean.title.length, 120);
  assert.equal(clean.artwork, '');
});

test('prunes expired, future and malformed events and de-duplicates IDs', () => {
  const result = normalizeTimelineEvents([
    event(), event(), event({ id: 'old', playedAt: now - 91 * 86400000 }),
    event({ id: 'future', playedAt: now + 6 * 60000 }), null
  ], now);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'play-1');
});

test('enforces event and unique-track limits', () => {
  const events = Array.from({ length: MUSIC_TIMELINE_MAX_TRACKS + 10 }, (_, i) =>
    event({ id: 'event-' + i, provider: 'audius', trackId: 'track' + i, playedAt: now - i }));
  const normalized = normalizeTimelineEvents(events, now);
  assert.equal(new Set(normalized.map(item => item.trackId)).size, MUSIC_TIMELINE_MAX_TRACKS);
  const many = Array.from({ length: MUSIC_TIMELINE_MAX_EVENTS + 20 }, (_, i) =>
    event({ id: 'many-' + i, playedAt: now - i }));
  assert.equal(normalizeTimelineEvents(many, now).length, MUSIC_TIMELINE_MAX_EVENTS);
});

test('stores, loads, removes and clears local history safely', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) || null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
  assert.equal(saveTimeline([event()], storage, now), true);
  assert.equal(JSON.parse(data.get(MUSIC_TIMELINE_STORAGE_KEY)).version, 1);
  assert.equal(loadTimeline(storage, now).length, 1);
  assert.equal(removeTimelineTrack(loadTimeline(storage, now), 'youtube', 'abcdefghijk', now).length, 0);
  assert.equal(clearTimeline(storage), true);
  assert.equal(loadTimeline(storage, now).length, 0);
  assert.equal(loadTimeline({ getItem() { throw new Error('blocked'); } }, now).length, 0);
  assert.equal(saveTimeline([event()], { setItem() { throw new Error('blocked'); } }, now), false);
});

test('upserts session progress and exports only documented fields', () => {
  let records = upsertTimelineEvent([], event(), now);
  records = upsertTimelineEvent(records, event({ listenedMs: 22000 }), now);
  assert.equal(records.length, 1);
  assert.equal(records[0].listenedMs, 22000);
  const parsed = JSON.parse(exportTimeline(records, now));
  assert.equal(parsed.version, 1);
  assert.equal(parsed.events[0].id, 'play-1');
  assert.equal('roomCode' in parsed.events[0], false);
});

test('calculates date-window insights and top tracks', () => {
  const records = [
    event({ id: 'recent-1', listenedMs: 20000, playedAt: now - 1000 }),
    event({ id: 'recent-2', listenedMs: 30000, playedAt: now - 2 * 86400000 }),
    event({ id: 'old', listenedMs: 50000, playedAt: now - 20 * 86400000 })
  ];
  const week = getTimelineInsights(records, 7, now);
  assert.equal(week.playCount, 2);
  assert.equal(week.uniqueTracks, 1);
  assert.equal(week.listenedMs, 50000);
  assert.equal(week.topTracks[0].playCount, 2);
});
