import { GoogleGenAI } from '@google/genai'

export type GeminiErrorCode =
  | 'MISSING_KEY'
  | 'MODEL_ERROR'
  | 'QUOTA'
  | 'UNKNOWN'

export function getGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim()
  return configured && configured.length > 0 ? configured : 'gemini-flash-latest'
}

export function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey, apiVersion: 'v1beta' })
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
