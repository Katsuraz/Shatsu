# Adventuring Ambient — Technical Research and Implementation Design

Date: 2026-12-21
Status: research and architecture proposal; no engine or assets implemented.

## Executive decision

Build Adventuring Ambient as a **native Android audio subsystem**, controlled by the existing Shatsu web UI through a narrow, validated JavaScript bridge. Do not make the browser page responsible for keeping the soundscape alive.

The current Android shell is a Java Activity hosting a remote WebView. The existing `RoomPlaybackService` is an older Audius-specific background player built around Android `MediaPlayer` and a legacy `MediaSession`; it polls room state and accepts only Audius tracks. It is not a reusable ambient engine and must not be repurposed as one. Feature 009 already removes Audius from the active product direction.

Recommended engine path:

1. **Phase 1 engine:** native Android service + a bounded PCM mixer using Android audio output APIs, with predecoded short/looping licensed assets and an explicit scheduler. Keep the DSP interface modular.
2. **Preferred high-quality backend after device profiling:** Oboe/AAudio native mixer if the Java PCM mixer cannot meet CPU, latency, stability or DSP requirements. Oboe is Android's recommended low-latency native audio library; it adds NDK/C++ complexity, so do not introduce it before a measured need.
3. **Web Audio API:** use only for a desktop/web preview or prototyping the DSP graph, not as the production Android background owner. Web Audio provides useful primitives (PannerNode, AudioWorklet, ConvolverNode), but our current product is a WebView shell and background/lifecycle behavior must be owned by Android.

This avoids trying to mix the YouTube Music player with our own engine. The ambient engine plays only Shatsu-owned audio assets. Android's audio mixer combines app audio streams at the system level; Shatsu never captures, decodes, extracts or alters YouTube audio.

## What the source audit tells us

- `MainActivity` hosts the app in a WebView and exposes a JavaScript bridge. The current bridge includes room background start/stop methods.
- `RoomPlaybackService` is tightly coupled to Audius: its comments, provider guard, stream URL, metadata and room polling all assume Audius. It is not a general music engine.
- The current app is therefore a hybrid web UI + native Android shell, unlike Auralis, whose public README describes a native Jetpack Compose Android app using AndroidX Media3.
- Auralis is a useful product/architecture benchmark, but its public feature list does not prove it implements Shatsu's proposed randomized environment scheduler or environmental acoustic simulation. Do not infer undocumented internals from its feature claims.

## Proposed Android architecture

```text
Shatsu Web UI (WebView)
  └─ Adventuring Ambient screen / mixer / preset browser
       └─ narrow ShatsuAmbient JS bridge (validated commands + state events)
            └─ AmbientController (Android)
                 ├─ AmbientPlaybackService (foreground only while user-requested playback is active)
                 ├─ SoundscapeRepository (preset JSON + asset manifest)
                 ├─ EventScheduler (weighted event pools, cooldowns, anti-repeat)
                 ├─ SceneState (world, time/weather/intensity, layer gains)
                 ├─ DSP graph (gain, pan, filters, distance, reverb, limiter)
                 ├─ AssetDecoder/cache (bounded decoded PCM cache)
                 └─ AudioOutput backend
                      ├─ initial: bounded AudioTrack PCM mixer
                      └─ optional measured upgrade: Oboe/AAudio
```

### Ownership boundaries

- UI owns user intent and presentation, not audio clocks or background lifetime.
- Controller validates commands and persists the last mix.
- Service owns the running scene, scheduler clock, decoded buffers and audio output.
- Scheduler chooses *what* happens and when; DSP/audio backend decides *how* it sounds.
- Repository owns preset definitions and license/provenance metadata.
- Ambient state is independent of YouTube track/player state. The UI may send high-level events such as play, pause, track changed or user stopped, but must not pass provider audio or attempt audio capture.
- Room ambience stays local to each listener. A room can share a world suggestion identifier, never force the listener's gains or scene.

### Service lifecycle

- Start only after an explicit user action to enable a world.
- Use a media-playback foreground service only while audible playback is active and the OS requirements are met. Show a clear notification/control surface.
- Pause or stop on explicit user stop, service stop action, loss of the owning session, or app-level stop policy. Decide and document whether ambient should continue when music pauses; default should be **pause with music**, with an explicit user setting for ambient-only listening.
- Handle audio focus loss, transient loss, duck requests, noisy route/headphone unplug, Bluetooth route changes, process recreation and notification actions.
- Do not use silent keep-alives, fake playback, hidden foreground services or an endless silent audio track.
- The service can keep Shatsu-owned ambience alive; it does not grant background playback rights to an embedded YouTube Music player. YouTube playback background behavior remains governed by the separate Feature 009 provider decision.

## Audio engine and signal graph

Each sound source is an independent voice with:
- asset id, loop/one-shot mode, start offset, playback rate range, gain range;
- source category/layer;
- virtual position and movement path;
- distance and direction;
- optional occlusion profile;
- reverb send and filtering profile;
- priority, concurrency group, cooldown and per-world weight.

Signal path for a voice:

`PCM source → per-voice gain/envelope → distance attenuation → stereo pan/spatial render → occlusion/EQ/low-pass → environment reverb send → layer bus → master ambience bus → limiter → AudioTrack`

### Spatial behavior

- Baseline headphones/speakers: stereo pan with distance attenuation, subtle movement and filtering.
- Higher-quality headphones: optional HRTF/binaural renderer if it is stable and CPU-safe on target devices.
- Android 13+ device spatialization: query `AudioManager.getSpatializer()` and its state/capabilities; treat this as an optional platform enhancement, not a guaranteed feature. Android's platform spatializer is primarily designed around supported multichannel content and supported output devices. Do not claim head-tracked 3D on unsupported devices.
- For mono one-shot sources, use an explicit panner with a stable virtual world coordinate. Avoid random hard left/right jumps; move sources slowly and crossfade.
- Distance model: inverse-like attenuation with authored reference/max distances, plus gentle high-frequency loss for far sources.
- Occlusion: low-pass and gain reduction for sources behind a wall/door/inside another space. This is authored scene simulation, not real room sensing.
- Reverb: convolution reverb using short, carefully selected impulse responses for signature spaces (tavern, stone hall, tunnel, ship cabin), with a lighter algorithmic/comb fallback on low-power mode. Do not apply a giant convolution to every voice; use shared sends/buses.
- Acoustic presets should describe the environment, not pretend to simulate full ray-traced geometry. The listener's actual room is unknown.

### Reverb and filtering profiles

| Environment | Early reflections / decay character | Filtering / detail |
|---|---|---|
| Open forest | very short, diffuse, low wet mix | airy distant high-frequency roll-off |
| Tavern | short-to-medium warm room | softened highs, dense but quiet crowd bed |
| Stone ruins | longer, distinct early reflections | darker distant tails, sparse drips |
| Cyberpunk street | mostly dry exterior, localized hard reflections | filtered traffic, electrical hum, rain transients |
| Ship deck | short open-air reflections | wind and wave masking, hull resonance for interior |
| Cave/tunnel | long dark tail with sparse slap echoes | strong distance loss and low-pass |

## Randomized event scheduler

Do not implement randomness as `Math.random()` on a fixed interval. Use a deterministic, testable scheduler with a seeded PRNG and a world state.

### Scheduling algorithm

1. Divide assets into categories: continuous beds, periodic ambience, localized one-shots, rare signature events and optional transitions.
2. For each category, store weight, min/max interval, cooldown, concurrency limit, allowed scene states and probability modifiers.
3. On each scheduling decision, calculate eligible candidates. Remove anything on cooldown, over concurrency, disallowed by scene state or recently heard.
4. Apply weighted selection using normalized weights; reduce weights for recently played assets and repeated categories.
5. Pick a quiet gap and timing window. Do not stack several attention-grabbing events at once.
6. Pick a source location from an authored zone (near/mid/far, left/right/rear virtual position); move slowly where appropriate.
7. Apply randomized playback rate, start offset, gain and variation within safe authored ranges.
8. Schedule a fade-in/out envelope and update recent-event history.
9. If no candidate is eligible, do nothing. Silence is an intentional part of the soundscape.

### Anti-repetition

- Maintain recent event history per world and category.
- Do not replay the same one-shot until a configurable number of other events have played, unless its pool is tiny.
- Add per-asset cooldowns and category cooldowns.
- Avoid immediate repeats of the same variation.
- Seed the scheduler per session for reproducible bug reports, but allow a fresh seed for a new session.
- Add a debug mode that exports a schedule trace without recording microphone or user audio.

### Scene-state evolution

Use a slow state machine rather than abrupt random switching:
- time-of-day phase;
- weather intensity;
- activity level;
- danger/calm tension;
- indoor/outdoor or sheltered/open zone;
- optional story/event phase.

Transitions use weighted curves and minimum dwell times. The soundscape should feel alive, not like a sequence of unrelated sound clips.

## Music-aware mix

Because Shatsu cannot inspect or process the YouTube player audio, the default mix must be safe without music analysis.

- Define a conservative default ambience ceiling relative to the user's chosen music volume.
- Let users set Music/Ambience balance manually.
- Keep continuous beds lower than localized details; keep rare events short and soft.
- Use a limiter on the ambient bus to prevent accidental peaks.
- Offer Subtle, Balanced, Cinematic and Deep Immersion profiles.
- Optional ducking should be driven by *ambient event priority and known authored transients*, not by capturing or analyzing YouTube audio.
- A user can lower the ambience bus while keeping individual layers balanced.
- Do not claim automatic vocal detection or vocal-safe dynamic mixing unless a legitimate supported audio signal becomes available. Instead use authored conservative EQ and user-adjustable balance.

## World design format

A world is data, not a hardcoded screen. Each world definition contains:
- id, display name, short description, visual theme token;
- scene zones and acoustic profile ids;
- continuous bed asset ids;
- event pools with weights, intervals, cooldowns and concurrency;
- source-position zones and movement patterns;
- state-transition rules;
- default layer levels and mix profiles;
- low-power fallback assets/parameters.

Initial worlds:
- Medieval Fantasy: village/forest/castle/tavern zones; wind, leaves, distant bells, horse movement, blacksmith, fire, market chatter.
- Cyberpunk: rainy neon street/interior transit/rooftop zones; electrical hum, traffic wash, distant PA, footsteps, drones, vending machine, train pass.
- Enchanted Forest: forest clearing/stream/grove zones; leaves, water, insects, birds, soft magical resonances and rare creature calls.
- Ancient Ruins: courtyard/hall/underground passage zones; wind, stone movement, water drops, loose chains, distant mechanisms.
- Ocean Voyage: deck/cabin/harbor zones; waves, rigging, gulls, hull creaks, distant calls, rain squalls.
- Desert Nomad: open dunes/camp/market zones; wind, fabric, bells, fire, distant caravan movement.
- Snowbound: forest/shelter/frozen lake zones; wind, snow movement, creaking ice, fire and distant wildlife.
- Cozy Tavern: common room/stable/back room zones; crowd murmur, mugs, footsteps, dice, fire, door movement.
- Space Odyssey: bridge/corridor/observation deck zones; ventilation, low engine rumble, radio fragments, warning tones and distant hull vibration.

## Asset pipeline and license manifest

Every asset must have a manifest record before it can ship:
- stable asset id and filename;
- source URL or generation job/provider;
- creator/author;
- license identifier and license URL;
- attribution text, if required;
- proof/retrieval date;
- original or edited status and edit notes;
- duration, sample rate, channel count, peak/RMS loudness;
- loop points and whether the loop was manually checked;
- category, world tags, layer and priority;
- content warning if relevant;
- checksum and file size.

Prefer original recordings or commissioned/generated sound assets with explicit commercial redistribution rights. CC0 is easiest to package; CC-BY is acceptable only if attribution can ship in-app and in the repository. Do not assume a sound is free because it is downloadable. Do not rip sound effects from games, films, YouTube videos or other apps. Keep a `SOUNDS_LICENSES.md` and machine-readable `assets/ambient/manifest.json`.

### Asset formats and budgets

- Use mono for most spatialized one-shots; stereo for beds that are authored as wide environmental textures.
- Use compressed Ogg Vorbis or Opus for packaged source assets, decoded to bounded PCM buffers for mixing. Keep high-resolution masters outside the APK/repo if not needed at runtime.
- Short one-shots should be predecoded and cached; longer beds should stream or use bounded ring buffers.
- Set explicit per-world download/package budgets; don't bundle every world at full fidelity in the first APK.
- Initial release should ship a compact starter pack and allow optional world packs later, with checksum and license metadata.
- Never download assets from arbitrary URLs embedded in preset JSON without validation.

## UI and control design

Adventuring Ambient should be a dedicated destination reachable from the player, not a crowded global settings page.

Main experience:
- World cards with a concise description and sample preview.
- Active world screen with a restrained animated scene, current scene-state label and quick stop.
- Layer mixer: Atmosphere, Nearby details, Distant events, Weather/Nature, Movement, Effects.
- Music/Ambience balance and intensity.
- Mix profiles: Subtle, Balanced, Cinematic, Deep Immersion.
- Save custom mix, favorite world, reset mix.
- Low-power and reduced-distraction toggles.
- Explain when spatial audio is stereo fallback vs supported spatial output.

No fake visualizer. Scene animation is driven by scheduler state and asset events, not by pretending to measure the YouTube audio waveform.

## Performance and reliability

- Bound simultaneous voices (initial target: 8–12 total, with only 2–4 active one-shots at once); make limits data-driven.
- Cap decoded PCM cache and release buffers when changing worlds or entering low-memory mode.
- Use a small fixed number of mixer voices; avoid allocating objects or decoding files on the real-time audio callback.
- Audio callback must not block, perform network I/O, access storage or allocate memory. This is a core Oboe/real-time audio rule.
- Preload the next world bed before crossfading; release the previous world after fade completion.
- Low-power mode reduces active voices, event density, reverb quality and visual effects.
- Battery saver may reduce scheduler activity and avoid continuous high-rate scene updates.
- Handle corrupt/missing asset gracefully by skipping that event and reporting a diagnostic, not crashing playback.
- Add metrics for underruns, active voices, cache size, CPU and battery during QA. No telemetry by default; diagnostics remain local and user-exportable.

## Testing strategy

### Automated tests
- Weighted selection distribution and deterministic seeded replay.
- Cooldown and anti-repeat invariants.
- Quiet-gap and concurrency limits.
- State transition dwell times and smooth interpolation.
- Per-layer gain, master ceiling, fade envelopes and pan calculations.
- Asset manifest schema, checksum and license-required fields.
- World config validation and unknown-asset rejection.
- Persistence and migration of saved custom mixes.
- Service command validation and state restoration.

### Device/runtime matrix
- Android minimum supported version and a current Android version.
- Built-in speaker, wired headset if available, Bluetooth headset.
- Screen on, screen off, app backgrounded, app swiped away, notification controls.
- Audio focus: incoming call, navigation prompt, another media app, unplugged headphones.
- Change world while playing; pause/resume music; stop ambience; force process death; low battery.
- Low-memory and low-power mode; long-duration 60-minute soak.
- Verify no sound continues after explicit stop and no YouTube audio is captured or routed through the ambient engine.
- Compare stereo fallback and platform spatializer capability where available.

## Implementation sequence

1. Finalize schema, audio backend spike and license policy.
2. Build the native controller/service lifecycle and bridge contract.
3. Build asset manifest validation and one compact licensed starter world.
4. Build the PCM mixer with gain, fades, pan, low-pass and limiter.
5. Add shared reverb buses and optional spatial backend capability checks.
6. Add deterministic scheduler, cooldowns, event variation and scene states.
7. Author remaining worlds using shared reusable asset pools where semantically appropriate.
8. Add mixer UI, custom mixes, persistence and low-power mode.
9. Integrate player lifecycle, notification controls and audio-focus handling.
10. Run automated tests and the single consolidated Android runtime QA pass after all Feature 009 integration is complete.

## Research references

- Android Oboe / low-latency guidance: https://developer.android.com/games/sdk/oboe/low-latency-audio
- Android Oboe library overview: https://developer.android.com/games/sdk/oboe
- Android platform spatial audio: https://developer.android.com/media/grow/spatial-audio
- Android Spatializer API: https://developer.android.com/reference/android/media/Spatializer
- Android Media3 background playback: https://developer.android.com/media/media3/session/background-playback
- Android Media3 playback app guide: https://developer.android.com/media/implement/playback-app
- Web Audio API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
- Web Audio spatialization: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Web_audio_spatialization_basics
- Web Audio convolution reverb: https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode
- Auralis public repository/README: https://github.com/Shreyanshh071/Auralis

## Important unknowns / gates

- The final audio backend must be selected after a small source-level/profiling spike on representative Android hardware. Oboe is the quality path, not a default dependency until its cost is justified.
- Need verify exact Android target SDK, service manifest and current service implementation before final lifecycle code.
- Need test whether the current WebView version and remote app origin can maintain a bridge connection across process recreation; service state must be queryable when the UI reconnects.
- Need secure a small starter set of redistributable sound assets and record exact license/provenance before shipping any audio.
- Native ambient playback can continue independently when allowed by Android, but it cannot make YouTube Music embedded playback continue in the background.
