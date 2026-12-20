// Safe, dependency-free lyrics document parsing for Shatsu.
export const LYRIC_LIMITS = Object.freeze({ bytes: 256 * 1024, lines: 5000, durationMs: 6 * 60 * 60 * 1000 });

function fail(message) { throw new Error(message); }

export function parseLyrics(input, options = {}) {
  if (typeof input !== 'string') fail('Lyrics must be text.');
  const maxBytes = Math.min(Number.isInteger(options.maxBytes) ? options.maxBytes : LYRIC_LIMITS.bytes, LYRIC_LIMITS.bytes);
  if (new TextEncoder().encode(input).byteLength > maxBytes) fail('Lyrics file is too large.');
  const text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const rawLines = text.split('\n');
  if (rawLines.length > LYRIC_LIMITS.lines) fail('Lyrics contain too many lines.');

  const metadata = {};
  let offsetMs = 0;
  const lines = [];
  let hasTimestamp = false;
  const timestampPattern = /^\[(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?\]/;
  const metadataPattern = /^\[([a-z]{2,8}):([^\]]{0,300})\]$/i;

  for (let index = 0; index < rawLines.length; index++) {
    const raw = rawLines[index];
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const offset = trimmed.match(/^\[offset:([+-]?\d{1,7})\]$/i);
    if (offset) {
      offsetMs = Math.max(-60000, Math.min(60000, Number(offset[1])));
      continue;
    }
    const meta = trimmed.match(metadataPattern);
    if (meta && !timestampPattern.test(trimmed)) {
      const key = meta[1].toLowerCase();
      if (['ar', 'ti', 'al', 'by', 're', 've', 'length', 'la'].includes(key)) metadata[key] = meta[2].trim().slice(0, 300);
      continue;
    }
    const stamps = [];
    let rest = trimmed;
    let match;
    while ((match = rest.match(timestampPattern))) {
      const minutes = Number(match[1]), seconds = Number(match[2]);
      if (seconds > 59) fail('Lyrics contain an invalid timestamp.');
      const fraction = match[3] || '';
      const millis = fraction ? Number(fraction.padEnd(3, '0')) : 0;
      const timeMs = minutes * 60000 + seconds * 1000 + millis;
      if (timeMs > LYRIC_LIMITS.durationMs) fail('Lyrics timestamp exceeds the supported duration.');
      stamps.push(timeMs);
      rest = rest.slice(match[0].length);
    }
    if (stamps.length) {
      hasTimestamp = true;
      const content = rest.trim();
      for (const timeMs of stamps) lines.push({ timeMs: Math.max(0, timeMs + offsetMs), text: content, sourceLine: index });
    } else if (/^\[\d{1,3}:/.test(trimmed)) {
      fail('Lyrics contain a malformed timestamp.');
    } else {
      lines.push({ timeMs: null, text: raw.trim(), sourceLine: index });
    }
  }

  if (!hasTimestamp) {
    return { version: 1, type: 'plain', metadata, lines: lines.map(line => ({ text: line.text })) };
  }
  const timed = lines.filter(line => line.timeMs !== null)
    .sort((a, b) => a.timeMs - b.timeMs || a.sourceLine - b.sourceLine);
  return {
    version: 1,
    type: 'synced',
    metadata,
    offsetMs,
    lines: timed.map(({ timeMs, text: value }) => ({ timeMs, text: value }))
  };
}

export function activeLyricIndex(document, positionMs) {
  if (!document || document.type !== 'synced' || !Array.isArray(document.lines) || !document.lines.length) return -1;
  const position = Number.isFinite(positionMs) ? Math.max(0, positionMs) : 0;
  let low = 0, high = document.lines.length - 1, found = -1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (document.lines[middle].timeMs <= position) { found = middle; low = middle + 1; }
    else high = middle - 1;
  }
  return found;
}
