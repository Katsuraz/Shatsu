import { parseLyrics } from './lyrics.js';
import { KaraokeTimeline } from './lyrics-timeline.js';

const byId = id => document.getElementById(id);

export function initKaraokeUI({ getPlayback = () => null, getServerOffset = () => 0 } = {}) {
  const panel = byId('karaoke-panel');
  const input = byId('karaoke-file');
  const status = byId('karaoke-status');
  const lines = byId('karaoke-lines');
  const offsetLabel = byId('karaoke-offset');
  const autoScroll = byId('karaoke-auto-scroll');
  const fontSize = byId('karaoke-font-size');
  const contrast = byId('karaoke-contrast');
  const compact = byId('karaoke-compact');
  const fullscreen = byId('karaoke-fullscreen');
  const offsetDown = byId('karaoke-offset-down');
  const offsetUp = byId('karaoke-offset-up');
  const offsetReset = byId('karaoke-offset-reset');
  if (!panel || !input || !lines) return { setPlayback() {}, clear() {} };

  let documentLyrics = null;
  let activeIndex = -1;
  const timeline = new KaraokeTimeline({ onUpdate: renderActive });

  function renderDocument() {
    lines.replaceChildren();
    if (!documentLyrics) {
      lines.append(makeLine('Import an .lrc or .txt file to begin.', 'karaoke-placeholder'));
      status.textContent = 'Lyrics stay on this device. They are not shared with the room.';
      return;
    }
    status.textContent = documentLyrics.type === 'synced'
      ? `Synced lyrics · ${documentLyrics.lines.length} lines`
      : `Plain lyrics · ${documentLyrics.lines.length} lines · no timestamps`;
    for (const [index, line] of documentLyrics.lines.entries()) {
      const row = makeLine(line.text, 'karaoke-line');
      row.dataset.index = String(index);
      lines.append(row);
    }
    activeIndex = -1;
    renderActive(timeline.update());
  }

  function makeLine(value, className) {
    const node = document.createElement('p');
    node.className = className;
    node.textContent = value;
    return node;
  }

  function renderActive(result) {
    if (!documentLyrics || documentLyrics.type !== 'synced') return;
    const next = result.index;
    if (next === activeIndex) return;
    activeIndex = next;
    for (const node of lines.querySelectorAll('.karaoke-line')) {
      const selected = Number(node.dataset.index) === activeIndex;
      node.classList.toggle('active', selected);
      if (selected) node.setAttribute('aria-current', 'true');
      else node.removeAttribute('aria-current');
    }
    if (activeIndex >= 0 && autoScroll.checked && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lines.querySelector(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 256 * 1024) { status.textContent = 'This lyrics file is too large (256 KiB maximum).'; input.value = ''; return; }
    try {
      const parsed = parseLyrics(await file.text());
      documentLyrics = parsed;
      timeline.setLyrics(parsed);
      renderDocument();
    } catch (error) {
      documentLyrics = null;
      timeline.setLyrics(null);
      renderDocument();
      status.textContent = error.message || 'Could not read this lyrics file.';
    }
  });

  function updateOffset() {
    offsetLabel.textContent = `${timeline.manualOffsetMs > 0 ? '+' : ''}${(timeline.manualOffsetMs / 1000).toFixed(1)}s`;
    timeline.update();
  }
  offsetDown.addEventListener('click', () => { timeline.setManualOffset(timeline.manualOffsetMs - 500); updateOffset(); });
  offsetUp.addEventListener('click', () => { timeline.setManualOffset(timeline.manualOffsetMs + 500); updateOffset(); });
  offsetReset.addEventListener('click', () => { timeline.resetManualOffset(); updateOffset(); });
  fontSize.addEventListener('input', () => panel.style.setProperty('--karaoke-font-size', `${fontSize.value}px`));
  contrast.addEventListener('change', () => panel.classList.toggle('karaoke-high-contrast', contrast.checked));
  compact.addEventListener('click', () => {
    const enabled = panel.classList.toggle('karaoke-is-compact');
    compact.setAttribute('aria-pressed', String(enabled));
    compact.textContent = enabled ? 'Expand' : 'Compact';
  });
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === panel) await document.exitFullscreen();
      else if (panel.requestFullscreen) await panel.requestFullscreen();
      else status.textContent = 'Fullscreen is not supported in this browser.';
    } catch { status.textContent = 'Fullscreen could not be opened on this device.'; }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement === panel ? 'Exit full screen' : 'Full screen';
  });

  function setPlayback(playback, serverOffsetMs = 0) {
    timeline.setPlayback(playback, serverOffsetMs);
  }
  function clear() {
    documentLyrics = null;
    timeline.setLyrics(null);
    input.value = '';
    renderDocument();
  }
  renderDocument();
  return { setPlayback, clear, timeline };
}
