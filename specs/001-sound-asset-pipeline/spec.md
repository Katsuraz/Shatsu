# Feature Specification: Sound Studio Asset Pipeline

**Feature branch:** `feature/spec-kit-adoption`  
**Status:** Draft for implementation planning  
**Scope:** Add a safe, extensible asset layer for Shatsu-generated local UI cues.

## Problem statement

Sound Studio currently synthesizes its nine short UI cues with Web Audio oscillators. This is lightweight and avoids uncertain licensing, but it limits the app's sound identity and makes future sound-pack replacement difficult. Shatsu needs a catalog that can support original, recorded app-specific cues without coupling UI behavior to audio files or touching provider-owned music.

## User outcomes

- Listeners can continue using the current synthesized cues with no behavior regression.
- The app can later replace an individual cue with a verified local audio asset without changing the UI event contract or settings schema.
- Missing, unsupported, or failed assets fall back safely to synthesis or silence without breaking the app.
- Asset source, license, attribution, format, and size are reviewable before an asset is bundled.

## User stories

### P1 — Stable catalog with optional assets
As a listener, I want the same Sound Studio controls and cue IDs to work whether a cue is synthesized or file-backed, so that the sound implementation can evolve without changing my preferences.

**Acceptance scenarios**
1. Given an existing cue ID and no asset configured, when the cue plays, then the current synthesized behavior remains available.
2. Given a cue with a validated local asset, when the cue plays, then the asset implementation is used without changing the cue ID, category, enablement, volume, or pitch contract.
3. Given an unknown cue ID, when a play request is received, then no arbitrary URL or file path is loaded and no exception escapes the sound service.

### P1 — Graceful fallback and lifecycle
As a listener, I want cue playback to fail safely when a file is missing, unsupported, blocked by autoplay policy, or interrupted by page lifecycle changes.

**Acceptance scenarios**
1. Given an unavailable file-backed cue, when playback fails, then the service falls back to the approved synthesis path when possible and reports a non-fatal diagnostic.
2. Given a page exit or audio-service shutdown, when voices are active, then playback resources are stopped and released.
3. Given rapid cue events, when the concurrency limit is reached, then the documented voice policy is applied and resources remain bounded.

### P1 — Provenance and redistribution safeguards
As a maintainer, I want every bundled audio file to have traceable provenance and redistribution terms before it enters the repository.

**Acceptance scenarios**
1. Given an asset proposed for inclusion, when its manifest entry is reviewed, then it records a stable cue ID, local asset path, source/creator, license identifier or written permission, attribution text, and review status.
2. Given an asset with unknown or incompatible redistribution terms, when the asset batch is prepared, then the asset is excluded from the shipped bundle.
3. Given an asset file, when validation runs, then its extension, MIME/codec expectation, file size, and manifest path are checked against explicit limits.

## Functional requirements

- **FR-001:** Preserve the existing nine stable cue IDs and five category IDs.
- **FR-002:** Introduce a source-neutral cue interface so a cue may resolve to a local recorded asset or the existing synthesized definition.
- **FR-003:** Do not accept remote URLs, user-supplied paths, or arbitrary filesystem locations as playable cue sources.
- **FR-004:** Keep master, category, per-cue volume, pitch, enabled state, preset, and local persistence semantics unchanged.
- **FR-005:** Keep the existing cue cooldown and bounded-overlap policy; define how file-backed cues obey it.
- **FR-006:** Stop and release media resources on completion, cancellation, page exit, and service teardown.
- **FR-007:** Provide a graceful fallback path for unavailable Web Audio, unsupported audio formats, rejected playback promises, and missing assets.
- **FR-008:** Add a machine-readable asset manifest with provenance and review metadata. No third-party asset may be marked approved without evidence.
- **FR-009:** Add automated checks for manifest integrity, path allowlisting, asset size/format constraints, and fallback behavior where testable.
- **FR-010:** Do not capture, proxy, modify, equalize, synchronize, or re-stream provider-owned music audio.
- **FR-011:** Do not introduce telemetry, analytics, remote asset fetching, or new runtime dependencies for this feature without explicit approval.

## Non-functional requirements

- Asset files must be small and short enough for responsive UI feedback; use mono PCM WAV at 22.05 kHz / 16-bit as the initial required format, with a maximum duration of 500 ms and maximum encoded file size of 128 KiB per cue.
- Asset loading must not block room entry or provider playback.
- Audio failure must not prevent chat, room controls, or other app features from working.
- All user-facing controls and diagnostics remain accessible on narrow mobile screens and by keyboard.

## Out of scope

- Music equalization, DSP, cross-provider audio mixing, music capture, and provider audio processing.
- Room-synchronized UI sound playback or transferring sound preferences between listeners.
- A user-uploaded sound-pack marketplace or remote sound-pack download system.
- Reusing Minecraft mod recordings without per-file license and redistribution verification.
- A full waveform editor or sound-design workstation.

## Assumptions and decisions

- The existing synthesized cues remain the baseline and fallback.
- Initial file-backed assets, if any, will be original app-owned recordings or assets with verified redistribution permission.
- The current local settings schema remains compatible; asset source selection is an implementation detail, not a new user preference in this feature.
- The app's current browser and Android WebView support matrix will be used for final runtime validation.

## Asset format decision

- Initial bundled format: RIFF/WAVE, uncompressed PCM, mono, 16-bit, 22.05 kHz.
- Per-file limits: 128 KiB maximum and 500 ms maximum duration.
- Playback path: fetch only allowlisted same-origin asset paths, decode complete file data with Web Audio `decodeAudioData()`, cache decoded buffers in memory, and play via `AudioBufferSourceNode`.
- Pitch: apply the existing per-cue pitch setting through `AudioBufferSourceNode.playbackRate`. This changes playback speed and duration as well as pitch; do not claim pitch-preserving time stretching.
- Rationale: PCM WAV avoids lossy encoding and codec variability for very short UI cues; the strict size/duration caps bound download and memory cost. MDN documents `decodeAudioData()` and `AudioBufferSourceNode` as widely available Web Audio APIs, with playback-rate control available for pitch/speed adjustment. Actual Android WebView runtime validation remains required.

## Success criteria

- **SC-001:** Existing cue IDs, categories, presets, and settings remain backward-compatible.
- **SC-002:** A cue can be resolved and played through either approved source without changing event callers.
- **SC-003:** Missing/failed assets never break the room UI and have a deterministic fallback.
- **SC-004:** All bundled assets have complete, reviewed provenance records.
- **SC-005:** Automated checks cover catalog/manifest consistency, safe local paths, bounded asset size, and resource cleanup logic.
- **SC-006:** `npm run check` and `npm test` pass; desktop and Android runtime checks are completed in the consolidated QA stage.
