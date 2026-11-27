import { predictWithLocalModel, type LocalModelPrediction } from './localModel.ts'

export type RecognitionSource = 'local' | 'gemini' | 'proximity'

export interface RecognitionResult {
  placeId: string | null
  confidence: number
  source: RecognitionSource | null
  confident: boolean
  reason?: string
}

export const LOCAL_CONFIDENCE_THRESHOLD = 0.8
export const GEMINI_CONFIDENCE_THRESHOLD = 0.7

export interface GeminiRecognizeOutcome {
  placeId: string | null
  confidence: number
  reason: string
}

/**
 * Resuelve la cascada de reconocimiento de forma pura para facilitar pruebas:
 * 1) Modelo local si existe y confidence >= 0.8 (source: "local")
 * 2) Gemini si hay resultado y confidence >= 0.7 (source: "gemini")
 * 3) Si la confianza final es < 0.7 o placeId es null -> `confident: false`
 */
export function resolveRecognitionCascade(
  localResult: LocalModelPrediction | null,
  geminiResult: GeminiRecognizeOutcome | null,
): RecognitionResult {
  if (
    localResult &&
    localResult.placeId !== null &&
    localResult.confidence >= LOCAL_CONFIDENCE_THRESHOLD
  ) {
    return {
      placeId: localResult.placeId,
      confidence: localResult.confidence,
      source: 'local',
      confident: true,
    }
  }

  if (
    geminiResult &&
    geminiResult.placeId !== null &&
    geminiResult.confidence >= GEMINI_CONFIDENCE_THRESHOLD
  ) {
    return {
      placeId: geminiResult.placeId,
      confidence: geminiResult.confidence,
      source: 'gemini',
      confident: true,
      reason: geminiResult.reason,
    }
  }

  const fallbackConfidence = Math.max(
    localResult?.confidence ?? 0,
    geminiResult?.confidence ?? 0,
  )

  return {
    placeId: null,
    confidence: fallbackConfidence,
    source: geminiResult ? 'gemini' : localResult ? 'local' : null,
    confident: false,
    reason: geminiResult?.reason,
  }
}

export interface RecognizeCascadeInput {
  canvas: HTMLCanvasElement
  imageBase64: string
  mimeType: string
  isOnline: boolean
}

export async function recognizePlaceCascade({
  canvas,
  imageBase64,
  mimeType,
  isOnline,
}: RecognizeCascadeInput): Promise<RecognitionResult> {
  const localResult = await predictWithLocalModel(canvas)

  if (
    localResult &&
    localResult.placeId !== null &&
    localResult.confidence >= LOCAL_CONFIDENCE_THRESHOLD
  ) {
    return resolveRecognitionCascade(localResult, null)
  }

  if (!isOnline) {
    return resolveRecognitionCascade(localResult, null)
  }

  try {
    const response = await fetch('/api/recognize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageBase64,
        mimeType,
      }),
    })

    if (!response.ok) {
      return resolveRecognitionCascade(localResult, null)
    }

    const geminiResult = (await response.json()) as GeminiRecognizeOutcome
    return resolveRecognitionCascade(localResult, geminiResult)
  } catch {
    return resolveRecognitionCascade(localResult, null)
  }
}

export interface ResizedImagePayload {
  canvas: HTMLCanvasElement
  previewUrl: string
  imageBase64: string
  mimeType: string
}

/**
 * Redimensiona una foto en canvas a un lado máximo de 512 px para inferencia rápida.
 */
export async function resizeImageFileToCanvas(
  file: File,
  maxDimension: number = 512,
): Promise<ResizedImagePayload> {
  const objectUrl = URL.createObjectURL(file)

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error('No se pudo cargar la imagen'))
      element.src = objectUrl
    })

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height, 1))
    const width = Math.max(1, Math.round(img.width * scale))
    const height = Math.max(1, Math.round(img.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Canvas 2D no disponible')
    }

    ctx.drawImage(img, 0, 0, width, height)
    const mimeType = 'image/jpeg'
    const previewUrl = canvas.toDataURL(mimeType, 0.85)
    const imageBase64 = previewUrl.replace(/^data:[^;]+;base64,/, '')

    return {
      canvas,
      previewUrl,
      imageBase64,
      mimeType,
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
