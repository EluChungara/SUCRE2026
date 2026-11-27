import { Award, BookOpen, Map } from 'lucide-react'
import type { I18nDictionary } from '../i18n/index.ts'

export type AppTab = 'map' | 'guide' | 'passport'

interface BottomNavProps {
  activeTab: AppTab
  onSelectTab: (tab: AppTab) => void
  t: I18nDictionary
}

export function BottomNav({ activeTab, onSelectTab, t }: BottomNavProps) {
  const items: ReadonlyArray<{
    id: AppTab
    label: string
    Icon: typeof Map
  }> = [
    { id: 'map', label: t.tabs.map, Icon: Map },
    { id: 'guide', label: t.tabs.guide, Icon: BookOpen },
    { id: 'passport', label: t.tabs.passport, Icon: Award },
  ]

  return (
    <nav
      aria-label={t.tabs.navLabel}
      className="z-20 shrink-0 border-t border-white/60 bg-white/55 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(31,58,95,0.10)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-3 gap-2">
        {items.map(({ id, label, Icon }) => {
          const isActive = activeTab === id
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-12 w-full flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-xs transition-colors duration-150 ${
                  isActive
                    ? 'bg-azul-colonial-suave font-bold text-azul-colonial'
                    : 'font-semibold text-texto-secundario hover:bg-blanco-cal-calido'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2.1} aria-hidden="true" />
                <span>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
