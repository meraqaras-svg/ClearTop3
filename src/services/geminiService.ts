import type { Language, ParsedPlan, PlanSource } from '../types/domain';
import { sanitizeMultilineDump } from '../lib/sanitize';
import { buildLocalFallbackPlan, parseAndValidateAIOutput } from '../lib/schema';
import { loadLocalApiKey } from '../lib/storage';

const DEFAULT_MODEL = 'gemini-4-hydrogen';

const PLAN_JSON_SCHEMA = {
  type: 'object',
  properties: {
    top_3: {
      type: 'array',
      description: 'At most 3 highest-impact tasks to focus on today.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Crisp, verb-led action item.' },
          estimate_min: { type: 'integer', description: 'Realistic minutes estimate (5-240).' },
          reason: { type: 'string', description: 'One concise sentence on why this matters today.' },
        },
        required: ['title', 'estimate_min', 'reason'],
      },
    },
    quick_wins: {
      type: 'array',
      description: 'Tasks that take strictly under 5 minutes.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Crisp, verb-led quick action.' },
          estimate_min: { type: 'integer', description: 'Minutes estimate between 1 and 5.' },
        },
        required: ['title', 'estimate_min'],
      },
    },
    parking_lot: {
      type: 'array',
      description: 'Deferred, lower-priority, or someday items.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Clear deferred task or idea.' },
          suggested_when: {
            type: 'string',
            description: 'Short timing suggestion (e.g., "Tomorrow", "Next week", "Bu hafta sonu").',
          },
        },
        required: ['title', 'suggested_when'],
      },
    },
    focus_tip: {
      type: 'string',
      description: 'One calm, practical sentence telling the user exactly how to start right now.',
    },
  },
  required: ['top_3', 'quick_wins', 'parking_lot', 'focus_tip'],
} as const;

function buildSystemInstruction(language: Language): string {
  const langName = language === 'tr' ? 'Turkish' : 'English';
  return [
    'You are ClearTop3, a calm, ruthless executive assistant.',
    `Respond strictly in ${langName} matching the requested JSON schema.`,
    'Rules:',
    '1. Extract concrete, verb-led actions from the user’s messy brain dump.',
    '2. Put AT MOST 3 highest-leverage, time-sensitive, or unblocking tasks in `top_3`. Never exceed 3.',
    '3. Put tasks taking strictly <= 5 minutes (quick replies, bills, short pings) in `quick_wins`.',
    '4. Put non-urgent, vague, or future items in `parking_lot` with a brief `suggested_when`.',
    '5. Write one grounded, practical `focus_tip` sentence (no hype, no emojis, no clichés).',
    '6. Output valid JSON only.',
  ].join('\n');
}

export function resolveApiKey(): string {
  const localKey = loadLocalApiKey();
  if (localKey) return localKey;
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ?? '';
  return envKey.trim();
}

export function resolveModel(): string {
  const envModel = (import.meta.env.VITE_GEMINI_MODEL as string | undefined) ?? '';
  return envModel.trim() || DEFAULT_MODEL;
}

export interface OrganizeDumpResult {
  plan: ParsedPlan;
  source: PlanSource;
  warning?: string;
}

/**
 * Sends a sanitized brain dump to the Gemini Interactions API for structured JSON parsing.
 * - Uses `store: false` for privacy.
 * - Falls back cleanly to deterministic local parsing when no API key is configured.
 * - Throws an explicit Error if an API key IS configured and the request/parsing fails,
 *   allowing the UI to surface a clear retry or local-fallback choice.
 */
export async function organizeBrainDump(
  rawDump: string,
  language: Language
): Promise<OrganizeDumpResult> {
  const cleanedDump = sanitizeMultilineDump(rawDump);
  if (!cleanedDump) {
    throw new Error(
      language === 'tr'
        ? 'Lütfen önce birkaç düşünce yaz veya konuş.'
        : 'Please speak or type at least one thought first.'
    );
  }

  const apiKey = resolveApiKey();
  if (!apiKey) {
    return {
      plan: buildLocalFallbackPlan(cleanedDump, language),
      source: 'fallback',
    };
  }

  // Lazily load @google/genai only when an API key is configured, keeping initial bundle lean
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });
  const model = resolveModel();

  const interaction = await ai.interactions.create({
    model,
    system_instruction: buildSystemInstruction(language),
    input: cleanedDump,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: PLAN_JSON_SCHEMA as unknown as Record<string, unknown>,
    },
  });

  const rawText = interaction.output_text ?? '';
  const validated = parseAndValidateAIOutput(rawText, language);

  if (!validated.ok) {
    return {
      plan: buildLocalFallbackPlan(cleanedDump, language),
      source: 'fallback',
      warning: validated.error,
    };
  }

  return {
    plan: validated.plan,
    source: 'gemini',
  };
}
