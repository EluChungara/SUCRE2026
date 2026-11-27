import { useState } from 'react'
import {
  Award,
  Bell,
  BookOpen,
  Download,
  HelpCircle,
  Info,
  Map as MapIcon,
  Pencil,
  QrCode,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { I18nDictionary, Lang } from '../i18n/index.js'
import {
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_TRANSITION,
} from '../lib/motion.js'
import type { ExplorerProfile } from '../lib/profile.js'
import { getMascotStage, type ProgressState } from '../lib/progress.js'
import type { AppTab } from './BottomNav.tsx'
import { DinoFootprint } from './DinoFootprint.tsx'
import { DinoMascot } from './DinoMascot.tsx'

export interface SidebarNavContentProps {
  lang: Lang
  onChangeLang: (lang: Lang) => void
  t: I18nDictionary
  profile: ExplorerProfile
  progress: ProgressState
  activeTab: AppTab
  isSourcesOpen: boolean
  canInstall: boolean
  installed: boolean
  onSelectTab: (tab: AppTab) => void
  onOpenDinos: () => void
  onOpenDailyFact: () => void
  onOpenSources: () => void
  onOpenHowToPlay: () => void
  onOpenEditProfile: () => void
  onOpenSaveBackup: () => void
  onOpenRestoreBackup: () => void
  onInstallApp: () => Promise<'prompted' | 'unavailable'>
  onClose?: () => void
}

export function SidebarNavContent({
  lang,
  onChangeLang,
  t,
  profile,
  progress,
  activeTab,
  isSourcesOpen,
  installed,
  onSelectTab,
  onOpenDinos,
  onOpenDailyFact,
  onOpenSources,
  onOpenHowToPlay,
  onOpenEditProfile,
  onOpenSaveBackup,
  onOpenRestoreBackup,
  onInstallApp,
  onClose,
}: SidebarNavContentProps) {
  const [installHint, setInstallHint] = useState(false)
  const stage = getMascotStage(progress.level)
  const nickname = profile.nickname || t.onboarding.defaultNickname

  const handleInstallClick = async () => {
    const res = await onInstallApp()
    if (res === 'unavailable') {
      setInstallHint(true)
    }
  }

  const runAndClose = (fn: () => void) => {
    fn()
    onClose?.()
  }

  return (
    <div className="flex h-full flex-col bg-white/55 text-texto backdrop-blur-xl">
      {/* Perfil de explorador */}
      <div className="border-b border-white/45 bg-azul-colonial/88 p-4 text-blanco-cal-puro backdrop-blur-xl">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-dorado/80 bg-blanco-cal">
              <DinoMascot
                stage={stage}
                colorTheme={profile.lazariColor}
                label="Lazari"
                size="sm"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-extrabold">
                {nickname}
              </p>
              <p className="text-xs font-semibold text-dorado-brillo tabular-nums">
                {t.passport.levelLabel(progress.level)} · {t.passport.expTotal(progress.exp)}
              </p>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title={t.sidebar.closeMenu}
              aria-label={t.sidebar.closeMenu}
              className="-mt-1 -mr-1 flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-azul-colonial-oscuro text-blanco-cal-puro"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => runAndClose(onOpenEditProfile)}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-azul-colonial-oscuro px-3 text-xs font-bold text-blanco-cal transition-colors duration-150 hover:bg-azul-colonial-oscuro/80"
        >
          <Pencil className="h-3.5 w-3.5 text-dorado-brillo" aria-hidden="true" />
          <span>{t.sidebar.editProfile}</span>
        </button>
      </div>

      {/* Navegación principal */}
      <nav aria-label={t.sidebar.menuTitle} className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => runAndClose(() => onSelectTab('map'))}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                !isSourcesOpen && activeTab === 'map'
                  ? 'bg-azul-colonial-suave font-bold text-azul-colonial'
                  : 'text-texto hover:bg-blanco-cal'
              }`}
            >
              <MapIcon className="h-5 w-5 shrink-0 text-azul-colonial" aria-hidden="true" />
              <span>{t.tabs.map}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(() => onSelectTab('guide'))}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                !isSourcesOpen && activeTab === 'guide'
                  ? 'bg-azul-colonial-suave font-bold text-azul-colonial'
                  : 'text-texto hover:bg-blanco-cal'
              }`}
            >
              <BookOpen className="h-5 w-5 shrink-0 text-azul-colonial" aria-hidden="true" />
              <span>{t.guide.title}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(() => onSelectTab('passport'))}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                !isSourcesOpen && activeTab === 'passport'
                  ? 'bg-azul-colonial-suave font-bold text-azul-colonial'
                  : 'text-texto hover:bg-blanco-cal'
              }`}
            >
              <Award className="h-5 w-5 shrink-0 text-azul-colonial" aria-hidden="true" />
              <span>{t.tabs.passport}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(onOpenDinos)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-texto hover:bg-blanco-cal"
            >
              <DinoFootprint className="h-5 w-5 shrink-0 text-terracota" />
              <span>{t.sidebar.dinosCalOrcko}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(onOpenDailyFact)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-texto hover:bg-blanco-cal"
            >
              <Bell className="h-5 w-5 shrink-0 text-dorado-texto" aria-hidden="true" />
              <span>{t.sidebar.dailyFact}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(onOpenSources)}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                isSourcesOpen
                  ? 'bg-azul-colonial-suave font-bold text-azul-colonial'
                  : 'text-texto hover:bg-blanco-cal'
              }`}
            >
              <Info className="h-5 w-5 shrink-0 text-azul-colonial" aria-hidden="true" />
              <span>{t.infoButtonLabel}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(onOpenHowToPlay)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-texto hover:bg-white/70"
            >
              <HelpCircle className="h-5 w-5 shrink-0 text-azul-colonial" aria-hidden="true" />
              <span>{t.sidebar.howToPlay}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(onOpenHowToPlay)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-texto hover:bg-white/70"
            >
              <Sparkles className="h-5 w-5 shrink-0 text-dorado-texto" aria-hidden="true" />
              <span>{t.sidebar.seeWelcomeAgain}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(onOpenSaveBackup)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-texto hover:bg-white/70"
            >
              <QrCode className="h-5 w-5 shrink-0 text-azul-colonial" aria-hidden="true" />
              <span>{t.sidebar.saveProgress}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => runAndClose(onOpenRestoreBackup)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-texto hover:bg-white/70"
            >
              <RotateCcw className="h-5 w-5 shrink-0 text-terracota" aria-hidden="true" />
              <span>{t.sidebar.restoreProgress}</span>
            </button>
          </li>
        </ul>

        {/* Idioma e Instalar app */}
        <div className="mt-4 space-y-3 border-t border-borde-cal pt-3">
          <div className="flex items-center justify-between gap-2 px-2">
            <span className="text-xs font-bold text-texto-secundario">
              {t.sidebar.languageLabel}
            </span>
            <div className="flex gap-1 rounded-xl bg-blanco-cal-calido p-1">
              <button
                type="button"
                onClick={() => onChangeLang('es')}
                aria-pressed={lang === 'es'}
                className={`min-h-11 min-w-11 rounded-lg px-2.5 text-xs font-bold ${
                  lang === 'es'
                    ? 'bg-azul-colonial text-blanco-cal-puro'
                    : 'text-texto-secundario'
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                aria-pressed={lang === 'en'}
                className={`min-h-11 min-w-11 rounded-lg px-2.5 text-xs font-bold ${
                  lang === 'en'
                    ? 'bg-azul-colonial text-blanco-cal-puro'
                    : 'text-texto-secundario'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleInstallClick()}
            disabled={installed}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-terracota bg-terracota-suave px-3 text-sm font-bold text-terracota-oscuro hover:bg-terracota hover:text-blanco-cal-puro disabled:opacity-60"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{installed ? t.sidebar.installedApp : t.sidebar.installApp}</span>
          </button>

          {installHint && !installed && (
            <p className="rounded-xl bg-blanco-cal px-3 py-2 text-[11px] leading-snug text-texto-secundario">
              {t.sidebar.installManualHint}
            </p>
          )}
        </div>
      </nav>
    </div>
  )
}

interface SidebarDrawerProps extends SidebarNavContentProps {
  onClose: () => void
}

export function SidebarDrawer(props: SidebarDrawerProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={props.t.sidebar.menuTitle}
      onClick={props.onClose}
      className="fixed inset-0 z-50 flex bg-azul-colonial-oscuro/35 backdrop-blur-md"
    >
      <motion.aside
        onClick={(event) => event.stopPropagation()}
        initial={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
        animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
        transition={
          prefersReducedMotion
            ? REDUCED_MOTION_TRANSITION
            : { duration: MOTION_DURATION.card, ease: MOTION_EASE.enter }
        }
        className="h-full w-72 max-w-[85vw] border-r border-white/60 bg-white/55 shadow-[8px_0_32px_rgba(21,41,69,0.20)] backdrop-blur-xl"
      >
        <SidebarNavContent {...props} />
      </motion.aside>
    </div>
  )
}
