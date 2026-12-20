# Implementation Plan: Sound Studio Asset Pipeline

## Summary

Introduce a source-neutral playback layer beneath the existing Sound Studio cue API. Preserve synthesis as the guaranteed baseline; permit only reviewed, bundled local assets through a strict manifest allowlist. No remote loading, user paths, provider-audio access, or settings-schema migration is required.

## Current architecture evidence

- `public/sound-studio-core.js` owns the cue catalog and local settings normalization.
- `public/sound-studio.js` owns the Web Audio context, cue scheduling, volume/pitch application, throttling, overlap limiting, and page lifecycle cleanup.
- `tests/sound-studio.test.js` uses Node's built-in test runner.
- `package.json` provides `npm run check` and `npm test`; Node engine is 20+.
- `AGENTS.md` requires preserving provider-owned playback, avoiding unneeded dependencies, and reporting verification accurately.

## Design

### Catalog and manifest
- Keep stable cue metadata and settings behavior in `sound-studio-core.js`.
- Add a source descriptor per cue with an explicit source type: `synth` or `asset`.
- For asset sources, resolve only a manifest key to a fixed same-origin path under a dedicated public asset directory. Never accept arbitrary URLs or paths from events, localStorage, or UI inputs.
- Keep provenance in a separate JSON manifest so licensing metadata does not bloat runtime cue metadata.
- Initial manifest may contain zero approved third-party recordings. Do not create fake approval records or copy Minecraft mod audio.

### Playback service
- Centralize source selection and playback behind the existing `play(id, force)` path.
- Preserve master/category/event gain and enablement behavior.
- Apply per-cue pitch to synthesis; only apply pitch to file-backed media if the chosen browser implementation supports it consistently and acceptance tests can verify it. Otherwise document pitch as synthesis-only until a reliable implementation is selected.
- Keep a bounded voice registry and deterministic cleanup for both oscillator and media-element sources.
- On asset load/decode/play failure, report a non-fatal diagnostic and use the cue's synthesis fallback when defined.
- Preserve user-gesture/autoplay handling. Never attempt to unlock audio by playing unexpectedly.

### Asset policy and validation
- Allow only relative paths beneath the approved local asset directory.
- Set an initial per-file size budget of 128 KiB and duration target of at most 500 ms; confirm actual encoding and budgets with generated/selected assets before merging.
- Validate manifest keys against catalog IDs, reject duplicate keys, reject traversal/absolute/remote paths, and require complete provenance for any entry marked approved.
- Exclude assets with unknown license or redistribution rights.

### Compatibility
- Do not change the version 2 settings schema or existing cue IDs/categories/presets.
- Do not alter room events, server APIs, provider players, or room synchronization.
- Keep synthesis definitions for all existing cues so the app continues to function with an empty asset manifest.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Mobile autoplay restrictions | Keep gesture-based preview/test and graceful rejection handling. |
| Media element cleanup leaks | Track every voice; stop, pause, clear source, and remove listeners on completion/teardown. |
| Asset path injection | Resolve manifest keys only; reject remote, absolute, and traversal paths. |
| License ambiguity | Require provenance fields and explicit approval; ship no unverified assets. |
| Browser pitch inconsistency | Do not promise pitch support for recorded assets without verified implementation. |
| Increased download size | Enforce per-file budget and keep assets short/mono where appropriate. |

## Verification strategy

1. Unit tests for manifest parsing, duplicate IDs, unknown catalog keys, unsafe paths, missing provenance, and size metadata limits.
2. Unit tests for source selection and deterministic synth fallback.
3. Static checks for module syntax and no remote audio URLs.
4. Run `npm run check` and `npm test` after implementation.
5. Inspect exact GitHub Actions run for the implementation head.
6. Defer browser/Android playback, rapid-event stress, and two-listener behavior to one consolidated QA pass.

## Rollout

Implement in small internal commits on the feature branch. Do not produce a user-facing test build until the catalog, playback, manifest, diagnostics, and automated checks are integrated. Do not merge or deploy without explicit approval.
