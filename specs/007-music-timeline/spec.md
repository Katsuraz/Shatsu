# R5 — Music Timeline and Listening Insights

**Status:** Approved implementation baseline for local-only listening history.  
**Scope:** Confirmed playback history, a chronological Music Timeline, and lightweight listening insights in the Shatsu web client and Android WebView.

## Problem

Shatsu's current "recent" list is updated when a user selects or queues a song. That is useful activity, but it is not proof that the listener actually played the track. Music Timeline must use observed local provider playback, not room selections, queue entries, or the host's intended state.

## Product decisions

1. **Confirmed local playback only.** A play is eligible only when the listener's own official provider player reports that the room's current track is actively playing and its playback position advances.
2. **No room/server history.** Records remain on the current device in versioned local storage. No room code, participant list, nickname, access token, or provider credentials are stored in history.
3. **Provider-local observation.** YouTube uses the local IFrame player's actual state and position; Audius uses the local audio element; Spotify reuses the existing authenticated /me/player response and must match the current room track ID. Do not add a new Spotify polling loop.
4. **Qualification.** Count a play after at least 15 seconds of observed playback, or 80% of a known track shorter than 15 seconds. A partial listen below the threshold contributes no play count. Listening time is based on observed forward position progress and is capped by elapsed wall time to avoid counting seeks.
5. **Aggregation.** Aggregate by provider plus stable provider track ID. Store title, artist and approved HTTPS artwork metadata alongside play count, listened milliseconds, first played and last played timestamps. Never merge different providers' IDs.
6. **Retention and limits.** Keep at most 500 unique tracks and 90 days of history. Prune expired records on load/write. New records are kept newest-first; overflow evicts least recently played.
7. **Storage bounds.** Keep at most 1,000 qualifying play-session events across no more than 500 unique tracks; evict oldest events first and enforce 90-day retention. This preserves enough session detail for date-range insights while bounding local storage.\n8. **User control.** Timeline supports chronological sorting, provider filtering, 7/30/90-day insight ranges, per-track removal, export to JSON and clear-all. Export is user initiated and local.
9. **Existing recent selections stay separate.** Keep the existing Discover "recent selections" behavior, but label it clearly. Do not silently reinterpret or migrate selections as confirmed listens.
10. **No cloud identity.** Cross-device sync, accounts, remote storage, social listening profiles and server-side analytics are out of scope.

## User stories

- As a listener, I can see tracks that actually played on this device, rather than merely selected or queued tracks.
- As a listener, I can tell how many qualifying plays and how much observed listening time each track has.
- As a listener, I can filter my timeline by provider and view a recent activity window.
- As a listener, I can see lightweight insights for the last 7, 30 or 90 days.
- As a listener, I can remove a track, export my data, or clear the entire local history.
- As a listener, I can use Shatsu without history being sent to the room server.

## Data model

Versioned local record:
- provider: youtube, audius or spotify
- trackId: stable provider-specific identifier (YouTube video ID for YouTube)
- title, artist, artwork: bounded display metadata; artwork HTTPS allowlist only
- playCount: qualifying sessions
- listenedMs: accumulated observed listening duration
- firstPlayedAt, lastPlayedAt: epoch milliseconds

Each qualifying playback session is a separate event with an opaque local session ID, provider, track ID, title, artist, artwork, played timestamp and observed listened milliseconds. The active in-memory session is not persisted until it qualifies. A qualified event is updated in place as more listening time is observed.

## Acceptance scenarios

1. Selecting a track or adding it to the queue without playback creates no timeline record.
2. A provider player paused, blocked, buffering, ended or not advancing creates no listening-time increment.
3. A local provider player that reports the matching room track as playing and advances its position accrues observed listening time.
4. A qualifying session increments play count once; pause/resume of the same session does not increment again.
5. A seek jump does not add the skipped interval to listening time.
6. A new track finalizes the prior session; provider identity prevents cross-provider collisions.
7. Invalid, oversized, expired or malformed local records are safely rejected/pruned.
8. Per-track delete, export and clear-all affect only local history.
9. The 1,000-event, 500-unique-track and 90-day limits are enforced.
10. No history payload is sent to room actions, SSE, provider servers beyond existing player operation, or Shatsu backend endpoints.

## Privacy and security

- LocalStorage contains only bounded, versioned history records.
- No history sync, telemetry, analytics, background upload or room sharing.
- Sanitize track text and artwork URL; render text with textContent.
- Export contains only the documented history fields.
- Clear-all removes the Music Timeline key and active in-memory session.
- Do not store OAuth/session tokens, room credentials, participant IDs or user identifiers.

## Verification

- Unit tests cover identity, qualification threshold, elapsed/position accounting, pause/resume, seek, track changes, limits, retention, migration, malformed storage and export shape.
- UI tests cover filters, date ranges, empty/loading states, per-track removal, export and clear confirmation.
- Provider adapter tests use injected snapshots; no live provider API or new polling loop is required.
- R6 performs consolidated desktop, Android WebView and two-listener QA. No premature build or deployment.
