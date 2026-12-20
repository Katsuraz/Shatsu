import test from 'node:test';
import assert from 'node:assert/strict';
import { PlaybackObserver } from '../public/playback-observer.js';

const snapshot = (overrides = {}) => ({
  provider: 'youtube', trackId: 'abcdefghijk', title: 'Track', artist: 'Artist',
  playing: true, positionSeconds: 0, durationSeconds: 180, ...overrides
});

test('qualifies only after 15 seconds of observed advancing local playback', () => {
  const saved = [];
  const observer = new PlaybackObserver({ onQualified: event => saved.push(event) });
  observer.observe(snapshot({ positionSeconds: 0 }), 1000);
  observer.observe(snapshot({ positionSeconds: 5 }), 6000);
  observer.observe(snapshot({ positionSeconds: 10 }), 11000);
  assert.equal(saved.length, 0);
  observer.observe(snapshot({ positionSeconds: 15 }), 16000);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].listenedMs, 15000);
  observer.observe(snapshot({ positionSeconds: 20 }), 21000);
  assert.equal(saved.length, 2);
  assert.equal(saved[0].id, saved[1].id);
});

test('pause and resume do not count paused wall time', () => {
  const saved = [];
  const observer = new PlaybackObserver({ onQualified: event => saved.push(event) });
  observer.observe(snapshot({ positionSeconds: 0 }), 1000);
  observer.observe(snapshot({ positionSeconds: 5 }), 6000);
  observer.observe(snapshot({ playing: false, positionSeconds: 5 }), 90000);
  observer.observe(snapshot({ positionSeconds: 5 }), 100000);
  observer.observe(snapshot({ positionSeconds: 10 }), 105000);
  assert.equal(observer.snapshot().listenedMs, 10000);
  assert.equal(saved.length, 0);
});

test('caps seek jumps to elapsed wall time and ignores backward seeks', () => {
  const observer = new PlaybackObserver();
  observer.observe(snapshot({ positionSeconds: 0 }), 1000);
  observer.observe(snapshot({ positionSeconds: 100 }), 2000);
  assert.equal(observer.snapshot().listenedMs, 1250);
  observer.observe(snapshot({ positionSeconds: 2 }), 3000);
  assert.equal(observer.snapshot().listenedMs, 1250);
});

test('uses 80 percent threshold for short tracks', () => {
  const saved = [];
  const observer = new PlaybackObserver({ onQualified: event => saved.push(event) });
  observer.observe(snapshot({ durationSeconds: 10, positionSeconds: 0 }), 1000);
  observer.observe(snapshot({ durationSeconds: 10, positionSeconds: 4 }), 5000);
  observer.observe(snapshot({ durationSeconds: 10, positionSeconds: 8 }), 9000);
  assert.equal(saved.length, 1);
});

test('track changes finish the previous session and provider IDs remain distinct', () => {
  const observer = new PlaybackObserver();
  observer.observe(snapshot({ positionSeconds: 0 }), 1000);
  const first = observer.snapshot();
  observer.observe(snapshot({ provider: 'audius', trackId: 'audius123', positionSeconds: 0 }), 2000);
  const second = observer.snapshot();
  assert.notEqual(first.id, second.id);
  assert.equal(second.provider, 'audius');
});

test('invalid or non-playing observations never create listening time', () => {
  const observer = new PlaybackObserver();
  observer.observe(snapshot({ playing: false, positionSeconds: 0 }), 1000);
  observer.observe(snapshot({ playing: false, positionSeconds: 50 }), 2000);
  assert.equal(observer.snapshot(), null);
  observer.observe({ provider: 'unknown', trackId: 'x' }, 3000);
  assert.equal(observer.snapshot(), null);
});

test('paused initial room tracks do not create a premature session', () => {
  const observer = new PlaybackObserver();
  assert.equal(observer.observe(snapshot({ playing: false, positionSeconds: 0 }), 1000), null);
  assert.equal(observer.snapshot(), null);
  observer.observe(snapshot({ positionSeconds: 0 }), 60000);
  assert.equal(observer.snapshot().playedAt, 60000);
});

test('an ended track followed by replay creates a distinct qualifying session', () => {
  const saved = [];
  const observer = new PlaybackObserver({ onQualified: event => saved.push(event) });
  observer.observe(snapshot({ positionSeconds: 0, durationSeconds: 180 }), 1000);
  observer.observe(snapshot({ positionSeconds: 6 }), 7000);
  observer.observe(snapshot({ positionSeconds: 12 }), 13000);
  observer.observe(snapshot({ positionSeconds: 16 }), 17000);
  const firstId = observer.snapshot().id;
  observer.observe(snapshot({ playing: false, ended: true, positionSeconds: 180 }), 18000);
  assert.equal(observer.snapshot(), null);
  observer.observe(snapshot({ positionSeconds: 0 }), 20000);
  observer.observe(snapshot({ positionSeconds: 6 }), 26000);
  observer.observe(snapshot({ positionSeconds: 12 }), 32000);
  observer.observe(snapshot({ positionSeconds: 16 }), 36000);
  assert.notEqual(observer.snapshot().id, firstId);
  assert.equal(saved.filter(event => event.newlyQualified).length, 2);
});

test('clearing or removing the active track suppresses the current play until it ends', () => {
  const saved = [];
  const observer = new PlaybackObserver({ onQualified: event => saved.push(event) });
  observer.observe(snapshot({ positionSeconds: 0 }), 1000);
  observer.observe(snapshot({ positionSeconds: 5 }), 6000);
  observer.observe(snapshot({ positionSeconds: 10 }), 11000);
  observer.observe(snapshot({ positionSeconds: 15 }), 16000);
  const firstId = observer.snapshot().id;
  observer.discardCurrent({ provider: 'youtube', trackId: 'abcdefghijk' });
  assert.equal(observer.observe(snapshot({ positionSeconds: 20 }), 21000), null);
  observer.observe(snapshot({ playing: false, ended: true, positionSeconds: 180 }), 22000);
  observer.observe(snapshot({ positionSeconds: 0 }), 23000);
  observer.observe(snapshot({ positionSeconds: 5 }), 28000);
  observer.observe(snapshot({ positionSeconds: 10 }), 33000);
  observer.observe(snapshot({ positionSeconds: 15 }), 38000);
  assert.notEqual(observer.snapshot().id, firstId);
  assert.equal(saved.filter(event => event.newlyQualified).length, 2);
});
