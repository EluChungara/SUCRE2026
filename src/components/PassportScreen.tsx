import { useRef } from 'react'
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Lock,
  Sparkles,
  Ticket,
  Trophy,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { calOrckoSite, dinoGuides, lazariMascot } from '../data/dinos.ts'
import { places, type Place } from '../data/places.ts'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import {
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_TRANSITION,
} from '../lib/motion.ts'
import type { LazariColorId } from '../lib/profile.js'
import {
  getBadgeProgress,
  getLevelProgress,
  type BadgeId,
  type MascotStage,
  type ProgressState,
} from '../lib/progress.js'
import { DemoQrCode } from './DemoQrCode.tsx'
import { DinoFootprint } from './DinoFootprint.tsx'
import { DinoGuideIllustration } from './DinoGuideIllustration.tsx'
import { DinoMascot } from './DinoMascot.tsx'
import {
  CaptureGlow,
  ExpBadgeMotion,
  StaggerChipItem,
  StaggerChipList,
} from './motion/MotionPrimitives.tsx'

interface PassportScreenProps {
  progress: ProgressState
  lang: Lang
  t: I18nDictionary
  lazariColor?: LazariColorId
  explorerNickname?: string
  levelUpActive: boolean
  recentlyUnlockedBadges?: readonly BadgeId[]
  onLevelUpAnimationDone: () => void
  onSelectPlace: (place: Place) => void
}

const BADGE_ORDER: readonly BadgeId[] = [
  'primera-huella',
  'guardian-de-museos',
  'ruta-de-los-dinosaurios',
]

const EVOLUTION_STAGES: ReadonlyArray<{
  stage: MascotStage
  level: 1 | 2 | 3
  requiredExp: number
}> = [
  { stage: 'huevo', level: 1, requiredExp: 0 },
  { stage: 'cria', level: 2, requiredExp: 200 },
  { stage: 'titan', level: 3, requiredExp: 500 },
]

function getBadgeIcon(badgeId: BadgeId) {
  if (badgeId === 'guardian-de-museos') {
    return Landmark
  }
  if (badgeId === 'ruta-de-los-dinosaurios') {
    return Trophy
  }
  return Award
}

function formatCapturedDate(isoDate: string, lang: Lang): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat(lang === 'es' ? 'es-BO' : 'en-US', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function PassportScreen({
  progress,
  lang,
  t,
  lazariColor = 'azul',
  explorerNickname,
  levelUpActive,
  recentlyUnlockedBadges = [],
  onLevelUpAnimationDone,
  onSelectPlace,
}: PassportScreenProps) {
  const prefersReducedMotion = useReducedMotion()
  const evolutionRailRef = useRef<HTMLOListElement | null>(null)
  const levelInfo = getLevelProgress(progress.exp)

  const scrollEvolution = (direction: -1 | 1) => {
    evolutionRailRef.current?.scrollBy({
      left: direction * 196,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }
  const stageName = t.passport.mascotStages[levelInfo.stage]
  const stageSubtitle = lazariMascot.stages[levelInfo.stage][lang].subtitle
  const siteInfo = calOrckoSite.content[lang]
  const capturedMap = new Map(progress.captured.map((entry) => [entry.id, entry]))
  const unlockedBadges = new Set(progress.badges)
  const freshBadgeSet = new Set(recentlyUnlockedBadges)

  return (
    <section
      aria-labelledby="passport-title"
      className="h-full w-full overflow-y-auto bg-transparent px-4 pt-4 pb-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h1
          id="passport-title"
          className="font-display text-[1.375rem] leading-7 font-bold text-azul-colonial"
        >
          {t.passport.title}
        </h1>
        {explorerNickname && (
          <span className="rounded-full bg-azul-colonial-suave px-3 py-1 text-xs font-bold text-azul-colonial">
            {explorerNickname}
          </span>
        )}
      </div>

      <div className="mt-3 space-y-4">
        {/* Tarjeta de Mascota Lazari y Barra de EXP */}
        <div className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <div className="flex items-center gap-4">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-blanco-cal">
              <DinoMascot
                stage={levelInfo.stage}
                colorTheme={lazariColor}
                label={t.passport.mascotAlt(stageName)}
                levelUpActive={levelUpActive}
                onLevelUpComplete={onLevelUpAnimationDone}
              />
            </div>

            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center rounded-full bg-azul-colonial px-3 py-1 text-xs font-bold text-blanco-cal-puro">
                {t.passport.levelLabel(levelInfo.level)}
              </span>

              <h2 className="mt-1.5 font-display text-lg leading-6 font-bold text-texto">
                {stageName}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-texto-secundario">
                {stageSubtitle}
              </p>

              <ExpBadgeMotion
                triggerKey={progress.exp}
                className="mt-2 inline-flex"
              >
                <span className="inline-flex items-center gap-1 rounded-full border border-dorado/70 bg-dorado-suave px-3 py-1 text-xs font-bold tabular-nums text-dorado-texto">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
                  <span>{t.passport.expTotal(progress.exp)}</span>
                </span>
              </ExpBadgeMotion>
            </div>
          </div>

          <p className="mt-3 rounded-xl bg-blanco-cal px-3 py-2 text-xs leading-relaxed text-texto-secundario">
            {lazariMascot.bio[lang]}
          </p>

          <div className="mt-3">
            <div className="flex items-center justify-between text-xs font-semibold text-texto-secundario">
              <span>{t.passport.levelLabel(levelInfo.level)}</span>
              <span className="tabular-nums">
                {levelInfo.nextLevelExp !== null
                  ? t.passport.expToNextLevel(levelInfo.currentExp, levelInfo.nextLevelExp)
                  : t.passport.maxLevelReached}
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={levelInfo.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t.passport.expTotal(progress.exp)}
              className="mt-1.5 h-3.5 w-full overflow-hidden rounded-full border border-borde-cal bg-blanco-cal-calido"
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-terracota to-dorado"
                initial={false}
                animate={{ width: `${levelInfo.percent}%` }}
                transition={
                  prefersReducedMotion
                    ? REDUCED_MOTION_TRANSITION
                    : {
                        duration: MOTION_DURATION.expBounce,
                        ease: MOTION_EASE.enter,
                      }
                }
              />
            </div>
          </div>
        </div>

        {/* Tu camino de evolución (línea horizontal deslizable de Lazari) */}
        <div className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles
                className="h-5 w-5 shrink-0 text-dorado-texto"
                strokeWidth={2.3}
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold text-texto">
                {t.passport.evolutionPathTitle}
              </h2>
            </div>

            <div className="hidden items-center gap-1 md:flex">
              <button
                type="button"
                onClick={() => scrollEvolution(-1)}
                title={t.onboarding.back}
                aria-label={t.onboarding.back}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-borde-cal bg-blanco-cal text-azul-colonial hover:border-azul-colonial"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollEvolution(1)}
                title={t.onboarding.next}
                aria-label={t.onboarding.next}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-borde-cal bg-blanco-cal text-azul-colonial hover:border-azul-colonial"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <ol
            ref={evolutionRailRef}
            className="no-scrollbar mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
          >
            {EVOLUTION_STAGES.map(({ stage, level, requiredExp }) => {
              const isCurrent = levelInfo.level === level
              const isLocked = progress.exp < requiredExp
              const missingExp = Math.max(0, requiredExp - progress.exp)
              const label = t.passport.mascotStages[stage]

              return (
                <li
                  key={stage}
                  className={`relative flex w-44 shrink-0 snap-start flex-col items-center rounded-2xl border-2 p-3 text-center ${
                    isCurrent
                      ? 'border-dorado bg-dorado-suave/60 shadow-card'
                      : isLocked
                        ? 'border-borde-cal bg-blanco-cal-calido text-texto-secundario'
                        : 'border-exito/40 bg-exito-suave/50 text-texto'
                  }`}
                >
                  <div className="flex w-full items-center justify-between text-[11px] font-bold">
                    <span className="rounded-full bg-blanco-cal-puro px-2 py-0.5 text-azul-colonial">
                      {t.passport.levelLabel(level)}
                    </span>
                    <span className="tabular-nums text-texto-secundario">
                      {t.passport.evolutionRequiredExp(requiredExp)}
                    </span>
                  </div>

                  <div className="relative mt-2 flex h-20 w-20 items-center justify-center">
                    <div
                      className={
                        isLocked ? 'opacity-50 grayscale contrast-50 brightness-75' : ''
                      }
                    >
                      <DinoMascot
                        stage={stage}
                        colorTheme={lazariColor}
                        label={label}
                        size="md"
                      />
                    </div>
                    {isLocked && (
                      <span className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-blanco-cal-puro bg-azul-colonial text-blanco-cal-puro">
                        <Lock className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 font-display text-sm font-bold text-texto">
                    {label}
                  </p>

                  {isCurrent ? (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-azul-colonial px-2.5 py-0.5 text-[11px] font-bold text-blanco-cal-puro">
                      {t.passport.evolutionCurrent}
                    </span>
                  ) : isLocked ? (
                    <span className="mt-1.5 inline-flex items-center rounded-full bg-blanco-cal-puro px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-terracota-oscuro">
                      {t.passport.evolutionMissingExp(missingExp)}
                    </span>
                  ) : (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-exito-suave px-2.5 py-0.5 text-[11px] font-bold text-exito">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
                      <span>{t.passport.evolutionReached}</span>
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </div>

        {/* Guías de Cal Orck'o con silueta, barra de progreso y revelado con brillo */}
        <div
          id="dinos-cal-orcko-section"
          className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card"
        >
          <div className="flex items-center gap-2">
            <DinoFootprint className="h-5 w-5 shrink-0 text-azul-colonial" />
            <h2 className="font-display text-lg font-bold text-texto">
              {t.passport.dinoGuidesTitle}
            </h2>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-texto-secundario">
            {siteInfo.ichnologyNote}
          </p>

          <StaggerChipList className="mt-3 space-y-2.5">
            {dinoGuides.map((guide) => {
              const badgeProg = getBadgeProgress(progress, guide.unlockedByBadge)
              const isUnlocked = badgeProg.unlocked
              const isNewlyUnlocked = freshBadgeSet.has(guide.unlockedByBadge)
              const localizedGuide = guide.content[lang]
              const badgeTitle = t.passport.badges[guide.unlockedByBadge].title

              return (
                <StaggerChipItem key={guide.id}>
                  <CaptureGlow
                    captured={isNewlyUnlocked}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${
                      isUnlocked
                        ? 'border-azul-colonial/30 bg-azul-colonial-suave/55 text-texto'
                        : 'border-borde-cal bg-blanco-cal-calido text-texto-secundario'
                    }`}
                  >
                    <div
                      className={`relative flex h-16 w-20 shrink-0 items-center justify-center rounded-xl ${
                        isUnlocked ? 'bg-blanco-cal-puro' : 'bg-blanco-cal/70'
                      }`}
                    >
                      <DinoGuideIllustration
                        id={guide.id}
                        locked={!isUnlocked}
                        label={localizedGuide.name}
                      />
                      {!isUnlocked && (
                        <span className="absolute right-1 bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-azul-colonial text-blanco-cal-puro">
                          <Lock className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-bold">
                          {localizedGuide.name}
                        </p>
                        {isUnlocked ? (
                          <span className="shrink-0 rounded-full bg-exito-suave px-2 py-0.5 text-[10px] font-bold text-exito">
                            {t.passport.dinoGuideUnlocked}
                          </span>
                        ) : (
                          <span className="shrink-0 text-[11px] font-bold tabular-nums text-azul-colonial">
                            {badgeProg.current}/{badgeProg.target}
                          </span>
                        )}
                      </div>

                      {isUnlocked ? (
                        <p className="mt-1 text-xs leading-snug text-texto">
                          {localizedGuide.scientificFact}
                        </p>
                      ) : (
                        <>
                          <p className="mt-1 text-xs font-medium text-texto-secundario">
                            {t.passport.dinoGuideLockedHint(badgeTitle)}
                          </p>
                          <div
                            role="progressbar"
                            aria-valuenow={badgeProg.percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={badgeTitle}
                            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-borde-cal/70"
                          >
                            <motion.div
                              className="h-full rounded-full bg-terracota"
                              initial={false}
                              animate={{ width: `${badgeProg.percent}%` }}
                              transition={
                                prefersReducedMotion
                                  ? REDUCED_MOTION_TRANSITION
                                  : {
                                      duration: MOTION_DURATION.card,
                                      ease: MOTION_EASE.enter,
                                    }
                              }
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </CaptureGlow>
                </StaggerChipItem>
              )
            })}
          </StaggerChipList>

          <div className="mt-3 rounded-xl border border-borde-cal bg-blanco-cal px-3 py-2.5 text-xs leading-relaxed text-texto-secundario">
            <p className="font-semibold text-azul-colonial">
              {siteInfo.formation} · {siteInfo.age}
            </p>
            <p className="mt-0.5">{siteInfo.wallSummary}</p>
          </div>
        </div>

        {/* Grilla de los 5 lugares */}
        <div className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <div className="flex items-center gap-2">
            <DinoFootprint className="h-5 w-5 shrink-0 text-terracota" />
            <h2 className="font-display text-lg font-bold text-texto">
              {t.passport.placesGridTitle(progress.captured.length, places.length)}
            </h2>
          </div>

          {progress.captured.length === 0 && (
            <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-dorado/60 bg-dorado-suave/60 p-3">
              <DinoMascot stage={levelInfo.stage} label="Lazari" size="xs" />
              <p className="text-xs leading-snug font-medium text-texto">
                {t.passport.emptyCapturedHint}
              </p>
            </div>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {places.map((place) => {
              const entry = capturedMap.get(place.id)
              const isCaptured = entry !== undefined

              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => onSelectPlace(place)}
                  className={`flex min-h-28 flex-col justify-between rounded-2xl border-2 p-3 text-left transition-colors duration-150 ${
                    isCaptured
                      ? 'border-dorado bg-dorado-suave/45 text-texto hover:bg-dorado-suave/70'
                      : 'border-borde-cal bg-blanco-cal-calido text-texto-secundario hover:border-borde-interactivo'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        isCaptured
                          ? 'bg-exito text-blanco-cal-puro'
                          : 'bg-borde-cal text-texto-secundario'
                      }`}
                    >
                      {isCaptured ? (
                        <DinoFootprint className="h-4 w-4" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                      )}
                    </span>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        isCaptured
                          ? 'bg-dorado-suave text-dorado-texto'
                          : 'bg-blanco-cal-puro/80 text-texto-secundario'
                      }`}
                    >
                      +{place.exp}
                    </span>
                  </div>

                  <div className="mt-2">
                    <p className="font-display text-sm leading-tight font-bold">
                      {place.content[lang].name}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold">
                      {isCaptured
                        ? `${t.passport.capturedLabel} · ${formatCapturedDate(entry.capturedAt, lang)}`
                        : t.passport.pendingLabel}
                    </p>
                    {isCaptured && (
                      <span
                        className={`mt-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          entry.captureType === 'simulada'
                            ? 'bg-azul-colonial-suave text-azul-colonial'
                            : 'bg-exito-suave text-exito'
                        }`}
                      >
                        {entry.captureType === 'simulada'
                          ? t.passport.quizVisitBadge
                          : t.passport.realVisitBadge}
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Medallas */}
        <div className="rounded-[20px] border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <h2 className="font-display text-lg font-bold text-texto">
            {t.passport.badgesTitle}
          </h2>

          <ul className="mt-3 space-y-2.5">
            {BADGE_ORDER.map((badgeId) => {
              const isUnlocked = unlockedBadges.has(badgeId)
              const meta = t.passport.badges[badgeId]
              const Icon = getBadgeIcon(badgeId)

              return (
                <li
                  key={badgeId}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${
                    isUnlocked
                      ? 'border-dorado/80 bg-dorado-suave text-texto'
                      : 'border-borde-cal bg-blanco-cal-calido text-texto-secundario'
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isUnlocked
                        ? 'bg-azul-colonial text-dorado-brillo'
                        : 'bg-borde-cal/70 text-texto-secundario'
                    }`}
                  >
                    {isUnlocked ? (
                      <Icon className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
                    ) : (
                      <Lock className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-bold">{meta.title}</p>
                    <p className="text-xs font-medium">{meta.requirement}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-azul-colonial">
                      {meta.unlocks}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      isUnlocked
                        ? 'bg-exito-suave text-exito'
                        : 'bg-blanco-cal-puro text-texto-secundario'
                    }`}
                  >
                    {isUnlocked ? t.passport.badgeUnlocked : t.passport.badgeLocked}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Cupón de ejemplo desde nivel 2 */}
        {progress.level >= 2 ? (
          <div className="rounded-[20px] border-2 border-dashed border-dorado bg-blanco-cal-puro p-4 shadow-card">
            <div className="flex items-center gap-2">
              <Ticket
                className="h-5 w-5 shrink-0 text-terracota"
                strokeWidth={2.3}
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold text-azul-colonial">
                {t.passport.couponTitle}
              </h2>
            </div>

            <div className="mt-3 flex items-center gap-3.5">
              <DemoQrCode label={t.passport.couponQrLabel} />

              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="inline-block rounded-lg bg-azul-colonial-suave px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-azul-colonial">
                  {t.passport.couponCode}
                </span>
                <p className="text-sm leading-snug font-semibold text-texto">
                  {t.passport.couponDemoText}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-borde-cal bg-blanco-cal-calido px-4 py-3 text-xs leading-relaxed font-medium text-texto-secundario">
            {t.passport.couponLockedHint}
          </p>
        )}
      </div>
    </section>
  )
}
