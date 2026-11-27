import { useCallback, useEffect, useState } from 'react'
import type { PlaceCategory } from '../data/places.js'
import type { LazariColorId } from '../lib/profile.js'
import type { BadgeId, MascotStage } from '../lib/progress.js'

export type Lang = 'es' | 'en'

export interface I18nDictionary {
  appName: string
  languageSwitcherLabel: string
  infoButtonLabel: string
  offlineBadge: string
  dailyFactButtonLabel: string
  menuButtonLabel: string
  sidebar: {
    menuTitle: string
    closeMenu: string
    editProfile: string
    saveProgress: string
    restoreProgress: string
    dinosCalOrcko: string
    dailyFact: string
    howToPlay: string
    seeWelcomeAgain: string
    languageLabel: string
    installApp: string
    installedApp: string
    installManualHint: string
  }
  backup: {
    saveTitle: string
    restoreTitle: string
    saveTab: string
    restoreTab: string
    saveSubtitle: string
    restoreSubtitle: string
    privacyNote: string
    qrAlt: string
    copyButton: string
    copied: string
    codeInputLabel: string
    scanQrButton: string
    stopScan: string
    restoreButton: string
    invalidCode: string
    restoreSuccess: (count: number, exp: number) => string
    qrScannerUnavailable: string
    cameraPermissionError: string
  }
  legend: {
    button: string
    title: string
    open: string
    closed: string
    noHours: string
    captured: string
    free: string
    paid: string
    yourLocation: string
  }
  dailyFact: {
    title: string
    subtitle: string
    visitPlace: string
    notNow: string
  }
  onboarding: {
    stepCounter: (current: number, total: number) => string
    step1Title: string
    step1Body: string
    step2Title: string
    step2Body: string
    step3Title: string
    step3Body: string
    profileTitle: string
    profilePrivacy: string
    nicknameLabel: string
    nicknamePlaceholder: string
    defaultNickname: string
    colorLabel: string
    colors: Record<LazariColorId, string>
    continueGoogle: string
    continueFacebook: string
    comingSoon: string
    syncComingSoonNote: string
    back: string
    next: string
    skip: string
    startExploring: string
    dinoRevealedBadge: string
  }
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
    showAllButton: string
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
    capturedBadge: string
    viewStory: string
    capture: string
    simulateArrival: string
  }
  camera: {
    captureTitle: string
    captureSubtitle: string
    identifyTitle: string
    identifySubtitle: string
    close: string
    choosePhoto: string
    retakePhoto: string
    privacyHint: string
    previewAlt: string
    scanning: string
    sourceLocal: string
    sourceGemini: string
    sourceNoAi: string
    notSureTitle: string
    notSureHint: string
    captureByProximity: (placeName: string, meters: number) => string
    loadError: string
    askWhatPlaceButton: string
    askWhatPlacePrompt: (placeName: string) => string
  }
  proximity: {
    bannerTitle: (distanceMeters: number, placeName: string) => string
    captureButton: string
    startQuizButton: string
    simulatedHint: string
    capturedDone: string
    alreadyCaptured: string
    levelUpTitle: (level: number) => string
    viewPassport: string
    dismiss: string
  }
  quiz: {
    badge: string
    subtitle: (passScore: number, total: number) => string
    questionCounter: (current: number, total: number) => string
    readPlace: string
    finish: string
    passedTitle: string
    passedBody: string
    failedTitle: string
    failedBody: (passScore: number) => string
    scoreSummary: (score: number, total: number) => string
    retry: string
  }
  passport: {
    title: string
    levelLabel: (level: number) => string
    expTotal: (exp: number) => string
    expToNextLevel: (current: number, target: number) => string
    maxLevelReached: string
    mascotStages: Record<MascotStage, string>
    mascotAlt: (stageName: string) => string
    placesGridTitle: (capturedCount: number, totalCount: number) => string
    capturedLabel: string
    realVisitBadge: string
    quizVisitBadge: string
    pendingLabel: string
    emptyCapturedHint: string
    badgesTitle: string
    badges: Record<BadgeId, { title: string; requirement: string; unlocks: string }>
    badgeUnlocked: string
    badgeLocked: string
    dinoGuidesTitle: string
    dinoGuideUnlocked: string
    dinoGuideLockedHint: (badgeTitle: string) => string
    evolutionPathTitle: string
    evolutionCurrent: string
    evolutionReached: string
    evolutionMissingExp: (expMissing: number) => string
    evolutionRequiredExp: (expRequired: number) => string
    nextEvolutionChip: (expMissing: number) => string
    maxEvolutionChip: string
    couponTitle: string
    couponCode: string
    couponDemoText: string
    couponQrLabel: string
    couponLockedHint: string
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
    closeEntityCard: string
    photoCreditPrefix: string
    photosGalleryLabel: string
  }
  map: {
    regionLabel: string
    markerHint: string
  }
  guide: {
    title: string
    subtitle: string
    welcomeMessage: string
    typingIndicator: string
    inputLabel: string
    inputPlaceholder: string
    sendLabel: string
    quickChipsLabel: string
    quickChips: readonly [string, string, string, string]
    offlineNotice: string
    goToMap: string
    errorFallback: string
    citedPlacesLabel: string
  }
  sourcesScreen: {
    title: string
    backLabel: string
    byPlaceTitle: string
    calOrckoScienceTitle: string
    photoCreditsTitle: string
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
    offlineBadge: 'Sin conexión',
    dailyFactButtonLabel: 'Dato histórico del día',
    menuButtonLabel: 'Abrir menú lateral',
    sidebar: {
      menuTitle: 'Menú de SucreQuest',
      closeMenu: 'Cerrar menú',
      editProfile: 'Editar perfil',
      saveProgress: 'Guardar mi progreso',
      restoreProgress: 'Restaurar progreso',
      dinosCalOrcko: "Dinosaurios de Cal Orck'o",
      dailyFact: 'Dato del día',
      howToPlay: 'Cómo jugar',
      seeWelcomeAgain: 'Ver bienvenida otra vez',
      languageLabel: 'Idioma',
      installApp: 'Instalar app',
      installedApp: 'App instalada',
      installManualHint:
        'Usa el menú de tu navegador y toca "Añadir a pantalla de inicio" para instalar SucreQuest.',
    },
    backup: {
      saveTitle: 'Guardar mi progreso',
      restoreTitle: 'Restaurar progreso',
      saveTab: 'Guardar',
      restoreTab: 'Restaurar',
      saveSubtitle:
        'Copia este código corto o escanea el QR en otro dispositivo para llevar tus huellas sin crear cuenta.',
      restoreSubtitle:
        'Pega tu código de respaldo o escanea el QR con la cámara para recuperar tu Pasaporte.',
      privacyNote: 'Todo local · Sin servidor ni datos personales',
      qrAlt: 'Código QR local con tu progreso de SucreQuest',
      copyButton: 'Copiar código',
      copied: '¡Código copiado!',
      codeInputLabel: 'Código de respaldo',
      scanQrButton: 'Escanear QR con cámara',
      stopScan: 'Detener cámara',
      restoreButton: 'Restaurar progreso',
      invalidCode: 'Código inválido o incompleto. Verifica que empiece con SQ1-.',
      restoreSuccess: (count, exp) =>
        `¡Progreso restaurado! ${count} lugares capturados (${exp} EXP).`,
      qrScannerUnavailable:
        'Tu navegador no soporta escaneo QR directo; pega el código SQ1-... arriba.',
      cameraPermissionError:
        'No se pudo abrir la cámara. Revisa los permisos o pega el código manualmente.',
    },
    legend: {
      button: 'Leyenda',
      title: 'Leyenda del mapa',
      open: 'Abierto',
      closed: 'Cerrado',
      noHours: 'Sin horario',
      captured: 'Capturado',
      free: 'Gratis',
      paid: 'Pagado (Bs.)',
      yourLocation: 'Tu ubicación',
    },
    dailyFact: {
      title: '¿Sabías que…?',
      subtitle: 'Dato del día con Lazari',
      visitPlace: 'Ir a visitarlo',
      notNow: 'Ahora no',
    },
    onboarding: {
      stepCounter: (current, total) => `Paso ${current} de ${total}`,
      step1Title: 'Explora el mapa de Sucre',
      step1Body:
        'Descubre monumentos coloniales y Cal Orck’o con horarios en hora de Bolivia, filtros rápidos y fichas con audio offline.',
      step2Title: 'Captura con tu cámara',
      step2Body:
        'Apunta a la fachada para reconocer el lugar con IA local o Gemini, o usa la captura por cercanía sin internet.',
      step3Title: 'Gana EXP y desbloquea dinosaurios',
      step3Body:
        'Evoluciona a Lazari de huevo a titán y colecciona los 3 grupos de dinosaurios que dejaron sus huellas en Cal Orck’o.',
      profileTitle: 'Crea tu perfil de explorador',
      profilePrivacy: 'Guardado solo en tu celular · Sin correo ni contraseña',
      nicknameLabel: 'Tu apodo',
      nicknamePlaceholder: 'Ej. Valen, Leo, Explorador…',
      defaultNickname: 'Explorador',
      colorLabel: 'Color de Lazari',
      colors: {
        azul: 'Azul',
        terracota: 'Terracota',
        dorado: 'Dorado',
        esmeralda: 'Esmeralda',
      },
      continueGoogle: 'Continuar con Google',
      continueFacebook: 'Continuar con Facebook',
      comingSoon: 'Próximamente',
      syncComingSoonNote:
        'Próximamente: cuenta con correo o Google para sincronizar en todos tus dispositivos',
      back: 'Atrás',
      next: 'Siguiente',
      skip: 'Saltar',
      startExploring: 'Empezar aventura',
      dinoRevealedBadge: '¡Nuevo guía revelado!',
    },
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
      showAllButton: 'Ver todos',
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
      capturedBadge: 'Capturado',
      viewStory: 'Ver historia',
      capture: 'Capturar',
      simulateArrival: 'Simular llegada',
    },
    camera: {
      captureTitle: 'Capturar lugar con cámara',
      captureSubtitle: 'Toma una foto o elige de tu galería para reconocer la fachada',
      identifyTitle: '¿Qué lugar es este?',
      identifySubtitle: 'Sube una foto para que Lazari lo identifique',
      close: 'Cerrar cámara',
      choosePhoto: 'Abrir cámara o galería',
      retakePhoto: 'Probar otra foto',
      privacyHint: 'Tu foto no se guarda en ningún servidor',
      previewAlt: 'Foto seleccionada del lugar',
      scanning: 'Escaneando fachada…',
      sourceLocal: 'IA local',
      sourceGemini: 'Gemini',
      sourceNoAi: 'Sin IA',
      notSureTitle: 'No estamos seguros del lugar',
      notSureHint:
        'Intenta con otra foto más clara de la fachada o usa la captura por cercanía si estás a menos de 60 m.',
      captureByProximity: (placeName, meters) =>
        `Capturar ${placeName} a ${meters} m (Sin IA)`,
      loadError: 'No pudimos leer esa imagen. Intenta con otra foto.',
      askWhatPlaceButton: '¿Qué lugar es este?',
      askWhatPlacePrompt: (placeName) => `¿Qué lugar es este? (${placeName})`,
    },
    proximity: {
      bannerTitle: (distanceMeters, placeName) =>
        `Estás a ${distanceMeters} m de ${placeName}`,
      captureButton: 'Capturar',
      startQuizButton: 'Responder quiz para ganar EXP',
      simulatedHint: 'Visita simulada · Aprueba 2 de 3 preguntas para sumar EXP',
      capturedDone: '¡Huella registrada!',
      alreadyCaptured: 'Ya tienes este sello en tu Pasaporte.',
      levelUpTitle: (level) => `¡Lazari subió a nivel ${level}!`,
      viewPassport: 'Ver Pasaporte',
      dismiss: 'Cerrar aviso de cercanía',
    },
    quiz: {
      badge: 'Quiz de visita simulada',
      subtitle: (passScore, total) =>
        `Responde al menos ${passScore} de ${total} correctamente para ganar la EXP.`,
      questionCounter: (current, total) => `Pregunta ${current} de ${total}`,
      readPlace: 'Leer ficha',
      finish: 'Ver resultado',
      passedTitle: '¡Quiz aprobado!',
      passedBody: 'Registrado en tu Pasaporte como "Aprendido con quiz".',
      failedTitle: 'Casi lo logras',
      failedBody: (passScore) =>
        `Necesitas al menos ${passScore} aciertos para sumar la EXP. Puedes leer la ficha del lugar y volver a intentarlo.`,
      scoreSummary: (score, total) => `Puntaje: ${score} de ${total}`,
      retry: 'Reintentar',
    },
    passport: {
      title: 'Pasaporte',
      levelLabel: (level) => `Nivel ${level}`,
      expTotal: (exp) => `${exp} EXP`,
      expToNextLevel: (current, target) => `${current} / ${target} EXP`,
      maxLevelReached: 'Nivel máximo alcanzado',
      mascotStages: {
        huevo: 'Huevo de Lazari',
        cria: 'Lazari cría',
        titan: 'Lazari titán',
      },
      mascotAlt: (stageName) => `Ilustración de tu mascota: ${stageName}`,
      placesGridTitle: (capturedCount, totalCount) =>
        `Lugares (${capturedCount}/${totalCount})`,
      capturedLabel: 'Capturado',
      realVisitBadge: 'Visita real',
      quizVisitBadge: 'Aprendido con quiz',
      pendingLabel: 'Pendiente',
      emptyCapturedHint:
        'Aún no registraste huellas. Toca un lugar en el mapa o usa "Simular llegada" para empezar tu aventura con Lazari.',
      badgesTitle: 'Medallas',
      badges: {
        'primera-huella': {
          title: 'Primera huella',
          requirement: 'Captura 1 lugar',
          unlocks: 'Desbloquea: Guía Ornitópodo',
        },
        'guardian-de-museos': {
          title: 'Guardián de museos',
          requirement: 'Captura 2 lugares pagados',
          unlocks: 'Desbloquea: Guía Anquilosaurio',
        },
        'ruta-de-los-dinosaurios': {
          title: 'Ruta de los dinosaurios',
          requirement: 'Captura los 5 lugares',
          unlocks: 'Desbloquea: Guía Terópodo',
        },
      },
      badgeUnlocked: 'Desbloqueada',
      badgeLocked: 'Bloqueada',
      dinoGuidesTitle: "Guías de Cal Orck'o",
      dinoGuideUnlocked: 'Desbloqueado',
      dinoGuideLockedHint: (badgeTitle) =>
        `Se desbloquea con la medalla "${badgeTitle}".`,
      evolutionPathTitle: 'Tu camino de evolución',
      evolutionCurrent: 'Etapa actual',
      evolutionReached: 'Alcanzada',
      evolutionMissingExp: (expMissing) => `Te faltan ${expMissing} EXP`,
      evolutionRequiredExp: (expRequired) => `${expRequired} EXP`,
      nextEvolutionChip: (expMissing) => `Próxima evolución: ${expMissing} EXP`,
      maxEvolutionChip: 'Lazari titán desbloqueado',
      couponTitle: 'Cupón Explorador',
      couponCode: 'SUCRE-NV2',
      couponDemoText: 'Demo: canje en museo o café aliado (fase 2)',
      couponQrLabel: 'Código QR de demostración para canje en fase 2',
      couponLockedHint:
        'Llega al Nivel 2 (200 EXP) para desbloquear tu cupón de demostración.',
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
      closeEntityCard: 'Cerrar detalle',
      photoCreditPrefix: 'Foto:',
      photosGalleryLabel: 'Galería de imágenes del lugar',
    },
    map: {
      regionLabel: 'Mapa patrimonial de Sucre',
      markerHint: 'Toca un marcador para ver los detalles',
    },
    guide: {
      title: 'Guía Lazari',
      subtitle: 'Respuestas con datos curados de Sucre y Cal Orck’o',
      welcomeMessage:
        '¡Hola! Soy Lazari. Pregúntame qué lugares están abiertos, cuáles son gratis, su historia o qué grupos de dinosaurios dejaron sus huellas en Cal Orck’o.',
      typingIndicator: 'Lazari está escribiendo…',
      inputLabel: 'Escribe tu pregunta para Lazari',
      inputPlaceholder: 'Pregúntale algo a Lazari…',
      sendLabel: 'Enviar pregunta',
      quickChipsLabel: 'Preguntas rápidas',
      quickChips: [
        '¿Qué está abierto ahora?',
        'Lugares gratis',
        '¿Qué se firmó en la Casa de la Libertad?',
        "¿Qué dinosaurios pasaron por Cal Orck'o?",
      ],
      offlineNotice:
        'Lazari necesita conexión; las historias y el audio funcionan sin internet',
      goToMap: 'Ir al mapa',
      errorFallback:
        'No pude conectar con Lazari ahora mismo. Intenta de nuevo en unos segundos o explora las fichas en el mapa.',
      citedPlacesLabel: 'Lugares relacionados',
    },
    sourcesScreen: {
      title: 'Fuentes y agradecimientos',
      backLabel: 'Volver',
      byPlaceTitle: 'Fuentes por lugar',
      calOrckoScienceTitle: "Ciencia de Cal Orck'o",
      photoCreditsTitle: 'Créditos de fotografías (Wikimedia Commons)',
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
    offlineBadge: 'Offline',
    dailyFactButtonLabel: 'Daily history fact',
    menuButtonLabel: 'Open side menu',
    sidebar: {
      menuTitle: 'SucreQuest menu',
      closeMenu: 'Close menu',
      editProfile: 'Edit profile',
      saveProgress: 'Save my progress',
      restoreProgress: 'Restore progress',
      dinosCalOrcko: "Cal Orck'o Dinosaurs",
      dailyFact: 'Daily fact',
      howToPlay: 'How to play',
      seeWelcomeAgain: 'See welcome again',
      languageLabel: 'Language',
      installApp: 'Install app',
      installedApp: 'App installed',
      installManualHint:
        'Open your browser menu and choose "Add to Home Screen" to install SucreQuest.',
    },
    backup: {
      saveTitle: 'Save my progress',
      restoreTitle: 'Restore progress',
      saveTab: 'Save',
      restoreTab: 'Restore',
      saveSubtitle:
        'Copy this short code or scan the QR on another device to transfer your stamps with no account needed.',
      restoreSubtitle:
        'Paste your backup code or scan the QR with your camera to restore your Passport.',
      privacyNote: '100% local · No server or personal data',
      qrAlt: 'Local QR code containing your SucreQuest progress',
      copyButton: 'Copy code',
      copied: 'Code copied!',
      codeInputLabel: 'Backup code',
      scanQrButton: 'Scan QR with camera',
      stopScan: 'Stop camera',
      restoreButton: 'Restore progress',
      invalidCode: 'Invalid or incomplete code. Make sure it starts with SQ1-.',
      restoreSuccess: (count, exp) =>
        `Progress restored! ${count} captured places (${exp} EXP).`,
      qrScannerUnavailable:
        'Direct camera QR scanning is not supported in this browser; paste the SQ1-... code above.',
      cameraPermissionError:
        'Could not access the camera. Check permissions or paste the code manually.',
    },
    legend: {
      button: 'Legend',
      title: 'Map legend',
      open: 'Open',
      closed: 'Closed',
      noHours: 'No hours',
      captured: 'Captured',
      free: 'Free',
      paid: 'Paid (Bs.)',
      yourLocation: 'Your location',
    },
    dailyFact: {
      title: 'Did you know…?',
      subtitle: 'Daily fact with Lazari',
      visitPlace: 'Go visit',
      notNow: 'Not now',
    },
    onboarding: {
      stepCounter: (current, total) => `Step ${current} of ${total}`,
      step1Title: 'Explore the Sucre map',
      step1Body:
        'Discover colonial landmarks and Cal Orck’o with Bolivia-time hours, quick filters, and offline audio stories.',
      step2Title: 'Capture with your camera',
      step2Body:
        'Snap a facade to identify the landmark with local AI or Gemini, or capture offline via GPS proximity.',
      step3Title: 'Earn EXP & unlock dinosaurs',
      step3Body:
        'Evolve Lazari from egg to titan and collect the 3 dinosaur groups confirmed by tracks at Cal Orck’o.',
      profileTitle: 'Create your explorer profile',
      profilePrivacy: 'Saved locally on your phone · No email or password',
      nicknameLabel: 'Your nickname',
      nicknamePlaceholder: 'e.g. Alex, Sam, Explorer…',
      defaultNickname: 'Explorer',
      colorLabel: 'Lazari color',
      colors: {
        azul: 'Colonial',
        terracota: 'Terracotta',
        dorado: 'Gold',
        esmeralda: 'Emerald',
      },
      continueGoogle: 'Continue with Google',
      continueFacebook: 'Continue with Facebook',
      comingSoon: 'Coming soon',
      syncComingSoonNote:
        'Coming soon: email or Google account to sync across all your devices',
      back: 'Back',
      next: 'Next',
      skip: 'Skip',
      startExploring: 'Start exploring',
      dinoRevealedBadge: 'New guide unlocked!',
    },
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
      showAllButton: 'Show all',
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
      capturedBadge: 'Captured',
      viewStory: 'View story',
      capture: 'Capture',
      simulateArrival: 'Simulate arrival',
    },
    camera: {
      captureTitle: 'Capture place with camera',
      captureSubtitle: 'Take a photo or pick from gallery to recognize the landmark',
      identifyTitle: 'What place is this?',
      identifySubtitle: 'Pick a photo so Lazari can identify it',
      close: 'Close camera',
      choosePhoto: 'Open camera or gallery',
      retakePhoto: 'Try another photo',
      privacyHint: 'Your photo is never stored on any server',
      previewAlt: 'Selected landmark photo',
      scanning: 'Scanning facade…',
      sourceLocal: 'Local AI',
      sourceGemini: 'Gemini',
      sourceNoAi: 'No AI',
      notSureTitle: 'Not sure which place this is',
      notSureHint:
        'Try a clearer photo of the facade, or use proximity capture if you are within 60 m.',
      captureByProximity: (placeName, meters) =>
        `Capture ${placeName} at ${meters} m (No AI)`,
      loadError: 'Could not read that image. Please try another photo.',
      askWhatPlaceButton: 'What place is this?',
      askWhatPlacePrompt: (placeName) => `What place is this? (${placeName})`,
    },
    proximity: {
      bannerTitle: (distanceMeters, placeName) =>
        `You are ${distanceMeters} m from ${placeName}`,
      captureButton: 'Capture',
      startQuizButton: 'Take quiz to earn EXP',
      simulatedHint: 'Simulated visit · Pass 2 of 3 questions to earn EXP',
      capturedDone: 'Track stamped!',
      alreadyCaptured: 'You already have this stamp in your Passport.',
      levelUpTitle: (level) => `Lazari reached Level ${level}!`,
      viewPassport: 'View Passport',
      dismiss: 'Dismiss proximity notice',
    },
    quiz: {
      badge: 'Simulated visit quiz',
      subtitle: (passScore, total) =>
        `Answer at least ${passScore} of ${total} correctly to earn the EXP.`,
      questionCounter: (current, total) => `Question ${current} of ${total}`,
      readPlace: 'Read story',
      finish: 'Check score',
      passedTitle: 'Quiz passed!',
      passedBody: 'Stamped in your Passport as "Learned via quiz".',
      failedTitle: 'Almost there',
      failedBody: (passScore) =>
        `You need at least ${passScore} correct answers to earn EXP. Read the place card and try again.`,
      scoreSummary: (score, total) => `Score: ${score} of ${total}`,
      retry: 'Try again',
    },
    passport: {
      title: 'Passport',
      levelLabel: (level) => `Level ${level}`,
      expTotal: (exp) => `${exp} EXP`,
      expToNextLevel: (current, target) => `${current} / ${target} EXP`,
      maxLevelReached: 'Max level reached',
      mascotStages: {
        huevo: "Lazari's Egg",
        cria: 'Baby Lazari',
        titan: 'Titan Lazari',
      },
      mascotAlt: (stageName) => `Illustration of your mascot: ${stageName}`,
      placesGridTitle: (capturedCount, totalCount) =>
        `Places (${capturedCount}/${totalCount})`,
      capturedLabel: 'Captured',
      realVisitBadge: 'Real visit',
      quizVisitBadge: 'Learned via quiz',
      pendingLabel: 'Pending',
      emptyCapturedHint:
        'No tracks stamped yet. Tap a landmark on the map or try "Simulate arrival" to start your journey with Lazari.',
      badgesTitle: 'Badges',
      badges: {
        'primera-huella': {
          title: 'First Track',
          requirement: 'Capture 1 place',
          unlocks: 'Unlocks: Ornithopod Guide',
        },
        'guardian-de-museos': {
          title: 'Museum Guardian',
          requirement: 'Capture 2 paid places',
          unlocks: 'Unlocks: Ankylosaur Guide',
        },
        'ruta-de-los-dinosaurios': {
          title: 'Dinosaur Route',
          requirement: 'Capture all 5 places',
          unlocks: 'Unlocks: Theropod Guide',
        },
      },
      badgeUnlocked: 'Unlocked',
      badgeLocked: 'Locked',
      dinoGuidesTitle: "Cal Orck'o Guides",
      dinoGuideUnlocked: 'Unlocked',
      dinoGuideLockedHint: (badgeTitle) =>
        `Unlocks with the "${badgeTitle}" badge.`,
      evolutionPathTitle: 'Your evolution path',
      evolutionCurrent: 'Current stage',
      evolutionReached: 'Unlocked',
      evolutionMissingExp: (expMissing) => `${expMissing} EXP to go`,
      evolutionRequiredExp: (expRequired) => `${expRequired} EXP`,
      nextEvolutionChip: (expMissing) => `Next evolution: ${expMissing} EXP`,
      maxEvolutionChip: 'Titan Lazari unlocked',
      couponTitle: 'Explorer Coupon',
      couponCode: 'SUCRE-LV2',
      couponDemoText: 'Demo: redeem at partner museum or café (phase 2)',
      couponQrLabel: 'Demo QR code for phase 2 redemption',
      couponLockedHint:
        'Reach Level 2 (200 EXP) to unlock your demo reward coupon.',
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
      closeEntityCard: 'Close details',
      photoCreditPrefix: 'Photo:',
      photosGalleryLabel: 'Place photo gallery',
    },
    map: {
      regionLabel: 'Sucre heritage map',
      markerHint: 'Tap a marker to inspect details',
    },
    guide: {
      title: 'Guide Lazari',
      subtitle: 'Answers grounded in curated Sucre & Cal Orck’o data',
      welcomeMessage:
        'Hi! I’m Lazari. Ask me what’s open right now, which places are free, their colonial stories, or which dinosaur groups left their tracks at Cal Orck’o.',
      typingIndicator: 'Lazari is typing…',
      inputLabel: 'Write your question for Lazari',
      inputPlaceholder: 'Ask Lazari a question…',
      sendLabel: 'Send question',
      quickChipsLabel: 'Quick questions',
      quickChips: [
        "What's open now?",
        'Free places',
        'What was signed at the House of Liberty?',
        "Which dinosaurs walked at Cal Orck'o?",
      ],
      offlineNotice:
        'Lazari needs an internet connection; stories and audio work offline',
      goToMap: 'Go to map',
      errorFallback:
        'Could not reach Lazari right now. Please try again shortly or explore the place cards on the map.',
      citedPlacesLabel: 'Related places',
    },
    sourcesScreen: {
      title: 'Sources & acknowledgments',
      backLabel: 'Back',
      byPlaceTitle: 'Sources by place',
      calOrckoScienceTitle: "Science of Cal Orck'o",
      photoCreditsTitle: 'Photo credits (Wikimedia Commons)',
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
