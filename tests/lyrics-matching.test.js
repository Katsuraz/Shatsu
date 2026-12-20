import test from 'node:test';
import assert from 'node:assert/strict';
import { rankLyricMatches, scoreLyricMatch } from '../public/lyrics-matching.js';

const track = { provider: 'youtube', videoId: 'M7lc1UVf-VE', title: 'Blue Sky', artist: 'The Example' };

test('stable provider track identity receives exact confidence', () => {
  assert.deepEqual(scoreLyricMatch(track, { provider: 'youtube', videoId: track.videoId }), {
    score: 1, confidence: 'exact', reason: 'provider-track-id'
  });
});

test('title and artist match ignores case, accents and punctuation', () => {
  const result = scoreLyricMatch(track, { title: 'BLUE-SKY!', artist: 'The Éxample' });
  assert.equal(result.confidence, 'high');
  assert.equal(result.score, 1);
});

test('title-only match is medium confidence and not treated as exact', () => {
  const result = scoreLyricMatch(track, { title: 'Blue Sky' });
  assert.equal(result.confidence, 'medium');
  assert.equal(result.score, 0.7);
});

test('fuzzy title and artist matches remain visibly lower confidence', () => {
  const result = scoreLyricMatch(track, { title: 'Blue Sky (Live)', artist: 'The Example' });
  assert.equal(result.confidence, 'medium');
  assert.ok(result.score < 1);
});

test('missing title does not match and ranking preserves deterministic order for ties', () => {
  assert.equal(scoreLyricMatch(track, { artist: 'The Example' }).confidence, 'none');
  const ranked = rankLyricMatches(track, [
    { title: 'Blue Sky', artist: 'The Example' },
    { title: 'Blue Sky', artist: 'The Example' },
    { title: 'Unrelated Track', artist: 'Other' }
  ]);
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].candidate.title, 'Blue Sky');
  assert.equal(ranked[1].candidate.title, 'Blue Sky');
});

test('different provider IDs do not override title and artist matching', () => {
  const result = scoreLyricMatch(track, { provider: 'audius', trackId: 'ABC12', title: 'Blue Sky', artist: 'The Example' });
  assert.equal(result.confidence, 'high');
});
