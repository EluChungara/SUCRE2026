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
            className={`min-h-11 shrink-0 rounded-full border-2 px-4 text-sm font-semibold shadow-card transition-colors duration-150 ${
              isActive
                ? 'border-azul-colonial bg-azul-colonial text-blanco-cal-puro'
                : 'border-borde-cal bg-blanco-cal-puro/95 text-texto hover:border-azul-colonial'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
