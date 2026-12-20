// Provider-neutral lyric matching. Remote source adapters can call this without exposing vendor response shapes.
function normalized(value) {
  return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function identity(track) {
  if (!track || typeof track !== 'object') return null;
  const provider = String(track.provider || '').toLowerCase();
  const id = provider === 'youtube' ? track.videoId : track.trackId;
  return provider && typeof id === 'string' && id ? { provider, id } : null;
}

export function scoreLyricMatch(track, lyric) {
  if (!track || !lyric || typeof lyric !== 'object') return { score: 0, confidence: 'none', reason: 'missing-data' };
  const trackId = identity(track);
  const lyricId = identity(lyric);
  if (trackId && lyricId && trackId.provider === lyricId.provider && trackId.id === lyricId.id) {
    return { score: 1, confidence: 'exact', reason: 'provider-track-id' };
  }

  const title = normalized(track.title);
  const candidateTitle = normalized(lyric.title ?? lyric.metadata?.ti);
  const artist = normalized(track.artist);
  const candidateArtist = normalized(lyric.artist ?? lyric.metadata?.ar);
  if (!title || !candidateTitle) return { score: 0, confidence: 'none', reason: 'missing-title' };

  const titleMatch = title === candidateTitle;
  const artistMatch = Boolean(artist && candidateArtist && artist === candidateArtist);
  const titleSimilarity = titleMatch ? 1 : tokenSimilarity(title, candidateTitle);
  const score = Math.round((titleSimilarity * 0.7 + (artistMatch ? 0.3 : 0)) * 100) / 100;
  const confidence = titleMatch && artistMatch ? 'high'
    : titleMatch ? 'medium'
      : score >= 0.82 && artistMatch ? 'medium' : 'low';
  return { score, confidence, reason: titleMatch ? (artistMatch ? 'title-and-artist' : 'title-only') : 'fuzzy-title' };
}

function tokenSimilarity(a, b) {
  const left = new Set(a.split(' ').filter(Boolean));
  const right = new Set(b.split(' ').filter(Boolean));
  if (!left.size || !right.size) return 0;
  let intersection = 0;
  for (const token of left) if (right.has(token)) intersection++;
  return intersection / new Set([...left, ...right]).size;
}

export function rankLyricMatches(track, candidates) {
  return (Array.isArray(candidates) ? candidates : [])
    .map((candidate, index) => ({ candidate, index, match: scoreLyricMatch(track, candidate) }))
    .filter(item => item.match.confidence !== 'none' && item.match.score >= 0.5)
    .sort((a, b) => b.match.score - a.match.score || a.index - b.index)
    .map(({ candidate, match }) => ({ candidate, ...match }));
}
