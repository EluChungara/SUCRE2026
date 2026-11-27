import { places, type Place } from '../data/places.js'
import type { DinoGuideId, LazariStageId } from '../data/dinos.js'

export type BadgeId =
  | 'primera-huella'
  | 'guardian-de-museos'
  | 'ruta-de-los-dinosaurios'

export type MascotStage = LazariStageId

export type CaptureType = 'real' | 'simulada'

export interface CapturedPlace {
  id: string
  capturedAt: string
  captureType: CaptureType
}

export interface ProgressState {
  captured: CapturedPlace[]
  exp: number
  level: 1 | 2 | 3
  badges: BadgeId[]
}

export interface CaptureResult {
  nextState: ProgressState
  addedExp: number
  alreadyCaptured: boolean
  previousLevel: 1 | 2 | 3
  newLevel: 1 | 2 | 3
  leveledUp: boolean
  newBadges: BadgeId[]
}

export interface LevelProgressInfo {
  level: 1 | 2 | 3
  stage: MascotStage
  currentExp: number
  minExp: number
  nextLevelExp: number | null
  percent: number
}

export const PROGRESS_STORAGE_KEY = 'sucrequest:progress'

const BADGE_TO_GUIDE: Readonly<Record<BadgeId, DinoGuideId>> = {
  'primera-huella': 'ornitopodo',
  'guardian-de-museos': 'anquilosaurio',
  'ruta-de-los-dinosaurios': 'teropodo',
}

/**
 * Reglas de nivel:
 * - Nivel 1: 0 a 199 EXP ("Huevo de Lazari")
 * - Nivel 2: 200 a 499 EXP ("Lazari cría")
 * - Nivel 3: desde 500 EXP ("Lazari titán")
 */
export function getLevelFromExp(exp: number): 1 | 2 | 3 {
  if (exp >= 500) {
    return 3
  }
  if (exp >= 200) {
    return 2
  }
  return 1
}

export function getMascotStage(level: 1 | 2 | 3): MascotStage {
  if (level === 3) {
    return 'titan'
  }
  if (level === 2) {
    return 'cria'
  }
  return 'huevo'
}

export function getLevelProgress(exp: number): LevelProgressInfo {
  const safeExp = Math.max(0, exp)
  const level = getLevelFromExp(safeExp)
  const stage = getMascotStage(level)

  if (level === 1) {
    return {
      level,
      stage,
      currentExp: safeExp,
      minExp: 0,
      nextLevelExp: 200,
      percent: Math.min(100, Math.round((safeExp / 200) * 100)),
    }
  }

  if (level === 2) {
    return {
      level,
      stage,
      currentExp: safeExp,
      minExp: 200,
      nextLevelExp: 500,
      percent: Math.min(100, Math.round(((safeExp - 200) / 300) * 100)),
    }
  }

  return {
    level,
    stage,
    currentExp: safeExp,
    minExp: 500,
    nextLevelExp: null,
    percent: 100,
  }
}

/**
 * Calcula las medallas desbloqueadas a partir de los lugares capturados:
 * - "primera-huella" (1 lugar) -> desbloquea Ornitópodo
 * - "guardian-de-museos" (2 lugares pagados) -> desbloquea Anquilosaurio
 * - "ruta-de-los-dinosaurios" (5 lugares) -> desbloquea Terópodo
 */
export function computeBadges(
  captured: readonly CapturedPlace[],
  allPlaces: readonly Place[] = places,
): BadgeId[] {
  const placeMap = new Map(allPlaces.map((place) => [place.id, place]))
  const validCapturedPlaces = captured
    .map((entry) => placeMap.get(entry.id))
    .filter((place): place is Place => place !== undefined)

  const badges: BadgeId[] = []

  if (validCapturedPlaces.length >= 1) {
    badges.push('primera-huella')
  }

  const paidCount = validCapturedPlaces.filter((place) => place.paid).length
  if (paidCount >= 2) {
    badges.push('guardian-de-museos')
  }

  if (validCapturedPlaces.length >= 5) {
    badges.push('ruta-de-los-dinosaurios')
  }

  return badges
}

/**
 * Devuelve los IDs de guías de Cal Orck'o desbloqueados por las medallas activas.
 */
export function getUnlockedDinoGuides(badges: readonly BadgeId[]): DinoGuideId[] {
  return badges.map((badge) => BADGE_TO_GUIDE[badge])
}

export interface BadgeProgress {
  current: number
  target: number
  percent: number
  unlocked: boolean
}

export function getBadgeProgress(
  state: ProgressState,
  badgeId: BadgeId,
  allPlaces: readonly Place[] = places,
): BadgeProgress {
  const placeMap = new Map(allPlaces.map((place) => [place.id, place]))
  const validCaptured = state.captured
    .map((entry) => placeMap.get(entry.id))
    .filter((place): place is Place => place !== undefined)

  if (badgeId === 'primera-huella') {
    const current = Math.min(1, validCaptured.length)
    return { current, target: 1, percent: Math.round((current / 1) * 100), unlocked: current >= 1 }
  }

  if (badgeId === 'guardian-de-museos') {
    const paidCount = validCaptured.filter((place) => place.paid).length
    const current = Math.min(2, paidCount)
    return { current, target: 2, percent: Math.round((current / 2) * 100), unlocked: current >= 2 }
  }

  const current = Math.min(5, validCaptured.length)
  return { current, target: 5, percent: Math.round((current / 5) * 100), unlocked: current >= 5 }
}

export function buildProgressState(
  captured: readonly CapturedPlace[],
  allPlaces: readonly Place[] = places,
): ProgressState {
  const placeMap = new Map(allPlaces.map((place) => [place.id, place]))
  const seen = new Set<string>()
  const uniqueCaptured: CapturedPlace[] = []

  for (const item of captured) {
    if (!seen.has(item.id) && placeMap.has(item.id)) {
      seen.add(item.id)
      uniqueCaptured.push({
        id: item.id,
        capturedAt: item.capturedAt,
        captureType: item.captureType === 'simulada' ? 'simulada' : 'real',
      })
    }
  }

  const exp = uniqueCaptured.reduce((sum, item) => {
    const place = placeMap.get(item.id)
    return sum + (place ? place.exp : 0)
  }, 0)

  const level = getLevelFromExp(exp)
  const badges = computeBadges(uniqueCaptured, allPlaces)

  return {
    captured: uniqueCaptured,
    exp,
    level,
    badges,
  }
}

export function createInitialProgress(): ProgressState {
  return {
    captured: [],
    exp: 0,
    level: 1,
    badges: [],
  }
}

export function isPlaceCaptured(state: ProgressState, placeId: string): boolean {
  return state.captured.some((entry) => entry.id === placeId)
}

export function getCapturedPlace(
  state: ProgressState,
  placeId: string,
): CapturedPlace | undefined {
  return state.captured.find((entry) => entry.id === placeId)
}

/**
 * Registra la captura de un lugar. Otorga `place.exp` una sola vez por lugar.
 * Diferencia entre captura "real" (GPS < 60 m o cámara IA) y "simulada" (aprobando quiz).
 */
export function capturePlace(
  state: ProgressState,
  place: Place,
  now: Date = new Date(),
  allPlaces: readonly Place[] = places,
  captureType: CaptureType = 'real',
): CaptureResult {
  const existing = getCapturedPlace(state, place.id)
  if (existing) {
    if (existing.captureType === 'simulada' && captureType === 'real') {
      const upgraded = state.captured.map((entry) =>
        entry.id === place.id
          ? { ...entry, captureType: 'real' as const, capturedAt: now.toISOString() }
          : entry,
      )
      return {
        nextState: buildProgressState(upgraded, allPlaces),
        addedExp: 0,
        alreadyCaptured: true,
        previousLevel: state.level,
        newLevel: state.level,
        leveledUp: false,
        newBadges: [],
      }
    }

    return {
      nextState: state,
      addedExp: 0,
      alreadyCaptured: true,
      previousLevel: state.level,
      newLevel: state.level,
      leveledUp: false,
      newBadges: [],
    }
  }

  const nextCaptured: CapturedPlace[] = [
    ...state.captured,
    { id: place.id, capturedAt: now.toISOString(), captureType },
  ]
  const nextState = buildProgressState(nextCaptured, allPlaces)
  const previousBadges = new Set(state.badges)
  const newBadges = nextState.badges.filter((badge) => !previousBadges.has(badge))

  return {
    nextState,
    addedExp: nextState.exp - state.exp,
    alreadyCaptured: false,
    previousLevel: state.level,
    newLevel: nextState.level,
    leveledUp: nextState.level > state.level,
    newBadges,
  }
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

export function loadProgress(
  storage: StorageLike | null = getDefaultStorage(),
  allPlaces: readonly Place[] = places,
): ProgressState {
  if (!storage) {
    return createInitialProgress()
  }

  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY)
    if (!raw) {
      return createInitialProgress()
    }

    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !Array.isArray((parsed as { captured?: unknown }).captured)
    ) {
      return createInitialProgress()
    }

    const validEntries: CapturedPlace[] = (
      parsed as { captured: unknown[] }
    ).captured
      .filter(
        (item): item is { id: string; capturedAt: string; captureType?: unknown } =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as { id?: unknown }).id === 'string' &&
          typeof (item as { capturedAt?: unknown }).capturedAt === 'string',
      )
      .map((item) => ({
        id: item.id,
        capturedAt: item.capturedAt,
        captureType: item.captureType === 'simulada' ? 'simulada' : 'real',
      }))

    return buildProgressState(validEntries, allPlaces)
  } catch {
    return createInitialProgress()
  }
}

export function saveProgress(
  state: ProgressState,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) {
    return
  }

  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignora errores de cuota o privacidad en localStorage
  }
}
