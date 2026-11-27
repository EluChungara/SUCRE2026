import {
  ArrowLeft,
  Camera,
  Clock,
  ExternalLink,
  Image,
  Map as MapIcon,
  Sparkles,
} from 'lucide-react'
import { calOrckoScienceSources } from '../data/dinos.ts'
import { places, type PlaceImage } from '../data/places.ts'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import { DinoFootprint } from './DinoFootprint.tsx'

function collectUniquePhotoCredits(): PlaceImage[] {
  const map = new Map<string, PlaceImage>()
  for (const place of places) {
    for (const img of place.images ?? []) {
      map.set(img.url, img)
    }
    for (const character of place.content.es.characters) {
      if (character.image) {
        map.set(character.image.url, character.image)
      }
    }
    for (const obj of place.content.es.objects) {
      if (obj.image) {
        map.set(obj.image.url, obj.image)
      }
    }
  }
  return Array.from(map.values())
}

interface SourcesScreenProps {
  lang: Lang
  t: I18nDictionary
  onBack: () => void
}

export function SourcesScreen({ lang, t, onBack }: SourcesScreenProps) {
  const { sourcesScreen } = t
  const photoCredits = collectUniquePhotoCredits()

  return (
    <section
      aria-labelledby="sources-screen-title"
      className="h-full w-full overflow-y-auto bg-blanco-cal px-4 pt-4 pb-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={sourcesScreen.backLabel}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border-2 border-borde-cal bg-blanco-cal-puro text-azul-colonial transition-colors duration-150 hover:border-azul-colonial hover:bg-azul-colonial-suave"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
        </button>
        <h1
          id="sources-screen-title"
          className="font-display text-[1.375rem] leading-7 font-bold text-azul-colonial"
        >
          {sourcesScreen.title}
        </h1>
      </div>

      <div className="space-y-4">
        <div className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <h2 className="font-display text-lg font-bold text-texto">
            {sourcesScreen.byPlaceTitle}
          </h2>

          <ul className="mt-3 space-y-4">
            {places.map((place) => (
              <li
                key={place.id}
                className="border-t border-borde-cal/80 pt-3 first:border-t-0 first:pt-0"
              >
                <h3 className="font-display text-base font-bold text-azul-colonial">
                  {place.content[lang].name}
                </h3>
                <ul className="mt-1.5 space-y-1">
                  {place.sources.map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm font-medium text-azul-colonial underline decoration-azul-colonial/40 underline-offset-2 transition-colors duration-150 hover:bg-azul-colonial-suave"
                      >
                        <span className="break-words">{source.title}</span>
                        <ExternalLink
                          className="h-4 w-4 shrink-0 text-terracota"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <div className="flex items-center gap-2">
            <DinoFootprint className="h-5 w-5 shrink-0 text-terracota" />
            <h2 className="font-display text-lg font-bold text-texto">
              {sourcesScreen.calOrckoScienceTitle}
            </h2>
          </div>

          <ul className="mt-3 space-y-1.5">
            {calOrckoScienceSources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm font-medium text-azul-colonial underline decoration-azul-colonial/40 underline-offset-2 transition-colors duration-150 hover:bg-azul-colonial-suave"
                >
                  <span className="break-words">{source.citation[lang]}</span>
                  <ExternalLink
                    className="h-4 w-4 shrink-0 text-terracota"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {photoCredits.length > 0 && (
          <div className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
            <div className="flex items-center gap-2">
              <Image
                className="h-5 w-5 shrink-0 text-azul-colonial"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold text-texto">
                {sourcesScreen.photoCreditsTitle}
              </h2>
            </div>

            <ul className="mt-3 space-y-1.5">
              {photoCredits.map((img) => (
                <li key={img.url}>
                  <a
                    href={img.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-xs font-medium text-azul-colonial underline decoration-azul-colonial/40 underline-offset-2 transition-colors duration-150 hover:bg-azul-colonial-suave"
                  >
                    <span className="break-words">
                      <strong className="font-semibold text-texto">
                        {img.alt[lang]}
                      </strong>{' '}
                      — {img.credit} ({img.license})
                    </span>
                    <ExternalLink
                      className="h-4 w-4 shrink-0 text-terracota"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <h2 className="font-display text-lg font-bold text-texto">
            {sourcesScreen.creditsTitle}
          </h2>

          <ul className="mt-3 space-y-3 text-sm text-texto-secundario">
            <li className="flex items-start gap-2.5">
              <MapIcon
                className="mt-0.5 h-5 w-5 shrink-0 text-azul-colonial"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <div>
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-azul-colonial underline underline-offset-2"
                >
                  {sourcesScreen.credits.osmTitle}
                </a>
                <p className="mt-0.5">{sourcesScreen.credits.osmText}</p>
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <Sparkles
                className="mt-0.5 h-5 w-5 shrink-0 text-dorado-texto"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-texto">
                  {sourcesScreen.credits.geminiTitle}
                </p>
                <p className="mt-0.5">{sourcesScreen.credits.geminiText}</p>
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <Camera
                className="mt-0.5 h-5 w-5 shrink-0 text-terracota"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-texto">
                  {sourcesScreen.credits.teachableTitle}
                </p>
                <p className="mt-0.5">{sourcesScreen.credits.teachableText}</p>
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <Image
                className="mt-0.5 h-5 w-5 shrink-0 text-azul-colonial"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-texto">
                  {sourcesScreen.credits.photosTitle}
                </p>
                <p className="mt-0.5">{sourcesScreen.credits.photosText}</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="rounded-[20px] border-2 border-dorado/60 bg-dorado-suave p-4">
          <div className="flex items-center gap-2">
            <Clock
              className="h-5 w-5 shrink-0 text-alerta"
              strokeWidth={2.3}
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-bold text-texto">
              {sourcesScreen.confirmationTitle}
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-texto">
            {sourcesScreen.confirmationBody}
          </p>
        </div>

        <p className="rounded-xl border border-borde-cal bg-blanco-cal-calido px-3.5 py-3 text-xs leading-relaxed font-medium text-texto-secundario">
          {sourcesScreen.disclaimerNote}
        </p>
      </div>
    </section>
  )
}
