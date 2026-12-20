# Shatsu Sound Studio

Sound Studio adapts the workflow of the separate ShatsuSounds-Fabric Minecraft mod to the Shatsu listen-together web app. It does not copy Minecraft event IDs or unverified game-audio assets.

## Current implementation

- Home dashboard with active preset, enabled-sound count and shortcuts; Library, Mixer, Presets and Tools sections.
- Nine local synthesized cues: click, confirmation, track change, playback start/pause, participant join/leave, chat and notice.
- Searchable, category-filterable catalog with per-cue enable/disable, volume, pitch and reset.
- Master and category levels for Interface, Playback, Room activity, Chat and Notifications.
- Six profiles: Balanced, Soft ASMR, Crisp & Tactile, Immersive, Combat Focus and Minimal.
- Version 2 local settings schema with migration from the original version 1 format, validation and bounded values.
- Room-state cue handling based on the app's existing room-state event.
- Automated tests for catalog integrity, settings migration, malformed data, preset behavior and per-event overrides.

## Asset manifest foundation

The asset pipeline currently ships an intentionally empty `public/sound-assets.json` manifest. Its formal JSON Schema is `specs/001-sound-asset-pipeline/asset-manifest.schema.json`. `public/sound-asset-manifest.js` validates future entries against the stable cue catalog and accepts only same-origin `sounds/` WAV paths with mono 16-bit PCM at 22.05 kHz, at most 128 KiB and 500 ms, plus complete approved creator/source/license/attribution metadata. Every cue currently declares a source-neutral synthesized source descriptor, and synthesized Web Audio remains the only active playback path. Recorded assets are not enabled until provenance and licensing are reviewed. The playback entry point now resolves an approved manifest asset when available, lazily fetches and decodes it, and otherwise retains the synthesized cue fallback. Asset buffers are cached per cue; voice limits and page teardown cover both source types. Asset pitch uses `AudioBufferSourceNode.playbackRate`, which changes playback speed and duration as well as pitch.

## Boundaries

Cues are synthesized locally with Web Audio. They are interface feedback, not the Minecraft mod's recorded audio. Sound Studio does not capture, filter, process or synchronize provider music, and sound preferences remain local to each listener. YouTube, Audius and Spotify playback stays on each provider's supported player.

## Remaining validation

Automated tests do not prove browser audio output or live room-event behavior. Desktop Chrome/Brave and Android WebView validation is still required before merge. Asset licensing review is required before adding any recorded audio library.

## App notification and lifecycle integration

Room/app toast notifications emit a local notification cue through the Sound Studio event bridge. The cue uses the Notifications category and can be disabled or tuned independently in the Library and Mixer. The Web Audio context is closed when the page is being unloaded. These cues are local interface feedback only and do not modify provider audio.
