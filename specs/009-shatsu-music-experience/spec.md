# Feature 009 — Shatsu Music App Experience

## Goal

Turn the Shatsu Android/web app into a real mobile music experience modeled on the user's Shatsu Music mod and Auralis: native-feeling YouTube Music discovery and playback, polished visual design, synchronized lyrics, queue/library, deep customization, immersive ambient soundscapes, and room listening together.

This supersedes the previous generic multi-provider music direction. It is not a small UI polish pass.

## Product decisions

- YouTube Music is the only online music provider in this product direction.
- Remove Audius from search, discovery, provider selection and the primary listening flow.
- Remove Spotify integration and handoff from the user-facing product.
- Keep Shatsu rooms, invites, chat and synchronized queue as differentiating social features, adapted to YouTube Music.
- Study Auralis as a mobile-app reference alongside the Shatsu Music mod. Use both as product benchmarks while retaining Shatsu's own identity.
- Search and browse must happen inside Shatsu's own interface. Do not send users away to search in another app or a visible browser page.
- Preserve the mod's visual identity: dark obsidian/violet glass, lavender accents, rounded glossy cards, album-art-derived colors, elegant motion, readable typography and a persistent player.
- The user explicitly wants one consolidated test/build cycle after feature integration. Do not generate interim APKs or ask for repeated manual tests while feature implementation is still underway.
- Do not merge, deploy, publish or release without explicit approval.

## Reference feature inventory

### A. YouTube Music discovery and playback
- In-app search with suggestions/typeahead.
- Search categories: songs, artists, albums and playlists where supported.
- Home shelves, recommendations, mood shortcuts (Chill, Focus, Energy, Sleep, Sad), deduplicated results and refresh.
- Real artwork, title, artist, duration and loading/error/empty states.
- Full player with play/pause, next/previous, seek, volume, shuffle, repeat, autoplay and playback recovery.
- Queue with Play Next, Add to Queue, remove, reorder, clear, save queue as playlist, and actual provider-vs-local queue semantics.
- Persistent mini-player and expanded/fullscreen Now Playing.
- Sleep timer and configurable playback shortcuts.
- Song-change notifications and robust buffering/error recovery.

### B. Library
- Favorites / Liked Songs.
- Listening history based on confirmed playback, not search clicks.
- Local playlists with create, rename, delete, add/remove, reorder, import/export and playlist playback.
- Search/filter across songs, artists, albums and playlists.
- Local persistence, safe migrations and clear distinction between local data and YouTube account data.
- Offline/local-file playback may remain a separate optional local source only if it does not dilute the YouTube Music-first experience; it must never appear as another online provider.

### C. Lyrics and immersive listening
- Automatic lyrics matching with synced LRC, real word timings when available, plain lyrics and instrumental/not-found states.
- Manual selection/import of LRC and text, per-track offset and global offset.
- Karaoke view with active-line focus, smooth scrolling, translation/romanization only when actual data exists, and clear distinction between verified word sync and estimates.
- Customizable floating lyrics/mini-player overlays, draggable/resizable where Android permits, plus fullscreen lyrics focus.
- Spectrum visualizer only when audio sampling is legitimately available; otherwise do not fake reactive bars.
- Ambient listening presentation and tasteful visual ambience.

### D. Adventuring Ambient Soundscapes (new core experience)
- Add a dedicated **Adventuring Ambient** experience that lets listeners feel immersed in a world while their music plays.
- Provide themed worlds/presets, starting with Medieval Fantasy, Cyberpunk, Enchanted Forest, Ancient Ruins, Ocean Voyage, Desert Nomad, Snowbound, Cozy Tavern and Space Odyssey. The catalog should be expandable.
- Each world is a designed soundscape, not a single looping audio track: combine environmental beds, distant ambience, localized details, occasional one-shot events and optional subtle musical texture.
- Randomize event selection, timing, intensity, position and variation within authored bounds. Use weighted event pools, cooldowns, anti-repeat memory and quiet gaps so events feel organic rather than repetitive or noisy.
- Include convincing spatial/acoustic behavior: stereo or supported spatial placement, distance attenuation, directional movement, room/space reverb, environment-specific filtering/occlusion and transitions between near/mid/far layers. Only claim true 3D/spatial audio on devices and output routes that support it; otherwise provide a good stereo fallback.
- Soundscape layers must be individually adjustable: ambience bed, nearby details, distant events, weather/nature, movement/footsteps and effects. Include master level, music-to-ambience balance, mute and intensity controls.
- Add adaptive mixing: keep ambience beneath the song, gently duck transient events when needed, avoid masking vocals, and offer presets such as Subtle, Balanced, Cinematic and Deep Immersion.
- Support a low-distraction mode, reduced motion/low CPU mode, battery-aware behavior, fade transitions and a quick stop control.
- Allow users to save custom soundscape mixes and favorite presets; remember the last selected world and mix.
- Soundscape audio must be original, properly licensed or generated from permitted assets. Track provenance and license for every bundled/downloaded sound. Do not bundle ripped game/movie sounds or copyrighted music.
- Ambient effects are a separate Shatsu-owned audio layer, not processing, extraction, capture or modification of YouTube audio. Never claim to spatialize or remix the provider's music unless a legitimate supported audio path exists.
- Define foreground/background behavior honestly. Ambient playback may continue only when the selected audio path and Android lifecycle/audio-focus behavior support it; do not use silent keep-alives or fake foreground services. Do not let ambience unexpectedly continue after the user stops playback or exits the experience.
- In rooms, ambient worlds are listener-local by default so each person can choose their own atmosphere. A room host may optionally recommend a world, but cannot force another listener's mix or volume.

### E. Shatsu Looks / personalization
- Port the mod's Looks concept and presets: Cinematic, Normal and Minimal.
- Theme library inspired by the mod's 42 themes; implement a coherent theme system and grow the catalog in batches rather than hardcoding disconnected screens.
- Font selection inspired by the mod's 16 fonts, with bundled-font license review and system fallbacks.
- Album-art adaptive colors and gradients.
- Glass, glossy, matte and minimalist surface styles.
- Main UI scaling, compact/expanded mini-player, artwork treatment, lyric typography/spacing/highlight/glow/transparency.
- Seasonal decoration and ambient particles as optional effects with performance/reduced-motion controls.
- Import/export appearance profiles.
- Persist settings locally and restore them after restart.

### F. Sound Studio
- Preserve the existing Sound Studio work as a separate app-interface sound system.
- Home, searchable Library, Mixer, six presets (Balanced, Soft ASMR, Crisp & Tactile, Immersive, Combat Focus, Minimal), Tools/diagnostics.
- Control only Shatsu UI cues, never YouTube provider audio.
- Keep local per-device settings.
- Keep Adventuring Ambient as a distinct music-listening soundscape feature; it may share licensed asset management and audio-engine primitives with Sound Studio, but must have separate controls, state and purpose.

### G. Rooms / listening together
- Preserve room codes, invite sharing, participant presence and chat.
- Host-authoritative track/queue/timeline with listener-local volume and appearance preferences.
- YouTube Music-only shared tracks; no Audius or Spotify fallback.
- Clearly report when a listener cannot access a selected track or playback is blocked; never pretend all listeners are synchronized if they are not.
- Adventuring Ambient is listener-local by default; optional host world suggestions must not override local soundscape settings.

## Search and provider feasibility gate

Before implementing the custom search backend, compare:
1. Official YouTube Data API search capabilities, quotas, required API credentials, metadata and policy requirements.
2. Official YouTube Music website embedded/browser behavior and supported user-driven navigation.
3. The Shatsu mod's current native-search approach and its limitations.
4. Auralis's publicly documented feature behavior and implementation details where available; treat third-party implementation claims as unverified until source evidence is inspected.

Choose a compliant implementation that produces a native Shatsu result interface and real selectable tracks. Do not silently depend on undocumented scraping endpoints or fabricate results. If the only feasible compliant search path requires a user-provided API key or a supported browser fallback, document that limitation before implementation.

## Background playback requirement and hard platform boundary

The user wants playback to continue when Shatsu is minimized, another app is opened, or the screen is locked.

Investigate an Android foreground media service, MediaSession and media notification, but do not claim this makes YouTube embedded playback background-capable. YouTube developer policies prohibit an API client from enabling background playback of the YouTube player when its window is closed or minimized. YouTube's own help says mobile background play is provided in its official apps with an eligible Premium membership.

Therefore:
- Never extract or proxy YouTube audio into a native player to bypass this restriction.
- Determine whether the official YouTube Music app can be launched for the selected track using supported intents/deep links, allowing YouTube's own app to own background playback and Premium checks.
- Keep Shatsu's player state honest when playback is handed off or controlled externally.
- A native foreground service may manage Shatsu-owned non-YouTube audio or supported session metadata only where permitted; it must not be represented as a workaround for YouTube background restrictions.
- Adventuring Ambient must not be used to keep a restricted YouTube player alive or bypass provider playback rules. Test music-plus-ambience behavior separately for supported foreground and background cases.
- If a supported in-app background path is unavailable, show the exact limitation and offer official YouTube Music handoff. Do not fake persistent playback controls.

## Non-goals / prohibited approaches

- Audius search/provider.
- Spotify search/provider/PKCE.
- Any additional online music provider.
- YouTube audio extraction, download, stream proxying, separation or re-streaming.
- Circumventing Premium, DRM, ads, authentication or provider restrictions.
- Fake recommendations, fake spectrum activity, fake sync, inert controls or false background-play claims.
- Copying Minecraft-only code/assets or unlicensed bundled fonts/audio from the mod.
- New paid APIs, analytics, accounts or dependencies without approval.

## Acceptance criteria

- A user can discover and select real YouTube Music content within Shatsu's own UI, with honest loading/error/no-results states.
- Audius and Spotify are absent from the user-facing search and listening flow.
- The app visually reflects Shatsu's mod and Auralis-informed mobile UX, not the old generic room dashboard.
- Queue, player, library, lyrics, Adventuring Ambient, Sound Studio and Looks are integrated into one consistent navigation model.
- Adventuring Ambient has multiple distinct worlds, non-repetitive randomized events, adjustable layers, believable spatial/acoustic treatment and a stable music/ambience balance.
- All bundled sound assets have recorded provenance and license information.
- Ambient controls work without altering or extracting YouTube audio; room ambience remains listener-local by default.
- Background behavior is implemented only through a supported provider path and clearly communicates any Premium/app handoff requirement.
- Rooms remain usable with YouTube Music-only tracks and honest per-listener playback state.
- All controls have real behavior and tests.
- CI and source tests pass; one consolidated desktop/Android/two-listener runtime QA pass is completed only after integration.
