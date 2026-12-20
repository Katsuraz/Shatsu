// Provider-neutral contract for local and future licensed lyrics sources.
const STATUSES = new Set(['available', 'instrumental', 'not-found', 'unavailable', 'error']);

export function normalizeLyricsResult(result, source = {}) {
  const status = STATUSES.has(result?.status) ? result.status : 'error';
  const sourceId = safeText(source.id || result?.sourceId, 80);
  const attribution = safeText(source.attribution || result?.attribution, 240);
  const termsUrl = safeUrl(source.termsUrl || result?.termsUrl);
  const language = safeText(result?.language, 24);
  if (status !== 'available') {
    return { status, source: sourceId, attribution, termsUrl, language, document: null, confidence: 'none' };
  }
  const document = result?.document;
  if (!document || !['plain', 'synced'].includes(document.type) || !Array.isArray(document.lines)) {
    return { status: 'error', source: sourceId, attribution, termsUrl, language, document: null, confidence: 'none', message: 'Lyrics source returned an invalid document.' };
  }
  const confidence = ['exact', 'high', 'medium', 'low'].includes(result.confidence) ? result.confidence : 'low';
  return {
    status,
    source: sourceId,
    attribution,
    termsUrl,
    language,
    confidence,
    document: {
      version: 1,
      type: document.type,
      metadata: document.metadata && typeof document.metadata === 'object' ? document.metadata : {},
      lines: document.lines.slice(0, 5000).map(line => document.type === 'synced'
        ? { timeMs: Number.isFinite(line.timeMs) ? Math.max(0, line.timeMs) : 0, text: safeText(line.text, 1000) }
        : { text: safeText(line.text, 1000) })
    }
  };
}

function safeText(value, max) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, max) : '';
}

function safeUrl(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch { return ''; }
}

export function lyricsStatusMessage(status) {
  switch (status) {
    case 'available': return 'Lyrics are ready.';
    case 'instrumental': return 'This track is marked as instrumental.';
    case 'not-found': return 'No lyrics were found for this track.';
    case 'unavailable': return 'The lyrics source is currently unavailable.';
    default: return 'Lyrics could not be loaded. Try importing an LRC or text file.';
  }
}
