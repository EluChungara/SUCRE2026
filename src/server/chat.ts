import { Type } from '@google/genai'
import { places, type Place } from '../data/places.js'
import { buildDinosGuideContext } from '../lib/guideContext.js'
import { getPlaceOpenStatus } from '../lib/schedule.js'
import {
  classifyGeminiError,
  createGeminiClient,
  getGeminiModel,
} from './geminiConfig.js'

export type ChatLang = 'es' | 'en'

export interface ChatRequestBody {
  question: string
  lang?: ChatLang
  placeId?: string
}

export interface ChatResponsePayload {
  answer: string
  placeIds: string[]
  grounded: boolean
  retrieved: string[]
}

export interface RetrievedBundle {
  places: Place[]
  includeDinos: boolean
  retrievedIds: string[]
}

const ALL_PLACES_KEYWORDS = [
  'abierto',
  'abierta',
  'abiertos',
  'gratis',
  'gratuito',
  'gratuita',
  'museo',
  'museos',
  'precio',
  'precios',
  'horario',
  'horarios',
  'open',
  'free',
  'museum',
  'museums',
  'price',
  'prices',
  'hour',
  'hours',
  'schedule',
] as const

const DINO_KEYWORDS = [
  'dinosaurio',
  'dinosaurios',
  'dinosaur',
  'dinosaurs',
  'dino',
  'huella',
  'huellas',
  'footprint',
  'footprints',
  'track',
  'tracks',
  'cal orcko',
  'orcko',
  'titanosaurio',
  'titanosaur',
  'teropodo',
  'theropod',
  'ornitopodo',
  'ornithopod',
  'anquilosaurio',
  'ankylosaur',
  'lazari',
] as const

const STOP_WORDS = new Set([
  'que',
  'como',
  'donde',
  'cuando',
  'cual',
  'cuales',
  'para',
  'por',
  'con',
  'sin',
  'sobre',
  'esta',
  'estan',
  'este',
  'estos',
  'una',
  'uno',
  'unos',
  'unas',
  'los',
  'las',
  'del',
  'the',
  'and',
  'for',
  'are',
  'was',
  'were',
  'what',
  'where',
  'when',
  'which',
  'about',
  'from',
  'with',
])

const DAY_NAMES: Readonly<Record<ChatLang, readonly string[]>> = {
  es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
}

/**
 * Normaliza un texto a minúsculas, sin tildes ni puntuación para búsqueda léxica.
 */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenizeQuestion(normalizedQuestion: string): string[] {
  return normalizedQuestion
    .split(' ')
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token))
}

function countTokenMatches(tokens: readonly string[], normalizedField: string): number {
  if (!normalizedField || tokens.length === 0) {
    return 0
  }

  let matches = 0
  for (const token of tokens) {
    if (normalizedField.includes(token)) {
      matches += 1
    }
  }
  return matches
}

function scorePlace(place: Place, tokens: readonly string[], lang: ChatLang): number {
  const localized = place.content[lang]
  const nameNorm = normalizeText(localized.name)
  const storyNorm = normalizeText(localized.story)
  const charactersNorm = normalizeText(
    localized.characters.map((c) => `${c.name} ${c.description}`).join(' '),
  )
  const objectsNorm = normalizeText(
    localized.objects.map((o) => `${o.name} ${o.description}`).join(' '),
  )
  const funFactNorm = normalizeText(localized.funFact)
  const categoryNorm = normalizeText(place.category)

  return (
    countTokenMatches(tokens, nameNorm) * 4 +
    countTokenMatches(tokens, categoryNorm) * 3 +
    countTokenMatches(tokens, charactersNorm) * 2 +
    countTokenMatches(tokens, objectsNorm) * 2 +
    countTokenMatches(tokens, storyNorm) +
    countTokenMatches(tokens, funFactNorm)
  )
}

function matchesAnyKeyword(
  normalizedQuestion: string,
  keywords: readonly string[],
): boolean {
  return keywords.some((keyword) => {
    const pattern = new RegExp(`(^|\\s)${keyword}(\\s|$)`)
    return pattern.test(normalizedQuestion)
  })
}

/**
 * Mini-RAG determinista sobre `places.ts` y `dinos.ts`.
 */
export function retrieveContext(
  question: string,
  lang: ChatLang,
  placeId?: string,
  allPlaces: readonly Place[] = places,
): RetrievedBundle {
  const normalizedQuestion = normalizeText(question)
  const tokens = tokenizeQuestion(normalizedQuestion)
  const includeAllPlaces = matchesAnyKeyword(normalizedQuestion, ALL_PLACES_KEYWORDS)
  const includeDinos = matchesAnyKeyword(normalizedQuestion, DINO_KEYWORDS)

  const scored = allPlaces.map((place, index) => ({
    place,
    index,
    isPriority: placeId !== undefined && place.id === placeId,
    score: scorePlace(place, tokens, lang),
  }))

  scored.sort((a, b) => {
    if (a.isPriority !== b.isPriority) {
      return a.isPriority ? -1 : 1
    }
    if (b.score !== a.score) {
      return b.score - a.score
    }
    return a.index - b.index
  })

  const selectedPlaces = includeAllPlaces
    ? scored.map((entry) => entry.place)
    : scored.slice(0, 3).map((entry) => entry.place)

  const retrievedIds = selectedPlaces.map((place) => place.id)
  if (includeDinos) {
    retrievedIds.push('cal-orcko-dinos')
  }

  return {
    places: selectedPlaces,
    includeDinos,
    retrievedIds,
  }
}

function formatPlaceHours(place: Place, lang: ChatLang): string | null {
  if (!place.hours || place.hours.length === 0) {
    return null
  }

  const dayNames = DAY_NAMES[lang]
  return place.hours
    .map((slot) => {
      if (slot.days.length === 7 && slot.open === '00:00' && slot.close === '24:00') {
        return lang === 'es' ? 'Abierto 24 horas (todos los días)' : 'Open 24 hours (every day)'
      }
      const daysText = slot.days.map((day) => dayNames[day] ?? '').join(', ')
      return `${daysText}: ${slot.open}-${slot.close}`
    })
    .join(' | ')
}

/**
 * Construye el contexto determinista para Gemini con hora actual en America/La_Paz,
 * omitiendo estado/horario o precio cuando el dato no existe.
 */
export function buildDeterministicContext(
  bundle: RetrievedBundle,
  lang: ChatLang,
  now: Date = new Date(),
): string {
  const placeBlocks = bundle.places.map((place) => {
    const localized = place.content[lang]
    const status = getPlaceOpenStatus(place, now)
    const hoursText = formatPlaceHours(place, lang)

    const lines: string[] = [
      `[${place.id}] ${localized.name} (${place.category})`,
    ]

    if (status !== null) {
      const statusLabel =
        lang === 'es'
          ? status === 'open'
            ? 'Abierto ahora (hora de Bolivia)'
            : 'Cerrado ahora (hora de Bolivia)'
          : status === 'open'
            ? 'Open now (Bolivia time)'
            : 'Closed now (Bolivia time)'
      lines.push(`${lang === 'es' ? 'Estado actual' : 'Current status'}: ${statusLabel}`)
    }

    if (hoursText !== null) {
      lines.push(`${lang === 'es' ? 'Horario' : 'Hours'}: ${hoursText}`)
    }

    if (!place.paid) {
      lines.push(`${lang === 'es' ? 'Precio' : 'Price'}: ${lang === 'es' ? 'Gratis' : 'Free'}`)
    } else if (place.priceBs !== undefined) {
      lines.push(`${lang === 'es' ? 'Precio' : 'Price'}: Bs. ${place.priceBs}`)
    }

    if (place.howToGet) {
      lines.push(`${lang === 'es' ? 'Cómo llegar' : 'How to get there'}: ${place.howToGet}`)
    }

    lines.push(`${lang === 'es' ? 'EXP' : 'EXP'}: +${place.exp}`)
    lines.push(`${lang === 'es' ? 'Historia' : 'Story'}: ${localized.story}`)
    lines.push(
      `${lang === 'es' ? 'Personajes' : 'Characters'}: ${localized.characters.map((c) => c.name).join(', ')}`,
    )
    lines.push(
      `${lang === 'es' ? 'Objetos' : 'Objects'}: ${localized.objects.map((o) => o.name).join(', ')}`,
    )
    lines.push(`${lang === 'es' ? 'Dato curioso' : 'Fun fact'}: ${localized.funFact}`)

    return lines.join('\n')
  })

  const sections = [placeBlocks.join('\n\n')]

  if (bundle.includeDinos) {
    sections.push(buildDinosGuideContext(lang))
  }

  return sections.join('\n\n')
}

export function buildSystemInstruction(lang: ChatLang): string {
  const langLabel = lang === 'en' ? 'inglés (en)' : 'español (es)'
  return `Eres Lazari, el guía de SucreQuest para jóvenes. Responde en el idioma ${langLabel}, en máximo 80 palabras, con tono cercano y entusiasta, usando SOLO el CONTEXTO. Si el dato no está en el contexto, di que no tienes ese dato confirmado y sugiere ver la ficha o la pantalla de fuentes. Nunca inventes horarios, precios, líneas de micro ni especies de dinosaurios.`
}

const VALID_PLACE_IDS = new Set(places.map((place) => place.id))

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  })
}

function getFriendlyErrorMessage(lang: ChatLang): string {
  return lang === 'en'
    ? 'Lazari could not connect right now. Please try again in a moment or check the place cards directly.'
    : 'Lazari no pudo responder en este momento. Intenta de nuevo en unos segundos o revisa directamente las fichas de cada lugar.'
}

export interface GenerateGuideAnswerInput {
  question: string
  lang: ChatLang
  placeId?: string
  apiKey?: string
  now?: Date
}

export async function generateGuideAnswer({
  question,
  lang,
  placeId,
  apiKey = process.env.GEMINI_API_KEY,
  now = new Date(),
}: GenerateGuideAnswerInput): Promise<ChatResponsePayload> {
  if (!apiKey || apiKey.trim().length === 0) {
    throw new Error('Missing GEMINI_API_KEY')
  }

  const bundle = retrieveContext(question, lang, placeId)
  const contextText = buildDeterministicContext(bundle, lang, now)

  const ai = createGeminiClient(apiKey)
  const model = getGeminiModel()

  const response = await ai.models.generateContent({
    model,
    contents: `CONTEXTO:\n${contextText}\n\nPREGUNTA DEL USUARIO:\n${question}`,
    config: {
      systemInstruction: buildSystemInstruction(lang),
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: {
            type: Type.STRING,
            description: 'Respuesta breve (máximo 80 palabras) basada solo en el CONTEXTO.',
          },
          placeIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Lista de IDs de lugares del CONTEXTO citados en la respuesta.',
          },
          grounded: {
            type: Type.BOOLEAN,
            description:
              'true si la respuesta se basó completamente en el CONTEXTO; false si faltó algún dato.',
          },
        },
        required: ['answer', 'placeIds', 'grounded'],
      },
    },
  })

  const rawText = response.text?.trim()
  if (!rawText) {
    throw new Error('Empty Gemini response')
  }

  const parsed = JSON.parse(rawText) as {
    answer?: unknown
    placeIds?: unknown
    grounded?: unknown
  }

  if (typeof parsed.answer !== 'string' || parsed.answer.trim().length === 0) {
    throw new Error('Invalid Gemini JSON payload')
  }

  const sanitizedPlaceIds = Array.isArray(parsed.placeIds)
    ? Array.from(
        new Set(
          parsed.placeIds.filter(
            (id): id is string => typeof id === 'string' && VALID_PLACE_IDS.has(id),
          ),
        ),
      )
    : []

  return {
    answer: parsed.answer.trim(),
    placeIds: sanitizedPlaceIds,
    grounded: typeof parsed.grounded === 'boolean' ? parsed.grounded : true,
    retrieved: bundle.retrievedIds,
  }
}

export async function handleChatRequest(
  request: Request,
  options?: { apiKey?: string; now?: Date },
): Promise<Response> {
  let payload: Partial<ChatRequestBody>
  try {
    payload = (await request.json()) as Partial<ChatRequestBody>
  } catch {
    return jsonResponse({ error: 'Solicitud JSON inválida.' }, 400)
  }

  const lang: ChatLang = payload.lang === 'en' ? 'en' : 'es'
  const question = typeof payload.question === 'string' ? payload.question.trim() : ''
  const placeId =
    typeof payload.placeId === 'string' && payload.placeId.trim().length > 0
      ? payload.placeId.trim()
      : undefined

  if (question.length === 0) {
    return jsonResponse(
      {
        error:
          lang === 'en'
            ? 'Please write a question for Lazari.'
            : 'Escribe una pregunta para Lazari.',
      },
      400,
    )
  }

  try {
    const result = await generateGuideAnswer({
      question,
      lang,
      placeId,
      apiKey: options?.apiKey ?? process.env.GEMINI_API_KEY,
      now: options?.now,
    })

    return jsonResponse(result, 200)
  } catch (error) {
    console.error('[api/chat] Error generating guide answer:', error)
    const errorCode = classifyGeminiError(error)
    return jsonResponse(
      { error: getFriendlyErrorMessage(lang), errorCode },
      500,
    )
  }
}
