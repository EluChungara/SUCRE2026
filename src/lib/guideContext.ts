import {
  calOrckoScienceSources,
  calOrckoSite,
  dinoGuides,
  lazariMascot,
} from '../data/dinos.ts'
import { places } from '../data/places.ts'
import type { Lang } from '../i18n/index.ts'

/**
 * Construye el contexto científico curado de `src/data/dinos.ts` para que el
 * guía con IA (Lazari) responda preguntas sobre los dinosaurios de Sucre
 * basándose exclusivamente en datos verificados de huellas en Cal Orck'o.
 */
export function buildDinosGuideContext(lang: Lang): string {
  const site = calOrckoSite.content[lang]
  const guidesLines = dinoGuides.map((guide) => {
    const text = guide.content[lang]
    return `- ${text.name} (${text.groupLabel}): ${text.scientificFact}`
  })
  const sourcesLines = calOrckoScienceSources.map(
    (source) => `- ${source.citation[lang]} (${source.url})`,
  )

  if (lang === 'en') {
    return [
      '=== CAL ORCK’O DINOSAURS (CURATED SCIENTIFIC CONTEXT) ===',
      `Rule: ${site.ichnologyNote} Always speak of dinosaur groups that left their tracks; never invent species or claim skeletons or Tyrannosaurus rex at Cal Orck'o.`,
      `Site facts: ${site.wallSummary} Formation: ${site.formation}. Age: ${site.age}.`,
      `Mascot ${lazariMascot.name}: ${lazariMascot.bio.en}`,
      'Confirmed trackmaker groups:',
      ...guidesLines,
      'Scientific sources:',
      ...sourcesLines,
    ].join('\n')
  }

  return [
    '=== DINOSAURIOS DE CAL ORCK’O (CONTEXTO CIENTÍFICO CURADO) ===',
    `Regla: ${site.ichnologyNote} Habla siempre de grupos de dinosaurios que dejaron sus huellas; nunca inventes especies ni menciones esqueletos ni T-Rex en Cal Orck'o.`,
    `Datos del sitio: ${site.wallSummary} Formación: ${site.formation}. Edad: ${site.age}.`,
    `Mascota ${lazariMascot.name}: ${lazariMascot.bio.es}`,
    'Grupos de dinosaurios con rastros confirmados:',
    ...guidesLines,
    'Fuentes científicas:',
    ...sourcesLines,
  ].join('\n')
}

/**
 * Contexto completo (lugares de `places.ts` + dinosaurios de `dinos.ts`) listo
 * para ser consumido por el endpoint de IA en `/api`.
 */
export function buildAiGuideContext(lang: Lang): string {
  const placesSection = places
    .map((place) => {
      const text = place.content[lang]
      return `- ${text.name} (${place.category}): ${text.story} | ${text.funFact}`
    })
    .join('\n')

  const header =
    lang === 'en'
      ? '=== SUCRE HERITAGE PLACES (CURATED CONTEXT) ==='
      : '=== LUGARES PATRIMONIALES DE SUCRE (CONTEXTO CURADO) ==='

  return `${header}\n${placesSection}\n\n${buildDinosGuideContext(lang)}`
}
