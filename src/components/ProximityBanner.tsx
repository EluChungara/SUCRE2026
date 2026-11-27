import { Award, Flag, Navigation, Sparkles, X } from 'lucide-react'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import type { ProximityMatch } from '../lib/geo.ts'
import { getMascotStage, type CaptureResult } from '../lib/progress.ts'
import { AnimatedDinoFootprint } from './DinoFootprint.tsx'
import { DinoMascot } from './DinoMascot.tsx'
import {
  CaptureGlow,
  ExpBadgeMotion,
  SlideUpCard,
} from './motion/MotionPrimitives.tsx'

interface ProximityBannerProps {
  match: ProximityMatch
  isSimulated?: boolean
  alreadyCaptured: boolean
  captureResult: CaptureResult | null
  lang: Lang
  t: I18nDictionary
  onCapture: () => void
  onDismiss: () => void
  onOpenPassport: () => void
}

export function ProximityBanner({
  match,
  isSimulated = false,
  alreadyCaptured,
  captureResult,
  lang,
  t,
  onCapture,
  onDismiss,
  onOpenPassport,
}: ProximityBannerProps) {
  const placeName = match.place.content[lang].name
  const justCaptured = captureResult !== null && !captureResult.alreadyCaptured
  const isCapturedState = justCaptured || alreadyCaptured

  return (
    <SlideUpCard variant="card" className="pointer-events-auto px-3 pb-3">
      <CaptureGlow
        captured={justCaptured}
        className="rounded-2xl border border-white/60 bg-white/55 p-3.5 shadow-[0_12px_32px_rgba(21,41,69,0.18)] backdrop-blur-xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <span
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                justCaptured
                  ? 'bg-dorado-suave text-terracota'
                  : 'bg-azul-colonial text-dorado-brillo'
              }`}
            >
              {justCaptured ? (
                <AnimatedDinoFootprint className="h-6 w-6 text-terracota" />
              ) : (
                <Navigation className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
              )}
            </span>

            <div>
              <p className="font-display text-sm leading-snug font-bold text-texto">
                {t.proximity.bannerTitle(match.distanceMeters, placeName)}
              </p>

              {justCaptured && captureResult && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-exito">
                    {t.proximity.capturedDone}
                  </span>
                  <ExpBadgeMotion
                    triggerKey={`${match.place.id}-${captureResult.nextState.exp}`}
                    className="inline-flex"
                  >
                    <span className="inline-flex items-center gap-1 rounded-full border border-dorado/70 bg-dorado-suave px-2.5 py-0.5 text-xs font-bold tabular-nums text-dorado-texto">
                      <Sparkles className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
                      <span>{t.placeCard.expLabel(captureResult.addedExp)}</span>
                    </span>
                  </ExpBadgeMotion>
                </div>
              )}

              {!justCaptured && !alreadyCaptured && isSimulated && (
                <p className="mt-1 text-xs font-medium text-azul-colonial">
                  {t.proximity.simulatedHint}
                </p>
              )}

              {!justCaptured && alreadyCaptured && (
                <p className="mt-1 text-xs font-medium text-texto-secundario">
                  {t.proximity.alreadyCaptured}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.proximity.dismiss}
            className="-mt-1.5 -mr-1.5 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-texto-secundario transition-colors duration-150 hover:bg-blanco-cal-calido hover:text-texto"
          >
            <X className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
          </button>
        </div>

        {justCaptured && captureResult?.leveledUp && (
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-dorado/70 bg-dorado-suave px-3 py-2">
            <DinoMascot
              stage={getMascotStage(captureResult.newLevel)}
              label={t.passport.mascotAlt(
                t.passport.mascotStages[getMascotStage(captureResult.newLevel)],
              )}
              levelUpActive
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-extrabold text-azul-colonial">
                {t.proximity.levelUpTitle(captureResult.newLevel)}
              </p>
              <p className="text-xs font-semibold text-dorado-texto">
                {t.passport.mascotStages[getMascotStage(captureResult.newLevel)]}
              </p>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center gap-2">
          {!isCapturedState ? (
            <button
              type="button"
              onClick={onCapture}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-terracota px-4 text-sm font-bold text-blanco-cal-puro shadow-cta transition-[transform,background-color] duration-150 hover:bg-terracota-oscuro active:translate-y-0.5"
            >
              <Flag className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
              <span>
                {isSimulated ? t.proximity.startQuizButton : t.proximity.captureButton}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenPassport}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-azul-colonial px-4 text-sm font-bold text-blanco-cal-puro shadow-cta-azul transition-colors duration-150 hover:bg-azul-colonial-oscuro"
            >
              <Award className="h-4 w-4 shrink-0 text-dorado-brillo" strokeWidth={2.3} aria-hidden="true" />
              <span>{t.proximity.viewPassport}</span>
            </button>
          )}
        </div>
      </CaptureGlow>
    </SlideUpCard>
  )
}
