import type { I18nDictionary } from '../i18n/index.ts'
import type { PlaceFilter } from '../lib/placesFilter.ts'

interface MapFiltersProps {
  activeFilter: PlaceFilter
  onSelectFilter: (filter: PlaceFilter) => void
  t: I18nDictionary
}

export function MapFilters({ activeFilter, onSelectFilter, t }: MapFiltersProps) {
  const options: ReadonlyArray<{ id: PlaceFilter; label: string }> = [
    { id: 'all', label: t.filters.all },
    { id: 'open', label: t.filters.openNow },
    { id: 'free', label: t.filters.free },
    { id: 'museums', label: t.filters.museums },
  ]

  return (
    <div
      role="group"
      aria-label={t.filters.groupLabel}
      className="no-scrollbar flex gap-2 overflow-x-auto px-3 py-2.5"
    >
      {options.map(({ id, label }) => {
        const isActive = activeFilter === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectFilter(id)}
            aria-pressed={isActive}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold shadow-[0_6px_18px_rgba(21,41,69,0.12)] backdrop-blur-xl transition-colors duration-150 ${
              isActive
                ? 'border-white/50 bg-azul-colonial/90 text-blanco-cal-puro'
                : 'border-white/60 bg-white/55 text-azul-colonial hover:bg-white/75'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
