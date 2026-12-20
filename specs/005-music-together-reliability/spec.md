# R3 — Music Together Reliability

**Status:** Audit baseline and implementation scope.
**Scope:** Recoverable room sessions, realtime reconnect behavior, presence accuracy and explicit failure states. Preserve the existing in-memory single-process deployment until durable storage and hosting requirements are approved.

## Current architecture findings

- `RoomStore` stores rooms, participants, queue, playback, settings, history and chat in process memory. A process restart loses all rooms and sessions.
- A participant session is a random bearer token stored in browser `sessionStorage`; the participant ID is also stored there. The token is required for resume, presence, actions and SSE.
- SSE validates the token before response headers and sends an initial snapshot on subscribe. Native EventSource retries network failures automatically.
- The SSE client displays “Reconnecting to room…” on errors, but has no explicit recovery path for a server restart, deleted room or rejected token.
- Presence is posted every 15 seconds, but failures are silently ignored. This means a room lost after a restart can leave the client showing a stale room indefinitely while SSE retries.
- Timeline correction runs every 2 seconds; server time offset is measured every 30 seconds. These loops continue independently of SSE connectivity.
- Rooms expire after 12 hours without authorized activity. Presence touches update activity.
- Room actions are host-authoritative for playback and room settings. Guests can enqueue, chat and use other permitted actions.
- SSE snapshots are session-authorized. Do not regress to room-code-only read access.
- No persistent store, account system, multi-process coordination or explicit per-IP rate limiting is present.

## Product goals

1. Make temporary network interruptions recover without losing the current room view or issuing duplicate room actions.
2. Distinguish temporary server/network outage, expired room, invalid session and successful reconnection.
3. Refresh authoritative room state after reconnect rather than trusting stale local playback/queue/chat state.
4. Keep presence status understandable while disconnected and avoid falsely presenting an offline participant as online.
5. Preserve host/guest permissions and the existing provider-neutral timeline.
6. Make restart loss explicit until a persistence design is selected.

## Requirements

### Session and reconnect
- Reuse the existing participant token only for its room and participant; never silently create a replacement identity.
- On transient network loss, keep the room shell visible, mark connection status as reconnecting and let bounded retries recover.
- On a successful authenticated resume, replace local room state with the returned authoritative snapshot, refresh server clock offset and re-establish the event stream.
- Prevent overlapping recovery requests and stale asynchronous responses from re-entering a room after the user has left.
- Stop recovery, presence and timeline work when leaving a room.
- Distinguish 401 session rejection, 404 missing/expired room and transient 5xx/network failures. Do not retry permanent failures indefinitely.
- Do not automatically replay a room action after an ambiguous network failure; a request may have reached the server even if its response was lost.

### Realtime state and presence
- Treat SSE as the preferred push channel and the authenticated resume snapshot as the recovery source of truth.
- Keep a visible connection state: connected, reconnecting, or unavailable.
- After a reconnect, reconcile the player from the newest server snapshot and current provider state without changing the host-authoritative timeline.
- Do not mark remote participants offline based only on this device's local network error; show the local connection state separately.
- Keep heartbeat failures observable and coordinate them with the recovery controller instead of silently ignoring all errors.

### Security and privacy
- Keep session tokens out of logs and user-visible diagnostics. SSE remains authenticated.
- Never expose room snapshots using invite codes alone.
- Do not add IP trust based on arbitrary forwarded headers. Any future rate limiting must define proxy trust and deployment topology first.
- Do not introduce accounts, external identity, a database, paid services or new dependencies without an approved design.
- Preserve provider-owned playback: no capture, proxying, extraction or re-streaming of audio.

### Persistence boundary
- This phase documents process-restart loss and designs an adapter boundary only if needed.
- Durable rooms, token persistence, multi-instance coordination, retention and deletion policy require an explicit storage/security decision. Do not choose a database or claim durability in R3 without that approval.

## Acceptance scenarios

1. A brief offline/online transition recovers the same room and participant without a duplicate join.
2. A recovered client replaces stale state with the authenticated server snapshot.
3. A lost response to a user action does not cause that action to be replayed automatically.
4. A missing room produces a clear expired/lost-room state and returns the user to the lobby through an intentional path.
5. A rejected token produces a session-expired message and does not loop forever.
6. A temporary server outage leaves the room visible with a reconnecting/unavailable state and bounded retry behavior.
7. Leaving during an in-flight recovery cannot reopen the room or restart timers.
8. Host-only actions remain forbidden to guests; guest enqueue/chat behavior remains unchanged.
9. SSE continues to reject unauthenticated readers.
10. Process restart loss and single-process limitations remain accurately documented until persistence is approved.

## Verification

- Add focused unit/integration tests for recovery classification, stale-response cancellation and server resume/SSE authorization.
- Preserve existing room permission, playback revision and queue limit tests.
- Run syntax checks and the complete Node test suite after the implementation batch is integrated.
- Consolidated browser tests should cover offline/online, server restart, expired room and Android WebView lifecycle.
- Do not claim multi-device or Android runtime validation from Node CI alone.
