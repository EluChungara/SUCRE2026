import type { BadgeId } from '../lib/progress.ts'

export type DinoGuideId = 'ornitopodo' | 'anquilosaurio' | 'teropodo'

export type LazariStageId = 'huevo' | 'cria' | 'titan'

export interface ScienceSource {
  citation: {
    es: string
    en: string
  }
  url: string
}

export interface DinoLocaleText {
  name: string
  groupLabel: string
  scientificFact: string
}

export interface DinoGuide {
  id: DinoGuideId
  unlockedByBadge: BadgeId
  content: {
    es: DinoLocaleText
    en: DinoLocaleText
  }
}

export interface LazariMascotInfo {
  name: string
  ichnogenus: string
  attributionYear: string
  sauropodTrackwaysPercent: number
  stages: Record<
    LazariStageId,
    {
      level: 1 | 2 | 3
      es: { title: string; subtitle: string }
      en: { title: string; subtitle: string }
    }
  >
  bio: {
    es: string
    en: string
  }
}

export interface CalOrckoSiteScience {
  totalTracks: number
  totalTrackways: number
  morphotypes: number
  wallAreaM2: number
  sauropodTrackwaysPercent: number
  content: {
    es: {
      formation: string
      age: string
      wallSummary: string
      ichnologyNote: string
    }
    en: {
      formation: string
      age: string
      wallSummary: string
      ichnologyNote: string
    }
  }
}

export const calOrckoSite: CalOrckoSiteScience = {
  totalTracks: 12092,
  totalTrackways: 465,
  morphotypes: 9,
  wallAreaM2: 65000,
  sauropodTrackwaysPercent: 26,
  content: {
    es: {
      formation: 'Formación El Molino',
      age: 'Maastrichtiano medio (finales del Cretácico)',
      wallSummary:
        '12.092 huellas en 465 rastros, 9 morfotipos y una pared casi vertical de unos 65.000 m².',
      ichnologyNote:
        'En Cal Orck’o se conservan huellas fósiles y no esqueletos; por eso hablamos de grupos de dinosaurios que dejaron sus huellas.',
    },
    en: {
      formation: 'El Molino Formation',
      age: 'Middle Maastrichtian (Late Cretaceous)',
      wallSummary:
        '12,092 tracks across 465 trackways, 9 morphotypes, on a nearly vertical wall of about 65,000 m².',
      ichnologyNote:
        'Cal Orck’o preserves fossilized footprints rather than skeletons, so scientists identify the dinosaur groups that left their tracks.',
    },
  },
}

export const lazariMascot: LazariMascotInfo = {
  name: 'Lazari',
  ichnogenus: 'Calorckosauripus lazari',
  attributionYear: 'Meyer et al., 2018',
  sauropodTrackwaysPercent: 26,
  stages: {
    huevo: {
      level: 1,
      es: {
        title: 'Huevo de Lazari',
        subtitle: 'Nivel 1 · ¡Algo se mueve en la caliza!',
      },
      en: {
        title: "Lazari's Egg",
        subtitle: 'Level 1 · Something is wiggling in the limestone!',
      },
    },
    cria: {
      level: 2,
      es: {
        title: 'Lazari cría',
        subtitle: 'Nivel 2 · Pequeño titanosaurio curioso',
      },
      en: {
        title: 'Baby Lazari',
        subtitle: 'Level 2 · Curious young titanosaur',
      },
    },
    titan: {
      level: 3,
      es: {
        title: 'Lazari titán',
        subtitle: 'Nivel 3 · Saurópodo guardián de Sucre',
      },
      en: {
        title: 'Titan Lazari',
        subtitle: 'Level 3 · Guardian sauropod of Sucre',
      },
    },
  },
  bio: {
    es: 'Lazari es un titanosaurio inspirado en el icnogénero Calorckosauripus lazari, nombrado a partir de huellas de Cal Orck’o y atribuido a un titanosaurio basal (Meyer et al., 2018). Los saurópodos suman el 26 % de los rastros del sitio.',
    en: 'Lazari is a titanosaur inspired by the ichnogenus Calorckosauripus lazari, named from tracks at Cal Orck’o and attributed to a basal titanosaur (Meyer et al., 2018). Sauropods make up 26% of all trackways at the site.',
  },
}

export const dinoGuides: readonly DinoGuide[] = [
  {
    id: 'ornitopodo',
    unlockedByBadge: 'primera-huella',
    content: {
      es: {
        name: 'Guía Ornitópodo',
        groupLabel: 'Grupo de herbívoros bípedos',
        scientificFact:
          'Grupo de dinosaurios herbívoros que caminaban en dos patas y dejaron sus rastros en la pared de Cal Orck’o.',
      },
      en: {
        name: 'Ornithopod Guide',
        groupLabel: 'Bipedal herbivore group',
        scientificFact:
          'A group of herbivorous dinosaurs that walked on two legs and left their trackways on the Cal Orck’o cliff.',
      },
    },
  },
  {
    id: 'anquilosaurio',
    unlockedByBadge: 'guardian-de-museos',
    content: {
      es: {
        name: 'Guía Anquilosaurio',
        groupLabel: 'Grupo de herbívoros acorazados',
        scientificFact:
          'Grupo de dinosaurios herbívoros acorazados; en Cal Orck’o se demostraron por primera vez huellas de anquilosaurios en Sudamérica.',
      },
      en: {
        name: 'Ankylosaur Guide',
        groupLabel: 'Armored herbivore group',
        scientificFact:
          'A group of armored herbivorous dinosaurs; Cal Orck’o provided the first confirmed ankylosaur tracks in South America.',
      },
    },
  },
  {
    id: 'teropodo',
    unlockedByBadge: 'ruta-de-los-dinosaurios',
    content: {
      es: {
        name: 'Guía Terópodo',
        groupLabel: 'Grupo de carnívoros bípedos',
        scientificFact:
          'Grupo de dinosaurios bípedos carnívoros que dejaron sus rastros en Cal Orck’o durante finales del Cretácico.',
      },
      en: {
        name: 'Theropod Guide',
        groupLabel: 'Bipedal carnivore group',
        scientificFact:
          'A group of bipedal carnivorous dinosaurs that left their trackways at Cal Orck’o during the Late Cretaceous.',
      },
    },
  },
]

export const calOrckoScienceSources: readonly ScienceSource[] = [
  {
    citation: {
      es: "Meyer, Marty y Belvedere (2018), Titanosaur trackways from the Late Cretaceous El Molino Formation of Bolivia (Cal Orck'o, Sucre)",
      en: "Meyer, Marty & Belvedere (2018), Titanosaur trackways from the Late Cretaceous El Molino Formation of Bolivia (Cal Orck'o, Sucre)",
    },
    url: 'https://doi.org/10.14241/asgp.2018.018',
  },
  {
    citation: {
      es: 'Meyer, Hippler y Lockley (2015), The Late Cretaceous vertebrate ichnofacies of Bolivia',
      en: 'Meyer, Hippler & Lockley (2015), The Late Cretaceous vertebrate ichnofacies of Bolivia',
    },
    url: 'https://doaj.org/article/d25f150a6b0247f4b7658507bb6a3238',
  },
  {
    citation: {
      es: "Wikipedia, Cal Orck'o",
      en: "Wikipedia, Cal Orck'o",
    },
    url: 'https://en.wikipedia.org/wiki/Cal_Orck%27o',
  },
]
