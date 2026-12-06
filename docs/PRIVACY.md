# Privacy note

KavachAI is built for people who are asked to share exactly the things they should never share: OTPs, PINs, account details, family names, fear. The product's privacy posture is therefore part of the safety design, not a compliance afterthought.

## What stays on the device

- The message you paste or type.
- The risk score and the signals that produced it.
- Your language, theme and guardian demo preferences.
- The text prepared for a Family SOS SMS (until you confirm sending it).

Scam checks run in the browser or Android WebView. **No message content is sent to a KavachAI server.** The prototype has no analytics, advertising or crash-reporting SDK.

## What the app does not ask for

- SMS inbox access
- Contacts access
- Storage access
- Payment or UPI access
- Location
- Microphone or camera (the current build uses typed or pasted text; voice input is on the roadmap)
- An account, email address or phone number

## Permissions in the Android build

| Permission | Why |
|---|---|
| `INTERNET` | Only to open official help pages (for example `cybercrime.gov.in`) in the system browser. Core checks do not need it. |
| `VIBRATE` | Haptic feedback when a high-risk verdict appears. |

The app does **not** declare `READ_SMS`, `READ_CONTACTS`, `READ_EXTERNAL_STORAGE` or any payment-related permission.

## Family SOS

Family SOS is user-initiated. Tapping the action opens the device dialler or SMS composer with a prepared message. Nothing is sent until the user confirms it in the system UI. Guardian details in the prototype are demo data and are stored locally.

## Scam Radar

The Radar screen in the prototype is explicitly labelled as simulated. Counts and reports are generated locally for demonstration. A production Radar would use privacy-preserving, aggregated reports — never raw message content — and would require explicit opt-in.

## External links

Official help links open in the system browser. KavachAI does not load third-party pages inside the WebView.

## Data deletion

Because there is no server account, there is nothing to delete remotely. To clear local state, use the browser's site-data controls or Android's **Settings → Apps → KavachAI → Storage → Clear data**.

## Contact

This is a hackathon prototype. For a privacy question or a security report, open an issue in this repository. For fraud in India, report at [cybercrime.gov.in](https://cybercrime.gov.in) or call **1930**.
