import { useCallback, useEffect, useState } from 'react'

export type Lang = 'es' | 'en'

export interface I18nDictionary {
  appName: string
  languageSwitcherLabel: string
  tabs: {
    navLabel: string
    map: string
    guide: string
    passport: string
  }
  filters: {
    groupLabel: string
    all: string
    openNow: string
    free: string
    museums: string
    emptyNotice: string
  }
  status: {
    open: string
    closed: string
    unverified: string
  }
  placeCard: {
    close: string
    freePrice: string
    priceBs: (amount: number) => string
    priceUnverified: string
    expLabel: (exp: number) => string
    viewStory: string
    capture: string
    storyComingSoon: (name: string) => string
    captureComingSoon: (name: string) => string
  }
  map: {
    regionLabel: string
    markerHint: string
  }
}

export const translations: Readonly<Record<Lang, I18nDictionary>> = {
  es: {
    appName: 'SucreQuest',
    languageSwitcherLabel: 'Seleccionar idioma',
    tabs: {
      navLabel: 'Navegación principal',
      map: 'Mapa',
      guide: 'Guía',
      passport: 'Pasaporte',
    },
    filters: {
      groupLabel: 'Filtrar lugares en el mapa',
      all: 'Todos',
      openNow: 'Abierto ahora',
      free: 'Gratis',
      museums: 'Museos',
      emptyNotice: 'No hay lugares que coincidan con este filtro.',
    },
    status: {
      open: 'Abierto ahora',
      closed: 'Cerrado',
      unverified: 'Horario por verificar',
    },
    placeCard: {
      close: 'Cerrar ficha del lugar',
      freePrice: 'Gratis',
      priceBs: (amount) => `Bs. ${amount}`,
      priceUnverified: 'Precio por verificar',
      expLabel: (exp) => `+${exp} EXP`,
      viewStory: 'Ver historia',
      capture: 'Capturar',
      storyComingSoon: (name) => `La historia completa de ${name} estará disponible pronto.`,
      captureComingSoon: (name) => `La captura por cercanía de ${name} estará disponible pronto.`,
    },
    map: {
      regionLabel: 'Mapa patrimonial de Sucre',
      markerHint: 'Toca un marcador para ver los detalles',
    },
  },
  en: {
    appName: 'SucreQuest',
    languageSwitcherLabel: 'Select language',
    tabs: {
      navLabel: 'Main navigation',
      map: 'Map',
      guide: 'Guide',
      passport: 'Passport',
    },
    filters: {
      groupLabel: 'Filter places on the map',
      all: 'All',
      openNow: 'Open now',
      free: 'Free',
      museums: 'Museums',
      emptyNotice: 'No places match this filter.',
    },
    status: {
      open: 'Open now',
      closed: 'Closed',
      unverified: 'Hours to verify',
    },
    placeCard: {
      close: 'Close place details',
      freePrice: 'Free',
      priceBs: (amount) => `Bs. ${amount}`,
      priceUnverified: 'Price to verify',
      expLabel: (exp) => `+${exp} EXP`,
      viewStory: 'View story',
      capture: 'Capture',
      storyComingSoon: (name) => `The full story of ${name} will be available soon.`,
      captureComingSoon: (name) => `Proximity capture for ${name} will be available soon.`,
    },
    map: {
      regionLabel: 'Sucre heritage map',
      markerHint: 'Tap a marker to inspect details',
    },
  },
}

const STORAGE_KEY = 'sucrequest:lang'

function readStoredLang(): Lang {
  if (typeof window === 'undefined') {
    return 'es'
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'es' || saved === 'en') {
      return saved
    }
  } catch {
    // Fallback seguro si localStorage está bloqueado en modo privado
  }

  return 'es'
}

export function useLang() {
  const [lang, setLangState] = useState<Lang>(readStoredLang)

  const setLang = useCallback((nextLang: Lang) => {
    setLangState(nextLang)
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLang)
    } catch {
      // Ignora errores de cuota o privacidad de localStorage
    }
  }, [])

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang
    }
  }, [lang])

  return {
    lang,
    setLang,
    t: translations[lang],
  }
}
