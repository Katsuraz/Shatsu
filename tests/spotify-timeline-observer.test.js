import test from 'node:test';
import assert from 'node:assert/strict';
import { SpotifyController } from '../public/spotify.js';

test('Spotify observer receives only the matching local player track snapshot', async () => {
  const observed = [];
  const controller = new SpotifyController(() => {}, snapshot => observed.push(snapshot));
  controller.tokens = { access_token: 'test-token', expires_at: Date.now() + 3600000 };
  controller.request = async (_method, path) => {
    if (path === '/me/player') return {
      is_playing: true, progress_ms: 5000,
      item: { id: '1234567890123456789012', name: 'Song', duration_ms: 180000,
        artists: [{ name: 'Artist' }], album: { images: [{ url: 'https://i.scdn.co/image/test' }] } }
    };
    return null;
  };
  await controller.syncPlayback({ provider: 'spotify', trackId: '1234567890123456789012', title: 'Song', playing: true }, 5, true);
  assert.equal(observed.length, 1);
  assert.equal(observed[0].playing, true);
  assert.equal(observed[0].positionSeconds, 5);
  assert.equal(observed[0].artist, 'Artist');
  assert.equal(observed[0].artwork, 'https://i.scdn.co/image/test');
});

test('Spotify observer marks a non-matching local track as not playing the room track', async () => {
  const observed = [];
  const controller = new SpotifyController(() => {}, snapshot => observed.push(snapshot));
  controller.tokens = { access_token: 'test-token', expires_at: Date.now() + 3600000 };
  controller.request = async () => ({ is_playing: true, progress_ms: 5000, item: { id: 'differenttrackid00000000' } });
  await controller.syncPlayback({ provider: 'spotify', trackId: '1234567890123456789012', title: 'Room song', playing: true }, 5, true);
  assert.equal(observed[0].playing, false);
  assert.equal(observed[0].trackId, '1234567890123456789012');
});

test('Spotify end-of-track observation finalizes the local history session', async () => {
  const observed = [];
  const controller = new SpotifyController(() => {}, snapshot => observed.push(snapshot));
  controller.tokens = { access_token: 'test-token', expires_at: Date.now() + 3600000 };
  controller.request = async () => ({
    is_playing: false, progress_ms: 179500,
    item: { id: '1234567890123456789012', name: 'Song', duration_ms: 180000 }
  });
  await controller.syncPlayback({ provider: 'spotify', trackId: '1234567890123456789012', title: 'Song', playing: false }, 179.5, true);
  assert.equal(observed[0].ended, true);
});
