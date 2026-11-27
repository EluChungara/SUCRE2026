import { BookOpen, Camera, CheckCircle2, Navigation, Sparkles, Ticket, X } from 'lucide-react'
import type { Place } from '../data/places.ts'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import type { PlaceOpenStatus } from '../lib/schedule.ts'
import { PlaceStatusBadge } from './PlaceStatusBadge.tsx'
import { SlideUpCard } from './motion/MotionPrimitives.tsx'

interface PlaceBottomCardProps {
  place: Place
  status: PlaceOpenStatus | null
  captured: boolean
  lang: Lang
  t: I18nDictionary
  onClose: () => void
  onViewStory: (place: Place) => void
  onOpenCameraCapture: (place: Place) => void
  onSimulateArrival: (place: Place) => void
}

export function PlaceBottomCard({
  place,
  status,
  captured,
  lang,
  t,
  onClose,
  onViewStory,
  onOpenCameraCapture,
  onSimulateArrival,
}: PlaceBottomCardProps) {
  const localized = place.content[lang]

  const priceText = !place.paid
    ? t.placeCard.freePrice
    : place.priceBs !== undefined
      ? t.placeCard.priceBs(place.priceBs)
      : null

  return (
    <SlideUpCard
      variant="sheet"
      className="pointer-events-auto z-30 rounded-t-3xl border border-b-0 border-white/60 bg-white/55 px-4 pt-3 pb-4 shadow-[0_-10px_32px_rgba(21,41,69,0.18)] backdrop-blur-xl"
    >
      <div className="mx-auto mb-2.5 h-1.5 w-12 rounded-full bg-borde-cal" aria-hidden="true" />

      <div className="flex items-start justify-between gap-2">
        <h2 className="font-display text-lg leading-6 font-bold text-texto">
          {localized.name}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.placeCard.close}
          className="-mt-1.5 -mr-1.5 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-texto-secundario transition-colors duration-150 hover:bg-blanco-cal-calido hover:text-texto"
        >
          <X className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {status && <PlaceStatusBadge status={status} t={t} />}

        {priceText && (
          <span className="inline-flex items-center gap-1 rounded-full border border-borde-cal bg-blanco-cal px-3 py-1 text-xs font-semibold text-texto">
            <Ticket className="h-3.5 w-3.5 text-azul-colonial" strokeWidth={2.2} aria-hidden="true" />
            <span>{priceText}</span>
          </span>
        )}

        <span className="inline-flex items-center gap-1 rounded-full border border-dorado/60 bg-dorado-suave px-3 py-1 text-xs font-bold tabular-nums text-dorado-texto">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
          <span>{t.placeCard.expLabel(place.exp)}</span>
        </span>

        {captured && (
          <span className="inline-flex items-center gap-1 rounded-full border border-exito/40 bg-exito-suave px-3 py-1 text-xs font-bold text-exito">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
            <span>{t.placeCard.capturedBadge}</span>
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onViewStory(place)}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro px-3 text-sm font-semibold text-azul-colonial transition-colors duration-150 hover:bg-azul-colonial-suave"
        >
          <BookOpen className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{t.placeCard.viewStory}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenCameraCapture(place)}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-terracota px-3 text-sm font-semibold text-blanco-cal-puro shadow-cta transition-[transform,background-color] duration-150 hover:bg-terracota-oscuro active:translate-y-0.5"
        >
          <Camera className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{t.placeCard.capture}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSimulateArrival(place)}
        className="mt-2 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-borde-cal bg-blanco-cal px-3 text-xs font-semibold text-texto-secundario transition-colors duration-150 hover:border-azul-colonial hover:text-azul-colonial"
      >
        <Navigation className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
        <span>{t.placeCard.simulateArrival}</span>
      </button>
    </SlideUpCard>
  )
}
