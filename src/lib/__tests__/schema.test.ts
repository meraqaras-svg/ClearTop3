import { describe, expect, it } from 'vitest';
import {
  buildLocalFallbackPlan,
  extractJsonString,
  parseAndValidateAIOutput,
} from '../schema';

describe('extractJsonString', () => {
  it('extracts JSON from markdown code fences', () => {
    const raw = 'Here is your plan:\n```json\n{"top_3":[],"focus_tip":"Go"}\n```';
    expect(extractJsonString(raw)).toBe('{"top_3":[],"focus_tip":"Go"}');
  });

  it('extracts JSON surrounded by stray prose', () => {
    const raw = 'Sure! {"top_3": [{"title": "Ship"}]} hope that helps.';
    expect(extractJsonString(raw)).toBe('{"top_3": [{"title": "Ship"}]}');
  });

  it('returns null when no JSON object exists', () => {
    expect(extractJsonString('just plain text')).toBeNull();
    expect(extractJsonString('')).toBeNull();
  });
});

describe('parseAndValidateAIOutput', () => {
  it('parses valid structured JSON and preserves Turkish characters', () => {
    const raw = JSON.stringify({
      top_3: [
        {
          title: 'Q3 bütçe sunumunu tamamla',
          estimate_min: 45,
          reason: 'Yarınki toplantı için kritik.',
        },
      ],
      quick_wins: [{ title: 'Muhasebeye fatura gönder', estimate_min: 4 }],
      parking_lot: [{ title: 'Ofis sandalyesi araştır', suggested_when: 'Hafta sonu' }],
      focus_tip: 'Önce 25 dakika bütçe taslağına odaklan.',
    });

    const result = parseAndValidateAIOutput(raw, 'tr');
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.plan.top_3).toHaveLength(1);
    expect(result.plan.top_3[0].title).toBe('Q3 bütçe sunumunu tamamla');
    expect(result.plan.quick_wins[0].estimate_min).toBe(4);
    expect(result.plan.parking_lot[0].suggested_when).toBe('Hafta sonu');
    expect(result.plan.focus_tip).toContain('25 dakika');
  });

  it('enforces max 3 items in top_3 and moves overflow to parking_lot', () => {
    const raw = JSON.stringify({
      top_3: [
        { title: 'Task 1', estimate_min: 30, reason: 'R1' },
        { title: 'Task 2', estimate_min: 20, reason: 'R2' },
        { title: 'Task 3', estimate_min: 40, reason: 'R3' },
        { title: 'Task 4 overflow', estimate_min: 15, reason: 'R4' },
        { title: 'Task 5 overflow', estimate_min: 15, reason: 'R5' },
      ],
      quick_wins: [],
      parking_lot: [],
      focus_tip: 'Start with Task 1.',
    });

    const result = parseAndValidateAIOutput(raw, 'en');
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.plan.top_3).toHaveLength(3);
    expect(result.plan.parking_lot).toHaveLength(2);
    expect(result.plan.parking_lot[0].title).toBe('Task 4 overflow');
    expect(result.plan.parking_lot[1].title).toBe('Task 5 overflow');
  });

  it('clamps quick_wins estimate_min to <= 5 and sanitizes HTML tags', () => {
    const raw = JSON.stringify({
      top_3: [
        {
          title: '<script>alert(1)</script>Draft launch email',
          estimate_min: 999,
          reason: '<b>Blocks</b> announcement',
        },
      ],
      quick_wins: [{ title: 'Reply to Alex', estimate_min: 22 }],
      parking_lot: [],
      focus_tip: '<img src=x onerror=alert(1)>Stay calm.',
    });

    const result = parseAndValidateAIOutput(raw, 'en');
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.plan.top_3[0].title).toBe('alert(1)Draft launch email');
    expect(result.plan.top_3[0].title).not.toContain('<script>');
    expect(result.plan.top_3[0].estimate_min).toBe(240);
    expect(result.plan.top_3[0].reason).toBe('Blocks announcement');
    expect(result.plan.quick_wins[0].estimate_min).toBe(5);
    expect(result.plan.focus_tip).toBe('Stay calm.');
  });

  it('returns error on malformed JSON or empty task lists', () => {
    expect(parseAndValidateAIOutput('{broken json', 'en').ok).toBe(false);
    expect(
      parseAndValidateAIOutput(
        JSON.stringify({ top_3: [], quick_wins: [], parking_lot: [], focus_tip: 'Hi' }),
        'en'
      ).ok
    ).toBe(false);
  });
});

describe('buildLocalFallbackPlan', () => {
  it('splits a messy English brain dump into top_3, quick_wins, and parking_lot', () => {
    const dump =
      'Finish the client proposal deck. Reply to Sarah on Slack. Review API pricing doc. Maybe redesign portfolio next week. Prepare sprint demo slides.';
    const plan = buildLocalFallbackPlan(dump, 'en');

    expect(plan.top_3.length).toBeGreaterThan(0);
    expect(plan.top_3.length).toBeLessThanOrEqual(3);
    expect(plan.quick_wins.some((q) => q.title.toLowerCase().includes('reply'))).toBe(true);
    expect(plan.parking_lot.some((p) => p.title.toLowerCase().includes('next week'))).toBe(true);
    expect(plan.focus_tip.length).toBeGreaterThan(10);
  });

  it('handles Turkish brain dumps cleanly', () => {
    const dump =
      'Müşteri sunumunu bitir. Ahmet’e WhatsApp mesaj yaz. Haftaya yeni laptop bak. Test raporunu gözden geçir.';
    const plan = buildLocalFallbackPlan(dump, 'tr');

    expect(plan.top_3.length).toBeGreaterThan(0);
    expect(plan.top_3.length).toBeLessThanOrEqual(3);
    expect(plan.quick_wins.some((q) => q.title.toLowerCase().includes('mesaj'))).toBe(true);
    expect(plan.parking_lot.some((p) => p.title.toLowerCase().includes('haftaya'))).toBe(true);
  });
});
