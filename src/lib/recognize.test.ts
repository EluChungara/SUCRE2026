import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { resolveRecognitionCascade } from './recognize.ts'

describe('recognize.ts (cascada híbrida)', () => {
  it('usa modelo local cuando confidence >= 0.8', () => {
    const res = resolveRecognitionCascade(
      { placeId: 'casa-de-la-libertad', confidence: 0.85 },
      { placeId: 'catedral-metropolitana', confidence: 0.99, reason: 'Gemini' },
    )
    assert.equal(res.source, 'local')
    assert.equal(res.placeId, 'casa-de-la-libertad')
    assert.equal(res.confident, true)
  })

  it('recurre a Gemini si modelo local < 0.8 y Gemini >= 0.7', () => {
    const res = resolveRecognitionCascade(
      { placeId: 'casa-de-la-libertad', confidence: 0.65 },
      { placeId: 'catedral-metropolitana', confidence: 0.82, reason: 'Torre blanca' },
    )
    assert.equal(res.source, 'gemini')
    assert.equal(res.placeId, 'catedral-metropolitana')
    assert.equal(res.confident, true)
  })

  it('marca no seguro si la confianza final es < 0.7 o placeId es null', () => {
    const low = resolveRecognitionCascade(
      null,
      { placeId: 'casa-de-la-libertad', confidence: 0.69, reason: 'Borrosa' },
    )
    assert.equal(low.confident, false)
    assert.equal(low.placeId, null)

    const none = resolveRecognitionCascade(
      { placeId: null, confidence: 0.95 },
      { placeId: null, confidence: 0.1, reason: 'No coincide' },
    )
    assert.equal(none.confident, false)
    assert.equal(none.placeId, null)
  })
})
