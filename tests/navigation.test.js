import test from 'node:test';
import assert from 'node:assert/strict';
import { SHATSU_ROUTES, normalizeRoute, routeFromLocation, routeUrl } from '../public/navigation.js';

test('navigation exposes a closed, stable route set', () => {
  assert.deepEqual(SHATSU_ROUTES, ['home', 'listen', 'discover', 'library', 'timeline', 'room', 'settings']);
});

test('room routes default to Home without a room and Listen with a room', () => {
  assert.equal(normalizeRoute('discover', false), 'home');
  assert.equal(normalizeRoute('', false), 'home');
  assert.equal(normalizeRoute('', true), 'listen');
  assert.equal(normalizeRoute('unknown', true), 'listen');
  assert.equal(normalizeRoute('home', true), 'listen');
  assert.equal(normalizeRoute('#library', true), 'library');
});

test('location route parsing is allowlisted and room-aware', () => {
  assert.equal(routeFromLocation({ hash: '#settings' }, true), 'settings');
  assert.equal(routeFromLocation({ hash: '#settings' }, false), 'home');
  assert.equal(routeFromLocation(null, true), 'listen');
});

test('route URLs preserve room and shared-song query parameters', () => {
  const original = new URL('https://shatsu.example/?room=J4K7NM2P&share=https%3A%2F%2Fyoutu.be%2FM7lc1UVf-VE');
  const next = routeUrl(original, 'library');
  assert.equal(next.hash, '#library');
  assert.equal(next.searchParams.get('room'), 'J4K7NM2P');
  assert.equal(next.searchParams.get('share'), 'https://youtu.be/M7lc1UVf-VE');
  assert.equal(routeUrl(next, 'home').hash, '');
});

function fakeControl(route) {
  const attrs = new Map();
  const classes = new Set();
  const listeners = new Map();
  return {
    dataset: { route },
    classList: { toggle(name, on) { if (on) classes.add(name); else classes.delete(name); } },
    addEventListener(type, fn) { listeners.set(type, fn); },
    click() { listeners.get('click')?.(); },
    setAttribute(name, value) { attrs.set(name, value); },
    removeAttribute(name) { attrs.delete(name); },
    getAttribute(name) { return attrs.get(name); },
    classes
  };
}

function fakePanel(route) {
  const attrs = new Map();
  return {
    dataset: { routePanel: route },
    hidden: false,
    inert: false,
    setAttribute(name, value) { attrs.set(name, value); },
    getAttribute(name) { return attrs.get(name); }
  };
}

function fakeNavigationEnvironment(initialUrl = 'https://shatsu.example/?room=J4K7NM2P') {
  const panels = ['discover', 'library', 'timeline', 'room', 'settings'].map(fakePanel);
  const controls = ['listen', 'discover', 'library', 'timeline', 'room', 'settings'].map(fakeControl);
  const status = { textContent: '' };
  const heading = { focused: false, focus() { this.focused = true; } };
  const documentRef = {
    body: { dataset: {} },
    querySelectorAll(selector) { return selector === '[data-route-panel]' ? panels : controls; },
    querySelector(selector) {
      if (selector === '[data-route-status]') return status;
      return heading;
    }
  };
  const listeners = new Map();
  const location = new URL(initialUrl);
  const windowRef = {
    location,
    history: {
      pushState(_state, _title, url) { location.href = url.href; },
      replaceState(_state, _title, url) { location.href = url.href; }
    },
    addEventListener(type, fn) { listeners.set(type, fn); },
    removeEventListener(type) { listeners.delete(type); },
    dispatch(type) { listeners.get(type)?.(); }
  };
  return { windowRef, documentRef, panels, controls, status, heading };
}

test('navigation activates one destination panel and updates accessible selection', async () => {
  const { createNavigation } = await import('../public/navigation.js');
  const env = fakeNavigationEnvironment();
  const navigation = createNavigation({ ...env, hasRoom: () => true });
  assert.equal(navigation.start(), 'listen');
  assert.equal(env.documentRef.body.dataset.shatsuRoute, 'listen');
  assert.equal(env.controls[0].getAttribute('aria-current'), 'page');
  assert.equal(env.panels.every(panel => panel.hidden), true);

  navigation.navigate('library');
  assert.equal(navigation.current, 'library');
  assert.equal(env.documentRef.body.dataset.shatsuRoute, 'library');
  assert.equal(env.panels.find(panel => panel.dataset.routePanel === 'library').hidden, false);
  assert.equal(env.panels.filter(panel => !panel.hidden).length, 1);
  assert.equal(env.controls[2].getAttribute('aria-current'), 'page');
  assert.equal(env.heading.focused, true);
  assert.match(env.status.textContent, /Library/);
});

test('browser history restoration changes destination without moving focus', async () => {
  const { createNavigation } = await import('../public/navigation.js');
  const env = fakeNavigationEnvironment();
  const navigation = createNavigation({ ...env, hasRoom: () => true });
  navigation.start();
  navigation.navigate('discover');
  env.heading.focused = false;
  env.windowRef.location.hash = '#room';
  env.windowRef.dispatch('popstate');
  assert.equal(navigation.current, 'room');
  assert.equal(env.panels.find(panel => panel.dataset.routePanel === 'room').hidden, false);
  assert.equal(env.heading.focused, false);
});
