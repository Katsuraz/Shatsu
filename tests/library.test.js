import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanArtwork, cleanTrack, filterTracks, MusicLibrary, normalizeLibrary, trackKey } from '../public/library.js';
import { RoomStore } from '../lib/rooms.js';

const youtube = { provider: 'youtube', videoId: 'M7lc1UVf-VE', title: 'Example video', artist: 'Example' };
const spotify = { provider: 'spotify', trackId: '4iV5W9uYEdYUVa79Axb7Rh', title: 'Song' };
const audius = { provider: 'audius', trackId: 'D7KyD', title: 'Independent song' };
const store = () => {
  const data = new Map();
  return {
    getItem(key) { return data.get(key) || null; },
    setItem(key, value) { data.set(key, value); }
  };
};

test('like and unlike a track persists local music collection without credentials', () => {
  const storage = store();
  const library = new MusicLibrary(storage);
  assert.equal(library.isFavorite(youtube), false);
  assert.equal(library.toggleFavorite(youtube), true);
  assert.equal(library.toggleFavorite(youtube), false);
  assert.equal(library.toggleFavorite(youtube), true);
  assert.equal(library.isFavorite(youtube), true);
  assert.equal(new MusicLibrary(storage).data.favorites.length, 1);
  assert.deepEqual(cleanTrack({ ...youtube, extra: 'secret' }), youtube);
  assert.equal(trackKey(youtube), 'youtube:M7lc1UVf-VE');
  assert.equal(cleanTrack({ provider: 'youtube', videoId: '../unauthorized', title: 'Bad' }), null);
});

test('create, rename, save, deduplicate, remove and export playlists', () => {
  const library = new MusicLibrary(store());
  const id = library.createPlaylist('Friends mix');
  assert.equal(library.addToPlaylist(id, youtube), true);
  assert.equal(library.addToPlaylist(id, youtube), false);
  library.addToPlaylist(id, audius);
  library.renamePlaylist(id, 'Road trip');
  assert.equal(library.data.playlists[0].name, 'Road trip');
  assert.equal(library.data.playlists[0].songs.length, 2);
  const backup = library.exportJSON();
  const restored = new MusicLibrary(store());
  restored.importJSON(backup);
  assert.equal(restored.data.playlists[0].songs.length, 2);
  restored.removeFromPlaylist(id, youtube);
  assert.equal(restored.data.playlists[0].songs.length, 1);
  restored.deletePlaylist(id);
  assert.equal(restored.data.playlists.length, 0);
  assert.throws(() => restored.createPlaylist(''), /name/);
  assert.throws(() => restored.importJSON('{'), /valid/);
  assert.deepEqual(normalizeLibrary({ favorites: [youtube, youtube], playlists: [] }).favorites, [youtube]);
});

test('host can start saved playlist; guest can queue a batch; guests cannot reorder', () => {
  const rooms = new RoomStore();
  const host = rooms.create('Host');
  const guest = rooms.join(host.code, 'Friend');
  const songs = [youtube, spotify, audius];
  const result = rooms.action(host.code, host.token, { type: 'playPlaylist', tracks: songs });
  assert.equal(result.state.playback.provider, 'youtube');
  assert.equal(result.state.queue.length, 2);
  assert.equal(result.state.playback.playing, true);
  assert.throws(() => rooms.action(host.code, guest.token,
    { type: 'playPlaylist', tracks: songs }), /host/);
  rooms.action(host.code, guest.token, { type: 'enqueueBatch', tracks: [youtube] });
  assert.equal(rooms.get(host.code).queue.length, 3);
  const id = rooms.get(host.code).queue[2].id;
  const moved = rooms.action(host.code, host.token, { type: 'moveQueued', id, toIndex: 0 });
  assert.equal(moved.state.queue[0].id, id);
  assert.throws(() => rooms.action(host.code, guest.token,
    { type: 'moveQueued', id, toIndex: 1 }), /host/);
  assert.throws(() => rooms.action(host.code, host.token,
    { type: 'enqueueBatch', tracks: Array(31).fill(youtube) }), /1–30/);
  assert.throws(() => rooms.action(host.code, guest.token,
    { type: 'enqueueBatch', tracks: [{ provider: 'bad', trackId: 'ok' }] }), /provider|Invalid|Unsupported/i);
});

test('v1 local library migrates to v2 and preserves supported collections', () => {
  const data = new Map([['shatsu.library.v1', JSON.stringify({
    version: 1, favorites: [youtube], playlists: [{ id: 'old-list', name: 'Old list', songs: [audius] }]
  })]]);
  const storage = {
    getItem(key) { return data.get(key) || null; },
    setItem(key, value) { data.set(key, value); }
  };
  const library = new MusicLibrary(storage);
  assert.equal(library.data.version, 2);
  assert.equal(library.data.favorites[0].videoId, youtube.videoId);
  assert.equal(library.data.playlists[0].songs[0].trackId, audius.trackId);
  assert.equal(JSON.parse(data.get('shatsu.library.v2')).version, 2);
});

test('library artwork accepts only allowlisted HTTPS provider image hosts', () => {
  const safe = 'https://i.ytimg.com/vi/M7lc1UVf-VE/mqdefault.jpg';
  assert.equal(cleanArtwork(safe), safe);
  assert.equal(cleanArtwork('https://i.scdn.co/image/abc'), 'https://i.scdn.co/image/abc');
  assert.equal(cleanArtwork('http://i.ytimg.com/image.jpg'), '');
  assert.equal(cleanArtwork('https://evil.example/image.jpg'), '');
  assert.equal(cleanArtwork('https://i.ytimg.com.evil.example/image.jpg'), '');
  assert.equal(cleanArtwork('javascript:alert(1)'), '');
  assert.equal(cleanTrack({ ...youtube, image: safe }).image, safe);
  assert.equal(cleanTrack({ ...youtube, image: 'https://evil.example/image.jpg' }).image, undefined);
});

test('v1 backup imports into the current v2 format', () => {
  const library = new MusicLibrary(store());
  library.importJSON(JSON.stringify({ version: 1, favorites: [youtube], playlists: [] }));
  assert.equal(library.data.version, 2);
  assert.equal(library.data.favorites.length, 1);
  assert.equal(JSON.parse(library.exportJSON()).version, 2);
});

test('playlists and their tracks can be reordered with stable identity', () => {
  const library = new MusicLibrary(store());
  const first = library.createPlaylist('First');
  const second = library.createPlaylist('Second');
  const third = library.createPlaylist('Third');
  assert.equal(library.movePlaylist(third, 0), true);
  assert.deepEqual(library.data.playlists.map(p => p.name), ['Third', 'First', 'Second']);
  assert.equal(library.movePlaylist(third, 0), false);
  assert.throws(() => library.movePlaylist('missing', 0), /not found/);
  const playlistId = library.data.playlists[0].id;
  library.addToPlaylist(playlistId, youtube);
  library.addToPlaylist(playlistId, spotify);
  library.addToPlaylist(playlistId, audius);
  assert.equal(library.moveInPlaylist(playlistId, audius, 0), true);
  const orderedPlaylist = library.data.playlists.find(item => item.id === playlistId);
  assert.deepEqual(orderedPlaylist.songs.map(trackKey), [trackKey(audius), trackKey(youtube), trackKey(spotify)]);
  assert.equal(library.moveInPlaylist(playlistId, audius, 0), false);
  assert.throws(() => library.moveInPlaylist(playlistId, { provider: 'bad' }, 0), /not found/);
  assert.throws(() => library.moveInPlaylist(playlistId, youtube, 99), /position/);
});

test('merge import preserves existing likes and playlists without duplicate tracks', () => {
  const library = new MusicLibrary(store());
  library.toggleFavorite(youtube);
  const existing = library.createPlaylist('Existing');
  library.addToPlaylist(existing, youtube);
  const incoming = {
    version: 1,
    favorites: [youtube, spotify],
    playlists: [{ id: existing, name: 'Imported copy', songs: [audius] }]
  };
  const result = library.importJSON(JSON.stringify(incoming), { mode: 'merge' });
  assert.equal(result.mode, 'merge');
  assert.equal(library.data.favorites.length, 2);
  assert.equal(library.data.playlists.length, 2);
  assert.equal(library.data.playlists[0].name, 'Existing');
  assert.equal(library.data.playlists[1].name, 'Imported copy');
  assert.notEqual(library.data.playlists[0].id, library.data.playlists[1].id);
  assert.equal(library.data.playlists[1].songs[0].trackId, audius.trackId);
});

test('failed local storage writes do not mutate the in-memory library', () => {
  const storage = {
    getItem() { return null; },
    setItem() { throw new Error('quota exceeded'); }
  };
  const library = new MusicLibrary(storage);
  assert.throws(() => library.toggleFavorite(youtube), /could not save/);
  assert.equal(library.data.favorites.length, 0);
  assert.throws(() => library.createPlaylist('Cannot save'), /could not save/);
  assert.equal(library.data.playlists.length, 0);
});

test('collection filtering searches title and artist without changing order', () => {
  const tracks = [
    { ...youtube, artist: 'Example Artist' },
    { ...spotify, title: 'Night Drive', artist: 'Various' },
    audius
  ];
  assert.deepEqual(filterTracks(tracks, { query: 'example' }).map(trackKey), [trackKey(youtube)]);
  assert.deepEqual(filterTracks(tracks, { provider: 'spotify' }).map(trackKey), [trackKey(spotify)]);
  assert.deepEqual(filterTracks(tracks, { query: 'song', provider: 'audius' }).map(trackKey), [trackKey(audius)]);
  assert.deepEqual(filterTracks(tracks, { query: 'missing' }), []);
  assert.deepEqual(filterTracks(tracks).map(trackKey), tracks.map(trackKey));
});

test('library normalization makes duplicate or invalid playlist IDs unique', () => {
  const normalized = normalizeLibrary({
    playlists: [
      { id: 'same', name: 'One', songs: [] },
      { id: 'same', name: 'Two', songs: [] },
      { id: 'bad/id', name: 'Three', songs: [] },
      { id: 'import-3', name: 'Four', songs: [] }
    ]
  });
  const ids = normalized.playlists.map(playlist => playlist.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids[0], 'same');
});

test('library reloads versioned data written by another local tab', () => {
  const data = new Map();
  const storage = {
    getItem(key) { return data.get(key) || null; },
    setItem(key, value) { data.set(key, value); }
  };
  const first = new MusicLibrary(storage);
  const second = new MusicLibrary(storage);
  second.toggleFavorite(spotify);
  assert.equal(first.data.favorites.length, 0);
  assert.equal(first.reload(), true);
  assert.equal(first.data.favorites[0].trackId, spotify.trackId);
});

test('clearing local storage clears the in-memory library on reload', () => {
  const data = new Map();
  const storage = {
    getItem(key) { return data.get(key) || null; },
    setItem(key, value) { data.set(key, value); }
  };
  const library = new MusicLibrary(storage);
  library.toggleFavorite(youtube);
  data.delete('shatsu.library.v2');
  assert.equal(library.reload(), true);
  assert.equal(library.data.favorites.length, 0);
});


test('invalid and unsupported backups leave the existing library unchanged', () => {
  const library = new MusicLibrary(store());
  library.toggleFavorite(youtube);
  const playlistId = library.createPlaylist('Keep me');
  library.addToPlaylist(playlistId, audius);
  const before = library.exportJSON();
  assert.throws(() => library.importJSON(JSON.stringify({ version: 3, favorites: [spotify], playlists: [] })), /Unsupported/);
  assert.throws(() => library.importJSON(JSON.stringify({ version: 2, favorites: [spotify], playlists: [] }), { mode: 'unknown' }), /Replace or Merge/);
  assert.equal(library.exportJSON(), before);
});

test('merge storage failure preserves both existing and imported collections', () => {
  let failWrites = false;
  const data = new Map();
  const storage = {
    getItem(key) { return data.get(key) || null; },
    setItem(key, value) {
      if (failWrites) throw new Error('quota exceeded');
      data.set(key, value);
    }
  };
  const library = new MusicLibrary(storage);
  library.toggleFavorite(youtube);
  const before = library.exportJSON();
  failWrites = true;
  assert.throws(() => library.importJSON(JSON.stringify({
    version: 2, favorites: [spotify], playlists: [{ id: 'incoming', name: 'Incoming', songs: [audius] }]
  }), { mode: 'merge' }), /could not save/);
  assert.equal(library.exportJSON(), before);
});
