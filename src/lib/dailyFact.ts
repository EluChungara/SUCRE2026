import { calOrckoSite, dinoGuides, lazariMascot } from '../data/dinos.js'
import { places, type PlaceImage } from '../data/places.js'
import type { Lang } from '../i18n/index.js'
import { BOLIVIA_TIME_ZONE } from './schedule.js'

export interface DailyFact {
  id: string
  placeId: string
  narration: {
    es: string
    en: string
  }
  image?: PlaceImage
}

export const DAILY_FACT_STORAGE_KEY = 'sucrequest:daily-fact-seen'

const boliviaDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: BOLIVIA_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/**
 * Devuelve la fecha local de Bolivia (America/La_Paz) en formato YYYY-MM-DD.
 */
export function getBoliviaDateKey(date: Date = new Date()): string {
  return boliviaDateFormatter.format(date)
}

function buildDailyFactPool(): DailyFact[] {
  const pool: DailyFact[] = []

  for (const place of places) {
    const placeImage = place.images?.[0]
    const esName = place.content.es.name
    const enName = place.content.en.name

    pool.push({
      id: `funfact-${place.id}`,
      placeId: place.id,
      narration: {
        es: `Lazari te cuenta: en ${esName}, ${place.content.es.funFact.charAt(0).toLowerCase()}${place.content.es.funFact.slice(1)}`,
        en: `Lazari tells you: at ${enName}, ${place.content.en.funFact.charAt(0).toLowerCase()}${place.content.en.funFact.slice(1)}`,
      },
      image: placeImage,
    })

    for (let i = 0; i < place.content.es.characters.length; i += 1) {
      const charEs = place.content.es.characters[i]
      const charEn = place.content.en.characters[i]
      if (!charEs || !charEn) continue

      pool.push({
        id: `char-${place.id}-${i}`,
        placeId: place.id,
        narration: {
          es: `Lazari te cuenta sobre ${charEs.name} en ${esName}: ${charEs.description}`,
          en: `Lazari tells you about ${charEn.name} at ${enName}: ${charEn.description}`,
        },
        image: charEs.image ?? placeImage,
      })
    }

    for (let i = 0; i < place.content.es.objects.length; i += 1) {
      const objEs = place.content.es.objects[i]
      const objEn = place.content.en.objects[i]
      if (!objEs || !objEn) continue

      pool.push({
        id: `obj-${place.id}-${i}`,
        placeId: place.id,
        narration: {
          es: `Lazari te cuenta qué buscar en ${esName}: ${objEs.name}. ${objEs.description}`,
          en: `Lazari tells you what to spot at ${enName}: ${objEn.name}. ${objEn.description}`,
        },
        image: objEs.image ?? placeImage,
      })
    }
  }

  const calOrckoPlace = places.find((p) => p.id === 'parque-cretacico-cal-orcko')
  const calOrckoImage = calOrckoPlace?.images?.[0]

  pool.push({
    id: 'dino-site-summary',
    placeId: 'parque-cretacico-cal-orcko',
    narration: {
      es: `Lazari te cuenta sobre Cal Orck’o (${calOrckoSite.content.es.formation}): ${calOrckoSite.content.es.wallSummary} ${calOrckoSite.content.es.ichnologyNote}`,
      en: `Lazari tells you about Cal Orck’o (${calOrckoSite.content.en.formation}): ${calOrckoSite.content.en.wallSummary} ${calOrckoSite.content.en.ichnologyNote}`,
    },
    image: calOrckoImage,
  })

  pool.push({
    id: 'dino-lazari-bio',
    placeId: 'parque-cretacico-cal-orcko',
    narration: {
      es: `Lazari te cuenta su origen científico: ${lazariMascot.bio.es}`,
      en: `Lazari tells you its scientific origin: ${lazariMascot.bio.en}`,
    },
    image: calOrckoImage,
  })

  for (const guide of dinoGuides) {
    pool.push({
      id: `dino-guide-${guide.id}`,
      placeId: 'parque-cretacico-cal-orcko',
      narration: {
        es: `Lazari te cuenta sobre el ${guide.content.es.name}: ${guide.content.es.scientificFact}`,
        en: `Lazari tells you about the ${guide.content.en.name}: ${guide.content.en.scientificFact}`,
      },
      image: calOrckoImage,
    })
  }

  return pool
}

const DAILY_FACT_POOL = buildDailyFactPool()

function hashDateKey(dateKey: string): number {
  let hash = 0
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0
  }
  return hash
}

/**
 * Selecciona determinísticamente el dato histórico o científico del día según
 * la fecha oficial de Bolivia (America/La_Paz).
 */
export function getDailyFact(date: Date = new Date()): DailyFact {
  const dateKey = getBoliviaDateKey(date)
  const index = hashDateKey(dateKey) % DAILY_FACT_POOL.length
  return DAILY_FACT_POOL[index] ?? DAILY_FACT_POOL[0]
}

export function getDailyFactText(fact: DailyFact, lang: Lang): string {
  return fact.narration[lang]
}

interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function hasSeenDailyFactToday(
  date: Date = new Date(),
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false
  }

  try {
    return storage.getItem(DAILY_FACT_STORAGE_KEY) === getBoliviaDateKey(date)
  } catch {
    return false
  }
}

export function markDailyFactSeenToday(
  date: Date = new Date(),
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) {
    return
  }

  try {
    storage.setItem(DAILY_FACT_STORAGE_KEY, getBoliviaDateKey(date))
  } catch {
    // Ignora errores de almacenamiento
  }
}
