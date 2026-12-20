import test from 'node:test';
import assert from 'node:assert/strict';
import { PlaybackObserver } from '../public/playback-observer.js';

test('observer accepts confirmed snapshots from YouTube, Audius and Spotify identities', () => {
  const results = [];
  const observer = new PlaybackObserver({ onQualified: event => results.push(event) });
  const tracks = [
    { provider: 'youtube', trackId: 'abcdefghijk' },
    { provider: 'audius', trackId: 'audius123' },
    { provider: 'spotify', trackId: '1234567890123456789012' }
  ];
  let now = 1000;
  for (const track of tracks) {
    observer.observe({ ...track, playing: true, positionSeconds: 0, durationSeconds: 120 }, now);
    observer.observe({ ...track, playing: true, positionSeconds: 5, durationSeconds: 120 }, now + 5000);
    observer.observe({ ...track, playing: true, positionSeconds: 10, durationSeconds: 120 }, now + 10000);
    observer.observe({ ...track, playing: true, positionSeconds: 15, durationSeconds: 120 }, now + 15000);
    now += 20000;
  }
  assert.deepEqual(results.filter(event => event.newlyQualified).map(event => event.provider), ['youtube', 'audius', 'spotify']);
});
