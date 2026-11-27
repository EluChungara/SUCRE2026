import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  BookOpen,
  Camera,
  MapPin,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { places, type Place } from '../data/places.ts'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import type { ProximityMatch } from '../lib/geo.ts'
import type { CaptureResult } from '../lib/progress.ts'
import {
  recognizePlaceCascade,
  resizeImageFileToCanvas,
  type RecognitionResult,
  type RecognitionSource,
} from '../lib/recognize.ts'
import { AnimatedDinoFootprint } from './DinoFootprint.tsx'
import {
  CaptureGlow,
  ExpBadgeMotion,
  SlideUpCard,
} from './motion/MotionPrimitives.tsx'

interface CaptureCameraProps {
  mode: 'capture' | 'identify'
  lang: Lang
  t: I18nDictionary
  proximityMatch?: ProximityMatch | null
  onClose: () => void
  onCapturePlace?: (place: Place) => CaptureResult
  onOpenPlaceDetail?: (place: Place) => void
  onIdentifySuccess?: (place: Place, source: RecognitionSource) => void
}

export function CaptureCamera({
  mode,
  lang,
  t,
  proximityMatch = null,
  onClose,
  onCapturePlace,
  onOpenPlaceDetail,
  onIdentifySuccess,
}: CaptureCameraProps) {
  const prefersReducedMotion = useReducedMotion()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const autoOpenTimerRef = useRef<number | null>(null)

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [result, setResult] = useState<RecognitionResult | null>(null)
  const [matchedPlace, setMatchedPlace] = useState<Place | null>(null)
  const [captureResult, setCaptureResult] = useState<CaptureResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (autoOpenTimerRef.current !== null) {
        window.clearTimeout(autoOpenTimerRef.current)
      }
    }
  }, [])

  const getSourceLabel = (source: RecognitionSource | null): string => {
    if (source === 'local') {
      return t.camera.sourceLocal
    }
    if (source === 'gemini') {
      return t.camera.sourceGemini
    }
    return t.camera.sourceNoAi
  }

  const finalizeMatch = (
    place: Place,
    recognition: RecognitionResult,
    source: RecognitionSource,
  ) => {
    setMatchedPlace(place)
    setResult({ ...recognition, placeId: place.id, source, confident: true })

    if (mode === 'identify') {
      onIdentifySuccess?.(place, source)
      return
    }

    if (onCapturePlace) {
      const res = onCapturePlace(place)
      setCaptureResult(res)
    }

    if (onOpenPlaceDetail) {
      autoOpenTimerRef.current = window.setTimeout(() => {
        onOpenPlaceDetail(place)
        onClose()
      }, 1500)
    }
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }

    if (autoOpenTimerRef.current !== null) {
      window.clearTimeout(autoOpenTimerRef.current)
      autoOpenTimerRef.current = null
    }

    setErrorMessage(null)
    setResult(null)
    setMatchedPlace(null)
    setCaptureResult(null)
    setIsScanning(true)

    try {
      const resized = await resizeImageFileToCanvas(file, 512)
      setPreviewUrl(resized.previewUrl)

      const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine
      const recognition = await recognizePlaceCascade({
        canvas: resized.canvas,
        imageBase64: resized.imageBase64,
        mimeType: resized.mimeType,
        isOnline,
      })

      setIsScanning(false)

      if (recognition.confident && recognition.placeId) {
        const found = places.find((place) => place.id === recognition.placeId)
        if (found) {
          finalizeMatch(found, recognition, recognition.source ?? 'gemini')
          return
        }
      }

      setResult(recognition)
    } catch {
      setIsScanning(false)
      setErrorMessage(t.camera.loadError)
    }
  }

  const handleProximityFallback = () => {
    if (!proximityMatch) {
      return
    }

    finalizeMatch(
      proximityMatch.place,
      {
        placeId: proximityMatch.place.id,
        confidence: 1,
        source: 'proximity',
        confident: true,
      },
      'proximity',
    )
  }

  const handleOpenDetailNow = () => {
    if (!matchedPlace || !onOpenPlaceDetail) {
      return
    }
    if (autoOpenTimerRef.current !== null) {
      window.clearTimeout(autoOpenTimerRef.current)
      autoOpenTimerRef.current = null
    }
    onOpenPlaceDetail(matchedPlace)
    onClose()
  }

  const isSuccessCapture =
    mode === 'capture' && matchedPlace !== null && captureResult !== null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="capture-camera-title"
      className="absolute inset-0 z-40 flex items-end justify-center bg-azul-colonial-oscuro/65 p-3"
    >
      <SlideUpCard variant="sheet" className="w-full max-w-[366px]">
        <CaptureGlow
          captured={isSuccessCapture && !captureResult.alreadyCaptured}
          className="rounded-3xl border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-sheet"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2
                id="capture-camera-title"
                className="font-display text-lg leading-6 font-bold text-azul-colonial"
              >
                {mode === 'identify' ? t.camera.identifyTitle : t.camera.captureTitle}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-texto-secundario">
                {mode === 'identify'
                  ? t.camera.identifySubtitle
                  : t.camera.captureSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.camera.close}
              className="-mt-1.5 -mr-1.5 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-texto-secundario transition-colors duration-150 hover:bg-blanco-cal-calido hover:text-texto"
            >
              <X className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
            </button>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={(event) => void handleFileChange(event)}
            className="sr-only"
          />

          {/* Vista previa con animación de escaneo */}
          {previewUrl ? (
            <div className="relative mt-3 overflow-hidden rounded-2xl border-2 border-borde-cal bg-blanco-cal-calido">
              <img
                src={previewUrl}
                alt={t.camera.previewAlt}
                className="h-48 w-full object-cover"
              />

              {isScanning && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-azul-colonial-oscuro/45">
                  {!prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      className="absolute inset-x-0 h-1 bg-dorado-brillo shadow-[0_0_16px_#F2C94C]"
                      initial={{ top: '8%' }}
                      animate={{ top: ['8%', '90%', '8%'] }}
                      transition={{
                        duration: 0.4,
                        repeat: Infinity,
                        repeatDelay: 0.35,
                        ease: 'easeInOut',
                      }}
                    />
                  )}
                  <span className="rounded-full bg-azul-colonial/95 px-3.5 py-1.5 text-xs font-bold text-blanco-cal-puro">
                    {t.camera.scanning}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-3 flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-azul-colonial/50 bg-blanco-cal px-4 py-5 text-center transition-colors duration-150 hover:border-azul-colonial hover:bg-azul-colonial-suave/50"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-azul-colonial text-dorado-brillo">
                <Camera className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span className="font-display text-sm font-bold text-azul-colonial">
                {t.camera.choosePhoto}
              </span>
              <span className="text-xs font-medium text-texto-secundario">
                {t.camera.privacyHint}
              </span>
            </button>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-error/30 bg-error-suave px-3 py-2 text-xs font-semibold text-error"
            >
              {errorMessage}
            </p>
          )}

          {/* Resultado confirmado */}
          {matchedPlace && result && !isScanning && (
            <div className="mt-3 rounded-2xl border-2 border-dorado/80 bg-dorado-suave/50 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  {mode === 'capture' && (
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blanco-cal-puro">
                      <AnimatedDinoFootprint className="h-6 w-6 text-terracota" />
                    </span>
                  )}
                  <div>
                    <p className="font-display text-base leading-tight font-bold text-texto">
                      {matchedPlace.content[lang].name}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-azul-colonial px-2.5 py-0.5 text-[11px] font-bold text-blanco-cal-puro">
                        {getSourceLabel(result.source)}
                      </span>
                      <span className="rounded-full border border-borde-cal bg-blanco-cal-puro px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-texto">
                        {Math.round(result.confidence * 100)}%
                      </span>

                      {captureResult && !captureResult.alreadyCaptured && (
                        <ExpBadgeMotion
                          triggerKey={`${matchedPlace.id}-${captureResult.nextState.exp}`}
                          className="inline-flex"
                        >
                          <span className="inline-flex items-center gap-1 rounded-full border border-dorado/70 bg-dorado-suave px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-dorado-texto">
                            <Sparkles className="h-3 w-3" strokeWidth={2.3} aria-hidden="true" />
                            <span>{t.placeCard.expLabel(captureResult.addedExp)}</span>
                          </span>
                        </ExpBadgeMotion>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {mode === 'capture' && onOpenPlaceDetail && (
                <button
                  type="button"
                  onClick={handleOpenDetailNow}
                  className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-azul-colonial px-4 text-sm font-bold text-blanco-cal-puro shadow-cta-azul transition-colors duration-150 hover:bg-azul-colonial-oscuro"
                >
                  <BookOpen className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span>{t.placeCard.viewStory}</span>
                </button>
              )}
            </div>
          )}

          {/* Resultado incierto (< 0.7) -> ofrecer captura por proximidad Sin IA */}
          {!matchedPlace && result && !result.confident && !isScanning && (
            <div className="mt-3 space-y-2.5 rounded-2xl border-2 border-borde-cal bg-blanco-cal p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-sm font-bold text-texto">
                  {t.camera.notSureTitle}
                </p>
                <span className="rounded-full bg-blanco-cal-calido px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-texto-secundario">
                  {Math.round(result.confidence * 100)}%
                </span>
              </div>

              <p className="text-xs leading-relaxed text-texto-secundario">
                {t.camera.notSureHint}
              </p>

              {mode === 'capture' && proximityMatch && (
                <button
                  type="button"
                  onClick={handleProximityFallback}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-terracota px-3 text-sm font-bold text-blanco-cal-puro shadow-cta transition-[transform,background-color] duration-150 hover:bg-terracota-oscuro active:translate-y-0.5"
                >
                  <MapPin className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                  <span>
                    {t.camera.captureByProximity(
                      proximityMatch.place.content[lang].name,
                      proximityMatch.distanceMeters,
                    )}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Botones inferiores */}
          <div className="mt-3 flex items-center gap-2">
            {previewUrl && !isScanning && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro px-3 text-sm font-semibold text-azul-colonial transition-colors duration-150 hover:bg-azul-colonial-suave"
              >
                <RefreshCw className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>{t.camera.retakePhoto}</span>
              </button>
            )}

            {!previewUrl && mode === 'capture' && proximityMatch && (
              <button
                type="button"
                onClick={handleProximityFallback}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro px-3 text-xs font-bold text-azul-colonial transition-colors duration-150 hover:bg-azul-colonial-suave"
              >
                <MapPin className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>
                  {t.camera.captureByProximity(
                    proximityMatch.place.content[lang].name,
                    proximityMatch.distanceMeters,
                  )}
                </span>
              </button>
            )}
          </div>
        </CaptureGlow>
      </SlideUpCard>
    </div>
  )
}
