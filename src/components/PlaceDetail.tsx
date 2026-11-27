import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  Info,
  Lightbulb,
  Pause,
  Play,
  Sparkles,
  Square,
  Ticket,
  Users,
  Volume2,
  X,
} from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import type { Place, PlaceEntity } from '../data/places.ts'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import { getPlaceOpenStatus } from '../lib/schedule.ts'
import {
  isTtsSupported,
  pauseSpeech,
  resumeSpeech,
  speakText,
  stopSpeech,
  type TtsState,
} from '../lib/tts.ts'
import { ImageWithSkeleton } from './ImageWithSkeleton.tsx'
import { PlaceStatusBadge } from './PlaceStatusBadge.tsx'
import {
  SlideUpCard,
  StaggerChipItem,
  StaggerChipList,
} from './motion/MotionPrimitives.tsx'

interface PlaceDetailProps {
  place: Place
  lang: Lang
  t: I18nDictionary
  onBack: () => void
  onOpenSources: () => void
}

export function PlaceDetail({
  place,
  lang,
  t,
  onBack,
  onOpenSources,
}: PlaceDetailProps) {
  const [ttsState, setTtsState] = useState<TtsState>('idle')
  const [selectedEntity, setSelectedEntity] = useState<PlaceEntity | null>(null)
  const [now, setNow] = useState<Date>(() => new Date())
  const galleryRef = useRef<HTMLDivElement | null>(null)
  const ttsSupported = isTtsSupported()

  const scrollGallery = (direction: -1 | 1) => {
    galleryRef.current?.scrollBy({
      left: direction * 320,
      behavior: 'smooth',
    })
  }

  const localized = place.content[lang]
  const status = getPlaceOpenStatus(place, now)
  const galleryImages = place.images ?? []

  const priceText = !place.paid
    ? t.placeCard.freePrice
    : place.priceBs !== undefined
      ? t.placeCard.priceBs(place.priceBs)
      : null

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 60_000)

    return () => window.clearInterval(timer)
  }, [])

  // Detiene siempre la narración al salir de la pantalla o desmontar el componente.
  useEffect(() => {
    return () => {
      stopSpeech()
    }
  }, [])

  const handleToggleAudio = () => {
    if (!ttsSupported) {
      return
    }

    if (ttsState === 'playing') {
      pauseSpeech()
      setTtsState('paused')
      return
    }

    if (ttsState === 'paused') {
      resumeSpeech()
      setTtsState('playing')
      return
    }

    const started = speakText(localized.story, lang, {
      onStart: () => setTtsState('playing'),
      onEnd: () => setTtsState('idle'),
      onError: () => setTtsState('idle'),
    })

    if (started) {
      setTtsState('playing')
    }
  }

  const handleStopAudio = () => {
    stopSpeech()
    setTtsState('idle')
  }

  const audioButtonLabel =
    ttsState === 'playing'
      ? t.placeDetail.pauseStory
      : ttsState === 'paused'
        ? t.placeDetail.resumeStory
        : t.placeDetail.listenStory

  return (
    <div className="relative h-full w-full overflow-hidden">
      <article
        aria-labelledby="place-detail-title"
        className="h-full w-full overflow-y-auto bg-blanco-cal pb-6"
      >
        <header className="border-b-4 border-dorado bg-azul-colonial px-4 pt-4 pb-5 text-blanco-cal-puro">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.placeDetail.backLabel}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-azul-colonial-oscuro text-blanco-cal-puro transition-colors duration-150 hover:bg-azul-colonial-oscuro/80 focus-visible:outline-dorado-brillo"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
            </button>

            <span className="rounded-full border border-dorado/60 bg-azul-colonial-oscuro px-3 py-1 text-xs font-bold tracking-wide text-dorado-brillo uppercase">
              {t.categories[place.category]}
            </span>
          </div>

          <h1
            id="place-detail-title"
            className="mt-3 font-display text-[1.625rem] leading-8 font-extrabold tracking-tight text-blanco-cal-puro"
          >
            {localized.name}
          </h1>
          <div className="mt-3 h-1 w-14 rounded-full bg-terracota" aria-hidden="true" />

          {/* Carrusel deslizable de imágenes verificadas en la cabecera */}
          {galleryImages.length > 0 && (
            <div className="relative mt-4">
              <div
                ref={galleryRef}
                role="region"
                aria-label={t.placeDetail.photosGalleryLabel}
                className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
              >
                {galleryImages.map((img) => (
                  <figure
                    key={img.url}
                    className="w-full shrink-0 snap-center overflow-hidden rounded-2xl border-2 border-dorado/50 bg-azul-colonial-oscuro"
                  >
                    <div className="aspect-[16/10] w-full bg-azul-colonial-oscuro">
                      <ImageWithSkeleton
                        src={img.url}
                        alt={img.alt[lang]}
                        skeletonClassName="bg-azul-colonial-oscuro"
                      />
                    </div>
                    <figcaption className="px-3 py-1.5 text-[11px] leading-snug text-blanco-cal/90">
                      {t.placeDetail.photoCreditPrefix}{' '}
                      <a
                        href={img.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-dorado-brillo underline underline-offset-2"
                      >
                        {img.credit}
                      </a>{' '}
                      ({img.license})
                    </figcaption>
                  </figure>
                ))}
              </div>

              {galleryImages.length > 1 && (
                <div className="mt-2 hidden justify-end gap-1.5 md:flex">
                  <button
                    type="button"
                    onClick={() => scrollGallery(-1)}
                    title={t.onboarding.back}
                    aria-label={t.onboarding.back}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-azul-colonial-oscuro text-blanco-cal-puro"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollGallery(1)}
                    title={t.onboarding.next}
                    aria-label={t.onboarding.next}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-azul-colonial-oscuro text-blanco-cal-puro"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </header>

        <div className="space-y-4 px-4 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {status && <PlaceStatusBadge status={status} t={t} />}

            {priceText && (
              <span className="inline-flex items-center gap-1 rounded-full border border-borde-cal bg-blanco-cal-puro px-3 py-1 text-xs font-semibold text-texto">
                <Ticket
                  className="h-3.5 w-3.5 text-azul-colonial"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span>{priceText}</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1 rounded-full border border-dorado/60 bg-dorado-suave px-3 py-1 text-xs font-bold tabular-nums text-dorado-texto">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              <span>{t.placeCard.expLabel(place.exp)}</span>
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAudio}
                disabled={!ttsSupported}
                aria-pressed={ttsState === 'playing'}
                className={`flex min-h-12 flex-1 items-center justify-center gap-2.5 rounded-xl px-4 text-base font-bold transition-[transform,background-color] duration-150 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
                  ttsState === 'playing'
                    ? 'bg-azul-colonial text-blanco-cal-puro shadow-cta-azul hover:bg-azul-colonial-oscuro'
                    : 'bg-terracota text-blanco-cal-puro shadow-cta hover:bg-terracota-oscuro'
                }`}
              >
                {ttsState === 'playing' ? (
                  <Pause className="h-5 w-5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                ) : ttsState === 'paused' ? (
                  <Play className="h-5 w-5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                ) : (
                  <Volume2 className="h-5 w-5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                )}
                <span>{audioButtonLabel}</span>
              </button>

              {ttsState !== 'idle' && (
                <button
                  type="button"
                  onClick={handleStopAudio}
                  aria-label={t.placeDetail.stopStory}
                  className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro text-azul-colonial transition-colors duration-150 hover:bg-azul-colonial-suave"
                >
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                </button>
              )}
            </div>

            {!ttsSupported && (
              <p className="text-xs font-medium text-texto-secundario">
                {t.placeDetail.ttsUnavailable}
              </p>
            )}

            {ttsState !== 'idle' && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-semibold text-azul-colonial"
              >
                {ttsState === 'playing'
                  ? t.placeDetail.playingStatus
                  : t.placeDetail.pausedStatus}
              </p>
            )}
          </div>

          <section
            aria-labelledby="place-story-heading"
            className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card"
          >
            <div className="flex items-center gap-2">
              <BookOpen
                className="h-5 w-5 shrink-0 text-azul-colonial"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <h2
                id="place-story-heading"
                className="font-display text-lg font-bold text-texto"
              >
                {t.placeDetail.storyTitle}
              </h2>
            </div>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-texto">
              {localized.story}
            </p>
          </section>

          <section
            aria-labelledby="place-characters-heading"
            className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card"
          >
            <div className="flex items-center gap-2">
              <Users
                className="h-5 w-5 shrink-0 text-azul-colonial"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <h2
                id="place-characters-heading"
                className="font-display text-lg font-bold text-texto"
              >
                {t.placeDetail.charactersTitle}
              </h2>
            </div>

            <StaggerChipList className="mt-3 flex flex-wrap gap-2">
              {localized.characters.map((character) => (
                <StaggerChipItem key={character.name}>
                  <button
                    type="button"
                    onClick={() => setSelectedEntity(character)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-azul-colonial/25 bg-azul-colonial-suave px-3 py-1.5 text-left text-sm font-semibold text-azul-colonial transition-colors duration-150 hover:border-azul-colonial"
                  >
                    {character.image && (
                      <img
                        src={character.image.url}
                        alt=""
                        loading="lazy"
                        className="h-7 w-7 shrink-0 rounded-full border border-azul-colonial/30 bg-blanco-cal-calido object-cover"
                      />
                    )}
                    <span>{character.name}</span>
                  </button>
                </StaggerChipItem>
              ))}
            </StaggerChipList>
          </section>

          <section
            aria-labelledby="place-objects-heading"
            className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card"
          >
            <div className="flex items-center gap-2">
              <Eye
                className="h-5 w-5 shrink-0 text-terracota"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <h2
                id="place-objects-heading"
                className="font-display text-lg font-bold text-texto"
              >
                {t.placeDetail.objectsTitle}
              </h2>
            </div>

            <StaggerChipList className="mt-3 flex flex-wrap gap-2">
              {localized.objects.map((item) => (
                <StaggerChipItem key={item.name}>
                  <button
                    type="button"
                    onClick={() => setSelectedEntity(item)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-terracota/30 bg-terracota-suave px-3 py-1.5 text-left text-sm font-semibold text-terracota-oscuro transition-colors duration-150 hover:border-terracota"
                  >
                    {item.image && (
                      <img
                        src={item.image.url}
                        alt=""
                        loading="lazy"
                        className="h-7 w-7 shrink-0 rounded-full border border-terracota/30 bg-blanco-cal-calido object-cover"
                      />
                    )}
                    <span>{item.name}</span>
                  </button>
                </StaggerChipItem>
              ))}
            </StaggerChipList>
          </section>

          <section
            aria-labelledby="place-funfact-heading"
            className="rounded-[20px] border-2 border-dorado/75 bg-dorado-suave p-4"
          >
            <div className="flex items-center gap-2">
              <Lightbulb
                className="h-5 w-5 shrink-0 text-dorado-texto"
                strokeWidth={2.3}
                aria-hidden="true"
              />
              <h2
                id="place-funfact-heading"
                className="font-display text-base font-bold text-texto"
              >
                {t.placeDetail.funFactTitle}
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed font-medium text-texto">
              {localized.funFact}
            </p>
          </section>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={onOpenSources}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-azul-colonial underline decoration-azul-colonial/50 underline-offset-2 transition-colors duration-150 hover:bg-azul-colonial-suave"
            >
              <Info className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{t.placeDetail.sourcesLink}</span>
            </button>
          </div>
        </div>
      </article>

      {/* Tarjeta modal al tocar un personaje u objeto */}
      <AnimatePresence>
        {selectedEntity && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="entity-modal-title"
            className="absolute inset-0 z-40 flex items-end justify-center bg-azul-colonial-oscuro/60 p-3"
            onClick={() => setSelectedEntity(null)}
          >
            <SlideUpCard
              variant="sheet"
              className="w-full max-w-[366px] rounded-3xl border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-sheet"
            >
              <div onClick={(event) => event.stopPropagation()}>
                <div className="flex items-start justify-between gap-2">
                  <h3
                    id="entity-modal-title"
                    className="font-display text-lg leading-6 font-bold text-azul-colonial"
                  >
                    {selectedEntity.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedEntity(null)}
                    aria-label={t.placeDetail.closeEntityCard}
                    className="-mt-1.5 -mr-1.5 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-texto-secundario transition-colors duration-150 hover:bg-blanco-cal-calido hover:text-texto"
                  >
                    <X className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
                  </button>
                </div>

                {selectedEntity.image && (
                  <figure className="mt-3 overflow-hidden rounded-2xl border border-borde-cal bg-blanco-cal-calido">
                    <img
                      src={selectedEntity.image.url}
                      alt={selectedEntity.image.alt[lang]}
                      loading="lazy"
                      className="max-h-60 w-full bg-blanco-cal-calido object-cover"
                    />
                    <figcaption className="px-3 py-1.5 text-[11px] leading-snug text-texto-secundario">
                      {t.placeDetail.photoCreditPrefix}{' '}
                      <a
                        href={selectedEntity.image.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-azul-colonial underline underline-offset-2"
                      >
                        {selectedEntity.image.credit}
                      </a>{' '}
                      ({selectedEntity.image.license})
                    </figcaption>
                  </figure>
                )}

                <p className="mt-3 text-sm leading-relaxed text-texto">
                  {selectedEntity.description}
                </p>
              </div>
            </SlideUpCard>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
