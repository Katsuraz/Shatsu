# R2 — Personal Library Tasks

## Audit and architecture
- [x] T001 Audit current local library model, UI, discovery metadata and backup behavior.
- [x] T002 Define local-only data, privacy and recent-selection boundaries.
- [x] T003 Define v2 schema, migration, artwork validation and backup semantics.
- [x] T004 Define collection search, playlist editing and accessibility requirements.

## Implementation
- [x] T005 Add v1-to-v2 migration and safe optional artwork metadata.
- [x] T006 Add playlist and track reorder operations with model tests.
- [x] T007 Add collection search and provider filters.
- [x] T008 Replace browser prompt/confirm library flows with accessible in-app dialogs.
- [x] T009 Add import preview, Replace/Merge restore and failure-safe persistence.
- [x] T010 Add storage-change handling and UI state refresh.
- [x] T011 Add model acceptance coverage for invalid/unsupported restore and failed Merge writes; preserve host/guest room action permissions. UI behavior remains covered by source review and is reserved for consolidated browser/Android runtime QA because the repository has no DOM test harness.
- [x] T012 Run consolidated CI verification and update project state. Shatsu CI passed on the latest R2 code commit; desktop/Android runtime QA remains deferred.
