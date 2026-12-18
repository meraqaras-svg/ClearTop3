# ClearTop3

**From messy head to today’s top three.**  
A mobile-first, local-first, bilingual (**English & Turkish**) voice-to-action Android & web app inspired by **Things 3**, **Apple Voice Memos**, and **Linear Mobile**.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Web%20%2F%20Mobile-D94E28?style=for-the-badge)](https://<YOUR-USERNAME>.github.io/<YOUR-REPO>/)
[![Download Android APK](https://img.shields.io/badge/Download-ClearTop3.apk-141413?style=for-the-badge&logo=android&logoColor=white)](https://github.com/<YOUR-USERNAME>/<YOUR-REPO>/releases/latest)

- **Live Demo (Web / Mobile):** Open `https://<YOUR-USERNAME>.github.io/<YOUR-REPO>/` (auto-deployed via GitHub Pages on push to `main`; tap **Demo** immediately with zero API key).
- **Download Android APK:** Grab [`ClearTop3.apk`](https://github.com/<YOUR-USERNAME>/<YOUR-REPO>/releases/latest) from the latest GitHub Release.  
  *Install on Android:* Download `ClearTop3.apk` → Open → Allow **Install from Unknown Sources**.
- **Trigger your first APK release (1 line):** `git tag v1.0.0 && git push origin v1.0.0` *(auto-builds and attaches `ClearTop3.apk` via GitHub Actions).*

---

## Product Highlights

- **Calm, Intentional Mobile Craft**: Warm alabaster light mode (`#F7F6F2`), true obsidian dark mode (`#0D0D0F`), hairline borders, tabular numerals (`tabular-nums`), and a single restrained accent (**Signal Terracotta `#D94E28`**).
- **One-Handed Thumb-Zone Capture**: Persistent bottom floating voice dock with live audio waveform, haptic feedback (`@capacitor/haptics`), quick text sheet, and one-tap **Demo** mode.
- **Strict Top 3 Discipline**:
  - **Top 3 Actions** (capped at 3, swipe right to complete, swipe left to defer, tap to edit/move)
  - **Quick Wins (<5m)** (collapsible row)
  - **Parking Lot** (compact pill → Bottom Sheet)
  - **25-Minute Focus Block** (expanded Bottom Sheet with circular progress ring & gentle chime)
- **Offline & Privacy-First**: Zero accounts, zero ads, zero trackers. Instant cold start offline. Includes **Settings → Privacy & Data → Delete All My Data**.
- **Play Store-Safe AI Architecture**: Never bundles a Gemini API key in the APK/AAB. Supports:
  1. Built-in **Demo** mode & deterministic on-device fallback (zero setup)
  2. **HTTPS Backend Proxy URL** (recommended for public Play Store launches)
  3. **Personal Gemini API Key (BYOK)** stored only on-device (`@google/genai`, `gemini-4-hydrogen`, `store: false`, lazily loaded)

---

## Architecture

```text
cleartop3/
├── capacitor.config.ts           # com.cleartop3.app, edge-to-edge StatusBar & SplashScreen
├── android/                      # Native Capacitor Android project (portrait, adaptive + monochrome icons)
├── src/
│   ├── components/
│   │   ├── MobileHeader.tsx      # Date, tiny SVG completion ring (0/3), Offline pill, Settings
│   │   ├── MobileTaskRow.tsx     # >=48dp swipeable rows (complete/defer), haptics, focus trigger
│   │   ├── VoiceCaptureDock.tsx  # Persistent thumb-zone bar + live audio waveform
│   │   ├── BottomSheet.tsx       # Safe-area-aware accessible bottom sheet primitive
│   │   ├── CaptureSheet.tsx      # Voice/text dump composer sheet
│   │   ├── FocusTimerSheet.tsx   # Expanded 25-min tabular countdown sheet
│   │   ├── ParkingLotSheet.tsx   # Deferred items sheet with one-tap promote to Top 3
│   │   ├── TaskActionSheet.tsx   # Edit title, move bucket, delete
│   │   ├── HistorySheet.tsx      # Daily sessions & streak count
│   │   ├── SettingsSheet.tsx     # Language, Theme, Proxy/BYOK, Privacy & Delete All Data
│   │   └── MicPermissionSheet.tsx# Graceful RECORD_AUDIO denied sheet + App Settings deep link
│   ├── native/
│   │   ├── haptics.ts            # @capacitor/haptics with web vibration fallback
│   │   └── platform.ts           # StatusBar, SplashScreen, Preferences mirror, Android settings
│   ├── services/
│   │   ├── geminiService.ts      # Proxy -> BYOK (@google/genai, store: false) -> On-device fallback
│   │   └── demoSamples.ts        # Realistic English & Turkish messy brain-dump demos
│   ├── lib/
│   │   ├── sanitize.ts           # Input & AI output sanitization
│   │   ├── schema.ts             # Strict JSON schema validator & offline heuristic parser
│   │   ├── taskState.ts          # Immutable state transitions & max-3 Top 3 enforcement
│   │   └── storage.ts            # localStorage + Preferences persistence & Delete All Data
│   └── hooks/
│       ├── useSpeechCapture.ts   # Web Speech API (en-US / tr-TR)
│       ├── useFocusTimer.ts      # Drift-free 25-min timer
│       └── useOnlineStatus.ts    # Offline detection
├── PRIVACY_POLICY.md             # Play Store Privacy Policy
└── PLAY_STORE_LISTING.md         # EN/TR store copy, Data Safety answers & screenshot plan
```

---

## Local Web Development

```bash
npm install
cp .env.example .env
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # Strict TypeScript (tsc --noEmit)
npm run lint        # ESLint
npm run test        # Vitest unit + integration tests
npm run build       # Production Vite bundle
```

---

## Building the Android App Bundle (`.aab`) for Google Play

### Prerequisites
- Android Studio (or Android SDK 35+ command-line tools)
- JDK 17+

### 1. Build Web Assets & Sync Native Android
```bash
npm run android:sync
```

### 2. Configure Release Signing (Never Commit Keystores)
Generate an upload keystore (stored safely outside version control):
```bash
keytool -genkey -v -keystore android/cleartop3-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias cleartop3
```
Copy `android/keystore.properties.example` to `android/keystore.properties` (already in `.gitignore`) and fill in your credentials.

### 3. Generate Signed `.aab`
```bash
cd android
./gradlew bundleRelease
```
The Play Store-ready bundle is written to:
`android/app/build/outputs/bundle/release/app-release.aab`

For Play Store copy, Data Safety form answers, and screenshot specifications, see [`PLAY_STORE_LISTING.md`](./PLAY_STORE_LISTING.md) and [`PRIVACY_POLICY.md`](./PRIVACY_POLICY.md).
