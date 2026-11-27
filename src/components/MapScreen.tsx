import { useEffect, useMemo, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import { divIcon } from 'leaflet'
import { AnimatePresence } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet'
import { places, type Place } from '../data/places.ts'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import { useProximity, type ProximityMatch } from '../lib/geo.ts'
import { filterPlaces, type PlaceFilter } from '../lib/placesFilter.ts'
import {
  getLevelProgress,
  isPlaceCaptured,
  type CaptureResult,
  type CaptureType,
  type ProgressState,
} from '../lib/progress.ts'
import { getPlaceOpenStatus, type PlaceOpenStatus } from '../lib/schedule.ts'
import { CaptureCamera } from './CaptureCamera.tsx'
import { DinoMascot } from './DinoMascot.tsx'
import { MapFilters } from './MapFilters.tsx'
import { MapLegend } from './MapLegend.tsx'
import { PlaceBottomCard } from './PlaceBottomCard.tsx'
import { PlaceQuizModal } from './PlaceQuizModal.tsx'
import { ProximityBanner } from './ProximityBanner.tsx'

const PLAZA_25_DE_MAYO: [number, number] = [-19.0476, -65.2596]
const INITIAL_ZOOM = 15
const SIMULATED_ARRIVAL_METERS = 18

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

function createPlaceMarkerIcon(
  status: PlaceOpenStatus | null,
  isSelected: boolean,
  isCaptured: boolean,
) {
  const tone: MarkerTone = status ?? 'neutral'
  const style = MARKER_STYLES[tone]
  const ringColor = isCaptured ? '#F2C94C' : style.ring
  const outerRing = isSelected
    ? 'box-shadow: 0 0 0 3px #1F3A5F, 0 6px 14px rgba(21, 41, 69, 0.38);'
    : isCaptured
      ? 'box-shadow: 0 0 0 2px rgba(201, 162, 39, 0.55), 0 4px 10px rgba(21, 41, 69, 0.3);'
      : 'box-shadow: 0 4px 10px rgba(21, 41, 69, 0.3);'

  return divIcon({
    className: 'sucre-marker-wrapper',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;cursor:pointer;">
      <span style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:${style.bg};border:3px solid ${ringColor};${outerRing}">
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

function MapFocusController({ focusPlace }: { focusPlace: Place | null }) {
  const map = useMap()

  useEffect(() => {
    const container = map.getContainer()
    if (typeof ResizeObserver === 'undefined') {
      return
    }
    const observer = new ResizeObserver(() => {
      map.invalidateSize()
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [map])

  useEffect(() => {
    if (focusPlace) {
      map.setView([focusPlace.lat, focusPlace.lng], 16, { animate: true })
    }
  }, [focusPlace, map])

  return null
}

interface MapScreenProps {
  lang: Lang
  t: I18nDictionary
  progress: ProgressState
  focusedPlaceId?: string | null
  onConsumeFocusedPlace?: () => void
  onCapturePlace: (place: Place, captureType?: CaptureType) => CaptureResult
  onOpenPlaceDetail: (place: Place) => void
  onOpenPassport: () => void
}

export function MapScreen({
  lang,
  t,
  progress,
  focusedPlaceId = null,
  onConsumeFocusedPlace,
  onCapturePlace,
  onOpenPlaceDetail,
  onOpenPassport,
}: MapScreenProps) {
  const [activeFilter, setActiveFilter] = useState<PlaceFilter>('all')
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)
  const [simulatedMatch, setSimulatedMatch] = useState<ProximityMatch | null>(null)
  const [dismissedGpsPlaceId, setDismissedGpsPlaceId] = useState<string | null>(null)
  const [captureResult, setCaptureResult] = useState<CaptureResult | null>(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraProximity, setCameraProximity] = useState<ProximityMatch | null>(null)
  const [quizPlace, setQuizPlace] = useState<Place | null>(null)
  const [legendOpen, setLegendOpen] = useState(false)
  const [now, setNow] = useState<Date>(() => new Date())

  const gpsMatch = useProximity(places)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 60_000)

    return () => window.clearInterval(timer)
  }, [])

  const effectiveFilter: PlaceFilter = focusedPlaceId ? 'all' : activeFilter
  const effectiveSelectedId = focusedPlaceId ?? selectedPlaceId

  const filteredPlaces = useMemo(
    () => filterPlaces(places, effectiveFilter, now),
    [effectiveFilter, now],
  )

  const selectedPlace: Place | null = useMemo(
    () => filteredPlaces.find((place) => place.id === effectiveSelectedId) ?? null,
    [filteredPlaces, effectiveSelectedId],
  )

  const clearSelection = () => {
    setSelectedPlaceId(null)
    onConsumeFocusedPlace?.()
  }

  const activeProximityMatch: ProximityMatch | null =
    simulatedMatch ??
    (gpsMatch && gpsMatch.place.id !== dismissedGpsPlaceId ? gpsMatch : null)

  const handleSimulateArrival = (place: Place) => {
    setCaptureResult(null)
    setSelectedPlaceId(null)
    setSimulatedMatch({
      place,
      distanceMeters: SIMULATED_ARRIVAL_METERS,
    })
  }

  const handleDismissProximity = () => {
    if (simulatedMatch) {
      setSimulatedMatch(null)
    } else if (gpsMatch) {
      setDismissedGpsPlaceId(gpsMatch.place.id)
    }
    setCaptureResult(null)
  }

  const isSimulatedActive = simulatedMatch !== null

  const handleCaptureActiveMatch = () => {
    if (!activeProximityMatch) {
      return
    }
    if (isSimulatedActive) {
      setQuizPlace(activeProximityMatch.place)
      return
    }
    // Proximidad GPS real (< 60 m): otorga EXP directamente
    const res = onCapturePlace(activeProximityMatch.place, 'real')
    setCaptureResult(res)
  }

  const handleOpenCameraFromCard = (place: Place) => {
    const matched =
      gpsMatch && gpsMatch.place.id === place.id ? gpsMatch : null
    setCameraProximity(matched)
    setCameraOpen(true)
  }

  const levelInfo = getLevelProgress(progress.exp)
  const missingExp =
    levelInfo.nextLevelExp !== null
      ? Math.max(0, levelInfo.nextLevelExp - progress.exp)
      : 0

  return (
    <section
      aria-label={t.map.regionLabel}
      className="relative h-full w-full overflow-hidden bg-blanco-cal"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <div className="pointer-events-auto">
          <MapFilters
            activeFilter={effectiveFilter}
            onSelectFilter={(next) => {
              onConsumeFocusedPlace?.()
              setActiveFilter(next)
            }}
            t={t}
          />
        </div>

        <div className="flex flex-wrap items-start gap-2 px-3">
          <button
            type="button"
            onClick={onOpenPassport}
            title={
              levelInfo.nextLevelExp !== null
                ? t.passport.nextEvolutionChip(missingExp)
                : t.passport.maxEvolutionChip
            }
            className="pointer-events-auto inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/60 bg-white/55 px-3.5 text-xs font-bold tabular-nums text-azul-colonial shadow-[0_6px_18px_rgba(21,41,69,0.12)] backdrop-blur-xl transition-colors duration-150 hover:bg-white/75"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-dorado-texto" strokeWidth={2.4} aria-hidden="true" />
            <span>
              {levelInfo.nextLevelExp !== null
                ? t.passport.nextEvolutionChip(missingExp)
                : t.passport.maxEvolutionChip}
            </span>
          </button>

          <MapLegend
            open={legendOpen}
            onToggle={() => setLegendOpen((prev) => !prev)}
            t={t}
          />
        </div>

        {filteredPlaces.length === 0 && (
          <div className="mt-2 px-3">
            <div
              role="status"
              className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border-2 border-borde-cal bg-blanco-cal-puro/95 p-3 shadow-card"
            >
              <DinoMascot stage={levelInfo.stage} label="Lazari" size="xs" />
              <p className="min-w-0 flex-1 text-xs font-semibold text-texto">
                {t.filters.emptyNotice}
              </p>
              <button
                type="button"
                onClick={() => {
                  onConsumeFocusedPlace?.()
                  setActiveFilter('all')
                }}
                className="min-h-11 shrink-0 rounded-xl bg-azul-colonial px-3 text-xs font-bold text-blanco-cal-puro"
              >
                {t.filters.showAllButton}
              </button>
            </div>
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
          <MapFocusController focusPlace={selectedPlace} />
          <MapBackgroundClick onClearSelection={clearSelection} />

          {filteredPlaces.map((place) => {
            const status = getPlaceOpenStatus(place, now)
            const isSelected = selectedPlace?.id === place.id
            const isCaptured = isPlaceCaptured(progress, place.id)
            const placeName = place.content[lang].name
            const markerLabel = status ? `${placeName} — ${t.status[status]}` : placeName

            return (
              <Marker
                key={`${place.id}-${status ?? 'none'}-${isSelected ? 'selected' : 'idle'}-${isCaptured ? 'cap' : 'new'}`}
                position={[place.lat, place.lng]}
                title={markerLabel}
                alt={markerLabel}
                icon={createPlaceMarkerIcon(status, isSelected, isCaptured)}
                eventHandlers={{
                  click: () => {
                    onConsumeFocusedPlace?.()
                    setSimulatedMatch(null)
                    setCaptureResult(null)
                    setSelectedPlaceId(place.id)
                  },
                }}
              />
            )
          })}
        </MapContainer>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30">
        <AnimatePresence mode="wait">
          {activeProximityMatch && (
            <ProximityBanner
              key={`prox-${activeProximityMatch.place.id}-${isSimulatedActive ? 'sim' : 'gps'}`}
              match={activeProximityMatch}
              isSimulated={isSimulatedActive}
              alreadyCaptured={isPlaceCaptured(
                progress,
                activeProximityMatch.place.id,
              )}
              captureResult={captureResult}
              lang={lang}
              t={t}
              onCapture={handleCaptureActiveMatch}
              onDismiss={handleDismissProximity}
              onOpenPassport={onOpenPassport}
            />
          )}

          {!activeProximityMatch && selectedPlace && (
            <PlaceBottomCard
              key={selectedPlace.id}
              place={selectedPlace}
              status={getPlaceOpenStatus(selectedPlace, now)}
              captured={isPlaceCaptured(progress, selectedPlace.id)}
              lang={lang}
              t={t}
              onClose={clearSelection}
              onViewStory={onOpenPlaceDetail}
              onOpenCameraCapture={handleOpenCameraFromCard}
              onSimulateArrival={handleSimulateArrival}
            />
          )}
        </AnimatePresence>
      </div>

      {cameraOpen && (
        <CaptureCamera
          mode="capture"
          lang={lang}
          t={t}
          proximityMatch={cameraProximity ?? gpsMatch}
          onClose={() => {
            setCameraOpen(false)
            setCameraProximity(null)
          }}
          onCapturePlace={(place) => {
            const res = onCapturePlace(place, 'real')
            setCaptureResult(res)
            return res
          }}
          onOpenPlaceDetail={onOpenPlaceDetail}
        />
      )}

      <AnimatePresence>
        {quizPlace && (
          <PlaceQuizModal
            key={`quiz-${quizPlace.id}-${lang}`}
            place={quizPlace}
            lang={lang}
            t={t}
            onPass={(place) => {
              const res = onCapturePlace(place, 'simulada')
              setCaptureResult(res)
              return res
            }}
            onReadPlace={onOpenPlaceDetail}
            onOpenPassport={onOpenPassport}
            onClose={() => setQuizPlace(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
