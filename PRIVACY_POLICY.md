# ClearTop3 Privacy Policy

**Last updated:** December 18, 2026  
**Package ID:** `com.cleartop3.app`

ClearTop3 is designed from the ground up to be **local-first and privacy-respecting**. We do not require accounts, we do not run analytics or ad trackers, and we do not operate a user-data database.

---

## 1. Data Stored on Your Device
All of your tasks, daily sessions, history, streaks, language/theme preferences, and optional AI settings (personal API key or proxy URL) are stored **exclusively on your device** (browser `localStorage` and Android Capacitor `Preferences`).  
Android cloud auto-backup is disabled (`android:allowBackup="false"`) so your personal notes and credentials are not silently copied to external backup servers.

## 2. Microphone & Voice Input (`RECORD_AUDIO`)
- ClearTop3 requests microphone permission **only** when you tap the Speak button.
- Audio is used strictly to transcribe your brain dump into text via the platform speech recognizer.
- ClearTop3 **never** records audio in the background and **never** stores audio files.
- If you deny microphone permission, you can continue using ClearTop3 with full text input and Demo mode.

## 3. Optional AI Prioritization
ClearTop3 works completely offline using its built-in Demo mode and on-device heuristic organizer.  
If you choose to configure an AI connection in **Settings**:
- **Backend Proxy URL (Recommended):** Your text dump is sent over HTTPS (`POST`) to the endpoint you configure.
- **Personal Gemini API Key (BYOK):** Your text dump is sent directly from your device to Google’s Gemini API (`store: false` requested) using your own key. ClearTop3 never sees or logs your key.

## 4. Data Sharing & Third Parties
- We do **not** sell, rent, or share personal data with advertisers or data brokers.
- We do **not** include third-party advertising SDKs or behavioral analytics SDKs.

## 5. Deleting Your Data
You can permanently erase all sessions, history, preferences, and saved keys at any time inside the app:  
**Settings → Privacy & Data → Delete All My Data**.  
Uninstalling the app from Android also removes all local app data.

## 6. Contact
For privacy questions or Play Store compliance inquiries, open an issue in the ClearTop3 repository or contact the developer listed on the Google Play Store page.
