import { useState } from 'react'
import { Award, Camera, ChevronLeft, ChevronRight, Map as MapIcon, Sparkles, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { I18nDictionary } from '../i18n/index.js'
import {
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_TRANSITION,
} from '../lib/motion.js'
import {
  LAZARI_COLOR_PALETTES,
  type ExplorerProfile,
  type LazariColorId,
} from '../lib/profile.js'
import { DinoMascot } from './DinoMascot.tsx'
import { GlassModal } from './GlassModal.tsx'

interface OnboardingModalProps {
  initialProfile: ExplorerProfile
  initialStep?: number
  t: I18nDictionary
  onComplete: (profile: ExplorerProfile) => void
  onClose?: () => void
}

const COLOR_OPTIONS: readonly LazariColorId[] = [
  'azul',
  'terracota',
  'dorado',
  'esmeralda',
]

export function OnboardingModal({
  initialProfile,
  initialStep = 0,
  t,
  onComplete,
  onClose,
}: OnboardingModalProps) {
  const prefersReducedMotion = useReducedMotion()
  const [step, setStep] = useState(initialStep)
  const [nickname, setNickname] = useState(initialProfile.nickname)
  const [lazariColor, setLazariColor] = useState<LazariColorId>(
    initialProfile.lazariColor,
  )

  const slides = [
    {
      Icon: MapIcon,
      title: t.onboarding.step1Title,
      body: t.onboarding.step1Body,
      stage: 'huevo' as const,
    },
    {
      Icon: Camera,
      title: t.onboarding.step2Title,
      body: t.onboarding.step2Body,
      stage: 'cria' as const,
    },
    {
      Icon: Award,
      title: t.onboarding.step3Title,
      body: t.onboarding.step3Body,
      stage: 'titan' as const,
    },
  ]

  const isProfileStep = step === 3

  const handleFinish = () => {
    onComplete({
      nickname: nickname.trim() || t.onboarding.defaultNickname,
      lazariColor,
      onboardingDone: true,
    })
  }

  return (
    <GlassModal ariaLabelledBy="onboarding-title" onClose={onClose}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-2 rounded-full transition-all duration-200 ${
                idx === step ? 'w-6 bg-terracota' : 'w-2 bg-borde-cal'
              }`}
            />
          ))}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t.onboarding.skip}
            className="-mr-1.5 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-texto-secundario hover:bg-blanco-cal-calido"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {!isProfileStep ? (
          <motion.div
            key={`slide-${step}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
            transition={
              prefersReducedMotion
                ? REDUCED_MOTION_TRANSITION
                : { duration: MOTION_DURATION.screen, ease: MOTION_EASE.enter }
            }
            className="mt-2 flex flex-col items-center text-center"
          >
            <div className="flex h-28 w-28 items-center justify-center rounded-3xl border-2 border-dorado/60 bg-blanco-cal">
              <DinoMascot
                stage={slides[step].stage}
                colorTheme={lazariColor}
                label="Lazari"
                size="lg"
              />
            </div>

            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-azul-colonial-suave px-3 py-1 text-xs font-bold text-azul-colonial">
              {(() => {
                const SlideIcon = slides[step].Icon
                return <SlideIcon className="h-3.5 w-3.5" aria-hidden="true" />
              })()}
              <span>{t.onboarding.stepCounter(step + 1, 3)}</span>
            </span>

            <h2
              id="onboarding-title"
              className="mt-2 font-display text-xl leading-7 font-extrabold text-azul-colonial"
            >
              {slides[step].title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-texto-secundario">
              {slides[step].body}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="slide-profile"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
            transition={
              prefersReducedMotion
                ? REDUCED_MOTION_TRANSITION
                : { duration: MOTION_DURATION.screen, ease: MOTION_EASE.enter }
            }
            className="mt-2 space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-dorado/70 bg-blanco-cal">
                <DinoMascot
                  stage="cria"
                  colorTheme={lazariColor}
                  label="Lazari"
                  size="sm"
                />
              </div>
              <div>
                <h2
                  id="onboarding-title"
                  className="font-display text-lg leading-6 font-extrabold text-azul-colonial"
                >
                  {t.onboarding.profileTitle}
                </h2>
                <p className="text-xs text-texto-secundario">
                  {t.onboarding.profilePrivacy}
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="explorer-nickname"
                className="block text-xs font-bold text-texto"
              >
                {t.onboarding.nicknameLabel}
              </label>
              <input
                id="explorer-nickname"
                type="text"
                maxLength={24}
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                placeholder={t.onboarding.nicknamePlaceholder}
                className="mt-1 min-h-11 w-full rounded-xl border-2 border-borde-interactivo bg-blanco-cal px-3 text-sm font-medium text-texto focus:border-azul-colonial"
              />
            </div>

            <div>
              <p className="text-xs font-bold text-texto">
                {t.onboarding.colorLabel}
              </p>
              <div className="mt-1.5 grid grid-cols-4 gap-2">
                {COLOR_OPTIONS.map((colorId) => {
                  const isSelected = lazariColor === colorId
                  return (
                    <button
                      key={colorId}
                      type="button"
                      onClick={() => setLazariColor(colorId)}
                      aria-pressed={isSelected}
                      className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1.5 text-[11px] font-bold ${
                        isSelected
                          ? 'border-azul-colonial bg-azul-colonial-suave text-azul-colonial'
                          : 'border-borde-cal bg-blanco-cal text-texto-secundario'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 rounded-full border border-blanco-cal-puro shadow-xs"
                        style={{
                          backgroundColor: LAZARI_COLOR_PALETTES[colorId].swatch,
                        }}
                      />
                      <span>{t.onboarding.colors[colorId]}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Botones sociales deshabilitados "Próximamente" */}
            <div className="space-y-1.5 border-t border-borde-cal pt-2.5">
              <p className="text-[11px] leading-snug font-semibold text-texto-secundario">
                {t.onboarding.syncComingSoonNote}
              </p>
              <button
                type="button"
                disabled
                className="flex min-h-11 w-full cursor-not-allowed items-center justify-between rounded-xl border border-borde-cal bg-blanco-cal-calido px-3 text-xs font-semibold text-texto-secundario opacity-75"
              >
                <span>{t.onboarding.continueGoogle}</span>
                <span className="rounded-full bg-blanco-cal-puro px-2 py-0.5 text-[10px] font-bold text-azul-colonial">
                  {t.onboarding.comingSoon}
                </span>
              </button>

              <button
                type="button"
                disabled
                className="flex min-h-11 w-full cursor-not-allowed items-center justify-between rounded-xl border border-borde-cal bg-blanco-cal-calido px-3 text-xs font-semibold text-texto-secundario opacity-75"
              >
                <span>{t.onboarding.continueFacebook}</span>
                <span className="rounded-full bg-blanco-cal-puro px-2 py-0.5 text-[10px] font-bold text-azul-colonial">
                  {t.onboarding.comingSoon}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 flex items-center justify-between gap-2">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl border-2 border-borde-cal bg-blanco-cal px-3 text-sm font-semibold text-texto-secundario"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{t.onboarding.back}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep(3)}
            className="min-h-11 rounded-xl px-3 text-xs font-semibold text-texto-secundario underline underline-offset-2"
          >
            {t.onboarding.skip}
          </button>
        )}

        {!isProfileStep ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(3, s + 1))}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-terracota px-5 text-sm font-bold text-blanco-cal-puro shadow-cta hover:bg-terracota-oscuro"
          >
            <span>{t.onboarding.next}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-terracota px-4 text-sm font-bold text-blanco-cal-puro shadow-cta hover:bg-terracota-oscuro"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{t.onboarding.startExploring}</span>
          </button>
        )}
      </div>
    </GlassModal>
  )
}
