import { Compass } from 'lucide-react'
import type { I18nDictionary, Lang } from '../i18n/index.ts'

interface TopBarProps {
  lang: Lang
  onChangeLang: (lang: Lang) => void
  t: I18nDictionary
}

export function TopBar({ lang, onChangeLang, t }: TopBarProps) {
  return (
    <header className="z-20 flex shrink-0 items-center justify-between border-b-2 border-dorado/70 bg-azul-colonial px-4 py-2 text-blanco-cal-puro">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-azul-colonial-oscuro text-dorado-brillo"
        >
          <Compass className="h-5 w-5" strokeWidth={2.2} />
        </span>
        <span className="font-display text-xl font-extrabold tracking-tight text-blanco-cal-puro">
          {t.appName}
        </span>
      </div>

      <div
        role="group"
        aria-label={t.languageSwitcherLabel}
        className="flex items-center gap-1 rounded-xl bg-azul-colonial-oscuro p-1"
      >
        <button
          type="button"
          onClick={() => onChangeLang('es')}
          aria-pressed={lang === 'es'}
          className={`min-h-11 min-w-11 rounded-lg px-3 text-sm font-bold transition-colors duration-150 focus-visible:outline-dorado-brillo ${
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
          className={`min-h-11 min-w-11 rounded-lg px-3 text-sm font-bold transition-colors duration-150 focus-visible:outline-dorado-brillo ${
            lang === 'en'
              ? 'bg-dorado text-azul-colonial-oscuro'
              : 'text-blanco-cal hover:bg-azul-colonial'
          }`}
        >
          EN
        </button>
      </div>
    </header>
  )
}
