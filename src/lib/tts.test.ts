import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { selectVoiceForLang, type VoiceLike } from './tts.js'

describe('selectVoiceForLang', () => {
  const sampleVoices: VoiceLike[] = [
    { lang: 'fr-FR', default: true },
    { lang: 'es-ES', default: false },
    { lang: 'es-BO', default: true },
    { lang: 'en-US', default: false },
    { lang: 'en-GB', default: false },
  ]

  it('elige una voz cuyo lang empiece con es y prioriza default si existe', () => {
    const voice = selectVoiceForLang(sampleVoices, 'es')
    assert.deepEqual(voice, { lang: 'es-BO', default: true })
  })

  it('elige la primera voz cuyo lang empiece con en cuando ninguna es default', () => {
    const voice = selectVoiceForLang(sampleVoices, 'en')
    assert.deepEqual(voice, { lang: 'en-US', default: false })
  })

  it('tolera mayúsculas y espacios en el código de idioma', () => {
    const voice = selectVoiceForLang([{ lang: ' ES-419 ' }], 'es')
    assert.deepEqual(voice, { lang: ' ES-419 ' })
  })

  it('devuelve null cuando no existe ninguna voz para el idioma solicitado', () => {
    const voice = selectVoiceForLang([{ lang: 'pt-BR' }, { lang: 'de-DE' }], 'es')
    assert.equal(voice, null)
  })
})
