# R5 — Music Timeline Repository Research

## Existing behavior

- public/discover.js stores shatsu.recentTracks.v1 in localStorage when a user selects or queues a discovery result. The current list is capped at 15 and is selection activity, not confirmed listening history.
- public/app.js has provider-specific player objects already running locally. Room playback state is host-authoritative, but it does not prove that a given listener's local provider player successfully started.
- YouTube IFrame player exposes local player state, current time and duration. The current onYouTubeState handler returns early for non-hosts, so observation must be added independently of host room-control handling.
- Audius uses the existing HTMLAudioElement and AudiusRoomPlayer.trackId; its paused/currentTime/duration fields reflect local playback.
- SpotifyController.syncPlayback already makes a throttled GET /me/player request while syncing the room track. The response includes the current item, is_playing, progress and duration. Extend the existing response path to publish an in-memory observation; do not add another poll loop or send the response to Shatsu's server.

## Decisions

- Confirmed playback is local-player evidence, not room intent or track selection.
- History is local-only and separate from existing recent selections.
- Spotify observation is accepted only if the local Spotify account is playing the same track ID as the room snapshot.
- History schema stores no room credentials, room code, nickname, participant data or OAuth tokens.
- Track metadata and artwork must be bounded and normalized; artwork host allowlist follows the library's existing trusted artwork hosts.
- Existing provider policies and API rate limits remain in force; reuse the current Spotify request cadence.

## Runtime unknowns

- YouTube IFrame player state and position behavior under Android WebView/background throttling require R6 testing.
- Audius timeupdate and playback state under WebView backgrounding require R6 testing.
- Spotify response cadence and availability depend on account eligibility and an active device; absence of a response must not be treated as a play.
