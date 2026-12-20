# Batch 1 Research — Brave background media and Shields

Date: 2026-12-21

## Executive finding

Brave Android demonstrates that a browser-owned YouTube webpage can continue playing media after the browser is backgrounded and expose Android lock-screen controls. This is not the same architecture as extracting YouTube audio into a separate native player.

Brave publicly documents improved YouTube PiP and background playback in Brave Android 1.87+. Its Android engineering history also documents a dedicated background-video-playback preference, enabled by default starting in the 1.67 release line, followed by refactoring of the eligibility checks.

## Evidence

- Brave feature announcement: https://brave.com/whats-new/android-youtube-improvements/
  - States that YouTube playback can continue after minimizing Brave or locking the phone, with lock-screen playback options.
- Brave Android issue #38869: https://github.com/brave/brave-browser/issues/38869
  - Background playback was enabled by default for Android users, with QA verification on Android.
- Brave Android issue #46305: https://github.com/brave/brave-browser/issues/46305
  - Background-playback preference moved to the normal user-preferences mechanism.
- Brave Android issue #46312: https://github.com/brave/brave-browser/issues/46312
  - Background-video-playback checks were refactored and old methods removed.
- Brave Android issue #53077: https://github.com/brave/brave-browser/issues/53077
  - Documents a regression in automatic next-item playback while screen-locked and subsequent Android QA verification for YouTube, mobile YouTube and YouTube Music.
- Brave Android issue #58852: https://github.com/brave/brave-browser/issues/58852
  - Describes Brave's existing Android web-media session and the remaining work to make it resumable through standard Android media controls.
- Brave Shields overview: https://brave.com/shields/
- Brave blocking goals and policy: https://github.com/brave/brave-browser/wiki/Blocking-goals-and-policy
- Brave cosmetic filtering: https://brave.com/privacy-updates/2-third-party-cosmetic-filtering/
- Brave procedural filtering: https://brave.com/privacy-updates/31-procedural-filtering/
- Brave custom scriptlets: https://brave.com/privacy-updates/32-custom-scriptlets/

## What can be established from public engineering records

### Background media

1. Brave keeps the media in the browser's web-media pipeline; the browser remains the owner of the webpage and its playback element.
2. Brave has a browser preference/feature for allowing background video playback on Android.
3. The Android browser integrates web media with Android media-session/notification controls. Public issue #58852 explicitly describes the existing web-media session and the resumability gap.
4. Background playback must survive tab changes, app backgrounding, screen lock, media interruptions and track transitions. Brave's issue history shows these are separate edge cases, not one simple keep-alive switch.
5. The exact complete implementation is spread across Brave's Chromium/Brave Android code. Public issue descriptions establish the architecture and feature history, but are not a substitute for auditing the relevant source files and commit diffs.

### Shields

Brave's protection system is distinct from its background-media system:
- Network filters block matching resource requests.
- Cosmetic filters hide matching DOM elements.
- Procedural cosmetic rules handle more complex DOM conditions.
- Scriptlets can modify selected site behavior.
- Resource replacement substitutes privacy-preserving resources where appropriate.
- Rules come from Brave-maintained and community filter lists, with custom filters supported.

Do not treat this as a generic permission to remove YouTube ads or rewrite its player. Any Shatsu filtering must be separately reviewed for technical feasibility, site breakage, and applicable terms.

## Implications for Shatsu Android

Shatsu's current Android shell is a Java WebView wrapper. Brave is a full Chromium browser with browser-owned media lifecycle and Android integration. Do not assume a single WebView flag or a normal Android foreground service reproduces Brave.

Recommended architecture to investigate:
- Keep the YouTube Music webpage and its media element inside one persistent WebView/browser instance.
- Avoid destroying, reloading, detaching in a way that pauses, or navigating away from the active playback document when changing Shatsu screens.
- Investigate whether the Android WebView version used by the app permits the active web media session to continue while the Activity is backgrounded. Test actual behavior on the target Android device.
- Implement Android MediaSession/MediaStyle notification integration only if it reflects the real WebView playback state and commands can be routed to the actual media element.
- Handle audio focus, noisy-route events, interruptions, resume, pause, seek, next/previous and playback completion.
- Preserve the player process/lifecycle only through supported Android APIs. Do not use silent audio, fake foreground services, audio extraction, stream proxying or DRM/Premium bypass.
- Build an explicit capability probe and runtime test matrix before declaring background playback supported.

## Important policy and product distinction

Brave is a general-purpose browser rendering the YouTube website. Shatsu's proposed embedded experience is also a web-content/browser-based approach, but the exact legal, policy and platform position depends on whether Shatsu uses the YouTube IFrame/API, a general browser surface, or another integration. Do not conflate YouTube API client requirements with ordinary browser behavior, and do not assume Brave's behavior grants Shatsu blanket permission. Review current YouTube terms and API policies against the selected integration before release.

## Implementation gate

Batch 1 remains open. Before implementation, inspect the Shatsu Android WebView configuration and current playback lifecycle, then prototype the persistent-WebView + Android media-session path. Do not generate an APK until the planned feature batches are integrated. A successful compile is not proof of background playback; only physical-device tests with screen locked, app backgrounded, next-track transition and audio interruption can establish that.
