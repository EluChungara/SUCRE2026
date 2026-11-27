import { Bell, Compass, Info, WifiOff } from 'lucide-react'
import type { I18nDictionary, Lang } from '../i18n/index.ts'

interface TopBarProps {
  lang: Lang
  onChangeLang: (lang: Lang) => void
  isSourcesOpen: boolean
  isOnline: boolean
  onToggleSources: () => void
  onOpenDailyFact: () => void
  t: I18nDictionary
}

export function TopBar({
  lang,
  onChangeLang,
  isSourcesOpen,
  isOnline,
  onToggleSources,
  onOpenDailyFact,
  t,
}: TopBarProps) {
  return (
    <header className="z-20 shrink-0 border-b-2 border-dorado/70 bg-azul-colonial text-blanco-cal-puro">
      <div className="flex items-center justify-between gap-1.5 px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-azul-colonial-oscuro text-dorado-brillo"
          >
            <Compass className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="truncate font-display text-base font-extrabold tracking-tight text-blanco-cal-puro">
            {t.appName}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDailyFact}
            aria-label={t.dailyFactButtonLabel}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-azul-colonial-oscuro text-dorado-brillo transition-colors duration-150 hover:bg-azul-colonial focus-visible:outline-dorado-brillo"
          >
            <Bell className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleSources}
            aria-label={t.infoButtonLabel}
            aria-pressed={isSourcesOpen}
            className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-dorado-brillo ${
              isSourcesOpen
                ? 'bg-dorado text-azul-colonial-oscuro'
                : 'bg-azul-colonial-oscuro text-blanco-cal hover:bg-azul-colonial'
            }`}
          >
            <Info className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
          </button>

          <div
            role="group"
            aria-label={t.languageSwitcherLabel}
            className="flex items-center gap-1 rounded-xl bg-azul-colonial-oscuro p-1"
          >
            <button
              type="button"
              onClick={() => onChangeLang('es')}
              aria-pressed={lang === 'es'}
              className={`min-h-11 min-w-11 rounded-lg px-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-dorado-brillo ${
                lang === 'es'
                  ? 'bg-dorado text-azul-colonial-oscuro'
                  : 'text-blanco-cal hover:bg-azul-colonial'
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              className={`min-h-11 min-w-11 rounded-lg px-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-dorado-brillo ${
                lang === 'en'
                  ? 'bg-dorado text-azul-colonial-oscuro'
                  : 'text-blanco-cal hover:bg-azul-colonial'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-center gap-1.5 bg-dorado px-3 py-1 text-xs font-bold text-azul-colonial-oscuro"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
          <span>{t.offlineBadge}</span>
        </div>
      )}
    </header>
  )
}
