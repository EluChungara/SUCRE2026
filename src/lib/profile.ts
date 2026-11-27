export type LazariColorId = 'azul' | 'terracota' | 'dorado' | 'esmeralda'

export interface ExplorerProfile {
  nickname: string
  lazariColor: LazariColorId
  onboardingDone: boolean
}

export const PROFILE_STORAGE_KEY = 'sucrequest:profile'

export const LAZARI_COLOR_PALETTES: Readonly<
  Record<
    LazariColorId,
    { body: string; head: string; stroke: string; spot: string; swatch: string }
  >
> = {
  azul: {
    body: '#1F3A5F',
    head: '#264772',
    stroke: '#152945',
    spot: '#B5532D',
    swatch: '#1F3A5F',
  },
  terracota: {
    body: '#B5532D',
    head: '#C9633B',
    stroke: '#8F3E1F',
    spot: '#1F3A5F',
    swatch: '#B5532D',
  },
  dorado: {
    body: '#B88914',
    head: '#C9A227',
    stroke: '#7A5908',
    spot: '#1F3A5F',
    swatch: '#C9A227',
  },
  esmeralda: {
    body: '#1E6F43',
    head: '#268752',
    stroke: '#144D2E',
    spot: '#C9A227',
    swatch: '#1E6F43',
  },
}

const VALID_COLORS = new Set<LazariColorId>(['azul', 'terracota', 'dorado', 'esmeralda'])

export function createDefaultProfile(): ExplorerProfile {
  return {
    nickname: '',
    lazariColor: 'azul',
    onboardingDone: false,
  }
}

export function loadExplorerProfile(): ExplorerProfile {
  if (typeof window === 'undefined') {
    return createDefaultProfile()
  }

  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) {
      return createDefaultProfile()
    }
    const parsed = JSON.parse(raw) as Partial<ExplorerProfile>
    const color =
      parsed.lazariColor && VALID_COLORS.has(parsed.lazariColor)
        ? parsed.lazariColor
        : 'azul'
    return {
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname.slice(0, 24) : '',
      lazariColor: color,
      onboardingDone: Boolean(parsed.onboardingDone),
    }
  } catch {
    return createDefaultProfile()
  }
}

export function saveExplorerProfile(profile: ExplorerProfile): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
  } catch {
    // Ignora errores de cuota en localStorage
  }
}
