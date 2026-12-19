# Shatsu Sound Studio

The Sound Studio adapts the workflow of the separate ShatsuSounds-Fabric Minecraft mod to the Shatsu listen-together web app. It does not copy the mod's Minecraft event catalog or its recorded game audio.

## Included in this integration branch

- Home, Library, Mixer, Presets and Tools sections.
- Local previewable UI cues for clicks, confirmations, track changes, room joins, chat and notices.
- Per-cue enable/disable, volume and pitch.
- Master and category volume controls for Interface, Playback, Room activity, Chat and Notifications.
- Five quick profiles: Balanced, Soft ASMR, Crisp & Tactile, Immersive and Minimal.
- Local browser storage for settings, plus basic Web Audio and storage diagnostics.
- Room-state integration for track-change and listener-join cues.

## Important boundaries

The cues are synthesized locally with the Web Audio API. They are interface feedback, not the Minecraft mod's actual recordings. This studio does not process or capture provider media, does not change the shared room timeline, and does not synchronize local sound preferences between listeners. YouTube, Audius and Spotify playback remains on each provider's own supported player.

## Manual smoke test

1. Open a Shatsu room and choose **Sound Studio** in the room sidebar.
2. Visit Library and preview each cue; toggle one off and confirm it stays silent.
3. Adjust the master and category sliders, then reload and confirm settings persist.
4. Apply each preset and verify the mixer values change.
5. Change tracks and join from a second browser to test track-change and room-join cues.
6. Open Tools and verify Audio API and Storage status.

This branch is an implementation checkpoint, not a live-browser verification. Test on desktop Chrome/Brave and Android WebView before merging.
