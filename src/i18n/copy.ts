import type { Language } from '../types/domain';

export interface Copy {
  appName: string;
  tagline: string;
  today: string;
  streakDays: (n: number) => string;
  completedCount: (done: number, total: number) => string;
  history: string;
  settings: string;
  newDump: string;
  typeDump: string;
  tryDemo: string;
  tryAnotherDemo: string;
  dumpPlaceholder: string;
  micStart: string;
  micStop: string;
  micListening: string;
  micUnsupported: string;
  micDeniedTitle: string;
  micDeniedBody: string;
  openAppSettings: string;
  useTextInstead: string;
  micError: string;
  organizeAction: string;
  organizing: string;
  organizingSubtitle: string;
  clearInput: string;
  emptyStateTitle: string;
  emptyStateSubtitle: string;
  top3Title: string;
  top3Subtitle: string;
  quickWinsTitle: string;
  quickWinsSubtitle: string;
  parkingLotTitle: string;
  parkingLotSubtitle: string;
  focusTipLabel: string;
  minutesShort: (m: number) => string;
  startFocus: string;
  focusSessionTitle: string;
  pauseFocus: string;
  resumeFocus: string;
  resetFocus: string;
  focusComplete: string;
  editTask: string;
  deleteTask: string;
  moveToTop3: string;
  moveToQuickWins: string;
  moveToParkingLot: string;
  addTaskPlaceholder: string;
  addTaskButton: string;
  saveChanges: string;
  top3FullNotice: string;
  demotedNotice: (title: string) => string;
  deferredNotice: (title: string) => string;
  sourceGemini: string;
  sourceDemo: string;
  sourceFallback: string;
  fallbackBanner: string;
  offlinePill: string;
  errorPrefix: string;
  allDoneTitle: string;
  allDoneSubtitle: string;
  historyTitle: string;
  historyEmpty: string;
  deleteSession: string;
  settingsTitle: string;
  aiConnectionSection: string;
  proxyLabel: string;
  proxyHelp: string;
  proxyPlaceholder: string;
  proxyInvalid: string;
  apiKeyLabel: string;
  apiKeyHelp: string;
  apiKeyPlaceholder: string;
  savedLocally: string;
  save: string;
  clear: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  languageLabel: string;
  privacySectionTitle: string;
  privacyBody: string;
  deleteAllData: string;
  deleteAllConfirm: string;
  deleteAllDone: string;
  cancel: string;
  close: string;
  showOriginalDump: string;
  hideOriginalDump: string;
  emptyBucket: string;
  swipeHint: string;
}

export const COPY: Record<Language, Copy> = {
  en: {
    appName: 'ClearTop3',
    tagline: 'From messy head to today’s top three.',
    today: 'Today',
    streakDays: (n) => (n === 1 ? '1 day' : `${n} days`),
    completedCount: (done, total) => `${done}/${total}`,
    history: 'History',
    settings: 'Settings',
    newDump: 'Brain dump',
    typeDump: 'Type',
    tryDemo: 'Demo',
    tryAnotherDemo: 'Demo',
    dumpPlaceholder:
      'Speak or type everything on your mind — half-finished tasks, emails, worries, ideas. Don’t organize it.',
    micStart: 'Speak',
    micStop: 'Done',
    micListening: 'Listening…',
    micUnsupported: 'Voice capture isn’t available in this browser. Type your thoughts instead.',
    micDeniedTitle: 'Microphone access is off',
    micDeniedBody:
      'ClearTop3 only listens when you tap the mic button. Enable Microphone in Android App Settings, or type your brain dump below.',
    openAppSettings: 'Open App Settings',
    useTextInstead: 'Type instead',
    micError: 'Could not capture audio. Try again or type below.',
    organizeAction: 'Clarify Today',
    organizing: 'Clarifying…',
    organizingSubtitle: 'Picking your Top 3, Quick Wins, and Parking Lot',
    clearInput: 'Clear',
    emptyStateTitle: 'Empty your head.',
    emptyStateSubtitle:
      'Tap the mic or type everything competing for your attention. Keep only three actions for today.',
    top3Title: 'Top 3',
    top3Subtitle: 'Highest leverage today',
    quickWinsTitle: 'Quick Wins',
    quickWinsSubtitle: '<5m',
    parkingLotTitle: 'Parking Lot',
    parkingLotSubtitle: 'Safe to defer',
    focusTipLabel: 'Start here',
    minutesShort: (m) => `${m}m`,
    startFocus: 'Focus 25m',
    focusSessionTitle: 'Focus Block',
    pauseFocus: 'Pause',
    resumeFocus: 'Resume',
    resetFocus: 'Reset',
    focusComplete: 'Focus block complete',
    editTask: 'Edit task',
    deleteTask: 'Delete',
    moveToTop3: 'Move to Top 3',
    moveToQuickWins: 'Quick Wins',
    moveToParkingLot: 'Defer to Parking Lot',
    addTaskPlaceholder: 'Add item…',
    addTaskButton: 'Add',
    saveChanges: 'Save',
    top3FullNotice: 'Top 3 is capped at three.',
    demotedNotice: (title) => `Moved “${title}” to Parking Lot to keep Top 3 focused.`,
    deferredNotice: (title) => `Deferred “${title}” to Parking Lot.`,
    sourceGemini: 'Gemini',
    sourceDemo: 'Demo',
    sourceFallback: 'On-device',
    fallbackBanner: 'Organized on-device. Add a Proxy URL or API key in Settings for Gemini AI.',
    offlinePill: 'Offline · On-device',
    errorPrefix: 'Could not reach AI:',
    allDoneTitle: 'Top 3 complete.',
    allDoneSubtitle: 'Everything else today is a bonus.',
    historyTitle: 'History',
    historyEmpty: 'Your daily sessions stay right here on this device.',
    deleteSession: 'Delete session',
    settingsTitle: 'Settings',
    aiConnectionSection: 'AI Prioritization (Optional)',
    proxyLabel: 'Backend Proxy URL (Recommended)',
    proxyHelp: 'HTTPS endpoint that calls Gemini server-side so no API key lives on this device.',
    proxyPlaceholder: 'https://api.example.com/clarify',
    proxyInvalid: 'Enter a valid https:// URL.',
    apiKeyLabel: 'Personal Gemini API Key (BYOK)',
    apiKeyHelp:
      'Stored only on this device and sent directly to Google Gemini with store: false. Never bundled in the app.',
    apiKeyPlaceholder: 'AIza…',
    savedLocally: 'Saved on device',
    save: 'Save',
    clear: 'Clear',
    themeLabel: 'Appearance',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    languageLabel: 'Language',
    privacySectionTitle: 'Privacy & Data',
    privacyBody:
      'ClearTop3 has zero accounts and zero trackers. Tasks, history, and streaks are stored locally on your device. Voice/text dumps are only sent to your configured proxy or Gemini API when you tap Clarify.',
    deleteAllData: 'Delete All My Data',
    deleteAllConfirm: 'Tap again to permanently erase all sessions & keys',
    deleteAllDone: 'All local data erased.',
    cancel: 'Cancel',
    close: 'Close',
    showOriginalDump: 'Original dump',
    hideOriginalDump: 'Hide dump',
    emptyBucket: 'Nothing here yet.',
    swipeHint: 'Swipe right to complete · Swipe left to defer',
  },
  tr: {
    appName: 'ClearTop3',
    tagline: 'Dağınık zihinden bugünün en önemli üçüne.',
    today: 'Bugün',
    streakDays: (n) => `${n} gün`,
    completedCount: (done, total) => `${done}/${total}`,
    history: 'Geçmiş',
    settings: 'Ayarlar',
    newDump: 'Zihin dökümü',
    typeDump: 'Yaz',
    tryDemo: 'Demo',
    tryAnotherDemo: 'Demo',
    dumpPlaceholder:
      'Aklındaki her şeyi konuşarak veya yazarak dök — yarım işler, e-postalar, endişeler, fikirler. Sıralamaya çalışma.',
    micStart: 'Konuş',
    micStop: 'Bitti',
    micListening: 'Dinliyor…',
    micUnsupported: 'Bu tarayıcıda sesli giriş desteklenmiyor. Düşüncelerini yazabilirsin.',
    micDeniedTitle: 'Mikrofon izni kapalı',
    micDeniedBody:
      'ClearTop3 yalnızca mikrofon düğmesine dokunduğunda dinler. Android Uygulama Ayarları’ndan Mikrofon izni verebilir veya yazarak devam edebilirsin.',
    openAppSettings: 'Uygulama Ayarlarını Aç',
    useTextInstead: 'Yazarak devam et',
    micError: 'Ses alınamadı. Tekrar dene veya aşağıya yaz.',
    organizeAction: 'Bugünü Netleştir',
    organizing: 'Netleştiriliyor…',
    organizingSubtitle: 'İlk 3, Hızlı Kazanımlar ve Park Alanı ayrılıyor',
    clearInput: 'Temizle',
    emptyStateTitle: 'Zihnini boşalt.',
    emptyStateSubtitle:
      'Mikrofona dokun veya aklındaki her şeyi yaz. Bugün için yalnızca en önemli üç işi tut.',
    top3Title: 'İlk 3',
    top3Subtitle: 'Bugün en yüksek etki',
    quickWinsTitle: 'Hızlı Kazanımlar',
    quickWinsSubtitle: '<5 dk',
    parkingLotTitle: 'Park Alanı',
    parkingLotSubtitle: 'Sonraya bırak',
    focusTipLabel: 'Buradan başla',
    minutesShort: (m) => `${m} dk`,
    startFocus: '25 dk odak',
    focusSessionTitle: 'Odak Bloğu',
    pauseFocus: 'Duraklat',
    resumeFocus: 'Devam et',
    resetFocus: 'Sıfırla',
    focusComplete: 'Odak bloğu bitti',
    editTask: 'Görevi düzenle',
    deleteTask: 'Sil',
    moveToTop3: 'İlk 3’e taşı',
    moveToQuickWins: 'Hızlı Kazanım',
    moveToParkingLot: 'Park Alanına ertele',
    addTaskPlaceholder: 'Madde ekle…',
    addTaskButton: 'Ekle',
    saveChanges: 'Kaydet',
    top3FullNotice: 'İlk 3 en fazla üç işle sınırlı.',
    demotedNotice: (title) => `Odağı korumak için “${title}” Park Alanına taşındı.`,
    deferredNotice: (title) => `“${title}” Park Alanına ertelendi.`,
    sourceGemini: 'Gemini',
    sourceDemo: 'Demo',
    sourceFallback: 'Cihazda',
    fallbackBanner: 'Cihazda ayrıştırıldı. Gemini AI için Ayarlar’dan Proxy veya API anahtarı ekle.',
    offlinePill: 'Çevrimdışı · Cihazda',
    errorPrefix: 'Yapay zekâya ulaşılamadı:',
    allDoneTitle: 'İlk 3 tamamlandı.',
    allDoneSubtitle: 'Bugün geri kalan her şey bonus.',
    historyTitle: 'Geçmiş',
    historyEmpty: 'Günlük oturumların yalnızca bu cihazda saklanır.',
    deleteSession: 'Oturumu sil',
    settingsTitle: 'Ayarlar',
    aiConnectionSection: 'Yapay Zekâ Bağlantısı (İsteğe bağlı)',
    proxyLabel: 'Sunucu Proxy URL (Önerilen)',
    proxyHelp: 'Gemini’yi sunucu tarafında çağıran HTTPS adresi; cihazda anahtar tutulmaz.',
    proxyPlaceholder: 'https://api.ornek.com/clarify',
    proxyInvalid: 'Geçerli bir https:// adresi gir.',
    apiKeyLabel: 'Kişisel Gemini API Anahtarı (BYOK)',
    apiKeyHelp:
      'Yalnızca bu cihazda saklanır ve store: false ile doğrudan Google Gemini’ye gider. Uygulamaya gömülü değildir.',
    apiKeyPlaceholder: 'AIza…',
    savedLocally: 'Cihazda kaydedildi',
    save: 'Kaydet',
    clear: 'Temizle',
    themeLabel: 'Görünüm',
    themeLight: 'Açık',
    themeDark: 'Koyu',
    themeSystem: 'Sistem',
    languageLabel: 'Dil',
    privacySectionTitle: 'Gizlilik ve Veriler',
    privacyBody:
      'ClearTop3 hesap veya izleyici içermez. Görevler, geçmiş ve seriler yalnızca bu cihazda tutulur. Ses/metin notları yalnızca Netleştir’e bastığında yapılandırdığın proxy veya Gemini API’ye gönderilir.',
    deleteAllData: 'Tüm Verilerimi Sil',
    deleteAllConfirm: 'Tüm oturumları ve anahtarları kalıcı silmek için tekrar dokun',
    deleteAllDone: 'Tüm yerel veriler silindi.',
    cancel: 'Vazgeç',
    close: 'Kapat',
    showOriginalDump: 'Ham not',
    hideOriginalDump: 'Notu gizle',
    emptyBucket: 'Henüz madde yok.',
    swipeHint: 'Tamamlamak için sağa · Ertelemek için sola kaydır',
  },
};
