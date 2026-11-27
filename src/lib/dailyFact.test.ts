import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { places } from '../data/places.js'
import {
  getBoliviaDateKey,
  getDailyFact,
  getDailyFactText,
  hasSeenDailyFactToday,
  markDailyFactSeenToday,
} from './dailyFact.js'

function createMemoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  }
}

describe('dailyFact.ts', () => {
  it('devuelve el mismo dato determinista para la misma fecha en America/La_Paz', () => {
    // Ambos instantes corresponden al 27/11/2026 en Bolivia (UTC-4)
    const morningBolivia = new Date('2026-11-27T12:00:00Z')
    const nightBolivia = new Date('2026-11-28T03:30:00Z')

    assert.equal(getBoliviaDateKey(morningBolivia), '2026-11-27')
    assert.equal(getBoliviaDateKey(nightBolivia), '2026-11-27')

    const factA = getDailyFact(morningBolivia)
    const factB = getDailyFact(nightBolivia)
    assert.equal(factA.id, factB.id)
    assert.ok(places.some((p) => p.id === factA.placeId))
    assert.match(getDailyFactText(factA, 'es'), /^Lazari te cuenta/)
    assert.match(getDailyFactText(factA, 'en'), /^Lazari tells you/)
  })

  it('guarda y verifica si el dato del día ya fue visto en storage', () => {
    const storage = createMemoryStorage()
    const today = new Date('2026-11-27T15:00:00Z')
    const tomorrow = new Date('2026-11-28T15:00:00Z')

    assert.equal(hasSeenDailyFactToday(today, storage), false)
    markDailyFactSeenToday(today, storage)
    assert.equal(hasSeenDailyFactToday(today, storage), true)
    assert.equal(hasSeenDailyFactToday(tomorrow, storage), false)
  })
})
