# KavachAI — Android app

The installable app is a lightweight Android WebView shell around the KavachAI
prototype in `app/src/main/assets/www/`. It adds the native pieces a browser
cannot provide:

- **39 bundled warning recordings** — 13 Indian languages × 3 risk levels.
  They play immediately, even on phones with no Google TTS voice data.
- **Haptics** for high-risk verdicts.
- **System dialler / SMS composer** for Family SOS.
- **Offline-first UI** — the full check, family and radar screens ship inside
  the APK.

The signed build is available at [`../releases/KavachAI-1.1.0.apk`](../releases/KavachAI-1.1.0.apk).
Minimum Android 6 (API 23); target SDK 35.

## Install

Copy the APK to a phone and open it. Android will ask permission to install
from the file manager or browser. Package: `in.kavachai.app`.

## Build

Requirements: JDK 17, Android SDK build-tools 35.0.0 and platform 35.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
powershell -ExecutionPolicy Bypass -File tools\build.ps1 -StorePass "your-keystore-password"
```

The build uses the SDK command-line tools directly (`aapt2`, `d8`, `zipalign`,
`apksigner`) — no Gradle. Output: `dist/KavachAI-1.1.0.apk`.

The signing key is **not** committed. The first build creates
`keystore/kavachai.keystore`; keep it private and reuse it for updates. The
`keystore/`, `build/` and `dist/` folders are git-ignored.

## Voice recordings

`app/src/main/assets/voice/` contains 39 recordings:

| | Low | Caution | High |
|---|---|---|---|
| English, Hindi, Bengali, Marathi, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi, Urdu | ✓ | ✓ | ✓ |
| Odia, Assamese | ✓ | ✓ | ✓ |

The recordings are generated offline with `tools/make-voices.py` and
`tools/warnings.json`. The app falls back to Android `TextToSpeech` if a file
is missing.

## Dev preview

```powershell
node tools/serve.js
# http://localhost:4173/tools/preview.html
```

Query hooks: `?theme=light|dark&lang=ta&warn=ta-IN&demo=0&sheet=1&mockvoice=missing|ready`.

## Native bridge

`MainActivity.java` exposes:

| Method | Purpose |
|---|---|
| `playWarning(language, level)` | Play a bundled warning recording |
| `speak(text, language)` | Fall back to Android TTS |
| `vibrate(pattern)` | Haptic feedback |
| `dial(number)` | Open the system dialler |
| `sms(number, body)` | Open the SMS composer |
| `voiceState(code)` | Report whether a device voice is installed |
