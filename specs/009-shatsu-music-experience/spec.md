# Feature 009 — Shatsu Music App Experience

## Goal

Turn the Shatsu Android/web app into a real mobile music experience modeled on the user's Shatsu Music mod: native-feeling YouTube Music discovery and playback, the mod's polished interface, synchronized lyrics, queue/library, deep customization, and room listening together.

This supersedes the previous generic multi-provider music direction. It is not a small UI polish pass.

## Product decisions

- YouTube Music is the only online music provider in this product direction.
- Remove Audius from search, discovery, provider selection and the primary listening flow.
- Remove Spotify integration and handoff from the user-facing product.
- Keep Shatsu rooms, invites, chat and synchronized queue as differentiating social features, adapted to YouTube Music.
- Search and browse must happen inside Shatsu's own interface. Do not send users away to search in another app or a visible browser page.
- Preserve the mod's visual identity: dark obsidian/violet glass, lavender accents, rounded glossy cards, album-art-derived colors, elegant motion, readable typography and a persistent player.
- The user explicitly wants one consolidated test/build cycle after feature integration. Do not generate interim APKs or ask for repeated manual tests while feature implementation is still underway.
- Do not merge, deploy, publish or release without explicit approval.

## Reference feature inventory

The app should adapt the Shatsu Music mod's user-facing capabilities, not copy Minecraft-specific code or assets.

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
- Do not extract, proxy, download, separate or alter YouTube audio. No hidden ad blocking or audio capture.

### D. Shatsu Looks / personalization
- Port the mod's Looks concept and presets: Cinematic, Normal and Minimal.
- Theme library inspired by the mod's 42 themes; implement a coherent theme system and grow the catalog in batches rather than hardcoding disconnected screens.
- Font selection inspired by the mod's 16 fonts, with bundled-font license review and system fallbacks.
- Album-art adaptive colors and gradients.
- Glass, glossy, matte and minimalist surface styles.
- Main UI scaling, compact/expanded mini-player, artwork treatment, lyric typography/spacing/highlight/glow/transparency.
- Seasonal decoration and ambient particles as optional effects with performance/reduced-motion controls.
- Import/export appearance profiles.
- Persist settings locally and restore them after restart.

### E. Sound Studio
- Preserve the existing Sound Studio work as a separate app-interface sound system.
- Home, searchable Library, Mixer, six presets (Balanced, Soft ASMR, Crisp & Tactile, Immersive, Combat Focus, Minimal), Tools/diagnostics.
- Control only Shatsu UI cues, never YouTube provider audio.
- Keep local per-device settings.

### F. Rooms / listening together
- Preserve room codes, invite sharing, participant presence and chat.
- Host-authoritative track/queue/timeline with listener-local volume and appearance preferences.
- YouTube Music-only shared tracks; no Audius or Spotify fallback.
- Clearly report when a listener cannot access a selected track or playback is blocked; never pretend all listeners are synchronized if they are not.

## Search and provider feasibility gate

Before implementing the custom search backend, compare:
1. Official YouTube Data API search capabilities, quotas, required API credentials, metadata and policy requirements.
2. Official YouTube Music website embedded/browser behavior and supported user-driven navigation.
3. The Shatsu mod's current native-search approach and its limitations.

Choose a compliant implementation that produces a native Shatsu result interface and real selectable tracks. Do not silently depend on undocumented scraping endpoints or fabricate results. If the only feasible compliant search path requires a user-provided API key or a supported browser fallback, document that limitation before implementation.

## Background playback requirement and hard platform boundary

The user wants playback to continue when Shatsu is minimized, another app is opened, or the screen is locked.

Investigate an Android foreground media service, MediaSession and media notification, but do not claim this makes YouTube embedded playback background-capable. YouTube developer policies prohibit an API client from enabling background playback of the YouTube player when its window is closed or minimized. YouTube's own help says mobile background play is provided in its official apps with an eligible Premium membership.

Therefore:
- Never extract or proxy YouTube audio into a native player to bypass this restriction.
- Determine whether the official YouTube Music app can be launched for the selected track using supported intents/deep links, allowing YouTube's own app to own background playback and Premium checks.
- Keep Shatsu's player state honest when playback is handed off or controlled externally.
- A native foreground service may manage Shatsu-owned non-YouTube audio or supported session metadata only where permitted; it must not be represented as a workaround for YouTube background restrictions.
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
- The app visually reflects Shatsu's mod, not the old generic room dashboard.
- Queue, player, library, lyrics and Looks are integrated into one consistent navigation model.
- Background behavior is implemented only through a supported provider path and clearly communicates any Premium/app handoff requirement.
- Rooms remain usable with YouTube Music-only tracks and honest per-listener playback state.
- All controls have real behavior and tests.
- CI and source tests pass; one consolidated desktop/Android/two-listener runtime QA pass is completed only after integration.
