import { useCallback, useEffect, useState } from 'react'
import type { PlaceCategory } from '../data/places.ts'

export type Lang = 'es' | 'en'

export interface I18nDictionary {
  appName: string
  languageSwitcherLabel: string
  infoButtonLabel: string
  categories: Record<PlaceCategory, string>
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
  }
  placeCard: {
    close: string
    freePrice: string
    priceBs: (amount: number) => string
    expLabel: (exp: number) => string
    viewStory: string
    capture: string
    captureComingSoon: (name: string) => string
  }
  placeDetail: {
    backLabel: string
    listenStory: string
    pauseStory: string
    resumeStory: string
    stopStory: string
    playingStatus: string
    pausedStatus: string
    ttsUnavailable: string
    storyTitle: string
    charactersTitle: string
    objectsTitle: string
    funFactTitle: string
    sourcesLink: string
  }
  map: {
    regionLabel: string
    markerHint: string
  }
  sourcesScreen: {
    title: string
    backLabel: string
    byPlaceTitle: string
    creditsTitle: string
    credits: {
      osmTitle: string
      osmText: string
      geminiTitle: string
      geminiText: string
      teachableTitle: string
      teachableText: string
      photosTitle: string
      photosText: string
    }
    confirmationTitle: string
    confirmationBody: string
    disclaimerNote: string
  }
}

export const translations: Readonly<Record<Lang, I18nDictionary>> = {
  es: {
    appName: 'SucreQuest',
    languageSwitcherLabel: 'Seleccionar idioma',
    infoButtonLabel: 'Fuentes y agradecimientos',
    categories: {
      museo: 'Museo',
      templo: 'Templo',
      mirador: 'Mirador',
    },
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
    },
    placeCard: {
      close: 'Cerrar ficha del lugar',
      freePrice: 'Gratis',
      priceBs: (amount) => `Bs. ${amount}`,
      expLabel: (exp) => `+${exp} EXP`,
      viewStory: 'Ver historia',
      capture: 'Capturar',
      captureComingSoon: (name) => `La captura por cercanía de ${name} estará disponible pronto.`,
    },
    placeDetail: {
      backLabel: 'Volver al mapa',
      listenStory: 'Escuchar historia',
      pauseStory: 'Pausar historia',
      resumeStory: 'Reanudar historia',
      stopStory: 'Detener audio',
      playingStatus: 'Reproduciendo narración',
      pausedStatus: 'Narración en pausa',
      ttsUnavailable: 'El audio narrado no está disponible en este navegador.',
      storyTitle: 'Historia',
      charactersTitle: 'Personajes',
      objectsTitle: 'Objetos que puedes encontrar',
      funFactTitle: 'Dato curioso',
      sourcesLink: 'Fuentes',
    },
    map: {
      regionLabel: 'Mapa patrimonial de Sucre',
      markerHint: 'Toca un marcador para ver los detalles',
    },
    sourcesScreen: {
      title: 'Fuentes y agradecimientos',
      backLabel: 'Volver',
      byPlaceTitle: 'Fuentes por lugar',
      creditsTitle: 'Créditos y tecnología',
      credits: {
        osmTitle: 'OpenStreetMap',
        osmText: '© colaboradores de OpenStreetMap — cartografía base del mapa interactivo.',
        geminiTitle: 'Google Gemini',
        geminiText: 'Asistencia de inteligencia artificial para experiencias educativas.',
        teachableTitle: 'Teachable Machine',
        teachableText: 'Entrenamiento de modelos de reconocimiento visual para capturas.',
        photosTitle: 'Fotografías',
        photosText:
          'Agradecimiento a los autores y repositorios abiertos de las fotografías utilizadas en SucreQuest.',
      },
      confirmationTitle: 'Datos en proceso de confirmación',
      confirmationBody:
        'Días de atención de la Casa de la Libertad, horario del Parque Cretácico, horario del Museo de la Catedral y líneas de micro hacia cada lugar. Estamos confirmando estos datos directamente con cada institución.',
      disclaimerNote:
        'Horarios y precios de referencia; pueden cambiar. Datos revisados por el equipo SucreQuest el 27/11/2026.',
    },
  },
  en: {
    appName: 'SucreQuest',
    languageSwitcherLabel: 'Select language',
    infoButtonLabel: 'Sources and credits',
    categories: {
      museo: 'Museum',
      templo: 'Temple',
      mirador: 'Viewpoint',
    },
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
    },
    placeCard: {
      close: 'Close place details',
      freePrice: 'Free',
      priceBs: (amount) => `Bs. ${amount}`,
      expLabel: (exp) => `+${exp} EXP`,
      viewStory: 'View story',
      capture: 'Capture',
      captureComingSoon: (name) => `Proximity capture for ${name} will be available soon.`,
    },
    placeDetail: {
      backLabel: 'Back to map',
      listenStory: 'Listen to story',
      pauseStory: 'Pause story',
      resumeStory: 'Resume story',
      stopStory: 'Stop audio',
      playingStatus: 'Playing narration',
      pausedStatus: 'Narration paused',
      ttsUnavailable: 'Voice narration is not supported in this browser.',
      storyTitle: 'Story',
      charactersTitle: 'Key figures',
      objectsTitle: 'Objects you can spot',
      funFactTitle: 'Fun fact',
      sourcesLink: 'Sources',
    },
    map: {
      regionLabel: 'Sucre heritage map',
      markerHint: 'Tap a marker to inspect details',
    },
    sourcesScreen: {
      title: 'Sources & acknowledgments',
      backLabel: 'Back',
      byPlaceTitle: 'Sources by place',
      creditsTitle: 'Credits & technology',
      credits: {
        osmTitle: 'OpenStreetMap',
        osmText: '© OpenStreetMap contributors — base map tiles for the interactive map.',
        geminiTitle: 'Google Gemini',
        geminiText: 'AI assistance powering interactive educational features.',
        teachableTitle: 'Teachable Machine',
        teachableText: 'Visual recognition model training for heritage captures.',
        photosTitle: 'Photographs',
        photosText:
          'Thanks to the photographers and open repositories of the images used in SucreQuest.',
      },
      confirmationTitle: 'Data under confirmation',
      confirmationBody:
        'Operating days of the House of Liberty, opening hours of the Cretaceous Park, opening hours of the Cathedral Museum, and local bus (micro) routes to each place. We are confirming these details directly with each institution.',
      disclaimerNote:
        'Reference hours and prices; subject to change. Data reviewed by the SucreQuest team on 27/11/2026.',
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
