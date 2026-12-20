import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Android WebView exposes a system document picker for local files', async () => {
  const source = await readFile(new URL('../android/app/src/main/java/dev/katsuraz/shatsu/MainActivity.java', import.meta.url), 'utf8');
  assert.match(source, /onShowFileChooser\s*\(/);
  assert.match(source, /Intent\.ACTION_OPEN_DOCUMENT/);
  assert.match(source, /Intent\.CATEGORY_OPENABLE/);
  assert.match(source, /Intent\.EXTRA_MIME_TYPES/);
  assert.match(source, /FileChooserParams\.MODE_OPEN_MULTIPLE/);
  assert.match(source, /params\.createIntent\(\)/);
  assert.match(source, /WebChromeClient\.FileChooserParams\.parseResult\(resultCode, data\)/);
  assert.match(source, /\"content\"\.equalsIgnoreCase\(uri\.getScheme\(\)\)/);
  assert.match(source, /page\.getHost\(\)\.equalsIgnoreCase\(trusted\.getHost\(\)\)/);
  assert.match(source, /fileChooserCallback\.onReceiveValue\(null\)/);
});
