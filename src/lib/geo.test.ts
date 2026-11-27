import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { places } from '../data/places.js'
import {
  findNearestPlaceWithinRadius,
  haversineDistanceMeters,
  PROXIMITY_RADIUS_METERS,
} from './geo.js'

describe('geo.ts (Haversine y proximidad)', () => {
  it('devuelve 0 metros para coordenadas idénticas', () => {
    const point = { lat: -19.047471, lng: -65.260385 }
    assert.equal(haversineDistanceMeters(point, point), 0)
  })

  it('calcula distancias realistas entre lugares de Sucre', () => {
    const casa = places.find((p) => p.id === 'casa-de-la-libertad')!
    const catedral = places.find((p) => p.id === 'catedral-metropolitana')!
    const cretacico = places.find((p) => p.id === 'parque-cretacico-cal-orcko')!

    // Casa de la Libertad y Catedral están a ambos lados de la Plaza 25 de Mayo (~110-140 m)
    const plazaDistance = haversineDistanceMeters(
      { lat: casa.lat, lng: casa.lng },
      { lat: catedral.lat, lng: catedral.lng },
    )
    assert.ok(plazaDistance > 90 && plazaDistance < 160, `Esperado ~120m, obtenido ${plazaDistance}`)

    // Parque Cretácico está a ~5 km al norte del centro
    const cretacicoDistance = haversineDistanceMeters(
      { lat: casa.lat, lng: casa.lng },
      { lat: cretacico.lat, lng: cretacico.lng },
    )
    assert.ok(
      cretacicoDistance > 4_500 && cretacicoDistance < 6_000,
      `Esperado ~5.2km, obtenido ${cretacicoDistance}`,
    )
  })

  it('detecta el lugar más cercano cuando está a menos de 60 m', () => {
    const casa = places.find((p) => p.id === 'casa-de-la-libertad')!
    // Desplazamiento aprox. ~22 m al sur
    const nearbyPoint = { lat: casa.lat - 0.0002, lng: casa.lng }

    const match = findNearestPlaceWithinRadius(nearbyPoint, places, PROXIMITY_RADIUS_METERS)
    assert.ok(match)
    assert.equal(match.place.id, 'casa-de-la-libertad')
    assert.ok(match.distanceMeters > 15 && match.distanceMeters < 30)
  })

  it('devuelve null cuando todos los lugares están a 60 m o más', () => {
    // Punto lejano fuera del centro
    const farPoint = { lat: -19.07, lng: -65.28 }
    assert.equal(findNearestPlaceWithinRadius(farPoint, places, PROXIMITY_RADIUS_METERS), null)
  })
})
