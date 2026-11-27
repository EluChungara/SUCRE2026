import { useEffect, useMemo, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import { divIcon } from 'leaflet'
import { AnimatePresence } from 'motion/react'
import { MapContainer, Marker, TileLayer, ZoomControl, useMapEvents } from 'react-leaflet'
import { places, type Place } from '../data/places.ts'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import { filterPlaces, type PlaceFilter } from '../lib/placesFilter.ts'
import { getPlaceOpenStatus, type PlaceOpenStatus } from '../lib/schedule.ts'
import { MapFilters } from './MapFilters.tsx'
import { PlaceBottomCard } from './PlaceBottomCard.tsx'

const PLAZA_25_DE_MAYO: [number, number] = [-19.0476, -65.2596]
const INITIAL_ZOOM = 15

type MarkerTone = PlaceOpenStatus | 'neutral'

const MARKER_STYLES: Readonly<
  Record<MarkerTone, { bg: string; ring: string; symbolSvg: string }>
> = {
  open: {
    bg: '#1E6F43',
    ring: '#FFFFFF',
    symbolSvg:
      '<path d="M9.5 14.5 7 12l-1.1 1.1L9.5 16.7l7.6-7.6L16 8z" fill="#FFFFFF"/>',
  },
  closed: {
    bg: '#4A4640',
    ring: '#FFFFFF',
    symbolSvg:
      '<path d="M15.4 8.6 14.3 7.5 11.5 10.3 8.7 7.5 7.6 8.6l2.8 2.8-2.8 2.8 1.1 1.1 2.8-2.8 2.8 2.8 1.1-1.1-2.8-2.8z" fill="#FFFFFF"/>',
  },
  neutral: {
    bg: '#1F3A5F',
    ring: '#F2C94C',
    symbolSvg: '<circle cx="11.5" cy="11.5" r="3.2" fill="#FFFFFF"/>',
  },
}

function createPlaceMarkerIcon(status: PlaceOpenStatus | null, isSelected: boolean) {
  const tone: MarkerTone = status ?? 'neutral'
  const style = MARKER_STYLES[tone]
  const outerRing = isSelected
    ? 'box-shadow: 0 0 0 3px #1F3A5F, 0 6px 14px rgba(21, 41, 69, 0.38);'
    : 'box-shadow: 0 4px 10px rgba(21, 41, 69, 0.3);'

  return divIcon({
    className: 'sucre-marker-wrapper',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;cursor:pointer;">
      <span style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:${style.bg};border:3px solid ${style.ring};${outerRing}">
        <svg width="22" height="22" viewBox="0 0 23 23" aria-hidden="true">${style.symbolSvg}</svg>
      </span>
    </span>`,
  })
}

interface MapBackgroundClickProps {
  onClearSelection: () => void
}

function MapBackgroundClick({ onClearSelection }: MapBackgroundClickProps) {
  useMapEvents({
    click: () => {
      onClearSelection()
    },
  })
  return null
}

interface MapScreenProps {
  lang: Lang
  t: I18nDictionary
  onOpenPlaceDetail: (place: Place) => void
}

export function MapScreen({ lang, t, onOpenPlaceDetail }: MapScreenProps) {
  const [activeFilter, setActiveFilter] = useState<PlaceFilter>('all')
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)
  const [now, setNow] = useState<Date>(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 60_000)

    return () => window.clearInterval(timer)
  }, [])

  const filteredPlaces = useMemo(
    () => filterPlaces(places, activeFilter, now),
    [activeFilter, now],
  )

  const selectedPlace: Place | null = useMemo(
    () => filteredPlaces.find((place) => place.id === selectedPlaceId) ?? null,
    [filteredPlaces, selectedPlaceId],
  )

  return (
    <section
      aria-label={t.map.regionLabel}
      className="relative h-full w-full overflow-hidden bg-blanco-cal"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <div className="pointer-events-auto">
          <MapFilters
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
            t={t}
          />
        </div>

        {filteredPlaces.length === 0 && (
          <div className="px-3">
            <p
              role="status"
              className="pointer-events-auto rounded-xl border-2 border-borde-cal bg-blanco-cal-puro/95 px-3 py-2 text-xs font-semibold text-texto shadow-card"
            >
              {t.filters.emptyNotice}
            </p>
          </div>
        )}
      </div>

      <div className="sucre-map isolate relative z-0 h-full w-full">
        <MapContainer
          center={PLAZA_25_DE_MAYO}
          zoom={INITIAL_ZOOM}
          zoomControl={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ZoomControl position="topright" />
          <MapBackgroundClick onClearSelection={() => setSelectedPlaceId(null)} />

          {filteredPlaces.map((place) => {
            const status = getPlaceOpenStatus(place, now)
            const isSelected = selectedPlace?.id === place.id
            const placeName = place.content[lang].name
            const markerLabel = status ? `${placeName} — ${t.status[status]}` : placeName

            return (
              <Marker
                key={`${place.id}-${status ?? 'none'}-${isSelected ? 'selected' : 'idle'}`}
                position={[place.lat, place.lng]}
                title={markerLabel}
                alt={markerLabel}
                icon={createPlaceMarkerIcon(status, isSelected)}
                eventHandlers={{
                  click: () => setSelectedPlaceId(place.id),
                }}
              />
            )
          })}
        </MapContainer>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30">
        <AnimatePresence mode="wait">
          {selectedPlace && (
            <PlaceBottomCard
              key={selectedPlace.id}
              place={selectedPlace}
              status={getPlaceOpenStatus(selectedPlace, now)}
              lang={lang}
              t={t}
              onClose={() => setSelectedPlaceId(null)}
              onViewStory={onOpenPlaceDetail}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
