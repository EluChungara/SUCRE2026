import { Sparkles, X } from 'lucide-react'
import { dinoGuides } from '../data/dinos.js'
import type { I18nDictionary, Lang } from '../i18n/index.js'
import type { BadgeId } from '../lib/progress.js'
import { DinoGuideIllustration } from './DinoGuideIllustration.tsx'
import { GlassModal } from './GlassModal.tsx'
import { CaptureGlow } from './motion/MotionPrimitives.tsx'

interface DinoRevealModalProps {
  badgeId: BadgeId
  lang: Lang
  t: I18nDictionary
  onClose: () => void
  onOpenPassport: () => void
}

export function DinoRevealModal({
  badgeId,
  lang,
  t,
  onClose,
  onOpenPassport,
}: DinoRevealModalProps) {
  const guide = dinoGuides.find((item) => item.unlockedByBadge === badgeId)
  if (!guide) {
    return null
  }

  const localized = guide.content[lang]
  const badgeTitle = t.passport.badges[badgeId].title

  return (
    <GlassModal ariaLabelledBy="dino-reveal-title" onClose={onClose}>
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-dorado-suave px-3 py-1 text-xs font-bold text-dorado-texto">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.onboarding.dinoRevealedBadge}</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.placeCard.close}
          className="-mt-1.5 -mr-1.5 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-texto-secundario hover:bg-blanco-cal-calido"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <CaptureGlow
        captured
        className="mt-3 flex flex-col items-center rounded-2xl border-2 border-dorado bg-blanco-cal p-4 text-center"
      >
        <DinoGuideIllustration id={guide.id} locked={false} label={localized.name} />
        <h2
          id="dino-reveal-title"
          className="mt-2 font-display text-xl font-extrabold text-azul-colonial"
        >
          {localized.name}
        </h2>
        <p className="text-xs font-semibold text-terracota-oscuro">{badgeTitle}</p>
        <p className="mt-2 text-sm leading-relaxed text-texto">
          {localized.scientificFact}
        </p>
      </CaptureGlow>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-xl border-2 border-borde-cal bg-blanco-cal px-3 text-sm font-semibold text-texto-secundario"
        >
          {t.dailyFact.notNow}
        </button>
        <button
          type="button"
          onClick={() => {
            onClose()
            onOpenPassport()
          }}
          className="min-h-11 rounded-xl bg-azul-colonial px-3 text-sm font-bold text-blanco-cal-puro shadow-cta-azul"
        >
          {t.proximity.viewPassport}
        </button>
      </div>
    </GlassModal>
  )
}
