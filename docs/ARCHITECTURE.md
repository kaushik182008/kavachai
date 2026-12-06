# Architecture

KavachAI is deliberately small enough to run on a low-end Android phone without a server. This document describes the pieces in this repository.

## Two surfaces, one experience

```
┌─────────────────────────────────────────────────────────────┐
│  Hosted web demo (Lovable)                                  │
│  React 19 · TypeScript · TanStack Start/Router · Tailwind 4 │
│  https://artifact-website-importer.lovable.app              │
└──────────────────────────┬──────────────────────────────────┘
                           │ same product language
┌──────────────────────────▼──────────────────────────────────┐
│  Offline web prototype (web/)                               │
│  HTML · CSS · vanilla JS · Web Speech API · localStorage    │
└──────────────────────────┬──────────────────────────────────┘
                           │ shipped inside
┌──────────────────────────▼──────────────────────────────────┐
│  Android app (android/)                                     │
│  Java WebView shell · MediaPlayer · TextToSpeech · Vibrator │
│  39 bundled warning recordings · works without a network    │
└─────────────────────────────────────────────────────────────┘
```

The hosted React build is the design-forward web experience. The repository contains the offline-first web prototype and the Android app that packages the same behaviour into an installable APK. This keeps the core safety experience available when connectivity is poor — a normal condition for the users KavachAI is designed for.

## Web prototype (`web/`)

| File | Responsibility |
|---|---|
| `index.html` | Accessible app shell: Check, Family and Radar screens, language sheet, theme switch |
| `style.css` | Design tokens, responsive layout, light/dark themes, reduced-motion support |
| `data.js` | UI strings (6 languages), 13 warning languages, scam examples, detection rules |
| `app.js` | State, rule engine, verdict UI, speech synthesis, family actions, local storage |

Everything is loaded from the local folder. There is no API call, analytics script or remote font that is required for the app to work.

## Detection engine

A message is normalised (case, whitespace, common obfuscations) and passed through a set of weighted rules. Each rule represents a scam *signal*, not a keyword blocklist.

| Signal | Example | Weight |
|---|---|---|
| Credential request | “share your OTP / PIN / CVV” | 30 |
| Urgency / threat | “account blocked today”, “last warning” | 20 |
| Identity data | KYC, Aadhaar, PAN, date of birth | 15 |
| UPI / payment pressure | collect request, approve, scan QR, transfer | 20 |
| Suspicious link / install | `http://…`, `.xyz`, `.apk`, “install our app” | 20 |
| Authority impersonation | CBI, police, customs, RBI, digital arrest | 20 |
| Prize / refund bait | lottery, prize, cashback, lucky draw | 15 |
| Remote access | AnyDesk, TeamViewer, screen share | 25 |

The weights are summed and capped at 100:

- **0–29 → Low** — no strong signals
- **30–59 → Caution** — some warning signs
- **60–100 → High risk** — multiple strong signals

The verdict screen lists every rule that fired, so the user can see *why*. The rule table lives in `data.js` and is intentionally readable and editable.

### Why rules first?

Rules are explainable, deterministic and tiny. They work offline, need no model download, and produce a reason the user can understand. The roadmap adds an on-device TFLite classifier for messages that do not match a known pattern; the rule engine remains the explainable first layer.

## Voice architecture

### Web

The web prototype uses the browser's `SpeechSynthesis` API. The selected warning language is mapped to a BCP-47 voice code (for example `ta-IN`). If a voice is not installed, the UI shows a clear fallback instead of failing silently.

### Android

The APK bundles **39 pre-recorded warnings** — 13 languages × 3 risk levels — under `android/app/src/main/assets/voice/`. `MainActivity` exposes a small JavaScript bridge:

- `playWarning(language, level)` — plays the bundled recording through `MediaPlayer`
- `speak(text, language)` — falls back to Android `TextToSpeech`
- `vibrate(pattern)` — haptic confirmation
- `dial(number)` / `sms(number, body)` — opens the system dialler or composer

Because the recordings ship inside the APK, the warning is immediate on phones with no Google TTS voice data. Odia and Assamese use a compact offline synthetic voice; the other languages use neural recordings.

## Privacy and security

- No `INTERNET` permission is required for the core check; the manifest currently includes it only for opening official help links in the browser.
- No SMS, contacts, storage or payment permissions are requested.
- Messages stay in the WebView's memory and are never uploaded.
- `localStorage` stores only UI preferences and the guardian demo state.
- External links open in the system browser, not inside the WebView.
- The APK is signed for distribution; the signing key is **not** committed to this repository.

## Build and distribution

The Android build uses the Android SDK command-line tools directly (`aapt2`, `d8`, `zipalign`, `apksigner`) rather than Gradle. This keeps the build fast and dependency-free on a hackathon machine. See [`android/README.md`](../android/README.md).

The web app has no build step: serve the `web/` folder with any static file server, or open `index.html` directly.

## Failure modes

| Failure | Behaviour |
|---|---|
| No network | Check, Family and Radar screens still work; official help links fail gracefully. |
| No TTS voice | UI offers “Add voice” and falls back to the device TTS engine or a bundled Android recording. |
| Very long message | Input is capped at 4,000 characters; the UI keeps the verdict readable. |
| Unknown scam pattern | Low score is framed as “no strong signals”, never as “safe”. The user is always told to verify. |
