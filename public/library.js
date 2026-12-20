// Shatsu's original local music library; no third-party application source reused.
const STORAGE_KEY = 'shatsu.library.v2';
const LEGACY_STORAGE_KEY = 'shatsu.library.v1';
const ARTWORK_HOSTS = new Set(['i.ytimg.com', 'i.scdn.co']);

export function cleanArtwork(input) {
  if (typeof input !== 'string' || input.length > 2048) return '';
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || !ARTWORK_HOSTS.has(url.hostname.toLowerCase())
      || url.username || url.password || url.port) return '';
    return url.href;
  } catch { return ''; }
}
const MAX_FAVORITES = 250;
const MAX_PLAYLISTS = 20;
const MAX_SONGS = 200;

export function cleanTrack(input) {
  if (!input || typeof input !== 'object') return null;
  const provider = input.provider;
  const id = provider === 'youtube' ? input.videoId : input.trackId;
  if (typeof id !== 'string') return null;
  if (provider === 'youtube' && !/^[a-zA-Z0-9_-]{11}$/.test(id)) return null;
  if (provider === 'spotify' && !/^[a-zA-Z0-9]{22}$/.test(id)) return null;
  if (provider === 'audius' && !/^[a-zA-Z0-9]{2,32}$/.test(id)) return null;
  if (!['youtube', 'spotify', 'audius'].includes(provider)) return null;
  return {
    provider,
    ...(provider === 'youtube' ? { videoId: id } : { trackId: id }),
    title: String(input.title || 'Untitled song').trim().slice(0, 100) || 'Untitled song',
    artist: String(input.artist || '').trim().slice(0, 80),
    ...(cleanArtwork(input.image) ? { image: cleanArtwork(input.image) } : {})
  };
}
export function filterTracks(input, { query = '', provider = 'all' } = {}) {
  const needle = String(query || '').trim().toLowerCase();
  const selectedProvider = ['all', 'youtube', 'audius', 'spotify'].includes(provider) ? provider : 'all';
  return (Array.isArray(input) ? input : []).map(cleanTrack).filter(Boolean).filter(track =>
    (selectedProvider === 'all' || track.provider === selectedProvider)
    && (!needle || (track.title + ' ' + track.artist).toLowerCase().includes(needle)));
}
export function trackKey(track) {
  const t = cleanTrack(track);
  return t ? t.provider + ':' + (t.videoId || t.trackId) : '';
}
function dedupe(input, max = MAX_SONGS) {
  const seen = new Set();
  return (Array.isArray(input) ? input : []).map(cleanTrack).filter(track => {
    const key = trackKey(track);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, max);
}
export function normalizeLibrary(input) {
  const raw = input && typeof input === 'object' ? input : {};
  const usedIds = new Set();
  return {
    version: 2,
    favorites: dedupe(raw.favorites, MAX_FAVORITES),
    playlists: (Array.isArray(raw.playlists) ? raw.playlists : []).slice(0, MAX_PLAYLISTS)
      .map((p, i) => {
        let id = typeof p?.id === 'string' && /^[a-z0-9-]{1,50}$/i.test(p.id) && !usedIds.has(p.id)
          ? p.id : 'import-' + (i + 1);
        let suffix = 1;
        while (usedIds.has(id)) id = 'import-' + (i + 1) + '-' + suffix++;
        usedIds.add(id);
        return { id, name: String(p?.name || 'Playlist').trim().slice(0, 40) || 'Playlist',
          songs: dedupe(p?.songs, MAX_SONGS) };
      })
  };
}
export class MusicLibrary {
  constructor(storage) {
    this.storage = storage;
    let raw = null;
    let legacy = false;
    try {
      const current = storage?.getItem(STORAGE_KEY);
      if (current) raw = JSON.parse(current);
      else {
        const previous = storage?.getItem(LEGACY_STORAGE_KEY);
        if (previous) { raw = JSON.parse(previous); legacy = true; }
      }
    } catch { raw = null; }
    this.data = normalizeLibrary(raw || {});
    if (legacy) {
      try { this.persist(); } catch { /* Keep the readable in-memory copy if migration cannot be written. */ }
    }
  }
  persistData(next) {
    try { this.storage?.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch { throw new Error('Your device could not save your library. Check available storage.'); }
    this.data = next;
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('shatsu:librarychange'));
  }
  commit(mutator) {
    const next = normalizeLibrary(JSON.parse(JSON.stringify(this.data)));
    mutator(next);
    this.persistData(next);
  }
  reload() {
    try {
      const raw = this.storage?.getItem(STORAGE_KEY);
      this.data = raw ? normalizeLibrary(JSON.parse(raw)) : normalizeLibrary({});
      return true;
    } catch { return false; }
  }
  persist() { this.persistData(this.data); }
  isFavorite(track) { return this.data.favorites.some(t => trackKey(t) === trackKey(track)); }
  toggleFavorite(input) {
    const track = cleanTrack(input);
    if (!track) throw new Error('Select a valid track first.');
    const index = this.data.favorites.findIndex(item => trackKey(item) === trackKey(track));
    if (index >= 0) {
      this.commit(next => { next.favorites.splice(index, 1); });
      return false;
    }
    if (this.data.favorites.length >= MAX_FAVORITES) throw new Error('Liked Songs limit reached (250).');
    this.commit(next => { next.favorites.unshift(track); });
    return true;
  }
  createPlaylist(name) {
    const trimmed = String(name || '').trim();
    if (!trimmed || trimmed.length > 40) throw new Error('Playlist name must be 1–40 characters.');
    if (this.data.playlists.length >= MAX_PLAYLISTS) throw new Error('Playlist limit reached (20).');
    const id = 'pl-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    this.commit(next => { next.playlists.push({ id, name: trimmed, songs: [] }); });
    return id;
  }
  deletePlaylist(id) {
    const index = this.data.playlists.findIndex(p => p.id === id);
    if (index < 0) throw new Error('Playlist not found.');
    this.commit(next => { next.playlists.splice(index, 1); });
  }
  movePlaylist(id, toIndex) {
    const fromIndex = this.data.playlists.findIndex(p => p.id === id);
    if (fromIndex < 0) throw new Error('Playlist not found.');
    if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex >= this.data.playlists.length)
      throw new Error('Choose a valid playlist position.');
    if (fromIndex === toIndex) return false;
    this.commit(next => {
      const [playlist] = next.playlists.splice(fromIndex, 1);
      next.playlists.splice(toIndex, 0, playlist);
    });
    return true;
  }
  moveInPlaylist(id, input, toIndex) {
    const playlist = this.data.playlists.find(p => p.id === id);
    if (!playlist) throw new Error('Playlist not found.');
    const key = trackKey(input);
    const fromIndex = playlist.songs.findIndex(song => trackKey(song) === key);
    if (!key || fromIndex < 0) throw new Error('Song not found in playlist.');
    if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex >= playlist.songs.length)
      throw new Error('Choose a valid song position.');
    if (fromIndex === toIndex) return false;
    this.commit(next => {
      const target = next.playlists.find(p => p.id === id);
      const [song] = target.songs.splice(fromIndex, 1);
      target.songs.splice(toIndex, 0, song);
    });
    return true;
  }
  renamePlaylist(id, name) {
    const trimmed = String(name || '').trim();
    if (!this.data.playlists.some(p => p.id === id) || !trimmed || trimmed.length > 40)
      throw new Error('Enter a playlist name (1–40 characters).');
    this.commit(next => { next.playlists.find(p => p.id === id).name = trimmed; });
  }
  addToPlaylist(id, input) {
    const track = cleanTrack(input);
    const playlist = this.data.playlists.find(p => p.id === id);
    if (!playlist || !track) throw new Error('Playlist or track not found.');
    if (playlist.songs.some(item => trackKey(item) === trackKey(track))) return false;
    if (playlist.songs.length >= MAX_SONGS) throw new Error('Playlist limit reached (200 songs).');
    this.commit(next => { next.playlists.find(p => p.id === id).songs.push(track); });
    return true;
  }
  removeFromPlaylist(id, track) {
    const playlist = this.data.playlists.find(p => p.id === id);
    if (!playlist) throw new Error('Playlist not found.');
    const key = trackKey(track);
    this.commit(next => {
      const target = next.playlists.find(p => p.id === id);
      target.songs = target.songs.filter(item => trackKey(item) !== key);
    });
  }
  exportJSON() { return JSON.stringify(this.data, null, 2); }
  importJSON(raw, { mode = 'replace' } = {}) {
    if (typeof raw !== 'string' || raw.length > 500000) throw new Error('Invalid library backup.');
    let decoded;
    try { decoded = JSON.parse(raw); } catch { throw new Error('Not a valid Shatsu library file.'); }
    if (!decoded || ![1, 2].includes(decoded.version)) throw new Error('Unsupported library backup version.');
    const incoming = normalizeLibrary(decoded);
    if (mode === 'merge') {
      const merged = normalizeLibrary({
        version: 2,
        favorites: [...this.data.favorites, ...incoming.favorites],
        playlists: [
          ...this.data.playlists,
          ...incoming.playlists.map(playlist => ({
            ...playlist,
            id: this.data.playlists.some(existing => existing.id === playlist.id)
              ? 'import-' + (this.data.playlists.length + 1) + '-' + playlist.id : playlist.id
          }))
        ]
      });
      this.persistData(merged);
      return { favorites: merged.favorites.length, playlists: merged.playlists.length, mode: 'merge' };
    }
    if (mode !== 'replace') throw new Error('Choose Replace or Merge.');
    this.persistData(incoming);
    return { favorites: incoming.favorites.length, playlists: incoming.playlists.length, mode: 'replace' };
  }
}
let singleton;
export function getLibrary() {
  if (!singleton) singleton = new MusicLibrary(typeof window !== 'undefined' ? window.localStorage : null);
  return singleton;
}
