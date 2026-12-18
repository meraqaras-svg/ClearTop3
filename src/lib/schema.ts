import type { Language, ParsedPlan } from '../types/domain';
import {
  MAX_REASON_LENGTH,
  MAX_TIP_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_WHEN_LENGTH,
  clampMinutes,
  sanitizeMultilineDump,
  sanitizeText,
} from './sanitize';

export interface ParseResultSuccess {
  ok: true;
  plan: ParsedPlan;
}

export interface ParseResultError {
  ok: false;
  error: string;
}

export type ParseResult = ParseResultSuccess | ParseResultError;

const DEFAULT_REASON: Record<Language, string> = {
  en: 'High leverage for moving today forward.',
  tr: 'Bugünü ilerletmek için yüksek etkili adım.',
};

const DEFAULT_WHEN: Record<Language, string> = {
  en: 'Later this week',
  tr: 'Bu hafta sonra',
};

const OVERFLOW_WHEN: Record<Language, string> = {
  en: 'Next up (after Top 3)',
  tr: 'Sıradaki (İlk 3 sonrası)',
};

const DEFAULT_TIP: Record<Language, string> = {
  en: 'Start with the first item for 25 uninterrupted minutes before checking messages.',
  tr: 'Mesajlara bakmadan önce ilk maddeyle 25 dakika kesintisiz başla.',
};

/**
 * Extracts a JSON object string from raw LLM output, handling markdown fences
 * or stray prefix/suffix text safely.
 */
export function extractJsonString(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Strip ```json ... ``` or ``` ... ``` fences if present
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }
  return candidate.slice(firstBrace, lastBrace + 1);
}

/**
 * Strictly validates, sanitizes, and normalizes AI JSON output into a ParsedPlan.
 * - Enforces max 3 items in `top_3` (overflow items are preserved in `parking_lot`).
 * - Enforces `quick_wins` estimates <= 5 minutes.
 * - Strips HTML/control chars and drops empty titles.
 */
export function parseAndValidateAIOutput(raw: string, language: Language): ParseResult {
  const jsonStr = extractJsonString(raw);
  if (!jsonStr) {
    return { ok: false, error: 'No JSON object found in model output.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    return { ok: false, error: 'Malformed JSON in model output.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Root JSON value must be an object.' };
  }

  const record = parsed as Record<string, unknown>;
  const rawTop = Array.isArray(record.top_3) ? record.top_3 : [];
  const rawQuick = Array.isArray(record.quick_wins) ? record.quick_wins : [];
  const rawParking = Array.isArray(record.parking_lot) ? record.parking_lot : [];

  const seenTitles = new Set<string>();
  const registerTitle = (title: string): boolean => {
    const key = title.toLocaleLowerCase(language === 'tr' ? 'tr-TR' : 'en-US');
    if (!key || seenTitles.has(key)) return false;
    seenTitles.add(key);
    return true;
  };

  const top_3: ParsedPlan['top_3'] = [];
  const parking_lot: ParsedPlan['parking_lot'] = [];

  for (const item of rawTop) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title = sanitizeText(obj.title, MAX_TITLE_LENGTH);
    if (!registerTitle(title)) continue;

    if (top_3.length < 3) {
      top_3.push({
        title,
        estimate_min: clampMinutes(obj.estimate_min, 5, 240, 25),
        reason: sanitizeText(obj.reason, MAX_REASON_LENGTH) || DEFAULT_REASON[language],
      });
    } else {
      parking_lot.push({
        title,
        suggested_when: OVERFLOW_WHEN[language],
      });
    }
  }

  const quick_wins: ParsedPlan['quick_wins'] = [];
  for (const item of rawQuick) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title = sanitizeText(obj.title, MAX_TITLE_LENGTH);
    if (!registerTitle(title)) continue;

    quick_wins.push({
      title,
      estimate_min: clampMinutes(obj.estimate_min, 1, 5, 3),
    });
  }

  for (const item of rawParking) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title = sanitizeText(obj.title, MAX_TITLE_LENGTH);
    if (!registerTitle(title)) continue;

    parking_lot.push({
      title,
      suggested_when: sanitizeText(obj.suggested_when, MAX_WHEN_LENGTH) || DEFAULT_WHEN[language],
    });
  }

  if (top_3.length === 0 && quick_wins.length === 0 && parking_lot.length === 0) {
    return { ok: false, error: 'Parsed plan contains no actionable tasks.' };
  }

  const focus_tip =
    sanitizeText(record.focus_tip, MAX_TIP_LENGTH) || DEFAULT_TIP[language];

  return {
    ok: true,
    plan: {
      top_3,
      quick_wins,
      parking_lot,
      focus_tip,
    },
  };
}

const QUICK_WIN_PATTERNS =
  /\b(reply|email|mail|text|call|ping|confirm|book|pay|invoice|slack|dm|send|ara|yaz|cevapla|ödeme|öde|onayla|randevu|mesaj|hatırlat)\b/i;

const PARKING_PATTERNS =
  /\b(next week|someday|later|maybe|eventually|next month|weekend|idee|idea|sonra|haftaya|gelecek hafta|belki|bir ara|hafta sonu|önümüzdeki)\b/i;

/**
 * Deterministic offline/fallback parser so the app remains useful even without
 * network access or an API key.
 */
export function buildLocalFallbackPlan(rawDump: string, language: Language): ParsedPlan {
  const cleaned = sanitizeMultilineDump(rawDump);
  const rawChunks = cleaned
    .split(/\n+|[.;!?]+|\s+(?:also|and also|plus|ayrıca|bir de)\s+/i)
    .map((chunk) =>
      sanitizeText(
        chunk.replace(/^[-*•\d.)\s]+/, '').replace(/^(i need to|need to|should|must|gotta|lazım|gerekiyor)\s+/i, ''),
        MAX_TITLE_LENGTH
      )
    )
    .filter((chunk) => chunk.length >= 4);

  const uniqueChunks: string[] = [];
  const seen = new Set<string>();
  for (const chunk of rawChunks) {
    const key = chunk.toLocaleLowerCase(language === 'tr' ? 'tr-TR' : 'en-US');
    if (!seen.has(key)) {
      seen.add(key);
      uniqueChunks.push(chunk.charAt(0).toLocaleUpperCase(language === 'tr' ? 'tr-TR' : 'en-US') + chunk.slice(1));
    }
  }

  const top_3: ParsedPlan['top_3'] = [];
  const quick_wins: ParsedPlan['quick_wins'] = [];
  const parking_lot: ParsedPlan['parking_lot'] = [];

  for (const item of uniqueChunks) {
    if (PARKING_PATTERNS.test(item)) {
      parking_lot.push({
        title: item,
        suggested_when: language === 'tr' ? 'Bu hafta / Sonra' : 'Later this week',
      });
    } else if (QUICK_WIN_PATTERNS.test(item) && item.length <= 75) {
      quick_wins.push({
        title: item,
        estimate_min: 3,
      });
    } else if (top_3.length < 3) {
      top_3.push({
        title: item,
        estimate_min: 25,
        reason: DEFAULT_REASON[language],
      });
    } else {
      parking_lot.push({
        title: item,
        suggested_when: OVERFLOW_WHEN[language],
      });
    }
  }

  // Ensure at least one item in top_3 if everything landed elsewhere
  if (top_3.length === 0 && quick_wins.length > 0) {
    const promoted = quick_wins.shift()!;
    top_3.push({
      title: promoted.title,
      estimate_min: 10,
      reason: DEFAULT_REASON[language],
    });
  } else if (top_3.length === 0 && parking_lot.length > 0) {
    const promoted = parking_lot.shift()!;
    top_3.push({
      title: promoted.title,
      estimate_min: 25,
      reason: DEFAULT_REASON[language],
    });
  }

  const focus_tip =
    top_3.length > 0
      ? language === 'tr'
        ? `"${top_3[0].title}" için 25 dakikalık zamanlayıcıyı başlat ve diğer her şeyi şimdilik bırak.`
        : `Start a 25-minute timer on "${top_3[0].title}" and ignore the rest until it's done.`
      : DEFAULT_TIP[language];

  return {
    top_3,
    quick_wins,
    parking_lot,
    focus_tip,
  };
}
