import type { Language, ParsedPlan } from '../types/domain';

export interface DemoSample {
  id: string;
  language: Language;
  label: string;
  rawDump: string;
  plan: ParsedPlan;
}

export const DEMO_SAMPLES: Record<Language, DemoSample[]> = {
  en: [
    {
      id: 'en-product-morning',
      language: 'en',
      label: 'Product launch morning',
      rawDump:
        "Okay my head is spinning today. I still haven't finished the pricing page copy for Thursday's launch, and Maya is waiting on my review of the onboarding PR before noon. Oh, I also need to reply to David's email about the invoice and book a dentist appointment before I forget. We probably need to clean up the analytics dashboard too, maybe next week, and I had an idea for a dark mode onboarding tour. Also need to draft the 3-bullet investor update before 5pm and send the Figma link to Tom.",
      plan: {
        top_3: [
          {
            title: 'Review Maya’s onboarding PR',
            estimate_min: 25,
            reason: 'Unblocks a teammate with a noon deadline.',
          },
          {
            title: 'Finish pricing page copy for Thursday launch',
            estimate_min: 45,
            reason: 'Critical path item directly tied to launch readiness.',
          },
          {
            title: 'Draft 3-bullet investor update',
            estimate_min: 20,
            reason: 'Time-bound deliverable due before 5pm today.',
          },
        ],
        quick_wins: [
          { title: 'Send Figma link to Tom', estimate_min: 2 },
          { title: 'Reply to David’s invoice email', estimate_min: 3 },
          { title: 'Book dentist appointment', estimate_min: 4 },
        ],
        parking_lot: [
          { title: 'Clean up analytics dashboard', suggested_when: 'Next week' },
          { title: 'Explore dark mode onboarding tour idea', suggested_when: 'Post-launch backlog' },
        ],
        focus_tip:
          'Review Maya’s PR first so she is unblocked before noon, then lock in 25 minutes on the pricing copy.',
      },
    },
    {
      id: 'en-freelance-reset',
      language: 'en',
      label: 'Overloaded afternoon',
      rawDump:
        "I have way too many tabs open. Client B needs the revised wireframe deck by tomorrow morning, my laptop backup keeps warning me, I should pay the internet bill, and I still haven't written the test cases for the auth bug we found yesterday. Also want to reorganize my Notion workspace and maybe learn Rust this month, plus confirm dinner with Sam at 7.",
      plan: {
        top_3: [
          {
            title: 'Complete revised wireframe deck for Client B',
            estimate_min: 50,
            reason: 'Hard external deadline tomorrow morning.',
          },
          {
            title: 'Write regression test cases for the auth bug',
            estimate_min: 30,
            reason: 'Prevents a known defect from slipping into production.',
          },
          {
            title: 'Run laptop backup and clear storage warning',
            estimate_min: 15,
            reason: 'Protects active client work from data loss.',
          },
        ],
        quick_wins: [
          { title: 'Confirm 7pm dinner with Sam', estimate_min: 1 },
          { title: 'Pay internet bill', estimate_min: 3 },
        ],
        parking_lot: [
          { title: 'Reorganize Notion workspace', suggested_when: 'Friday afternoon' },
          { title: 'Start learning Rust', suggested_when: 'This weekend' },
        ],
        focus_tip:
          'Close unrelated tabs and spend one 25-minute block solely on Client B’s wireframe deck.',
      },
    },
  ],
  tr: [
    {
      id: 'tr-is-sabahi',
      language: 'tr',
      label: 'Yoğun iş sabahı',
      rawDump:
        'Bugün kafam çok dağınık, nereden başlayacağımı bilmiyorum. Perşembe günkü müşteri sunumunun slaytlarını hâlâ bitirmedim, bir de Mert’in dün açtığı PR’a öğlene kadar bakmam lazım. Kargo iadesini onaylamam gerekiyor, muhasebeye faturayı mail atmayı da unuttum. Akşam spor çantasını hazırlayayım. Ha bir de portfolyo sitemi yenileme fikri var ama ona herhalde hafta sonu bakarım, yeni kulaklık da araştırmam lazım. Bir de yarınki toplantı için 3 maddelik özet çıkarmam şart.',
      plan: {
        top_3: [
          {
            title: 'Mert’in PR incelemesini tamamla',
            estimate_min: 25,
            reason: 'Öğle teslimi öncesi ekip arkadaşının önünü açar.',
          },
          {
            title: 'Perşembe müşteri sunumu slaytlarını bitir',
            estimate_min: 45,
            reason: 'Haftanın en yüksek etkili teslimatı.',
          },
          {
            title: 'Yarınki toplantı için 3 maddelik özeti yaz',
            estimate_min: 20,
            reason: 'Yarın sabah hazırlıksız yakalanmamak için bugün bitmeli.',
          },
        ],
        quick_wins: [
          { title: 'Muhasebeye faturayı e-posta ile gönder', estimate_min: 3 },
          { title: 'Kargo iadesini onayla', estimate_min: 2 },
        ],
        parking_lot: [
          { title: 'Portfolyo sitesini yenile', suggested_when: 'Hafta sonu' },
          { title: 'Yeni kulaklık modellerini araştır', suggested_when: 'Bu hafta akşam' },
          { title: 'Spor çantasını hazırla', suggested_when: 'Bu akşam' },
        ],
        focus_tip:
          'Önce Mert’in PR’ını 25 dakikalık blokta kapat, sonra doğrudan müşteri sunumuna geç.',
      },
    },
    {
      id: 'tr-ogleden-sonra',
      language: 'tr',
      label: 'Öğleden sonra toparlanma',
      rawDump:
        'Çok fazla yarım iş birikti. Yeni özellik için API hata testlerini yazmadım, tasarım ekibinden gelen geri bildirimleri de listede düzenlemem lazım. Elektrik faturasını ödemem gerekiyor, annemi arayıp akşamı teyit edeyim. Bir de gelecek hafta için Notion şablonunu sadeleştirmek istiyorum ve kitap listemi güncellemek istiyorum ama onlar acil değil.',
      plan: {
        top_3: [
          {
            title: 'Yeni özellik için API hata testlerini yaz',
            estimate_min: 40,
            reason: 'Canlıya çıkış öncesi kritik hataları yakalar.',
          },
          {
            title: 'Tasarım geri bildirimlerini önceliklendirip listele',
            estimate_min: 25,
            reason: 'Sprint akışının tıkanmasını önler.',
          },
        ],
        quick_wins: [
          { title: 'Annemi arayıp akşamı teyit et', estimate_min: 3 },
          { title: 'Elektrik faturasını öde', estimate_min: 2 },
        ],
        parking_lot: [
          { title: 'Notion şablonunu sadeleştir', suggested_when: 'Gelecek hafta' },
          { title: 'Kitap listesini güncelle', suggested_when: 'Hafta sonu' },
        ],
        focus_tip:
          '2 dakikalık faturayı aradan çıkarıp hemen API hata testleri için 25 dakika odaklan.',
      },
    },
  ],
};
