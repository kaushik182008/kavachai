# KavachAI

### A little pause. A lot of protection.

**A voice-first digital shield for Indian families.** KavachAI helps teenagers and elders spot SMS, link, UPI and call scams *before* they tap, pay or share an OTP — in the languages families actually speak.

[**Live web demo**](https://artifact-website-importer.lovable.app) · [**Watch the 55-second demo**](https://kaushik182008.github.io/kavachai/demo/KavachAI-demo-720p.mp4) · [**Download the Android APK**](releases/KavachAI-1.1.0.apk) · [**GitHub**](https://github.com/kaushik182008/kavachai)

![KavachAI — Your family's digital shield](docs/screenshots/web-hero.png)

---

## The problem

One fake KYC SMS. One “parcel held at customs” link. One voice call that sounds like a nephew in trouble.

Digital fraud in India is now designed to be *urgent, personal and believable*. The people most targeted — first-time smartphone users and elders — are often the least equipped to pause, verify, and ask for help. Existing tools are English-first, text-heavy, and built for people who already understand the scam.

**KavachAI is built for the pause before the mistake.**

## What KavachAI does

| | |
|---|---|
| **Check any message** | Paste an SMS, WhatsApp message, email, link or call transcript. KavachAI highlights the risk, the scam pattern, and the exact phrases that gave it away. |
| **Hear the warning** | A spoken warning in **13 Indian languages**, with three danger levels — so a warning can reach someone who cannot read English. |
| **Reach family fast** | **Family SOS** calls a trusted person or prepares an SMS with the scam context, so help is one tap away. |
| **Understand the trap** | “Behind the link” explains *why* a URL, UPI collect request or “digital arrest” call is dangerous — not just a red score. |
| **Practise safely** | Scam-proof practice lets people rehearse real scam scenarios before one arrives on their phone. |
| **Stay private** | Checks run on the device. No message uploads. No payment access. No account required. |

### The hosted web experience also includes

Money Rescue, App Defence, Disconnect Guide, Scam Radar and a multilingual interface — built as a design-forward companion to the offline-first Android app.

## See it in action

| Check a message | Understand the verdict | Family & voice |
|---|---|---|
| ![Check screen](docs/screenshots/web-check.png) | ![Risk dashboard](docs/screenshots/web-dashboard.png) | ![Family SOS](docs/screenshots/web-family.png) |

| On a phone | In Hindi | Live verdict |
|---|---|---|
| ![Mobile home](docs/screenshots/phone-home.png) | ![Hindi interface](docs/screenshots/web-hindi.png) | ![Phone check](docs/screenshots/phone-check.png) |

> **Demo video:** [kaushik182008.github.io/kavachai/demo/KavachAI-demo-720p.mp4](https://kaushik182008.github.io/kavachai/demo/KavachAI-demo-720p.mp4) · **Backup:** [qu.ax/EE2U8](https://qu.ax/EE2U8) · **Local file:** [`demo/KavachAI-demo-720p.mp4`](demo/KavachAI-demo-720p.mp4)

## How it works

```
Paste / speak a message
        │
        ▼
On-device signal engine
  • OTP & credential requests
  • urgency and threats
  • UPI collect / payment pressure
  • links, shorteners and .apk files
  • authority impersonation (CBI, police, customs)
  • remote-access apps
  • prize / refund bait
        │
        ▼
Risk score + level  →  plain-language explanation  →  spoken warning
        │
        ▼
Family SOS  ·  official helplines  ·  next safe step
```

The current build uses a transparent, weighted rule engine that runs entirely in the browser/WebView. It is deliberately explainable: every verdict lists the signals that fired. The roadmap adds an on-device TFLite classifier and Whisper speech-to-text, so a user can simply *speak* a suspicious call to KavachAI.

### Risk levels

| Score | Level | What the user sees |
|---|---|---|
| 0–29 | **Low** | No strong scam signals. Still shows what to verify. |
| 30–59 | **Caution** | Some warning signs. Pause and verify through an official channel. |
| 60–100 | **High risk** | Multiple strong signals. Do not pay, share an OTP or install anything. |

## Why it is different

- **Voice-first, not text-first.** A spoken warning in the user's language reaches elders who cannot read a dense English alert.
- **Offline-first Android app.** The APK ships 39 pre-recorded warnings (13 languages × 3 levels) plus the full UI, so it works without a network or Google TTS.
- **Explainable by design.** No black-box score. The user sees the exact phrases and patterns that triggered the warning.
- **Family, not just the individual.** Family SOS turns a scary moment into a call for help.
- **Built for low-end phones.** A lightweight WebView shell with a native audio/vibration/dialler bridge; Android 6+.
- **Privacy as a feature.** No message uploads, no payment permissions, no tracking.

## Tech stack

| Layer | Technology |
|---|---|
| Hosted web experience | React 19 · TypeScript · TanStack Start · TanStack Router · Vite · Tailwind CSS 4 · Radix UI · Web Speech API · HTML Audio · Vitest · React Testing Library |
| Offline web prototype (this repo) | HTML5 · CSS · vanilla JavaScript · Web Speech API · `localStorage` |
| Android app (this repo) | Java · Android WebView · `MediaPlayer` · `TextToSpeech` · `Vibrator` · Android SDK 35 |
| Detection | Weighted on-device rule engine (OTP, urgency, UPI, links, authority, remote access, prize bait) |
| Voice | 13 Indian languages × 3 risk levels, bundled in the APK |

## Repository layout

```
KavachAI/
├── web/                     # Self-contained offline web prototype
│   ├── index.html
│   ├── style.css
│   ├── app.js               # Check, Family, Radar, language sheet, speech
│   └── data.js              # UI strings, scam examples, detection rules
├── android/                 # Installable Android app (WebView shell)
│   ├── app/src/main/
│   │   ├── assets/www/      # The same app, optimised for WebView
│   │   ├── assets/voice/    # 39 bundled warning recordings
│   │   ├── java/…/MainActivity.java
│   │   └── res/
│   └── tools/build.ps1      # Builds the APK with the Android SDK tools
├── releases/
│   └── KavachAI-1.1.0.apk   # Signed installable build (Android 6+)
├── docs/
│   ├── screenshots/
│   ├── ARCHITECTURE.md
│   ├── PRIVACY.md
│   └── SUBMISSION.md
├── demo/
│   └── KavachAI-demo-720p.mp4
├── LICENSE
└── README.md
```

## Run the web app

No build step, no dependencies.

```bash
# from the repository root
python -m http.server 8080
# open http://localhost:8080/web/
```

Or open `web/index.html` directly in a browser. For the Android app, install [`releases/KavachAI-1.1.0.apk`](releases/KavachAI-1.1.0.apk) on a phone running Android 6 or newer.

### Build the APK

```powershell
# Requires JDK 17 and Android SDK build-tools 35 + platform 35
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
powershell -ExecutionPolicy Bypass -File android\tools\build.ps1
```

The output is written to `android/dist/KavachAI-1.1.0.apk`. The signing key is **not** included in this repository — use your own keystore for a production build.

## Privacy

- Scam checks are processed locally in the browser/WebView.
- The app does not request payment, SMS-read or contacts permissions.
- No message content is uploaded, stored on a server, or used to train a model.
- Family SOS opens the device dialler or SMS composer; the user confirms the action.
- Scam Radar counts in the prototype are simulated and clearly labelled.

Read the full [privacy note](docs/PRIVACY.md).

## Roadmap

- On-device TFLite scam classifier + Whisper speech-to-text for call transcripts
- All 22 scheduled Indian languages through Bhashini
- Real SMS inbox integration (with explicit permission) and share-sheet support
- Verified family circles with consent-based alerts
- Community Scam Radar with privacy-preserving reports
- Accessibility audit with elder users and low-vision testers

## Built for Innovate India 2026

- **Category:** Cybersecurity & Digital Safety
- **Secondary theme:** Social Impact & Accessibility
- **Live demo:** https://artifact-website-importer.lovable.app
- **Demo video:** https://kaushik182008.github.io/kavachai/demo/KavachAI-demo-720p.mp4

## License

[MIT](LICENSE) — built as a hackathon prototype. Scam detection is advisory, not a substitute for official banking or cybercrime advice. Report fraud at [cybercrime.gov.in](https://cybercrime.gov.in) or call **1930**.
