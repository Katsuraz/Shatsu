# Tasks: Sound Studio Asset Pipeline

**Status:** Implementation in progress; automated/runtime verification remains open. Format and budget decisions are resolved; Android WebView runtime validation remains a release gate.

## 1. Catalog and manifest
- [x] T001 Define a source-neutral descriptor for every existing cue while preserving stable IDs/categories.
- [x] T002 Add an asset manifest schema with provenance, license, attribution, review status, path, format, size, and duration metadata; allow only mono 16-bit PCM WAV at 22.05 kHz, max 128 KiB and 500 ms.
- [x] T003 Add a manifest loader/validator that rejects duplicate IDs, unknown cue IDs, unsafe paths, remote URLs, and incomplete approval metadata.
- [x] T004 Keep the initial shipped manifest empty or synthesis-only until original/verified assets are ready.

## Implementation notes
- T001–T004 implemented on the Spec Kit adoption branch: every catalog cue now declares a source-neutral `synth` descriptor; a strict manifest validator enforces known cue IDs, unique entries, safe `sounds/` paths, WAV/PCM metadata, size/duration budgets, and approved provenance. The initial manifest is intentionally empty, so existing synthesized playback remains the only active source. A formal JSON Schema is also stored at `specs/001-sound-asset-pipeline/asset-manifest.schema.json`.
- Automated validator tests were added; execution is pending a GitHub Actions run or local test environment.

## 2. Playback service
- [x] T005 Refactor source resolution behind the existing cue playback entry point without changing event callers.
- [x] T006 Add local asset playback with master/category/per-event volume handling.
- [x] T007 Apply pitch via AudioBufferSourceNode playbackRate and document that pitch changes also alter playback speed and duration.
- [x] T008 Add deterministic synth fallback for missing, unsupported, or rejected asset playback.
- [x] T009 Extend bounded voice tracking and teardown to AudioBufferSourceNode voices.

## Implementation notes
- T005–T009 now use the existing `play(id)` entry point with optional validated local WAV sources, lazy fetch/decode caching, master/category/per-cue gain, `playbackRate` pitch, synth fallback, and shared four-voice/pagehide cleanup. Event callers remain unchanged.
- T011 source selection is covered by a pure resolver test. Browser audio and Android WebView behavior remain unverified.

## 3. Automated verification
- [x] T010 Add tests for valid/invalid manifests, traversal and remote path rejection, provenance requirements, and catalog consistency.
- [x] T011 Add tests for source selection and fallback behavior.
- [ ] T012 Add cleanup and concurrency regression coverage where the runtime abstraction permits.
- [ ] T013 Run `npm run check` and `npm test`; fix failures before requesting runtime QA.

## 4. Review and convergence
- [ ] T014 Review provider boundary, settings compatibility, accessibility, privacy, performance, licensing, and browser lifecycle.
- [x] T015 Update `docs/SOUND_STUDIO.md` and `PROJECT_STATE.md` with actual behavior and evidence.
- [ ] T016 Run Spec Kit convergence and resolve every remaining acceptance gap; confirm Android WebView decode/playback during consolidated QA.
- [ ] T017 Prepare one consolidated test build only after all planned features are integrated and static/automated verification passes.

## Dependencies

- T001–T004 precede T005–T009.
- T010–T012 follow the relevant implementation tasks.
- T013–T016 follow implementation.
- T017 is gated by all prior tasks and the user's existing consolidated-QA workflow.
