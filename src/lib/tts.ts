import type { Lang } from '../i18n/index.js'

export type TtsState = 'idle' | 'playing' | 'paused'

export interface TtsCallbacks {
  onStart?: () => void
  onEnd?: () => void
  onError?: () => void
}

export interface VoiceLike {
  lang: string
  default?: boolean
}

const LOCALE_FALLBACK: Readonly<Record<Lang, string>> = {
  es: 'es-BO',
  en: 'en-US',
}

/**
 * Indica si el navegador soporta Web Speech Synthesis (funciona sin internet).
 */
export function isTtsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  )
}

/**
 * Busca una voz cuyo código `lang` empiece con el idioma activo (`"es"` o `"en"`).
 * Si no encuentra ninguna coincidencia, devuelve `null` para usar la voz predeterminada.
 */
export function selectVoiceForLang<T extends VoiceLike>(
  voices: readonly T[],
  lang: Lang,
): T | null {
  const prefix = lang.toLowerCase()
  const matching = voices.filter((voice) =>
    voice.lang.trim().toLowerCase().startsWith(prefix),
  )

  if (matching.length === 0) {
    return null
  }

  return matching.find((voice) => voice.default) ?? matching[0]
}

/**
 * Detiene cualquier locución activa o pausada.
 */
export function stopSpeech(): void {
  if (!isTtsSupported()) {
    return
  }

  window.speechSynthesis.cancel()
}

/**
 * Pausa la locución actual si está reproduciéndose.
 */
export function pauseSpeech(): void {
  if (!isTtsSupported()) {
    return
  }

  if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause()
  }
}

/**
 * Reanuda una locución previamente pausada.
 */
export function resumeSpeech(): void {
  if (!isTtsSupported()) {
    return
  }

  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume()
  }
}

/**
 * Reproduce un texto en voz alta en el idioma indicado usando `window.speechSynthesis`.
 */
export function speakText(
  text: string,
  lang: Lang,
  callbacks: TtsCallbacks = {},
): boolean {
  if (!isTtsSupported() || text.trim().length === 0) {
    return false
  }

  const synth = window.speechSynthesis
  synth.cancel()

  const utterance = new window.SpeechSynthesisUtterance(text)
  const voices = synth.getVoices()
  const chosenVoice = selectVoiceForLang(voices, lang)

  if (chosenVoice) {
    utterance.voice = chosenVoice
    utterance.lang = chosenVoice.lang
  } else {
    utterance.lang = LOCALE_FALLBACK[lang]
  }

  utterance.rate = 0.98
  utterance.onstart = () => callbacks.onStart?.()
  utterance.onend = () => callbacks.onEnd?.()
  utterance.onerror = () => callbacks.onError?.()

  synth.speak(utterance)
  return true
}
