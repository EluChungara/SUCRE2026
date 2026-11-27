import { useEffect, useRef, useState, type FormEvent } from 'react'
import { BookOpen, Camera, Map as MapIcon, Send, Sparkles, Ticket, WifiOff } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { places, type Place } from '../data/places.ts'
import type { I18nDictionary, Lang } from '../i18n/index.ts'
import {
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_TRANSITION,
} from '../lib/motion.ts'
import type { LazariColorId } from '../lib/profile.js'
import type { MascotStage } from '../lib/progress.js'
import { getPlaceOpenStatus } from '../lib/schedule.ts'
import { useOnlineStatus } from '../lib/useOnlineStatus.ts'
import { CaptureCamera } from './CaptureCamera.tsx'
import { DinoMascot } from './DinoMascot.tsx'
import { PlaceStatusBadge } from './PlaceStatusBadge.tsx'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  placeIds?: string[]
}

interface GuideScreenProps {
  lang: Lang
  t: I18nDictionary
  mascotStage: MascotStage
  lazariColor?: LazariColorId
  onOpenPlaceDetail: (place: Place) => void
  onGoToMap: () => void
}

export function GuideScreen({
  lang,
  t,
  mascotStage,
  lazariColor = 'azul',
  onOpenPlaceDetail,
  onGoToMap,
}: GuideScreenProps) {
  const isOnline = useOnlineStatus()
  const prefersReducedMotion = useReducedMotion()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [now] = useState<Date>(() => new Date())
  const bottomRef = useRef<HTMLDivElement | null>(null)

  const placeMap = new Map(places.map((place) => [place.id, place]))
  const stageName = t.passport.mascotStages[mascotStage]

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }, [messages, isTyping, prefersReducedMotion])

  const sendQuestion = async (rawQuestion: string, placeId?: string) => {
    const trimmed = rawQuestion.trim()
    if (!trimmed || isTyping || !isOnline) {
      return
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    }

    setMessages((prev) => [...prev, userMsg])
    setInputValue('')
    setIsTyping(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: trimmed,
          lang,
          ...(placeId ? { placeId } : {}),
        }),
      })

      const data = (await response.json()) as {
        answer?: string
        placeIds?: string[]
        error?: string
      }

      if (!response.ok || typeof data.answer !== 'string') {
        const errorText =
          typeof data.error === 'string' && data.error.trim().length > 0
            ? data.error
            : t.guide.errorFallback

        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-err-${Date.now()}`,
            role: 'assistant',
            text: errorText,
          },
        ])
        return
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: data.answer!,
          placeIds: Array.isArray(data.placeIds) ? data.placeIds : [],
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-net-${Date.now()}`,
          role: 'assistant',
          text: t.guide.errorFallback,
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendQuestion(inputValue)
  }

  return (
    <section
      aria-labelledby="guide-screen-title"
      className="flex h-full w-full flex-col bg-blanco-cal"
    >
      {/* Cabecera con avatar de Lazari */}
      <div className="flex shrink-0 items-center gap-3 border-b-2 border-borde-cal bg-blanco-cal-puro px-4 py-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-dorado/70 bg-blanco-cal">
          <DinoMascot
            stage={mascotStage}
            colorTheme={lazariColor}
            label={t.passport.mascotAlt(stageName)}
            size="sm"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h1
            id="guide-screen-title"
            className="font-display text-lg leading-6 font-bold text-azul-colonial"
          >
            {t.guide.title}
          </h1>
          <p className="text-xs font-medium text-texto-secundario">
            {t.guide.subtitle}
          </p>
        </div>
      </div>

      {/* Aviso offline cuando navigator.onLine es false */}
      {!isOnline && (
        <div
          role="alert"
          className="mx-3 mt-3 shrink-0 rounded-2xl border-2 border-dorado/80 bg-dorado-suave p-3.5 text-texto shadow-card"
        >
          <div className="flex items-start gap-2.5">
            <WifiOff
              className="mt-0.5 h-5 w-5 shrink-0 text-alerta"
              strokeWidth={2.3}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-snug font-semibold text-texto">
                {t.guide.offlineNotice}
              </p>
              <button
                type="button"
                onClick={onGoToMap}
                className="mt-2.5 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-azul-colonial px-3.5 text-xs font-bold text-blanco-cal-puro transition-colors duration-150 hover:bg-azul-colonial-oscuro"
              >
                <MapIcon className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>{t.guide.goToMap}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Historial de chat */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {/* Mensaje inicial de bienvenida de Lazari */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? REDUCED_MOTION_TRANSITION
              : { duration: MOTION_DURATION.screen, ease: MOTION_EASE.enter }
          }
          className="flex items-start gap-2"
        >
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-borde-cal bg-blanco-cal-puro">
            <DinoMascot
              stage={mascotStage}
              colorTheme={lazariColor}
              label="Lazari"
              size="xs"
            />
          </div>
          <div className="max-w-[82%] rounded-2xl rounded-tl-sm border-2 border-borde-cal bg-blanco-cal-puro px-3.5 py-2.5 text-sm leading-relaxed text-texto shadow-card">
            {t.guide.welcomeMessage}
          </div>
        </motion.div>

        {messages.map((message) => {
          const citedPlaces = (message.placeIds ?? [])
            .map((id) => placeMap.get(id))
            .filter((place): place is Place => place !== undefined)

          if (message.role === 'user') {
            return (
              <motion.div
                key={message.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  prefersReducedMotion
                    ? REDUCED_MOTION_TRANSITION
                    : { duration: MOTION_DURATION.screen, ease: MOTION_EASE.enter }
                }
                className="flex justify-end"
              >
                <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-azul-colonial px-3.5 py-2.5 text-sm leading-relaxed font-medium text-blanco-cal-puro shadow-card">
                  {message.text}
                </div>
              </motion.div>
            )
          }

          return (
            <motion.div
              key={message.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? REDUCED_MOTION_TRANSITION
                  : { duration: MOTION_DURATION.card, ease: MOTION_EASE.enter }
              }
              className="space-y-2"
            >
              <div className="flex items-start gap-2">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-borde-cal bg-blanco-cal-puro">
                  <DinoMascot
              stage={mascotStage}
              colorTheme={lazariColor}
              label="Lazari"
              size="xs"
            />
                </div>
                <div className="max-w-[82%] rounded-2xl rounded-tl-sm border-2 border-borde-cal bg-blanco-cal-puro px-3.5 py-2.5 text-sm leading-relaxed text-texto shadow-card">
                  {message.text}
                </div>
              </div>

              {citedPlaces.length > 0 && (
                <div
                  aria-label={t.guide.citedPlacesLabel}
                  className="space-y-2 pl-11"
                >
                  {citedPlaces.map((place) => {
                    const status = getPlaceOpenStatus(place, now)
                    const priceText = !place.paid
                      ? t.placeCard.freePrice
                      : place.priceBs !== undefined
                        ? t.placeCard.priceBs(place.priceBs)
                        : null

                    return (
                      <div
                        key={place.id}
                        className="rounded-2xl border-2 border-borde-cal bg-blanco-cal-puro p-3 shadow-card"
                      >
                        <p className="font-display text-sm leading-5 font-bold text-azul-colonial">
                          {place.content[lang].name}
                        </p>

                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {status && <PlaceStatusBadge status={status} t={t} />}

                          {priceText && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-borde-cal bg-blanco-cal px-2.5 py-0.5 text-[11px] font-semibold text-texto">
                              <Ticket
                                className="h-3 w-3 text-azul-colonial"
                                strokeWidth={2.2}
                                aria-hidden="true"
                              />
                              <span>{priceText}</span>
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1 rounded-full border border-dorado/60 bg-dorado-suave px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-dorado-texto">
                            <Sparkles className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                            <span>{t.placeCard.expLabel(place.exp)}</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenPlaceDetail(place)}
                          className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro px-3 text-xs font-bold text-azul-colonial transition-colors duration-150 hover:bg-azul-colonial-suave"
                        >
                          <BookOpen
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2.2}
                            aria-hidden="true"
                          />
                          <span>{t.placeCard.viewStory}</span>
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )
        })}

        {/* Indicador "Lazari está escribiendo…" + skeleton de respuesta */}
        {isTyping && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? REDUCED_MOTION_TRANSITION
                : { duration: MOTION_DURATION.press, ease: MOTION_EASE.enter }
            }
            className="space-y-2"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-borde-cal bg-blanco-cal-puro">
                <DinoMascot
              stage={mascotStage}
              colorTheme={lazariColor}
              label="Lazari"
              size="xs"
            />
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border-2 border-borde-cal bg-blanco-cal-puro px-3.5 py-2.5 text-xs font-semibold text-texto-secundario shadow-card">
                <span>{t.guide.typingIndicator}</span>
                {!prefersReducedMotion && (
                  <span className="inline-flex gap-1" aria-hidden="true">
                    {[0, 0.1, 0.2].map((delay) => (
                      <motion.span
                        key={delay}
                        className="h-1.5 w-1.5 rounded-full bg-terracota"
                        animate={{ y: [0, -3, 0] }}
                        transition={{
                          duration: 0.36,
                          delay,
                          repeat: Infinity,
                          repeatDelay: 0.35,
                          ease: 'easeInOut',
                        }}
                      />
                    ))}
                  </span>
                )}
              </div>
            </div>

            <div
              aria-hidden="true"
              className="ml-11 max-w-[78%] space-y-2 rounded-2xl border border-borde-cal bg-blanco-cal-puro/90 p-3"
            >
              <div className="h-3 w-5/6 animate-pulse rounded-full bg-blanco-cal-calido" />
              <div className="h-3 w-2/3 animate-pulse rounded-full bg-blanco-cal-calido" />
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Chips rápidos */}
      <div
        role="group"
        aria-label={t.guide.quickChipsLabel}
        className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto border-t border-borde-cal/70 bg-blanco-cal px-3 py-2"
      >
        <button
          type="button"
          disabled={!isOnline || isTyping}
          onClick={() => setCameraOpen(true)}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-terracota bg-terracota-suave px-3.5 text-xs font-bold text-terracota-oscuro transition-colors duration-150 hover:bg-terracota hover:text-blanco-cal-puro disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Camera className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
          <span>{t.camera.askWhatPlaceButton}</span>
        </button>

        {t.guide.quickChips.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={!isOnline || isTyping}
            onClick={() => void sendQuestion(chip)}
            className="min-h-11 shrink-0 rounded-full border-2 border-borde-cal bg-blanco-cal-puro px-3.5 text-xs font-semibold text-azul-colonial transition-colors duration-150 hover:border-azul-colonial hover:bg-azul-colonial-suave disabled:cursor-not-allowed disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Barra de entrada */}
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t-2 border-borde-cal bg-blanco-cal-puro px-3 py-2.5"
      >
        <label htmlFor="guide-question-input" className="sr-only">
          {t.guide.inputLabel}
        </label>
        <input
          id="guide-question-input"
          type="text"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          disabled={!isOnline || isTyping}
          placeholder={t.guide.inputPlaceholder}
          className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-borde-interactivo bg-blanco-cal px-3 text-sm text-texto placeholder:text-texto-secundario/80 focus:border-azul-colonial disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!isOnline || isTyping || inputValue.trim().length === 0}
          aria-label={t.guide.sendLabel}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-terracota text-blanco-cal-puro shadow-cta transition-[transform,background-color] duration-150 hover:bg-terracota-oscuro active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          <Send className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </form>

      {cameraOpen && (
        <CaptureCamera
          mode="identify"
          lang={lang}
          t={t}
          onClose={() => setCameraOpen(false)}
          onIdentifySuccess={(place) => {
            setCameraOpen(false)
            void sendQuestion(
              t.camera.askWhatPlacePrompt(place.content[lang].name),
              place.id,
            )
          }}
        />
      )}
    </section>
  )
}
