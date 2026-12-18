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
  tryDemo: string;
  tryAnotherDemo: string;
  dumpPlaceholder: string;
  micStart: string;
  micStop: string;
  micListening: string;
  micUnsupported: string;
  micDenied: string;
  micError: string;
  organizeAction: string;
  organizing: string;
  shortcutHint: string;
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
  top3FullNotice: string;
  demotedNotice: (title: string) => string;
  sourceGemini: string;
  sourceDemo: string;
  sourceFallback: string;
  fallbackBanner: string;
  errorPrefix: string;
  allDoneTitle: string;
  allDoneSubtitle: string;
  historyTitle: string;
  historyEmpty: string;
  deleteSession: string;
  settingsTitle: string;
  apiKeyLabel: string;
  apiKeyHelp: string;
  apiKeyPlaceholder: string;
  apiKeySaved: string;
  saveKey: string;
  clearKey: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  languageLabel: string;
  privacyNote: string;
  close: string;
  showOriginalDump: string;
  hideOriginalDump: string;
  emptyBucket: string;
}

export const COPY: Record<Language, Copy> = {
  en: {
    appName: 'ClearTop3',
    tagline: 'From messy head to today’s top three.',
    today: 'Today',
    streakDays: (n) => (n === 1 ? '1 day' : `${n} days`),
    completedCount: (done, total) => `${done} of ${total} done`,
    history: 'History',
    settings: 'Settings',
    newDump: 'New dump',
    tryDemo: 'Try Demo',
    tryAnotherDemo: 'Another demo',
    dumpPlaceholder:
      'Speak or type everything on your mind — half-finished tasks, worries, emails, ideas. Don’t organize it.',
    micStart: 'Speak',
    micStop: 'Stop',
    micListening: 'Listening…',
    micUnsupported: 'Voice input isn’t supported in this browser. Type your thoughts below.',
    micDenied: 'Microphone access was blocked. Allow mic permission or type below.',
    micError: 'Could not capture audio. Try again or type below.',
    organizeAction: 'Clarify Today',
    organizing: 'Clarifying…',
    shortcutHint: '⌘↵ to clarify',
    clearInput: 'Clear',
    emptyStateTitle: 'Empty your head. Keep only three.',
    emptyStateSubtitle:
      'Dump everything competing for your attention. ClearTop3 separates what truly matters today from quick wins and later.',
    top3Title: 'Top 3 Today',
    top3Subtitle: 'Highest leverage — strictly capped at three.',
    quickWinsTitle: 'Quick Wins',
    quickWinsSubtitle: 'Under 5 min',
    parkingLotTitle: 'Parking Lot',
    parkingLotSubtitle: 'Safe to defer',
    focusTipLabel: 'Where to start',
    minutesShort: (m) => `${m}m`,
    startFocus: 'Start 25m focus timer',
    pauseFocus: 'Pause timer',
    resumeFocus: 'Resume timer',
    resetFocus: 'Reset timer',
    focusComplete: 'Focus block complete',
    editTask: 'Edit task',
    deleteTask: 'Delete task',
    moveToTop3: 'Move to Top 3',
    moveToQuickWins: 'Move to Quick Wins',
    moveToParkingLot: 'Move to Parking Lot',
    addTaskPlaceholder: 'Add item…',
    addTaskButton: 'Add',
    top3FullNotice: 'Top 3 is full. Move or swap an item to keep focus tight.',
    demotedNotice: (title) => `Moved “${title}” to Parking Lot to keep Top 3 at three.`,
    sourceGemini: 'Gemini',
    sourceDemo: 'Demo',
    sourceFallback: 'Local',
    fallbackBanner:
      'Organized locally (no Gemini API key set). Add a key in Settings for full AI prioritization.',
    errorPrefix: 'Could not reach Gemini:',
    allDoneTitle: 'Top 3 complete.',
    allDoneSubtitle: 'Everything else today is a bonus.',
    historyTitle: 'Recent Sessions',
    historyEmpty: 'Your daily sessions stay here in this browser.',
    deleteSession: 'Delete session',
    settingsTitle: 'Settings',
    apiKeyLabel: 'Gemini API Key (optional)',
    apiKeyHelp:
      'Stored only in your browser’s localStorage and sent directly to Google’s Gemini API with store: false. Leave blank to use Demo or local mode.',
    apiKeyPlaceholder: 'AIza…',
    apiKeySaved: 'Saved locally',
    saveKey: 'Save key',
    clearKey: 'Remove',
    themeLabel: 'Appearance',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    languageLabel: 'Language',
    privacyNote: 'Zero accounts. All sessions and history stay on this device.',
    close: 'Close',
    showOriginalDump: 'Original dump',
    hideOriginalDump: 'Hide dump',
    emptyBucket: 'Nothing here.',
  },
  tr: {
    appName: 'ClearTop3',
    tagline: 'Dağınık zihinden bugünün en önemli üçüne.',
    today: 'Bugün',
    streakDays: (n) => `${n} gün`,
    completedCount: (done, total) => `${done}/${total} tamam`,
    history: 'Geçmiş',
    settings: 'Ayarlar',
    newDump: 'Yeni kayıt',
    tryDemo: 'Demoyu Dene',
    tryAnotherDemo: 'Başka demo',
    dumpPlaceholder:
      'Aklındaki her şeyi konuşarak veya yazarak dök — yarım işler, e-postalar, endişeler, fikirler. Sıralamaya çalışma.',
    micStart: 'Konuş',
    micStop: 'Durdur',
    micListening: 'Dinliyor…',
    micUnsupported: 'Bu tarayıcı sesli girişi desteklemiyor. Aşağıya yazabilirsin.',
    micDenied: 'Mikrofon izni engellendi. İzin ver veya aşağıya yaz.',
    micError: 'Ses alınamadı. Tekrar dene veya aşağıya yaz.',
    organizeAction: 'Bugünü Netleştir',
    organizing: 'Netleştiriliyor…',
    shortcutHint: '⌘↵ netleştir',
    clearInput: 'Temizle',
    emptyStateTitle: 'Zihnini boşalt. Sadece üçünü tut.',
    emptyStateSubtitle:
      'Dikkatini dağıtan her şeyi buraya bırak. ClearTop3 bugün gerçekten önemli olan üç işi, 5 dakikalık hızlı işleri ve sonraya kalacakları ayırır.',
    top3Title: 'Bugünün İlk 3’ü',
    top3Subtitle: 'En yüksek etki — en fazla üç iş.',
    quickWinsTitle: 'Hızlı Kazanımlar',
    quickWinsSubtitle: '5 dk altı',
    parkingLotTitle: 'Park Alanı',
    parkingLotSubtitle: 'Sonraya bırak',
    focusTipLabel: 'Nereden başla',
    minutesShort: (m) => `${m} dk`,
    startFocus: '25 dk odak sayacını başlat',
    pauseFocus: 'Duraklat',
    resumeFocus: 'Devam et',
    resetFocus: 'Sıfırla',
    focusComplete: 'Odak bloğu bitti',
    editTask: 'Düzenle',
    deleteTask: 'Sil',
    moveToTop3: 'İlk 3’e taşı',
    moveToQuickWins: 'Hızlı Kazanımlara taşı',
    moveToParkingLot: 'Park Alanına taşı',
    addTaskPlaceholder: 'Madde ekle…',
    addTaskButton: 'Ekle',
    top3FullNotice: 'İlk 3 dolu. Odağı korumak için bir maddeyi taşı veya değiştir.',
    demotedNotice: (title) => `İlk 3’ü korumak için “${title}” Park Alanına taşındı.`,
    sourceGemini: 'Gemini',
    sourceDemo: 'Demo',
    sourceFallback: 'Yerel',
    fallbackBanner:
      'Yerel olarak ayrıştırıldı (Gemini API anahtarı yok). Tam yapay zekâ önceliklendirmesi için Ayarlar’dan anahtar ekleyebilirsin.',
    errorPrefix: 'Gemini’ye ulaşılamadı:',
    allDoneTitle: 'İlk 3 tamamlandı.',
    allDoneSubtitle: 'Bugün geri kalan her şey bonus.',
    historyTitle: 'Son Oturumlar',
    historyEmpty: 'Günlük oturumların yalnızca bu tarayıcıda saklanır.',
    deleteSession: 'Oturumu sil',
    settingsTitle: 'Ayarlar',
    apiKeyLabel: 'Gemini API Anahtarı (isteğe bağlı)',
    apiKeyHelp:
      'Yalnızca tarayıcının localStorage alanında tutulur ve store: false ile doğrudan Google Gemini API’ye gider. Demo veya yerel mod için boş bırakabilirsin.',
    apiKeyPlaceholder: 'AIza…',
    apiKeySaved: 'Yerel olarak kaydedildi',
    saveKey: 'Kaydet',
    clearKey: 'Kaldır',
    themeLabel: 'Görünüm',
    themeLight: 'Açık',
    themeDark: 'Koyu',
    themeSystem: 'Sistem',
    languageLabel: 'Dil',
    privacyNote: 'Hesap yok. Tüm oturumlar ve geçmiş yalnızca bu cihazda kalır.',
    close: 'Kapat',
    showOriginalDump: 'Ham not',
    hideOriginalDump: 'Notu gizle',
    emptyBucket: 'Burada madde yok.',
  },
};
