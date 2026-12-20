import { getLibrary, cleanTrack, trackKey, normalizeLibrary, filterTracks } from './library.js';

const $ = id => document.getElementById(id);
function elt(tag, text, klass) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (klass) n.className = klass;
  return n;
}
function btn(text, callback, klass = 'library-action') {
  const n = elt('button', text, klass);
  n.type = 'button';
  n.addEventListener('click', callback);
  return n;
}
function recentTracks() {
  try {
    return (JSON.parse(localStorage.getItem('shatsu.recentTracks.v1') || '[]') || [])
      .map(cleanTrack).filter(Boolean).slice(0, 30);
  } catch { return []; }
}

export function initLibraryUI({ act, isHost, getState, showToast }) {
  const library = getLibrary();
  const root = $('library-panel');
  const content = $('library-content');
  const note = $('library-status');
  const likeButton = $('like-current');
  if (!root || !content || !note || !likeButton) return;
  let activeView = 'liked';
  let activePlaylistId = null;
  let searchQuery = '';
  let providerFilter = 'all';
  const safely = fn => { try { fn(); } catch (e) { showToast(e.message); } };
  const current = () => cleanTrack(getState()?.playback);
  const status = message => { note.textContent = message; };
  async function batch(songs) {
    const selected = songs.slice(0, 30).map(cleanTrack).filter(Boolean);
    if (!selected.length) { status('Select or save a song first.'); return; }
    const result = await act(isHost() ? 'playPlaylist' : 'enqueueBatch', { tracks: selected });
    if (result) showToast('Added ' + selected.length + ' songs to your room.');
  }
  const actionDialog = $('library-action-dialog');
  const actionForm = $('library-action-form');
  const actionTitle = $('library-action-title');
  const actionCopy = $('library-action-copy');
  const actionInput = $('library-action-input');
  const actionLabel = $('library-action-label');
  const actionPlaylist = $('library-action-playlist');
  const actionPlaylistLabel = $('library-action-playlist-label');
  let pendingAction = null;
  function openAction(action) {
    pendingAction = action;
    actionTitle.textContent = action.title;
    actionCopy.textContent = action.message || '';
    actionInput.hidden = action.kind !== 'create' && action.kind !== 'rename';
    actionLabel.hidden = actionInput.hidden;
    actionPlaylist.hidden = action.kind !== 'add';
    actionPlaylistLabel.hidden = actionPlaylist.hidden;
    actionInput.value = action.value || '';
    actionInput.required = !actionInput.hidden;
    actionPlaylist.replaceChildren();
    if (action.kind === 'add') {
      for (const playlist of library.data.playlists) {
        const option = elt('option', playlist.name, '');
        option.value = playlist.id;
        actionPlaylist.append(option);
      }
    }
    $('library-action-submit').textContent = action.submit || 'Save';
    actionDialog.showModal();
    if (!actionInput.hidden) actionInput.focus();
  }
  function closeAction() {
    pendingAction = null;
    if (actionDialog.open) actionDialog.close();
  }
  $('library-action-cancel').addEventListener('click', closeAction);
  $('library-action-cancel-secondary').addEventListener('click', closeAction);
  actionDialog.addEventListener('click', event => {
    if (event.target === actionDialog) closeAction();
  });
  actionForm.addEventListener('submit', event => {
    event.preventDefault();
    const action = pendingAction;
    if (!action) return;
    try {
      if (action.kind === 'create') {
        activePlaylistId = library.createPlaylist(actionInput.value);
        activeView = 'playlists';
        searchQuery = '';
        $('library-search').value = '';
      } else if (action.kind === 'rename') {
        library.renamePlaylist(action.playlistId, actionInput.value);
      } else if (action.kind === 'delete') {
        library.deletePlaylist(action.playlistId);
        activePlaylistId = null;
      } else if (action.kind === 'add') {
        const playlist = library.data.playlists.find(p => p.id === actionPlaylist.value);
        if (!playlist) throw new Error('Choose a playlist first.');
        const added = library.addToPlaylist(playlist.id, action.song);
        showToast(added ? 'Saved to ' + playlist.name : 'Already in that playlist.');
      }
      closeAction();
      render();
    } catch (error) { showToast(error.message); }
  });
  function choosePlaylist(song) {
    if (!library.data.playlists.length) return status('Create a playlist first.');
    openAction({ kind: 'add', title: 'Add to playlist', message: 'Choose where to save this song.', song, submit: 'Add song' });
  }
  window.addEventListener('shatsu:addtoplaylist', event => {
    const song = cleanTrack(event.detail?.track);
    if (!song) return showToast('Select a valid song first.');
    if (!library.data.playlists.length) {
      activeView = 'playlists';
      render();
      status('Create a playlist first, then add this song.');
      return;
    }
    openAction({ kind: 'add', title: 'Add to playlist', message: 'Choose where to save this song.', song, submit: 'Add song' });
  });
  function matchesSong(song) {
    return filterTracks([song], { query: searchQuery, provider: providerFilter }).length > 0;
  }
  function songRow(song, onRemove, onMove, moveIndex = 0, moveCount = 0) {
    const row = elt('div', undefined, 'library-song');
    if (song.image) {
      const art = elt('img', undefined, 'library-song-art');
      art.src = song.image; art.alt = ''; art.loading = 'lazy'; art.referrerPolicy = 'no-referrer';
      row.append(art);
    }
    const detail = elt('div', undefined, 'library-song-name');
    detail.append(elt('strong', song.title), elt('span', (song.artist ? song.artist + ' · ' : '') + song.provider));
    const buttons = elt('div', undefined, 'library-song-actions');
    buttons.append(btn(isHost() ? '▶' : '+ Queue', async () => {
      const result = await act(isHost() ? 'setTrack' : 'enqueue', song);
      if (result) showToast('Song added.');
    }));
    buttons.append(btn('＋', () => choosePlaylist(song), 'library-mini-action'));
    if (onMove) {
      const up = btn('↑', () => safely(() => onMove(song, -1)), 'library-mini-action');
      const down = btn('↓', () => safely(() => onMove(song, 1)), 'library-mini-action');
      up.disabled = moveIndex <= 0;
      down.disabled = moveIndex >= moveCount - 1;
      up.setAttribute('aria-label', 'Move ' + song.title + ' up');
      down.setAttribute('aria-label', 'Move ' + song.title + ' down');
      buttons.append(up, down);
    }
    if (onRemove) buttons.append(btn('✕', () => safely(() => onRemove(song)), 'library-mini-action'));
    row.append(detail, buttons);
    return row;
  }
  function likeState() {
    const song = current();
    likeButton.disabled = !song;
    likeButton.textContent = song && library.isFavorite(song) ? '♥ Liked' : '♡ Like';
  }
  function render() {
    for (const tab of document.querySelectorAll('[data-library-view]')) {
      const selected = tab.dataset.libraryView === activeView;
      tab.classList.toggle('selected', selected);
      tab.setAttribute('aria-pressed', String(selected));
    }
    content.replaceChildren();
    likeState();
    if (activeView === 'liked' || activeView === 'recent') {
      const songs = (activeView === 'liked' ? library.data.favorites : recentTracks()).filter(matchesSong);
      status(activeView === 'liked' ? songs.length + ' matching liked songs · saved on this phone' : songs.length + ' matching recent selections');
      if (!songs.length) content.append(elt('p', searchQuery || providerFilter !== 'all' ? 'No songs match these filters.' : activeView === 'liked' ? 'Tap ♡ on a song to save it.' : 'Your recent selections will appear here.', 'empty-list'));
      else {
        content.append(btn(isHost() ? '▶ Play all' : '+ Queue all', () => batch(songs)));
        for (const song of songs) content.append(songRow(song, activeView === 'liked'
          ? t => library.toggleFavorite(t) : null));
      }
      return;
    }
    const playlist = library.data.playlists.find(p => p.id === activePlaylistId);
    if (!playlist) {
      activePlaylistId = null;
      const playlists = library.data.playlists.filter(p => p.name.toLowerCase().includes(searchQuery)
        && (providerFilter === 'all' || p.songs.some(matchesSong)));
      status(playlists.length + ' saved playlists · stored on this phone');
      if (!playlists.length) content.append(elt('p', searchQuery ? 'No playlists match this search.' : 'Tap Create playlist to start.', 'empty-list'));
      for (const p of playlists) {
        const row = elt('div', undefined, 'library-playlist-row');
        const index = library.data.playlists.findIndex(item => item.id === p.id);
        row.append(elt('strong', p.name + ' · ' + p.songs.length + ' songs'));
        const up = btn('↑', () => safely(() => { library.movePlaylist(p.id, index - 1); render(); }), 'library-mini-action');
        const down = btn('↓', () => safely(() => { library.movePlaylist(p.id, index + 1); render(); }), 'library-mini-action');
        up.disabled = index === 0;
        down.disabled = index === library.data.playlists.length - 1;
        up.setAttribute('aria-label', 'Move ' + p.name + ' up');
        down.setAttribute('aria-label', 'Move ' + p.name + ' down');
        row.append(up, down);
        row.append(btn('Open', () => { activePlaylistId = p.id; render(); }));
        content.append(row);
      }
      return;
    }
    const visibleSongs = playlist.songs.filter(matchesSong);
    status(playlist.name + ' · ' + visibleSongs.length + ' matching songs');
    const commands = elt('div', undefined, 'library-group-actions');
    commands.append(
      btn('← Back', () => { activePlaylistId = null; render(); }),
      btn(isHost() ? '▶ Play all' : '+ Queue all', () => batch(visibleSongs)),
      btn('+ Current', () => {
        const song = current();
        if (!song) return status('Play or select a track first.');
        safely(() => library.addToPlaylist(playlist.id, song));
      }),
      btn('Rename', () => openAction({ kind: 'rename', title: 'Rename playlist', message: 'Choose a name up to 40 characters.', value: playlist.name, playlistId: playlist.id })),
      btn('Delete', () => openAction({ kind: 'delete', title: 'Delete playlist?', message: 'This removes ' + playlist.name + ' from this device. Songs in Liked Songs stay saved.', playlistId: playlist.id, submit: 'Delete playlist' }))
    );
    content.append(commands);
    if (!visibleSongs.length) content.append(elt('p', playlist.songs.length ? 'No songs match these filters.' : 'Save a playing song or a song from search.', 'empty-list'));
    for (const song of visibleSongs) content.append(songRow(song,
      t => { library.removeFromPlaylist(playlist.id, t); render(); },
      (t, delta) => {
        const index = playlist.songs.findIndex(item => trackKey(item) === trackKey(t));
        library.moveInPlaylist(playlist.id, t, index + delta);
        render();
      }, playlist.songs.findIndex(item => trackKey(item) === trackKey(song)), playlist.songs.length));
  }
  for (const tab of document.querySelectorAll('[data-library-view]')) {
    tab.addEventListener('click', () => {
      activeView = tab.dataset.libraryView;
      activePlaylistId = null;
      render();
    });
  }
  $('library-search').addEventListener('input', event => {
    searchQuery = event.target.value.trim().toLowerCase();
    render();
  });
  $('library-provider-filter').addEventListener('change', event => {
    providerFilter = event.target.value;
    render();
  });
  likeButton.addEventListener('click', () => {
    const song = current();
    if (!song) return;
    safely(() => showToast(library.toggleFavorite(song) ? 'Added to Liked Songs.' : 'Removed from Liked Songs.'));
  });
  $('library-create').addEventListener('click', () => openAction({ kind: 'create', title: 'Create playlist', message: 'Give your playlist a name up to 40 characters.', submit: 'Create playlist' }));
  $('library-export').addEventListener('click', () => {
    const blob = new Blob([library.exportJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'shatsu-library.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  const importDialog = $('library-import-dialog');
  const importSummary = $('library-import-summary');
  let pendingImport = null;
  function closeImport() {
    pendingImport = null;
    if (importDialog.open) importDialog.close();
  }
  function applyImport(mode) {
    if (!pendingImport) return;
    try {
      const result = library.importJSON(pendingImport, { mode });
      activePlaylistId = null;
      activeView = 'liked';
      searchQuery = '';
      providerFilter = 'all';
      $('library-search').value = '';
      $('library-provider-filter').value = 'all';
      render();
      closeImport();
      showToast('Library ' + (mode === 'merge' ? 'merged' : 'replaced') + ': ' + result.favorites + ' liked songs, ' + result.playlists + ' playlists.');
    } catch (error) { showToast(error.message); }
  }
  $('library-import-cancel').addEventListener('click', closeImport);
  $('library-import-merge').addEventListener('click', () => applyImport('merge'));
  $('library-import-replace').addEventListener('click', () => applyImport('replace'));
  importDialog.addEventListener('click', event => {
    if (event.target === importDialog) closeImport();
  });
  $('library-import').addEventListener('change', async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 500000) throw new Error('Backup must be under 500 KB.');
      const input = await file.text();
      const decoded = JSON.parse(input);
      if (!decoded || ![1, 2].includes(decoded.version)) throw new Error('Unsupported library backup version.');
      const preview = normalizeLibrary(decoded);
      const sourceFavorites = Array.isArray(decoded.favorites) ? decoded.favorites.length : 0;
      const sourceSongs = Array.isArray(decoded.playlists)
        ? decoded.playlists.reduce((sum, playlist) => sum + (Array.isArray(playlist?.songs) ? playlist.songs.length : 0), 0) : 0;
      const acceptedSongs = preview.playlists.reduce((sum, playlist) => sum + playlist.songs.length, 0);
      const accepted = preview.favorites.length + acceptedSongs;
      const supplied = sourceFavorites + sourceSongs;
      const rejected = Math.max(0, supplied - accepted);
      importSummary.textContent = preview.favorites.length + ' liked songs, ' + preview.playlists.length
        + ' playlists and ' + acceptedSongs + ' playlist songs can be restored. '
        + rejected + ' invalid or duplicate track entries will be skipped. Choose Merge to keep current items, or Replace to overwrite this device library.';
      pendingImport = input;
      importDialog.showModal();
    } catch (error) { showToast(error.message || 'Could not read this backup.'); }
    finally { event.target.value = ''; }
  });
  window.addEventListener('shatsu:librarychange', render);
  window.addEventListener('storage', event => {
    if (event.key === 'shatsu.library.v2' || event.key === null) {
      if (library.reload()) {
        activePlaylistId = library.data.playlists.some(p => p.id === activePlaylistId) ? activePlaylistId : null;
        render();
      }
    }
  });
  window.addEventListener('shatsu:recentchange', () => { if (activeView === 'recent') render(); });
  window.addEventListener('shatsu:roomstate', likeState);
  render();
}
