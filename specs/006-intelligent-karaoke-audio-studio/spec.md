# R4 — Intelligent Karaoke and Audio Studio

**Status:** Product and architecture specification. No R4 runtime implementation is authorized by this document alone.
**Scope:** Add a lyrics-first karaoke experience and a distinct personal Audio Studio while preserving Shatsu's provider-owned playback model.

## Product intent
Shatsu should make listening more expressive without pretending it controls every provider's audio. Intelligent Karaoke presents track-matched lyrics with timing where a supported, authorized source supplies it. Audio Studio is a separate personal workspace for audio that the user owns or explicitly provides, with local processing and creative controls. Neither feature may capture, extract, proxy, or re-stream music from YouTube, Spotify, or Audius.

## Existing platform constraints
- YouTube playback is hosted by the official IFrame player.
- Audius playback uses its official public stream endpoint directly in the browser.
- Spotify uses browser-side Web API / PKCE control of the user's Spotify playback device.
- The room server shares provider-neutral track identity and timeline state, not audio bytes.
- Provider APIs expose different playback capabilities. A shared feature must advertise only capabilities actually supported by the active provider.
- Existing Recent selections are not verified listening history and must not be used as evidence that a track played.

## Intelligent Karaoke

### User experience
1. A user opens Karaoke from the active Listen experience.
2. Shatsu resolves the current track identity and searches supported lyrics sources.
3. The lyrics panel shows timed lyrics when available, otherwise plain lyrics with no fabricated timing.
4. The user can switch between compact, full-screen and side-by-side player layouts.
5. Display controls include text size, line spacing, current-line emphasis, auto-scroll, contrast theme and reduced-motion behavior.
6. In a room, each listener may open or close Karaoke independently. The host-authoritative room timeline is the timing reference; lyric visibility and display preferences remain local.
7. If lyrics are unavailable, mismatched or unsupported, show a clear fallback and allow a user-provided LRC or plain-text file where platform file access permits.

### Functional requirements
- Match lyrics using provider + stable track ID where possible; use title/artist matching only as a lower-confidence fallback and show that confidence.
- Distinguish synced LRC-style lines, unsynced text, instrumental/no-lyrics, unavailable and lookup-error states.
- Parse timestamps safely, normalize line ordering, reject malformed/oversized files and never execute imported content.
- Synchronize the highlighted line to the room playback position when the provider reports a usable timeline. Correct for known server clock offset and track start position.
- Do not claim frame-perfect or word-level synchronization unless the source actually supplies word timestamps and runtime evidence validates it.
- Pause lyric progression when authoritative playback is paused; seek and track changes must immediately recompute the active line.
- Provide manual offset adjustment per session and reset to zero.
- Cache only metadata/lyrics permitted by the source's terms. Provide a clear cache clear action if persistent caching is introduced.
- Keep provider-specific search, authentication and attribution in source adapters; do not put provider secrets in Shatsu's server or client bundle.
- User-supplied lyrics remain local to the device unless a future explicit sharing feature is designed.

### Lyrics source and licensing gate
- Do not scrape lyrics websites or copy copyrighted lyrics into the repository.
- Before integrating a third-party lyrics API, verify its current terms, permitted display, caching, attribution, rate limits, geographic availability and commercial-use conditions.
- The first implementation may support local LRC/TXT import and a provider interface with a no-source fallback. Do not select a remote lyrics service until its terms are reviewed.
- Never generate missing copyrighted lyrics from track audio or attempt to bypass provider restrictions.

## Audio Studio

### Product definition
Audio Studio is a personal workspace for audio the user owns or explicitly selects as a local file. It is not the local UI Sound Studio, not a cross-provider equalizer, and not a remote music player. Its initial scope is local-only processing and creative preview.

### User experience
1. The user opens Audio Studio outside the shared room playback controls.
2. The user imports or selects an audio file from the device using the browser's file picker.
3. Shatsu displays file metadata available locally and opens a private preview session.
4. The user can apply a small set of clearly labeled effects and adjust their parameters.
5. The user can compare original and processed preview, reset the chain and export a processed file only when browser codec support permits.
6. Files are processed locally; they are not uploaded to the Shatsu server or shared with room participants.

### Initial capability set
- Local file import with an allowlist of browser-supported audio MIME/container types and strict file-size limits.
- Playback, seek, waveform or level visualization only for the imported local file.
- Non-destructive effect chain with bypass and reorder: gain, 3-band EQ, compressor and limiter. Reverb/delay may be deferred if mobile performance is poor.
- Preset save/load stored locally with versioned validation.
- Original/processed A-B comparison with a safe crossfade or mute switch.
- Export through a browser-supported encoding path. If encoding is unavailable, explain that export is unsupported rather than silently changing format.
- Audio graph lifecycle cleanup on close, pagehide and file replacement.
- Accessible controls with keyboard operation, labels, numeric values and mobile touch targets.

### Explicit exclusions
- No processing, interception or visualization of provider playback from YouTube, Spotify or Audius.
- No microphone capture, recording, loopback capture, DRM circumvention or audio extraction.
- No server upload, cloud storage, room sharing or automatic publishing of local files.
- No promise of lossless export unless the selected codec path actually preserves it.
- No background processing guarantees while the browser tab is suspended.
- No new paid API, analytics, account provider or dependency without approval.

## Shared architecture
- **Lyrics adapters:** return normalized lyric documents with source ID, attribution, license/terms metadata, language, sync type and confidence. The UI must not depend on a specific vendor response shape.
- **Lyrics model:** normalized line records with timestamps in milliseconds when available; plain text lines otherwise.
- **Karaoke controller:** consumes authoritative playback snapshots and local display preferences; it does not own playback.
- **Audio Studio engine:** isolated Web Audio graph for a selected local File/Blob only. Never connect provider player elements or provider SDK outputs to the graph.
- **Audio project settings:** versioned local metadata only. Do not persist raw audio bytes in localStorage.
- **Resource lifecycle:** explicit close/reset methods; revoke object URLs and disconnect nodes on file replacement and page exit.
- **Feature boundaries:** Karaoke may read provider-neutral room timeline state. Audio Studio must not change room playback state.

## Privacy, security and performance
- Validate MIME type, file size, decoded duration and channel/sample limits before constructing a long-lived audio graph.
- Treat imported filenames, metadata and lyric text as untrusted strings; render as text, never HTML.
- Do not send file names, file contents or lyrics to the room server.
- Avoid storing OAuth tokens, API keys or provider credentials in feature settings.
- Respect browser autoplay and user-gesture requirements.
- Cap memory use and release decoded buffers when projects close.
- Provide reduced-motion and high-contrast presentation options.

## Acceptance criteria
### Karaoke
- Correct track match is shown with source attribution and confidence.
- Timed and untimed lyrics are represented distinctly; unavailable lyrics never become fabricated text.
- Seek, pause, resume, track change and room reconnect update the active lyric line from the authoritative timeline.
- Manual offset, layout and display preferences work locally and persist only if explicitly saved.
- Malformed, oversized and unsupported lyric files are rejected safely.
- No remote lyrics provider is integrated before legal/terms review.

### Audio Studio
- Only user-selected local files enter the Audio Studio audio graph.
- Initial import guardrails are 20 MiB compressed size, 120 seconds maximum duration, 1–2 channels, one loaded source file, and a 48 MiB decoded Float32 PCM budget. Reject files that exceed any limit before retaining a long-lived graph; device QA may lower these limits.
- Original/processed A-B comparison must not require retaining two full decoded buffers; use a single source and switch/bypass the processing graph where practical.
- Import validation, effect parameter bounds, bypass, A-B comparison and cleanup are tested.
- Provider playback continues to use its existing official player path and cannot be routed through Audio Studio.
- Export reports the actual resulting format and handles unsupported encoders clearly.
- Project settings survive reload without persisting audio bytes.

### Verification
- Unit tests cover lyric parsing/matching/timeline mapping and audio settings/effect parameter validation.
- Browser tests cover audio graph lifecycle, import and export where automation supports it.
- Desktop and Android WebView manual QA covers file picker, playback, memory, controls and background/foreground transitions.
- CI passes npm run check and npm test.
- No consolidated app build is produced until R4 integration and the remaining app roadmap are ready for the planned QA pass.

## Decisions and remaining implementation gates
1. **Remote lyrics:** no remote provider approved. Local LRC/TXT import is the first-release baseline. Revisit LRCLIB only after a rights basis is established; review Musixmatch's current commercial/display terms before considering an integration.
2. **Audio limits:** initial guardrails are 20 MiB compressed input, 120 seconds, 1–2 channels, one loaded file, and 48 MiB decoded Float32 PCM. R6 device QA may lower these limits.
3. **Export codecs:** the first implemented renderer is local 16-bit PCM WAV through OfflineAudioContext. WAV export is limited to 30 seconds to bound temporary render/output memory; preview remains capped at 120 seconds. No compressed export is advertised because no compressed renderer is implemented.
4. **Visualization:** a lightweight level meter is sufficient for the first release. Waveform rendering is deferred to avoid extra decode/canvas memory and CPU cost.
5. **Project model:** one temporary active project per device for the first release; presets/settings are saved locally, but source audio bytes are not persisted.

These decisions finalize the R4 acceptance baseline. Implementation still depends on runtime capability checks, and no app build is authorized until the roadmap's consolidated QA stage.
