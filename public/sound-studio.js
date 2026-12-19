/* Shatsu Sound Studio — local UI feedback only.
 * This intentionally never reads, captures, filters, or modifies provider music audio.
 */
const $ = id => document.getElementById(id);
const dialog = $('sound-studio');
if (dialog) {
  const defaults = {
    version: 1, master: 0.75, preset: 'Balanced',
    categories: { interface: 1, playback: 0.85, room: 0.8, chat: 0.8, notifications: 0.9 },
    events: {}
  };
  const catalog = [
    { id: 'click', name: 'Soft click', category: 'interface', wave: 'sine', start: 620, end: 460, duration: .045 },
    { id: 'confirm', name: 'Warm confirm', category: 'interface', wave: 'sine', start: 520, end: 780, duration: .12 },
    { id: 'track', name: 'Track change', category: 'playback', wave: 'triangle', start: 440, end: 660, duration: .18 },
    { id: 'join', name: 'Friend joined', category: 'room', wave: 'sine', start: 520, end: 880, duration: .2 },
    { id: 'message', name: 'New message', category: 'chat', wave: 'triangle', start: 680, end: 540, duration: .09 },
    { id: 'notice', name: 'Notice', category: 'notifications', wave: 'sine', start: 740, end: 520, duration: .14 }
  ];
  const categories = [
    ['interface', 'Interface'], ['playback', 'Playback'], ['room', 'Room activity'],
    ['chat', 'Chat'], ['notifications', 'Notifications']
  ];
  const presets = {
    'Balanced': { master: .75, interface: 1, playback: .85, room: .8, chat: .8, notifications: .9 },
    'Soft ASMR': { master: .55, interface: .55, playback: .65, room: .65, chat: .55, notifications: .6 },
    'Crisp & Tactile': { master: .9, interface: 1.15, playback: 1, room: .9, chat: .9, notifications: 1 },
    'Immersive': { master: .85, interface: .7, playback: 1.1, room: 1.15, chat: .8, notifications: .9 },
    'Minimal': { master: .45, interface: .45, playback: .65, room: .45, chat: .45, notifications: .5 }
  };
  let settings = load();
  let audio = null;
  let activeTab = 'home';
  let lastTrack = '';
  let lastParticipantCount = 0;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem('shatsu.soundStudio') || 'null');
      if (saved?.version !== 1) return JSON.parse(JSON.stringify(defaults));
      return {
        ...JSON.parse(JSON.stringify(defaults)), ...saved,
        categories: { ...defaults.categories, ...(saved.categories || {}) },
        events: saved.events && typeof saved.events === 'object' ? saved.events : {}
      };
    } catch { return JSON.parse(JSON.stringify(defaults)); }
  }
  function save() {
    try { localStorage.setItem('shatsu.soundStudio', JSON.stringify(settings)); }
    catch { status('Settings could not be saved on this device.'); }
  }
  function status(message) {
    const node = $('sound-status');
    if (node) node.textContent = message;
  }
  function eventSettings(id) {
    return settings.events[id] || { enabled: true, volume: 1, pitch: 1 };
  }
  function ensureAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error('Web Audio is not supported in this browser.');
    if (!audio) audio = new Ctx();
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }
  function play(id) {
    const item = catalog.find(entry => entry.id === id);
    if (!item) return;
    const custom = eventSettings(id);
    if (custom.enabled === false || settings.master <= 0) return;
    const gainValue = Math.max(0, Math.min(1, settings.master * (settings.categories[item.category] ?? 1) * (custom.volume ?? 1)));
    if (gainValue < .002) return;
    try {
      const ctx = ensureAudio();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const pitch = Math.max(.5, Math.min(2, custom.pitch ?? 1));
      oscillator.type = item.wave;
      oscillator.frequency.setValueAtTime(item.start * pitch, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, item.end * pitch), now + item.duration);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.min(.12, gainValue * .08), now + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, now + item.duration + .025);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + item.duration + .03);
    } catch (error) { status(error.message || 'Audio preview unavailable.'); }
  }
  function setTab(tab) {
    activeTab = tab;
    dialog.querySelectorAll('[data-sound-tab]').forEach(button => {
      const selected = button.dataset.soundTab === tab;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    dialog.querySelectorAll('[data-sound-page]').forEach(page => { page.hidden = page.dataset.soundPage !== tab; });
  }
  function range(label, value, onInput, max = 1.5, step = .05) {
    const wrap = document.createElement('label');
    wrap.className = 'sound-range';
    const title = document.createElement('span');
    const input = document.createElement('input');
    const output = document.createElement('output');
    input.type = 'range'; input.min = '0'; input.max = String(max); input.step = String(step); input.value = String(value);
    output.textContent = Math.round(value * 100) + '%';
    input.addEventListener('input', () => { output.textContent = Math.round(Number(input.value) * 100) + '%'; onInput(Number(input.value)); });
    title.textContent = label; wrap.append(title, input, output); return wrap;
  }
  function renderMixer() {
    const root = $('sound-mixer'); root.replaceChildren();
    root.append(range('Master volume', settings.master, value => { settings.master = value; save(); }, 1.5));
    for (const [key, label] of categories) {
      root.append(range(label, settings.categories[key] ?? 1, value => { settings.categories[key] = value; save(); }));
    }
  }
  function renderLibrary(query = '') {
    const root = $('sound-library'); root.replaceChildren();
    for (const item of catalog.filter(entry => (entry.name + ' ' + entry.category).toLowerCase().includes(query.toLowerCase()))) {
      const row = document.createElement('div'); row.className = 'sound-row';
      const copy = document.createElement('div'); copy.className = 'sound-row-copy';
      const name = document.createElement('strong'); name.textContent = item.name;
      const group = document.createElement('span'); group.textContent = item.category;
      copy.append(name, group);
      const controls = document.createElement('div'); controls.className = 'sound-event-controls';
      const preview = document.createElement('button'); preview.type = 'button'; preview.textContent = 'Preview'; preview.addEventListener('click', () => play(item.id));
      const enabled = document.createElement('input'); enabled.type = 'checkbox'; enabled.checked = eventSettings(item.id).enabled !== false; enabled.setAttribute('aria-label', 'Enable ' + item.name);
      enabled.addEventListener('change', () => { settings.events[item.id] = { ...eventSettings(item.id), enabled: enabled.checked }; save(); });
      const custom = eventSettings(item.id);
      const volume = document.createElement('input'); volume.type = 'range'; volume.min = '0'; volume.max = '1.5'; volume.step = '.05'; volume.value = String(custom.volume ?? 1); volume.title = 'Sound volume';
      volume.addEventListener('input', () => { settings.events[item.id] = { ...eventSettings(item.id), volume: Number(volume.value) }; save(); });
      const pitch = document.createElement('input'); pitch.type = 'range'; pitch.min = '.5'; pitch.max = '2'; pitch.step = '.05'; pitch.value = String(custom.pitch ?? 1); pitch.title = 'Sound pitch';
      pitch.addEventListener('input', () => { settings.events[item.id] = { ...eventSettings(item.id), pitch: Number(pitch.value) }; save(); });
      controls.append(enabled, preview);
      const detail = document.createElement('div'); detail.className = 'sound-event-tuning';
      const volumeLabel = document.createElement('label'); volumeLabel.append('Volume ', volume);
      const pitchLabel = document.createElement('label'); pitchLabel.append('Pitch ', pitch);
      detail.append(volumeLabel, pitchLabel);
      row.append(copy, controls); root.append(row, detail);
    }
    if (!root.children.length) root.textContent = 'No matching sounds.';
  }
  function renderPresets() {
    const root = $('sound-presets'); root.replaceChildren();
    for (const [name, values] of Object.entries(presets)) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'sound-preset' + (settings.preset === name ? ' selected' : '');
      const title = document.createElement('strong'); title.textContent = name;
      const desc = document.createElement('span');
      desc.textContent = name === 'Soft ASMR' ? 'Gentle and quiet feedback' : name === 'Crisp & Tactile' ? 'Clear, brighter interface sounds' : name === 'Immersive' ? 'More present room and playback cues' : name === 'Minimal' ? 'Only subtle, reduced feedback' : 'A comfortable everyday balance';
      button.append(title, desc);
      button.addEventListener('click', () => {
        settings.preset = name; settings.master = values.master;
        for (const [key] of categories) settings.categories[key] = values[key];
        save(); render(); play('confirm');
      });
      root.append(button);
    }
  }
  function renderTools() {
    const root = $('sound-diagnostics'); root.replaceChildren();
    const rows = [
      ['Audio API', window.AudioContext || window.webkitAudioContext ? 'Available' : 'Unavailable'],
      ['Storage', (() => { try { localStorage.setItem('__shatsu_test', '1'); localStorage.removeItem('__shatsu_test'); return 'Available'; } catch { return 'Unavailable'; } })()],
      ['Output', audio ? audio.state : 'Not initialized yet'],
      ['Scope', 'Local UI sounds only; streamed music is untouched']
    ];
    for (const [name, value] of rows) {
      const row = document.createElement('div'); row.className = 'sound-diagnostic';
      const strong = document.createElement('strong'); strong.textContent = name;
      const span = document.createElement('span'); span.textContent = value;
      row.append(strong, span); root.append(row);
    }
    const test = document.createElement('button'); test.type = 'button'; test.className = 'sound-test'; test.textContent = 'Test sound output';
    test.addEventListener('click', () => { play('confirm'); status('Sound output test requested.'); });
    root.append(test);
  }
  function render() { renderMixer(); renderLibrary($('sound-search')?.value || ''); renderPresets(); renderTools(); }
  $('sound-studio-open')?.addEventListener('click', () => { render(); setTab('home'); dialog.showModal(); });
  $('sound-studio-close')?.addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('[data-sound-tab]').forEach(button => button.addEventListener('click', () => setTab(button.dataset.soundTab)));
  $('sound-search')?.addEventListener('input', event => renderLibrary(event.target.value));
  $('sound-reset')?.addEventListener('click', () => { settings = JSON.parse(JSON.stringify(defaults)); save(); render(); status('Sound settings restored.'); });
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled || dialog.contains(button) || button.id === 'sound-studio-open') return;
    const id = button.id;
    if (['toggle-btn', 'next-btn', 'previous-btn', 'sync-btn', 'enable-audio'].includes(id)) play('click');
    else if (id === 'share-btn' || id === 'copy-btn' || id === 'entry-submit' || id === 'add-btn') play('confirm');
    else if (button.closest('#chat-form')) play('message');
    else if (button.closest('#participants')) play('join');
    else play('click');
  }, true);
  window.addEventListener('shatsu:roomstate', () => {
    const pb = window.shatsuRoomPlayback;
    if (!pb) return;
    const key = [pb.provider, pb.trackId || pb.videoId, pb.revision].join(':');
    if (lastTrack && key !== lastTrack) play('track');
    lastTrack = key;
    const count = Number(pb.participantCount) || 0;
    if (lastParticipantCount && count > lastParticipantCount) play('join');
    lastParticipantCount = count;
  });
  window.addEventListener('shatsu:sound', event => play(event.detail?.id));
  status('Ready. Sound settings are saved on this device.');
  setTab('home');
}
