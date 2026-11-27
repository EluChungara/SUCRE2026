import { Type } from '@google/genai'
import { places } from '../data/places.js'
import {
  classifyGeminiError,
  createGeminiClient,
  getGeminiModel,
} from './geminiConfig.js'

export interface RecognizeRequestBody {
  imageBase64: string
  mimeType: string
}

export interface RecognizeResponsePayload {
  placeId: string | null
  confidence: number
  reason: string
}

const VALID_PLACE_IDS = new Set(places.map((place) => place.id))

function buildPlacesListForPrompt(): string {
  return places
    .map((place) => `- ${place.id}: ${place.content.es.name}`)
    .join('\n')
}

export function buildRecognizePrompt(): string {
  return `Identifica si la foto muestra uno de estos lugares de Sucre, Bolivia:\n${buildPlacesListForPrompt()}\nResponde solo JSON {placeId: string|null, confidence: número entre 0 y 1, reason: texto corto}. Si no es ninguno o no estás seguro, placeId null.`
}

function clampConfidence(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 0
  }
  return Math.max(0, Math.min(1, value))
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  })
}

export async function recognizeImageWithGemini(
  input: RecognizeRequestBody,
  apiKey: string | undefined = process.env.GEMINI_API_KEY,
): Promise<RecognizeResponsePayload> {
  if (!apiKey || apiKey.trim().length === 0) {
    throw new Error('Missing GEMINI_API_KEY')
  }

  const cleanBase64 = input.imageBase64.replace(/^data:[^;]+;base64,/, '').trim()
  const ai = createGeminiClient(apiKey)
  const model = getGeminiModel()

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        inlineData: {
          data: cleanBase64,
          mimeType: input.mimeType,
        },
      },
      {
        text: buildRecognizePrompt(),
      },
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          placeId: {
            type: Type.STRING,
            nullable: true,
          },
          confidence: {
            type: Type.NUMBER,
          },
          reason: {
            type: Type.STRING,
          },
        },
        required: ['placeId', 'confidence', 'reason'],
      },
    },
  })

  const rawText = response.text?.trim()
  if (!rawText) {
    throw new Error('Empty Gemini response')
  }

  const parsed = JSON.parse(rawText) as {
    placeId?: unknown
    confidence?: unknown
    reason?: unknown
  }

  const placeId =
    typeof parsed.placeId === 'string' && VALID_PLACE_IDS.has(parsed.placeId)
      ? parsed.placeId
      : null

  return {
    placeId,
    confidence: placeId ? clampConfidence(parsed.confidence) : Math.min(clampConfidence(parsed.confidence), 0.5),
    reason: typeof parsed.reason === 'string' ? parsed.reason.trim() : '',
  }
}

export async function handleRecognizeRequest(
  request: Request,
  options?: { apiKey?: string },
): Promise<Response> {
  let payload: Partial<RecognizeRequestBody>
  try {
    payload = (await request.json()) as Partial<RecognizeRequestBody>
  } catch {
    return jsonResponse({ error: 'Solicitud JSON inválida.' }, 400)
  }

  const imageBase64 =
    typeof payload.imageBase64 === 'string' ? payload.imageBase64.trim() : ''
  const mimeType =
    typeof payload.mimeType === 'string' && payload.mimeType.startsWith('image/')
      ? payload.mimeType.trim()
      : ''

  if (!imageBase64 || !mimeType) {
    return jsonResponse(
      { error: 'Falta la imagen en formato base64 o su mimeType.' },
      400,
    )
  }

  try {
    const result = await recognizeImageWithGemini(
      { imageBase64, mimeType },
      options?.apiKey ?? process.env.GEMINI_API_KEY,
    )
    return jsonResponse(result, 200)
  } catch (error) {
    console.error('[api/recognize] Error recognizing image:', error)
    const errorCode = classifyGeminiError(error)
    return jsonResponse(
      {
        error: 'No se pudo analizar la imagen en este momento.',
        errorCode,
      },
      500,
    )
  }
}
