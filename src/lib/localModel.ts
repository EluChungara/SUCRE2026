import { places } from '../data/places.ts'

export interface LocalModelPrediction {
  placeId: string | null
  confidence: number
}

interface LoadedLocalModel {
  tf: typeof import('@tensorflow/tfjs')
  model: import('@tensorflow/tfjs').LayersModel
  labels: string[]
}

const VALID_PLACE_IDS = new Set(places.map((place) => place.id))
const MODEL_URL = '/model/model.json'
const METADATA_URL = '/model/metadata.json'

let loadPromise: Promise<LoadedLocalModel | null> | null = null

async function loadLocalModelOnce(): Promise<LoadedLocalModel | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return null
  }

  try {
    const [metaRes, modelHeadRes] = await Promise.all([
      fetch(METADATA_URL),
      fetch(MODEL_URL),
    ])

    if (!metaRes.ok || !modelHeadRes.ok) {
      return null
    }

    const metadata = (await metaRes.json()) as { labels?: unknown }
    if (
      !Array.isArray(metadata.labels) ||
      metadata.labels.length === 0 ||
      !metadata.labels.every((item): item is string => typeof item === 'string')
    ) {
      return null
    }

    const tf = await import('@tensorflow/tfjs')
    const model = await tf.loadLayersModel(MODEL_URL)

    return {
      tf,
      model,
      labels: metadata.labels,
    }
  } catch {
    return null
  }
}

function getLocalModel(): Promise<LoadedLocalModel | null> {
  if (!loadPromise) {
    loadPromise = loadLocalModelOnce()
  }
  return loadPromise
}

function normalizeLabelToPlaceId(rawLabel: string): string | null {
  const normalized = rawLabel.trim().toLowerCase()
  if (normalized === 'otro' || normalized === 'other') {
    return null
  }

  if (VALID_PLACE_IDS.has(normalized)) {
    return normalized
  }

  const matchedByName = places.find(
    (place) =>
      place.content.es.name.toLowerCase() === normalized ||
      place.content.en.name.toLowerCase() === normalized,
  )

  return matchedByName ? matchedByName.id : null
}

/**
 * Ejecuta inferencia local con Teachable Machine (224x224 normalizado a [-1, 1]).
 * Si `/model/model.json` no existe (404) o falla la carga, devuelve `null` sin errores.
 */
export async function predictWithLocalModel(
  imageSource: HTMLCanvasElement | HTMLImageElement,
): Promise<LocalModelPrediction | null> {
  const loaded = await getLocalModel()
  if (!loaded) {
    return null
  }

  const { tf, model, labels } = loaded

  try {
    const probabilities = tf.tidy(() => {
      const pixels = tf.browser.fromPixels(imageSource)
      const resized = tf.image.resizeBilinear(pixels, [224, 224])
      const normalized = resized.toFloat().div(127.5).sub(1).expandDims(0)
      const output = model.predict(normalized)
      const tensor = Array.isArray(output) ? output[0] : output
      return Array.from(tensor.dataSync())
    })

    if (probabilities.length === 0) {
      return null
    }

    let bestIndex = 0
    let bestScore = probabilities[0] ?? 0
    for (let i = 1; i < probabilities.length; i += 1) {
      const score = probabilities[i] ?? 0
      if (score > bestScore) {
        bestScore = score
        bestIndex = i
      }
    }

    const bestLabel = labels[bestIndex] ?? 'otro'
    return {
      placeId: normalizeLabelToPlaceId(bestLabel),
      confidence: Math.max(0, Math.min(1, bestScore)),
    }
  } catch {
    return null
  }
}
