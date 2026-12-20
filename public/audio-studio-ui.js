import {
  LocalAudioStudio, AUDIO_STUDIO_PRESETS, loadAudioSettings, saveAudioSettings,
  normalizeAudioSettings, detectAudioExportSupport
} from './audio-studio-core.js';

const get = id => document.getElementById(id);
export function initAudioStudioUI() {
  const root = get('audio-studio-panel');
  if (!root) return;
  const file = get('audio-studio-file');
  const status = get('audio-studio-status');
  const preview = get('audio-studio-preview');
  const preset = get('audio-studio-preset');
  const ab = get('audio-studio-ab');
  const bypass = get('audio-studio-bypass');
  const order = get('audio-studio-order');
  const moveUp = get('audio-studio-up');
  const moveDown = get('audio-studio-down');
  const exportButton = get('audio-studio-export');
  let session;
  try { session = new LocalAudioStudio(); }
  catch (error) { file.disabled = true; status.textContent = error.message; return; }
  let settings = loadAudioSettings();
  let originalMode = false;

  for (const name of Object.keys(AUDIO_STUDIO_PRESETS)) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    preset.append(option);
  }
  const fields = {
    gain: get('audio-gain'), low: get('audio-low'), mid: get('audio-mid'), high: get('audio-high'),
    threshold: get('audio-threshold'), ratio: get('audio-ratio'), limiter: get('audio-limiter')
  };
  const labels = Object.fromEntries(Object.keys(fields).map(key => [key, get(`audio-${key}-value`)]));
  function syncControls() {
    preset.value = settings.preset;
    bypass.checked = settings.bypass;
    for (const [key, input] of Object.entries(fields)) {
      input.value = String(settings[key]);
      labels[key].textContent = key === 'gain' ? `${Number(settings[key]).toFixed(2)}×` : String(settings[key]);
    }
    order.replaceChildren();
    for (const id of settings.order) {
      const option = document.createElement('option'); option.value = id; option.textContent = id; order.append(option);
    }
    ab.textContent = originalMode ? 'A/B: Original' : 'A/B: Processed';
  }
  function apply(persist = true) {
    settings = normalizeAudioSettings(settings);
    session.applySettings(settings);
    if (persist) saveAudioSettings(settings);
    syncControls();
  }
  preset.addEventListener('change', () => {
    settings = normalizeAudioSettings({ ...AUDIO_STUDIO_PRESETS[preset.value], preset: preset.value, order: settings.order });
    originalMode = false;
    apply();
  });
  for (const [key, input] of Object.entries(fields)) {
    input.addEventListener('input', () => {
      settings = normalizeAudioSettings({ ...settings, [key]: Number(input.value), preset: 'Custom' });
      apply();
    });
  }
  bypass.addEventListener('change', () => { settings = { ...settings, bypass: bypass.checked, preset: 'Custom' }; apply(); });
  ab.addEventListener('click', () => {
    originalMode = !originalMode;
    session.setABMode(originalMode ? 'original' : 'processed');
    settings = normalizeAudioSettings({ ...settings, bypass: originalMode });
    saveAudioSettings(settings);
    syncControls();
  });
  function move(direction) {
    const index = settings.order.indexOf(order.value);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= settings.order.length) return;
    const next = [...settings.order];
    [next[index], next[target]] = [next[target], next[index]];
    settings = normalizeAudioSettings({ ...settings, order: next, preset: 'Custom' });
    apply();
    order.value = next[target];
  }
  moveUp.addEventListener('click', () => move(-1));
  moveDown.addEventListener('click', () => move(1));
  file.addEventListener('change', async () => {
    const selected = file.files?.[0];
    if (!selected) return;
    status.textContent = 'Checking local audio…';
    try {
      const result = await session.load(selected);
      preview.replaceChildren(result.audio);
      result.audio.controls = true;
      result.audio.setAttribute('aria-label', 'Local Audio Studio preview');
      apply(false);
      status.textContent = `Loaded locally · ${Math.floor(result.duration)} seconds · audio is not uploaded or shared.`;
    } catch (error) { status.textContent = error.message; preview.replaceChildren(); }
  });
  const exportSupport = detectAudioExportSupport();
  exportButton.disabled = true;
  exportButton.title = exportSupport.supported.length
    ? 'Export renderer is not enabled in this build yet.'
    : 'No supported compressed export format detected; WAV renderer is pending.';
  exportButton.addEventListener('click', () => { status.textContent = 'Export rendering is not available yet.'; });
  syncControls();
  window.addEventListener('pagehide', () => session.destroy(), { once: true });
}
