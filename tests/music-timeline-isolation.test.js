import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Music Timeline storage and UI modules have no network transport', async () => {
  const files = await Promise.all([
    'public/music-timeline-core.js', 'public/playback-observer.js', 'public/music-timeline-ui.js'
  ].map(path => readFile(new URL('../' + path, import.meta.url), 'utf8')));
  const source = files.join('\n');
  assert.doesNotMatch(source, /\bfetch\s*\(|XMLHttpRequest|sendBeacon/);
});

test('app persists timeline events locally rather than calling a timeline API', async () => {
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(app, /saveTimeline\(musicTimelineEvents\)/);
  assert.doesNotMatch(app, /api\([^)]*timeline/i);
});
