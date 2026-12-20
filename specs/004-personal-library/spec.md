# R2 — Personal Library and Organization

**Status:** Product specification baseline.
**Scope:** Local Liked Songs and playlist management across the Shatsu web app and Android WebView. No account or cloud synchronization is introduced.

## Current behavior audit

- `public/library.js` stores version-1 data in localStorage under `shatsu.library.v1`.
- Liked Songs are capped at 250 tracks; playlists at 20; each playlist at 200 tracks.
- Track identity is provider plus provider ID. Saved records retain title and artist but discard artwork and other metadata.
- Users can like/unlike, create/rename/delete playlists, add/remove tracks, play/queue batches and import/export JSON.
- Playlist selection and destructive actions rely on browser prompt/confirm dialogs.
- Playlists have no explicit ordering controls; songs cannot be reordered.
- Import replaces the local library after confirmation. There is no merge preview or restore summary.
- Data is local to the current browser/WebView storage profile. There is no account identity, cloud sync, cross-device backup or conflict resolution.
- Recent selections are maintained separately by discovery code. They are not verified listening history and must not be labelled as such.

## Product goals

1. Make saved music easy to browse, search, organize and play.
2. Make playlist editing understandable on mobile and desktop.
3. Protect existing local collections during import, migration and storage failures.
4. Keep provider playback listener-local and preserve host-authoritative room actions.
5. Make the boundary between saved library, recent selections and future confirmed listening timeline explicit.

## Information architecture

### Library destination
- Liked Songs
- Playlists
- Recent selections (clearly labelled as selections, not listening history)
- Search/filter within the currently selected collection
- Import/export backup actions

### Playlist detail
- Playlist title and song count
- Play all / queue all
- Add current track
- Rename and delete
- Reorder songs
- Remove songs
- Return to playlist list without losing the selected Library tab

## Functional requirements

### Saved track model
- Preserve provider and provider-specific ID as the canonical identity.
- Preserve bounded title and artist fields.
- Preserve artwork only when its URL passes a strict HTTPS host allowlist for known provider image hosts. Never persist arbitrary image URLs or credentials.
- Unknown or invalid optional metadata is discarded without losing a valid track.
- Existing version-1 records remain readable and migrate without data loss.

### Liked Songs
- Like/unlike from the player and Discover.
- Search by title or artist.
- Stable newest-saved-first ordering.
- Show provider and artwork where valid.
- Remove actions have clear accessible names and immediate state feedback.

### Playlists
- Create, rename and delete with accessible in-app dialogs rather than browser prompt/confirm.
- Add from current track, Discover results, Liked Songs and another playlist.
- Prevent duplicates within a playlist using canonical track identity.
- Reorder tracks and playlists using accessible move controls. Drag-and-drop may be an enhancement but cannot be the only method.
- Remove one or multiple selected tracks.
- Play/queue actions continue using existing room permissions and batch limits.
- Empty, full and invalid-name states must be explicit.

### Search and filters
- Search the current collection by title and artist.
- Provider filter: all, YouTube, Audius, Spotify.
- Search does not mutate collection order or stored data.
- Clear filters restores the normal collection view.

### Backup and restore
- Export a versioned JSON backup.
- Import validates schema, bounds, provider IDs, duplicate identities and optional artwork before mutation.
- Preview counts for likes, playlists, tracks, duplicates and rejected records before applying.
- Offer **Replace** and **Merge**. Merge preserves current items and appends valid non-duplicates; replacement requires explicit confirmation.
- Failed validation or storage writes leave the existing collection intact.
- Show a completion summary after successful restore.
- Keep backward compatibility with version-1 backups. Unsupported future versions are rejected clearly.

### Persistence and privacy
- Keep library local-only in R2. No server API, account system, telemetry or remote sync.
- Handle localStorage unavailable/quota errors without silently claiming a save succeeded.
- Listen for same-origin storage changes and refresh the UI when another tab updates the library.
- Never store room tokens, Spotify access tokens, provider playback credentials or chat data in the library.
- Provide a clear explanation that export is the user's portable backup and does not sync devices automatically.

## Non-goals

- Account creation, login, cloud library, cross-device sync or server-side backup.
- Verified listening history or Music Timeline analytics.
- Social playlist sharing or collaborative editing.
- New music provider or audio relaying.
- Replacing local storage with a new database in this phase.

## Acceptance scenarios

1. Existing version-1 libraries load with likes, playlists and songs intact.
2. A valid track from any supported provider can be liked, searched, added to playlists and played/queued.
3. Invalid provider IDs and untrusted artwork URLs are discarded safely.
4. Users can create, rename, delete, reorder and open playlists on mobile and desktop.
5. Users can reorder songs without drag-and-drop.
6. Duplicate songs cannot be added twice to the same playlist.
7. Search and provider filters update the visible collection without changing saved order.
8. Exported backups can be re-imported as Replace or Merge.
9. Merge keeps existing songs and adds only valid non-duplicates.
10. Invalid or unsupported backups do not mutate the current collection.
11. Storage failures show an error and do not report a false success.
12. Recent selections remain visibly distinct from confirmed listening history.
13. Existing room host/guest play and queue permissions remain unchanged.
14. Library state remains available after leaving or joining another room on the same local profile.

## Verification

- Unit tests for migration, metadata allowlists, deduplication, merge/replace, limits, reorder operations and storage failure.
- UI tests for dialogs, search/filter state, ordering controls, empty states and accessible labels.
- Run the full existing test suite and syntax checks after R2 implementation is integrated.
- Include Android WebView persistence and restore behavior in consolidated runtime QA.
