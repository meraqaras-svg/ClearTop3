# ClearTop3 — Google Play Store Listing Pack

**Package Name:** `com.cleartop3.app`  
**Category:** Productivity  
**Content Rating:** Everyone  
**Target Languages:** English (`en-US`), Turkish (`tr-TR`)

---

## 1. English Store Listing (`en-US`)

**App Title (max 30 chars):**  
`ClearTop3: Voice to Top 3`

**Short Description (max 80 chars):**  
`Dump messy thoughts by voice or text. Keep only today’s Top 3 actions.`

**Full Description:**
```text
Overwhelmed by 15 half-finished tasks, unread emails, and random ideas?
ClearTop3 turns a messy 30-second voice or text brain dump into a calm, realistic plan for today:

• Top 3 Actions — Strictly capped at three highest-leverage priorities with time estimates and clear reasons.
• Quick Wins (<5 min) — Fast replies, pings, and errands tucked neatly into a collapsible row.
• Parking Lot — Everything else safely deferred so it stops competing for your attention.

Built for calm, one-handed mobile focus:
• Thumb-Zone Voice Capture — Tap the bottom mic orb with a live audio waveform and instant speech-to-text (English & Turkish).
• Tactile Gestures & Haptics — Swipe right to complete, swipe left to defer, tap to edit or promote.
• 25-Minute Focus Block — Start a clean countdown timer next to any task with a subtle completion chime.
• Instant Demo & Offline Mode — Try realistic English and Turkish brain dumps immediately with zero account and zero setup.
• Privacy-First & Local-Only — Zero logins, zero ads, zero trackers. All sessions and streaks stay on your device, with one-tap "Delete All My Data" in Settings.
```

---

## 2. Turkish Store Listing (`tr-TR`)

**Uygulama Adı (maks 30 karakter):**  
`ClearTop3: Sesle İlk 3 Görev`

**Kısa Açıklama (maks 80 karakter):**  
`Dağınık düşüncelerini konuş veya yaz; bugün için sadece İlk 3’ünü netleştir.`

**Tam Açıklama:**
```text
Zihninde onlarca yarım iş, e-posta, fikir ve endişe mi dönüyor?
ClearTop3, 30 saniyelik dağınık bir sesli veya yazılı zihin dökümünü bugünün sakin ve uygulanabilir planına dönüştürür:

• Bugünün İlk 3’ü — En yüksek etkili en fazla üç öncelik, süre tahmini ve kısa gerekçeyle.
• Hızlı Kazanımlar (<5 dk) — Kısa mesajlar, aramalar ve ödemeler açılır kapanır tek satırda.
• Park Alanı — Acil olmayan her şey güvenle sonraya ayrılır, dikkatini dağıtmaz.

Tek elle, sakin mobil kullanım için tasarlandı:
• Başparmak Alanında Sesli Kayıt — Canlı ses dalgası ve anlık konuşmadan metne dönüştürme (Türkçe ve İngilizce).
• Dokunsal Hareketler — Tamamlamak için sağa, Park Alanına ertelemek için sola kaydır.
• 25 Dakikalık Odak Bloğu — Herhangi bir görev için sade geri sayım sayacı.
• Hesapsız ve Çevrimdışı — Giriş yok, reklam yok, izleyici yok. Tüm oturumların yalnızca cihazında saklanır; Ayarlar’dan tek dokunuşla "Tüm Verilerimi Sil" seçeneği bulunur.
```

---

## 3. Google Play Data Safety Form Answers

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **No** (default offline/on-device mode; optional user-configured AI sends text strictly at user request with `store: false`) |
| Is all user data encrypted in transit? | **Yes** (HTTPS enforced; `android:usesCleartextTraffic="false"`) |
| Do you provide a way for users to request that their data be deleted? | **Yes** — In-app **Settings → Privacy & Data → Delete All My Data** |
| Account creation required? | **No** |
| Third-party ads / analytics SDKs? | **None** |

### Runtime Permission Declaration
- `android.permission.RECORD_AUDIO`: Requested only when the user explicitly taps the Speak orb to dictate a brain dump. Never used in the background. Full text fallback is always available if denied.

---

## 4. Recommended Play Store Screenshots (1080 × 2400 Portrait)

1. **Home (Light — Warm Alabaster `#F7F6F2`)**: Today header, `1/3` completion ring, Top 3 tasks, collapsible Quick Wins, Parking Lot pill, floating bottom Voice Capture Dock.
2. **Listening State (Live Waveform)**: Bottom capture orb active in Signal Terracotta (`#D94E28`) with live animated waveform and partial transcript.
3. **25-Minute Focus Block (Dark — Obsidian `#0D0D0F`)**: Expanded Focus Timer bottom sheet showing `24:57` tabular countdown and Signal Terracotta progress ring.
4. **Parking Lot Bottom Sheet**: One-tap promote to Top 3 showing strict max-3 focus discipline.
5. **Bilingual Turkish (`tr-TR`) + Privacy Settings**: Settings sheet highlighting Turkish mode, zero-account privacy note, and "Delete All My Data".
