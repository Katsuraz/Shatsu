# R4 — Intelligent Karaoke and Audio Studio Plan

## Architecture decisions
- Keep Karaoke and Audio Studio as separate feature modules and separate navigation destinations.
- Karaoke reads the active provider-neutral playback timeline but never controls provider audio.
- Lyrics acquisition is adapter-based. Start with local LRC/TXT import and a no-lyrics fallback; remote provider integration is blocked on terms and licensing review.
- Normalize lyrics into plain-text line records with optional millisecond timestamps, source attribution and match confidence.
- Use the room's authoritative playback position and server clock offset for line highlighting. Keep visual preferences and manual offset local.
- Audio Studio accepts only a user-selected local File/Blob; it owns a separate Web Audio graph and never connects to provider media elements or SDK outputs.
- Store only versioned settings/preset metadata locally. Do not store audio bytes in localStorage or upload media to the server.
- Keep all existing provider playback paths and room actions unchanged.

## Work sequence
### R4-A — Product contracts and source review
- Complete Karaoke and Audio Studio specifications.
- Review candidate lyrics source terms before selecting an API.
- Inventory browser audio import, Web Audio and export capability on supported platforms.
- Define low-memory safeguards and file limits before implementation.

### R4-B — Karaoke core
- Implement safe LRC/TXT parsing and normalized lyric document model.
- Implement stable-ID-first matching and confidence reporting.
- Implement playback-position-to-active-line mapping, seek/pause/track-change handling and manual offset.
- Add adapter contract tests and local-file import tests.

### R4-C — Karaoke experience
- Add responsive Karaoke panel, full-screen mode, display preferences and unavailable/untimed states.
- Integrate current room timeline without changing provider playback.
- Add accessibility and reduced-motion behavior.

### R4-D — Audio Studio core
- Implement local-file validation and isolated Web Audio graph lifecycle.
- Add bounded gain, EQ, compressor and limiter controls with bypass.
- Add local preset persistence and A-B comparison.
- Add supported-format export with truthful format reporting.

### R4-E — Audio Studio experience
- Add import, preview, effect chain, preset and export UI.
- Add clear unsupported-platform and resource-limit states.
- Verify no provider media element or SDK output is connected to the Audio Studio graph.

### R4-F — Verification and integration
- Add focused automated tests and source/security review.
- Run consolidated CI after feature integration.
- Defer desktop and Android runtime tests to the single planned consolidated QA build.
- Do not create or deploy an app build before R6 convergence.

## Dependency order
1. Source/license and platform capability review.
2. Pure Karaoke models/parsers and Audio Studio settings/validation.
3. Controllers and lifecycle boundaries.
4. UI and navigation integration.
5. Automated verification and security review.
6. Consolidated runtime QA.

## Guardrails
- No copyrighted lyrics scraping, transcription from provider audio or remote lyrics service before terms review.
- No provider audio capture, extraction, interception, DSP or re-streaming.
- No server-side media upload or cloud persistence.
- No new dependencies, paid APIs, analytics or identity systems without explicit approval.
- Avoid large decoded buffers and long-running graphs on low-memory mobile devices.
