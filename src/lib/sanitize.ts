const HTML_TAG_RE = /<[^>]*>/g;
const MULTI_SPACE_RE = /\s+/g;

function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    // Keep tab (9), LF (10), CR (13), and printable Unicode chars >= 32 (excluding DEL 127)
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      out += input[i];
    }
  }
  return out;
}

export const MAX_DUMP_LENGTH = 6000;
export const MAX_TITLE_LENGTH = 160;
export const MAX_REASON_LENGTH = 240;
export const MAX_WHEN_LENGTH = 80;
export const MAX_TIP_LENGTH = 240;

/**
 * Strips control characters, HTML tags, and normalizes whitespace.
 * Keeps Unicode letters (including Turkish characters: ç, ğ, ı, İ, ö, ş, ü).
 */
export function sanitizeText(value: unknown, maxLength = MAX_TITLE_LENGTH): string {
  if (typeof value !== 'string') return '';
  const cleaned = stripControlChars(value)
    .replace(HTML_TAG_RE, '')
    .replace(MULTI_SPACE_RE, ' ')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.slice(0, maxLength).trimEnd();
}

/**
 * Sanitizes multi-line raw brain dumps while preserving intentional line breaks.
 */
export function sanitizeMultilineDump(value: unknown): string {
  if (typeof value !== 'string') return '';
  const cleaned = stripControlChars(value)
    .replace(HTML_TAG_RE, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (cleaned.length <= MAX_DUMP_LENGTH) return cleaned;
  return cleaned.slice(0, MAX_DUMP_LENGTH).trimEnd();
}

/**
 * Clamps numeric minute estimates to a safe integer range.
 */
export function clampMinutes(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}
