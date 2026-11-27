import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { places, type Place } from '../data/places.ts'
import { getPlaceOpenStatus, isOpenNow } from './schedule.ts'

function createTestPlace(hours: Place['hours']): Place {
  return {
    ...places[0],
    id: 'lugar-prueba',
    hours,
  }
}

describe('isOpenNow (America/La_Paz)', () => {
  it('devuelve true dentro del horario de apertura en hora de Bolivia', () => {
    // Jueves 2026-08-06 10:00 en Bolivia (UTC-4) === 14:00Z
    const place = createTestPlace([
      { days: [1, 2, 3, 4, 5], open: '08:30', close: '16:30' },
    ])

    assert.equal(isOpenNow(place, new Date('2026-08-06T14:00:00Z')), true)
  })

  it('respeta los bordes: apertura inclusiva y cierre exclusivo', () => {
    const place = createTestPlace([
      { days: [4], open: '09:00', close: '17:00' },
    ])

    // 08:59 Bolivia (12:59Z) -> cerrado
    assert.equal(isOpenNow(place, new Date('2026-08-06T12:59:00Z')), false)
    // 09:00 Bolivia (13:00Z) -> abierto
    assert.equal(isOpenNow(place, new Date('2026-08-06T13:00:00Z')), true)
    // 16:59 Bolivia (20:59Z) -> abierto
    assert.equal(isOpenNow(place, new Date('2026-08-06T20:59:00Z')), true)
    // 17:00 Bolivia (21:00Z) -> cerrado
    assert.equal(isOpenNow(place, new Date('2026-08-06T21:00:00Z')), false)
  })

  it('convierte correctamente la fecha cuando UTC ya cambió de día pero Bolivia no', () => {
    // 2026-08-06T02:30:00Z === Miércoles 2026-08-05 22:30 en Bolivia (día 3)
    const wednesdayNightPlace = createTestPlace([
      { days: [3], open: '20:00', close: '23:00' },
    ])
    const thursdayEarlyPlace = createTestPlace([
      { days: [4], open: '00:00', close: '04:00' },
    ])

    const utcDate = new Date('2026-08-06T02:30:00Z')
    assert.equal(isOpenNow(wednesdayNightPlace, utcDate), true)
    assert.equal(isOpenNow(thursdayEarlyPlace, utcDate), false)
  })

  it('soporta horarios partidos (mañana y tarde)', () => {
    const place = createTestPlace([
      { days: [2, 3, 4, 5, 6], open: '09:00', close: '12:00' },
      { days: [2, 3, 4, 5, 6], open: '14:30', close: '18:00' },
    ])

    // Jueves 11:30 Bolivia (15:30Z) -> abierto
    assert.equal(isOpenNow(place, new Date('2026-08-06T15:30:00Z')), true)
    // Jueves 13:00 Bolivia (17:00Z) -> cerrado al mediodía
    assert.equal(isOpenNow(place, new Date('2026-08-06T17:00:00Z')), false)
    // Jueves 15:00 Bolivia (19:00Z) -> abierto por la tarde
    assert.equal(isOpenNow(place, new Date('2026-08-06T19:00:00Z')), true)
    // Lunes 10:00 Bolivia (14:00Z) -> día cerrado
    assert.equal(isOpenNow(place, new Date('2026-08-03T14:00:00Z')), false)
  })

  it('mantiene abierto 24/7 al Mirador de La Recoleta', () => {
    const recoleta = places.find((place) => place.id === 'mirador-de-la-recoleta')
    assert.ok(recoleta)

    // Medianoche exacta en Bolivia: 2026-08-06 00:00 (04:00Z)
    assert.equal(isOpenNow(recoleta, new Date('2026-08-06T04:00:00Z')), true)
    // 23:59 en Bolivia: 2026-08-06 23:59 (2026-08-07T03:59Z)
    assert.equal(isOpenNow(recoleta, new Date('2026-08-07T03:59:00Z')), true)
  })

  it('devuelve false sin errores cuando el horario es POR VERIFICAR, vacío o la fecha es inválida', () => {
    const casaLibertad = places.find((place) => place.id === 'casa-de-la-libertad')
    assert.ok(casaLibertad)
    assert.equal(isOpenNow(casaLibertad, new Date('2026-08-06T15:00:00Z')), false)

    const emptyPlace = createTestPlace([])
    assert.equal(isOpenNow(emptyPlace, new Date('2026-08-06T15:00:00Z')), false)

    const malformedPlace = createTestPlace([
      { days: [4], open: 'POR VERIFICAR', close: 'POR VERIFICAR' },
    ])
    assert.equal(isOpenNow(malformedPlace, new Date('2026-08-06T15:00:00Z')), false)

    const alwaysOpen = createTestPlace([
      { days: [0, 1, 2, 3, 4, 5, 6], open: '00:00', close: '24:00' },
    ])
    assert.equal(isOpenNow(alwaysOpen, new Date('invalid-date')), false)
  })

  it('distingue correctamente los 3 estados: open, closed y unverified', () => {
    const timedPlace = createTestPlace([
      { days: [4], open: '09:00', close: '17:00' },
    ])
    assert.equal(getPlaceOpenStatus(timedPlace, new Date('2026-08-06T14:00:00Z')), 'open')
    assert.equal(getPlaceOpenStatus(timedPlace, new Date('2026-08-06T22:00:00Z')), 'closed')

    const casaLibertad = places.find((place) => place.id === 'casa-de-la-libertad')
    assert.ok(casaLibertad)
    assert.equal(getPlaceOpenStatus(casaLibertad, new Date('2026-08-06T14:00:00Z')), 'unverified')
  })
})
