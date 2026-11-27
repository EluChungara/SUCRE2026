import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { places, type Place } from '../data/places.ts'
import { filterPlaces } from './placesFilter.ts'
import { getPlaceOpenStatus, isOpenNow } from './schedule.ts'

function createTestPlace(hours?: Place['hours']): Place {
  return {
    ...places[0],
    id: 'lugar-prueba',
    hours,
  }
}

describe('isOpenNow y getPlaceOpenStatus (America/La_Paz)', () => {
  it('evalúa correctamente el horario partido de la Casa de la Libertad (lun-sáb 08:30-12:30 y 14:30-18:30)', () => {
    const casa = places.find((place) => place.id === 'casa-de-la-libertad')
    assert.ok(casa)

    // Jueves 2026-08-06 08:30 Bolivia (12:30Z) -> abierto
    assert.equal(isOpenNow(casa, new Date('2026-08-06T12:30:00Z')), true)
    assert.equal(getPlaceOpenStatus(casa, new Date('2026-08-06T12:30:00Z')), 'open')
    // Jueves 12:30 Bolivia (16:30Z) -> cierre exclusivo del primer turno
    assert.equal(isOpenNow(casa, new Date('2026-08-06T16:30:00Z')), false)
    // Jueves 13:00 Bolivia (17:00Z) -> cerrado al mediodía
    assert.equal(getPlaceOpenStatus(casa, new Date('2026-08-06T17:00:00Z')), 'closed')
    // Jueves 15:00 Bolivia (19:00Z) -> abierto en turno tarde
    assert.equal(isOpenNow(casa, new Date('2026-08-06T19:00:00Z')), true)
    // Sábado 2026-08-08 18:29 Bolivia (22:29Z) -> abierto
    assert.equal(isOpenNow(casa, new Date('2026-08-08T22:29:00Z')), true)
    // Sábado 18:30 Bolivia (22:30Z) -> cerrado
    assert.equal(isOpenNow(casa, new Date('2026-08-08T22:30:00Z')), false)
    // Domingo 2026-08-09 10:00 Bolivia (14:00Z) -> cerrado
    assert.equal(isOpenNow(casa, new Date('2026-08-09T14:00:00Z')), false)
  })

  it('evalúa correctamente el horario de Convento San Felipe Neri (lun-sáb 14:30-18:00)', () => {
    const sanFelipe = places.find((place) => place.id === 'convento-san-felipe-neri')
    assert.ok(sanFelipe)

    // Jueves 10:00 Bolivia (14:00Z) -> cerrado por la mañana
    assert.equal(isOpenNow(sanFelipe, new Date('2026-08-06T14:00:00Z')), false)
    assert.equal(getPlaceOpenStatus(sanFelipe, new Date('2026-08-06T14:00:00Z')), 'closed')
    // Jueves 14:30 Bolivia (18:30Z) -> abierto
    assert.equal(isOpenNow(sanFelipe, new Date('2026-08-06T18:30:00Z')), true)
    // Jueves 18:00 Bolivia (22:00Z) -> cierre exclusivo
    assert.equal(isOpenNow(sanFelipe, new Date('2026-08-06T22:00:00Z')), false)
    // Domingo 15:00 Bolivia (19:00Z) -> cerrado
    assert.equal(isOpenNow(sanFelipe, new Date('2026-08-09T19:00:00Z')), false)
  })

  it('mantiene abierto 24/7 al Mirador de La Recoleta', () => {
    const recoleta = places.find((place) => place.id === 'mirador-de-la-recoleta')
    assert.ok(recoleta)

    // Medianoche exacta en Bolivia: 2026-08-06 00:00 (04:00Z)
    assert.equal(isOpenNow(recoleta, new Date('2026-08-06T04:00:00Z')), true)
    // 23:59 en Bolivia: 2026-08-06 23:59 (2026-08-07T03:59Z)
    assert.equal(isOpenNow(recoleta, new Date('2026-08-07T03:59:00Z')), true)
    assert.equal(getPlaceOpenStatus(recoleta, new Date('2026-08-07T03:59:00Z')), 'open')
  })

  it('devuelve false en isOpenNow y null en getPlaceOpenStatus para lugares sin horario y los excluye del filtro Abierto ahora', () => {
    const catedral = places.find((place) => place.id === 'catedral-metropolitana')
    const cretacico = places.find((place) => place.id === 'parque-cretacico-cal-orcko')
    assert.ok(catedral)
    assert.ok(cretacico)

    const sampleDate = new Date('2026-08-06T19:00:00Z') // Jueves 15:00 Bolivia
    assert.equal(isOpenNow(catedral, sampleDate), false)
    assert.equal(getPlaceOpenStatus(catedral, sampleDate), null)
    assert.equal(isOpenNow(cretacico, sampleDate), false)
    assert.equal(getPlaceOpenStatus(cretacico, sampleDate), null)

    const openPlaces = filterPlaces(places, 'open', sampleDate)
    const openIds = openPlaces.map((place) => place.id)
    assert.deepEqual(openIds, [
      'casa-de-la-libertad',
      'convento-san-felipe-neri',
      'mirador-de-la-recoleta',
    ])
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

  it('maneja sin errores horarios omitidos, vacíos o fechas inválidas', () => {
    const noHoursPlace = createTestPlace(undefined)
    assert.equal(isOpenNow(noHoursPlace, new Date('2026-08-06T15:00:00Z')), false)
    assert.equal(getPlaceOpenStatus(noHoursPlace, new Date('2026-08-06T15:00:00Z')), null)

    const emptyHoursPlace = createTestPlace([])
    assert.equal(isOpenNow(emptyHoursPlace, new Date('2026-08-06T15:00:00Z')), false)
    assert.equal(getPlaceOpenStatus(emptyHoursPlace, new Date('2026-08-06T15:00:00Z')), null)

    const alwaysOpen = createTestPlace([
      { days: [0, 1, 2, 3, 4, 5, 6], open: '00:00', close: '24:00' },
    ])
    assert.equal(isOpenNow(alwaysOpen, new Date('invalid-date')), false)
  })
})
