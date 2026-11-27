import { GoogleGenAI, type GenerateContentParameters, type GenerateContentResponse } from '@google/genai'

export type GeminiErrorCode =
  | 'MISSING_KEY'
  | 'MODEL_ERROR'
  | 'QUOTA'
  | 'UNKNOWN'

const FALLBACK_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3.8-flash',
]

export function getGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim()
  return configured && configured.length > 0 ? configured : 'gemini-flash-latest'
}

export function getGeminiCandidateModels(): string[] {
  const primary = getGeminiModel()
  return Array.from(new Set([primary, ...FALLBACK_MODELS]))
}

export function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey, apiVersion: 'v1beta' })
}

export function isRetryableModelError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : JSON.stringify(error ?? '')

  const lower = message.toLowerCase()
  return (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('404') ||
    lower.includes('not_found') ||
    lower.includes('not found')
  )
}

export async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: Omit<GenerateContentParameters, 'model'>,
): Promise<{ response: GenerateContentResponse; model: string }> {
  const candidates = getGeminiCandidateModels()
  const errors: string[] = []
  let lastError: unknown

  for (let i = 0; i < candidates.length; i += 1) {
    const model = candidates[i]
    try {
      const response = await ai.models.generateContent({
        ...params,
        model,
      })
      return { response, model }
    } catch (error) {
      lastError = error
      const msg = error instanceof Error ? error.message : String(error)
      errors.push(`${model}: ${msg}`)
      const hasNext = i < candidates.length - 1
      if (!hasNext || !isRetryableModelError(error)) {
        if (errors.length > 1) {
          throw new Error(errors.join(' | '))
        }
        throw error
      }
      console.warn(
        `[gemini] Model "${model}" unavailable, trying fallback "${candidates[i + 1]}":`,
        msg,
      )
    }
  }

  throw lastError ?? new Error('No Gemini model available')
}

export function classifyGeminiError(error: unknown): GeminiErrorCode {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : JSON.stringify(error ?? '')

  const lower = message.toLowerCase()

  if (lower.includes('missing gemini_api_key')) {
    return 'MISSING_KEY'
  }

  if (
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit')
  ) {
    return 'QUOTA'
  }

  if (
    lower.includes('404') ||
    lower.includes('model') ||
    lower.includes('not found') ||
    lower.includes('invalid argument') ||
    lower.includes('unsupported')
  ) {
    return 'MODEL_ERROR'
  }

  return 'UNKNOWN'
}
