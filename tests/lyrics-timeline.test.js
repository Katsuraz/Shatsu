import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLyrics } from '../public/lyrics.js';
import { KaraokeTimeline, roomPlaybackPositionMs } from '../public/lyrics-timeline.js';

test('room position advances using corrected server clock only while playing', () => {
  const playback = { position: 12, updatedAt: 5000, playing: true };
  assert.equal(roomPlaybackPositionMs(playback, 7000, 100, 0), 14100);
  assert.equal(roomPlaybackPositionMs({ ...playback, playing: false }, 7000, 100, 0), 12000);
});

test('missing or invalid playback data safely maps to zero', () => {
  assert.equal(roomPlaybackPositionMs(null, 5000), 0);
  assert.equal(roomPlaybackPositionMs({ position: NaN, playing: true }, 5000), 0);
});

test('seek and pause snapshots immediately recompute the active lyric', () => {
  const timeline = new KaraokeTimeline();
  timeline.setLyrics(parseLyrics('[00:01]First\n[00:05]Second'));
  assert.equal(timeline.setPlayback({ position: 2, updatedAt: 1000, playing: true }, 0, 2000).index, 0);
  assert.equal(timeline.setPlayback({ position: 5, updatedAt: 2000, playing: false }, 0, 2000).index, 1);
  assert.equal(timeline.update(9000).positionMs, 5000);
});

test('manual offset is bounded, applied locally and resettable', () => {
  const timeline = new KaraokeTimeline();
  timeline.setLyrics(parseLyrics('[00:03]Line'));
  timeline.setPlayback({ position: 2, playing: false }, 0);
  assert.equal(timeline.setManualOffset(1500).index, 0);
  assert.equal(timeline.setManualOffset(90000).positionMs, 62000);
  assert.equal(timeline.resetManualOffset().index, -1);
});

test('track changes replace the timeline snapshot without mutating shared state', () => {
  const timeline = new KaraokeTimeline();
  timeline.setLyrics(parseLyrics('[00:01]First\n[00:04]Second'));
  timeline.setPlayback({ position: 5, playing: false, trackId: 'old' }, 0);
  assert.equal(timeline.update().index, 1);
  assert.equal(timeline.setPlayback({ position: 0, playing: false, trackId: 'new' }, 0).index, -1);
});

test('emits updates for UI consumers and keeps plain lyrics untimed', () => {
  const updates = [];
  const timeline = new KaraokeTimeline({ onUpdate: value => updates.push(value) });
  timeline.setLyrics(parseLyrics('Plain line'));
  const result = timeline.setPlayback({ position: 50, playing: true }, 0);
  assert.equal(result.type, 'plain');
  assert.equal(result.index, -1);
  assert.equal(updates.length, 2);
});

test('reconnect snapshot replaces stale local position with authoritative room position', () => {
  const timeline = new KaraokeTimeline();
  timeline.setLyrics(parseLyrics('[00:02]Two\n[00:08]Eight'));
  timeline.setPlayback({ position: 3, updatedAt: 1000, playing: true }, 0, 2000);
  assert.equal(timeline.update(2000).index, 0);
  const recovered = timeline.setPlayback({ position: 9, updatedAt: 9000, playing: false }, 250, 9000);
  assert.equal(recovered.positionMs, 9250);
  assert.equal(recovered.index, 1);
});
