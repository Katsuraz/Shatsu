# R4 platform and lyrics-source research

**Status:** Research checkpoint, 2026-12-21  
**Branch:** feature/spec-kit-adoption  
**Scope:** R4 T001–T003 evidence. This is not approval to ship a remote lyrics provider or to process provider playback.

## 1. Lyrics-source review (T001)

### LRCLIB

- Public API documentation: https://lrclib.net/docs
- Current website terms: https://lrclib.net/terms
- Public API supports browser CORS, stable record IDs, exact-signature lookup using title/artist and optional album/duration, search, plain lyrics, LRC-synced lyrics, and an instrumental flag.
- Client identification is required. The docs permit X-User-Agent / Lrclib-Client where browser JavaScript cannot set User-Agent. Clients must respect rate limits and Retry-After; do not batch scan a user's library.
- Important rights limitation: LRCLIB's terms say lyrics may come from third parties and may be copyrighted; LRCLIB does not claim ownership of third-party lyrics and puts responsibility for lawful use on the client. Public API availability is not a grant of display, caching, redistribution, or commercial-use rights.
- Decision: suitable only as a research/prototype candidate. Do not enable automatic remote lyric display, caching, or commercial release until the project has a defensible rights basis and confirms the applicable API terms. Keep local LRC/TXT import as the shippable baseline.

### Musixmatch

- Public SDK/API description: https://github.com/musixmatch/musixmatch-sdk
- The published API description states that its catalog is licensed and that API access requires registration and an API key. Its API terms and developer privacy policy must be reviewed directly before integration.
- Decision: potentially stronger licensing path, but pricing, app eligibility, display restrictions, attribution, caching, territories and commercial terms are unresolved. No key or server-side proxy is approved. Revisit only after the owner reviews and accepts the current written terms.

### T001 outcome

No remote lyrics source is approved for production integration at this checkpoint. The adapter should remain provider-neutral and support local imported lyrics. A future remote adapter must carry source/attribution metadata, respect provider limits and fail closed when rights or service availability are unclear.

## 2. Browser and Android platform inventory (T002)

Repository evidence:
- Android app has minSdk 26, targetSdk 35, Java 17 source compatibility and uses an Android WebView.
- WebView enables JavaScript and DOM storage, requires a user gesture for media playback, blocks mixed content, and disables file/content access on the WebView settings.
- The Android JavaScript bridge is deliberately narrow; it currently exposes sharing, background playback controls and leave-room confirmation. There is no existing bridge for arbitrary file paths or audio bytes.
- The WebView is loaded from the configured HTTPS Shatsu server. The native activity routes external main-frame URLs to Brave / another browser; Spotify auth is explicitly handed off externally.
- The app uses a normal HTML/JS frontend and Node's built-in test runner. No frontend framework or Web Audio wrapper dependency is present.

Platform implications:
- Browser AudioContext, decodeAudioData, GainNode, BiquadFilterNode, DynamicsCompressorNode and offline rendering are the intended standards-based primitives. Feature-detect each capability at runtime; do not infer support solely from Android API level.
- A file input can be used for user-selected local files in a normal browser/WebView flow, but WebView file chooser behavior must be manually validated. Do not enable broad filesystem access or add a native file-path bridge just to import audio.
- Export support is codec-dependent. Detect actual encoders/containers at runtime; never label an output WAV/MP3 unless the bytes really use that format. A WAV PCM encoder can be implemented locally if needed; compressed export should be treated as optional until tested.
- Android WebView version is updated independently of the app's minSdk; therefore API level 26 is not a reliable feature-support floor for Web Audio or export.
- No live browser or Android device test has been performed as part of this audit.

References:
- Android WebView settings in android/app/src/main/java/dev/katsuraz/shatsu/MainActivity.java
- Android SDK configuration in android/app/build.gradle
- MDN AudioContext decode reference: https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData
- MDN Web Audio API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API

## 3. Initial low-memory file limits (T003)

Proposed conservative first-release limits for Audio Studio, enforced before decode and rechecked after decode:

| Constraint | Initial limit | Reason |
|---|---:|---|
| Compressed input size | 20 MiB | Bound file read and decode input |
| Duration | 120 seconds | Keep decoded buffers and effect processing bounded |
| Channels | 1–2 | Avoid multichannel memory and routing complexity |
| Decoded PCM budget | 48 MiB | Bound Float32 decoded sample storage |
| Sample rate | Browser-decoded rate; reject if decoded budget is exceeded | Avoid assuming a fixed device rate |
| Concurrent loaded source files | 1 | Avoid holding original and multiple processed buffers |
| Presets | Metadata only, bounded small JSON | Never persist raw audio bytes in localStorage |

At 48 kHz, 2-channel Float32 PCM uses about 0.366 MiB per second; 120 seconds is about 43.95 MiB before graph/export overhead. The 48 MiB decoded budget is a hard ceiling, not a target. Reject before allocating additional copies where possible, release decoded buffers and object URLs on replacement/close, and avoid keeping a second full-length processed buffer for A/B. Prefer switching a single processing graph between original and processed states. If an implementation cannot stay within the budget, show a clear unsupported/too-large message rather than risking tab or WebView termination.

These limits are a cautious engineering starting point, not a claim that every target phone can process a maximum-size file. R6 device QA may lower them. No microphone, loopback, provider-player connection, upload, or room sharing is in scope.

## 4. Gate decisions

1. Local LRC/TXT import is the default Karaoke source.
2. Remote lyrics adapters remain disabled until a source's current terms explicitly support Shatsu's intended display, attribution, caching and distribution model.
3. Audio Studio accepts only an explicit user-selected local file and owns a separate Web Audio graph.
4. Runtime capability detection and manual Android WebView validation are mandatory; minSdk 26 alone is insufficient.
5. The limits above are the first implementation guardrails and can be tightened after R6 testing.
