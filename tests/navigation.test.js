import test from 'node:test';
import assert from 'node:assert/strict';
import { SHATSU_ROUTES, normalizeRoute, routeFromLocation, routeUrl } from '../public/navigation.js';

test('navigation exposes a closed, stable route set', () => {
  assert.deepEqual(SHATSU_ROUTES, ['home', 'listen', 'discover', 'library', 'room', 'settings']);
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
