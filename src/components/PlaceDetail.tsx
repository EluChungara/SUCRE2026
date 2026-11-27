import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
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
} from 'lucide-react'
import type { Place } from '../data/places.ts'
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
import { PlaceStatusBadge } from './PlaceStatusBadge.tsx'
import {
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
  const [now, setNow] = useState<Date>(() => new Date())
  const ttsSupported = isTtsSupported()

  const localized = place.content[lang]
  const status = getPlaceOpenStatus(place, now)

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
              <StaggerChipItem
                key={character}
                className="rounded-full border border-azul-colonial/20 bg-azul-colonial-suave px-3.5 py-1.5 text-sm font-semibold text-azul-colonial"
              >
                {character}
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
              <StaggerChipItem
                key={item}
                className="rounded-full border border-terracota/25 bg-terracota-suave px-3.5 py-1.5 text-sm font-semibold text-terracota-oscuro"
              >
                {item}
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
  )
}
