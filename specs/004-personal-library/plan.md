# R2 — Personal Library Implementation Plan

## Architecture
- Keep `MusicLibrary` as the single owner of local collection data.
- Introduce an explicit versioned normalization/migration pipeline; preserve v1 compatibility.
- Add optional validated artwork metadata to saved track records without changing canonical provider identity.
- Add focused model operations for playlist reorder, track reorder and merge import.
- Keep UI rendering in `library-ui.js`; use reusable in-app dialogs rather than browser prompts for library actions.
- Keep recent selections separate from the saved collection and from the future confirmed listening timeline.
- Keep all persistence local to the current browser/WebView profile.

## Work sequence

### R2-A — Data safety
- Define v2 saved-track and backup schemas.
- Add artwork host allowlist and strict URL validation.
- Add migration from v1, stable deduplication and storage failure handling.
- Add model tests before UI changes.

### R2-B — Collection browsing
- Add collection search and provider filters.
- Improve empty states and provider/artwork presentation.
- Keep collection order stable while filtering.

### R2-C — Playlist editing
- Replace prompt-based create/rename/delete/add flows with accessible in-app dialogs.
- Add playlist and track reorder controls.
- Add clear duplicate, full-limit and validation feedback.

### R2-D — Backup and restore
- Add import preview, Replace and Merge.
- Validate before mutating; preserve old data on failed write.
- Show restore summary and keep v1 import support.

### R2-E — Convergence
- Verify player/Discover/Library actions use existing host/guest room permissions.
- Ensure leaving/rejoining rooms does not clear local collection.
- Add tests and update project state.

## Expected files
- Update: `public/library.js`, `public/library-ui.js`, `public/discover.js`, `public/index.html`, `public/styles.css`.
- Update/add: `tests/library.test.js` and focused UI/model tests where harness support exists.
- Update: `PROJECT_STATE.md`, R2 spec and tasks.

## Guardrails
- No cloud sync, accounts, database, analytics or new dependencies.
- Do not call recent selections listening history.
- Do not store provider tokens or room credentials.
- Do not change provider playback or room authority semantics.
- No app build; defer consolidated runtime testing until the planned features are integrated.
