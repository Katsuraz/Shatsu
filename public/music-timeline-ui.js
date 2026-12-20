import {
  getTimelineInsights, removeTimelineTrack, exportTimeline
} from './music-timeline-core.js';

const get = id => document.getElementById(id);
const providerName = value => value === 'youtube' ? 'YouTube' : value === 'spotify' ? 'Spotify' : 'Audius';
const formatTime = ms => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return seconds >= 3600 ? `${Math.floor(seconds / 3600)}h ${Math.floor(seconds % 3600 / 60)}m`
    : seconds >= 60 ? `${Math.floor(seconds / 60)}m ${seconds % 60}s` : `${seconds}s`;
};

export function initMusicTimelineUI({ getEvents = () => [], getStorageAvailable = () => true, onChange = () => {} } = {}) {
  const root = get('timeline-panel');
  if (!root) return;
  const list = get('timeline-list');
  const status = get('timeline-status');
  const provider = get('timeline-provider');
  const range = get('timeline-range');
  const insights = get('timeline-insights');
  const exportButton = get('timeline-export');
  const clearButton = get('timeline-clear');
  const loadMore = get('timeline-load-more');
  const dialog = get('timeline-clear-dialog');

  function renderInsights(records) {
    const summary = getTimelineInsights(records, Number(range.value), Date.now());
    insights.replaceChildren();
    const cards = [
      ['Confirmed plays', String(summary.playCount)],
      ['Unique tracks', String(summary.uniqueTracks)],
      ['Listening time', formatTime(summary.listenedMs)]
    ];
    for (const [label, value] of cards) {
      const card = document.createElement('div'); card.className = 'timeline-stat';
      const strong = document.createElement('strong'); strong.textContent = value;
      const caption = document.createElement('span'); caption.textContent = label;
      card.append(strong, caption); insights.append(card);
    }
    if (summary.topTracks.length) {
      const top = document.createElement('div'); top.className = 'timeline-top-tracks';
      const heading = document.createElement('strong'); heading.textContent = 'Most listened';
      top.append(heading);
      for (const track of summary.topTracks.slice(0, 3)) {
        const row = document.createElement('span');
        row.textContent = `${track.title} · ${track.playCount} play${track.playCount === 1 ? '' : 's'} · ${formatTime(track.listenedMs)}`;
        top.append(row);
      }
      insights.append(top);
    }
  }

  let visibleCount = 50;
  function render() {
    const all = getEvents();
    const days = Number(range.value) || 30;
    const cutoff = Date.now() - days * 86400000;
    const selected = all.filter(event => (provider.value === 'all' || event.provider === provider.value)
      && event.playedAt >= cutoff).sort((a, b) => b.playedAt - a.playedAt);
    renderInsights(all.filter(event => provider.value === 'all' || event.provider === provider.value));
    list.replaceChildren();
    loadMore.hidden = true;
    exportButton.disabled = all.length === 0;
    clearButton.disabled = all.length === 0;
    status.textContent = !getStorageAvailable()
      ? 'Local storage is unavailable. History will remain only until this page closes.'
      : all.length
        ? `${all.length} confirmed play session${all.length === 1 ? '' : 's'} saved on this device. Selections and queued songs are not counted.`
        : 'No confirmed plays yet. Start listening and your history will appear here.';
    if (!selected.length) {
      const empty = document.createElement('p'); empty.className = 'timeline-empty';
      empty.textContent = all.length ? 'No plays match these filters.' : 'Your Music Timeline is empty.';
      list.append(empty);
      return;
    }
    for (const event of selected.slice(0, visibleCount)) {
      const row = document.createElement('article'); row.className = 'timeline-event';
      if (event.artwork) {
        const art = document.createElement('img'); art.src = event.artwork; art.alt = ''; art.loading = 'lazy'; art.referrerPolicy = 'no-referrer';
        row.append(art);
      } else {
        const art = document.createElement('span'); art.className = 'timeline-art-fallback'; art.textContent = '♫'; row.append(art);
      }
      const copy = document.createElement('div'); copy.className = 'timeline-event-copy';
      const title = document.createElement('strong'); title.textContent = event.title;
      const artist = document.createElement('span'); artist.textContent = event.artist;
      const meta = document.createElement('small'); meta.textContent = `${providerName(event.provider)} · ${new Date(event.playedAt).toLocaleString()} · ${formatTime(event.listenedMs)} listened`;
      copy.append(title, artist, meta);
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'timeline-remove';
      remove.textContent = 'Remove'; remove.setAttribute('aria-label', `Remove ${event.title} from listening history`);
      remove.addEventListener('click', () => {
        const next = removeTimelineTrack(getEvents(), event.provider, event.trackId);
        onChange(next, { removedTrack: { provider: event.provider, trackId: event.trackId } });
        render();
      });
      row.append(copy, remove);
      list.append(row);
    }
    loadMore.hidden = selected.length <= visibleCount;
    loadMore.textContent = `Load ${Math.min(50, selected.length - visibleCount)} older plays`;
  }

  provider.addEventListener('change', () => { visibleCount = 50; render(); });
  range.addEventListener('change', () => { visibleCount = 50; render(); });
  loadMore.addEventListener('click', () => { visibleCount += 50; render(); });
  exportButton.addEventListener('click', () => {
    const records = getEvents();
    if (!records.length) return;
    const blob = new Blob([exportTimeline(records)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url;
    anchor.download = 'shatsu-music-timeline.json';
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  clearButton.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') { dialog.returnValue = 'cancel'; dialog.showModal(); }
    else if (window.confirm('Clear all Music Timeline history stored on this device?')) onChange([], { clear: true });
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'clear') { onChange([], { clear: true }); render(); }
  });
  window.addEventListener('shatsu:timelinechange', render);
  render();
  return { render };
}
