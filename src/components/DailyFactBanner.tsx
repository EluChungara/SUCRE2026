import { MapPin, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import { getDailyFactText, type DailyFact } from '../lib/dailyFact.ts'
import {
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_TRANSITION,
} from '../lib/motion.ts'
import type { MascotStage } from '../lib/progress.ts'
import { DinoMascot } from './DinoMascot.tsx'

interface DailyFactBannerProps {
  fact: DailyFact
  lang: Lang
  t: I18nDictionary
  mascotStage: MascotStage
  onVisitPlace: (placeId: string) => void
  onDismiss: () => void
}

export function DailyFactBanner({
  fact,
  lang,
  t,
  mascotStage,
  onVisitPlace,
  onDismiss,
}: DailyFactBannerProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-fact-title"
      className="absolute inset-0 z-40 flex items-start justify-center bg-azul-colonial-oscuro/55 px-3 pt-3"
      onClick={onDismiss}
    >
      <motion.div
        onClick={(event) => event.stopPropagation()}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -32 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -24 }}
        transition={
          prefersReducedMotion
            ? REDUCED_MOTION_TRANSITION
            : { duration: MOTION_DURATION.card, ease: MOTION_EASE.enter }
        }
        className="w-full max-w-[366px] rounded-3xl border-2 border-dorado bg-blanco-cal-puro p-4 shadow-sheet"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-dorado/70 bg-dorado-suave">
              <DinoMascot stage={mascotStage} label="Lazari" size="sm" />
            </div>
            <div>
              <h2
                id="daily-fact-title"
                className="font-display text-lg leading-6 font-extrabold text-azul-colonial"
              >
                {t.dailyFact.title}
              </h2>
              <p className="text-[11px] font-semibold text-dorado-texto">
                {t.dailyFact.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.dailyFact.notNow}
            className="-mt-1.5 -mr-1.5 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-texto-secundario transition-colors duration-150 hover:bg-blanco-cal-calido hover:text-texto"
          >
            <X className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
          </button>
        </div>

        {fact.image && (
          <figure className="mt-3 overflow-hidden rounded-2xl border border-borde-cal bg-blanco-cal-calido">
            <img
              src={fact.image.url}
              alt={fact.image.alt[lang]}
              loading="lazy"
              className="h-36 w-full bg-blanco-cal-calido object-cover"
            />
            <figcaption className="px-3 py-1 text-[10px] text-texto-secundario">
              {t.placeDetail.photoCreditPrefix} {fact.image.credit} ({fact.image.license})
            </figcaption>
          </figure>
        )}

        <p className="mt-3 text-sm leading-relaxed font-medium text-texto">
          {getDailyFactText(fact, lang)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onDismiss}
            className="flex min-h-11 items-center justify-center rounded-xl border-2 border-borde-cal bg-blanco-cal px-3 text-sm font-semibold text-texto-secundario transition-colors duration-150 hover:border-azul-colonial hover:text-azul-colonial"
          >
            {t.dailyFact.notNow}
          </button>

          <button
            type="button"
            onClick={() => onVisitPlace(fact.placeId)}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-terracota px-3 text-sm font-bold text-blanco-cal-puro shadow-cta transition-[transform,background-color] duration-150 hover:bg-terracota-oscuro active:translate-y-0.5"
          >
            <MapPin className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
            <span>{t.dailyFact.visitPlace}</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
