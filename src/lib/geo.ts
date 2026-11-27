import { useEffect, useState } from 'react'
import type { Place } from '../data/places.js'

export interface Coordinates {
  lat: number
  lng: number
}

export interface ProximityMatch {
  place: Place
  distanceMeters: number
}

export const PROXIMITY_RADIUS_METERS = 60

const EARTH_RADIUS_METERS = 6_371_000

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/**
 * Calcula la distancia en metros entre dos coordenadas geográficas usando
 * la fórmula de Haversine. Se ejecuta 100% en el dispositivo.
 */
export function haversineDistanceMeters(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.lat - a.lat)
  const dLng = toRadians(b.lng - a.lng)
  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)

  const sinLat = Math.sin(dLat / 2)
  const sinLng = Math.sin(dLng / 2)

  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng

  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
  return EARTH_RADIUS_METERS * c
}

/**
 * Devuelve el lugar más cercano estrictamente dentro del radio indicado
 * (por defecto < 60 m), o `null` si ninguno está cerca.
 */
export function findNearestPlaceWithinRadius(
  coords: Coordinates,
  allPlaces: readonly Place[],
  radiusMeters: number = PROXIMITY_RADIUS_METERS,
): ProximityMatch | null {
  let nearest: ProximityMatch | null = null

  for (const place of allPlaces) {
    const distanceMeters = haversineDistanceMeters(coords, {
      lat: place.lat,
      lng: place.lng,
    })

    if (
      distanceMeters < radiusMeters &&
      (!nearest || distanceMeters < nearest.distanceMeters)
    ) {
      nearest = {
        place,
        distanceMeters: Math.round(distanceMeters),
      }
    }
  }

  return nearest
}

/**
 * Hook de proximidad local usando `navigator.geolocation.watchPosition`.
 * La ubicación se procesa exclusivamente en memoria del navegador y nunca se
 * envía a ningún servidor.
 */
export function useProximity(
  allPlaces: readonly Place[],
  radiusMeters: number = PROXIMITY_RADIUS_METERS,
): ProximityMatch | null {
  const [nearbyMatch, setNearbyMatch] = useState<ProximityMatch | null>(null)

  useEffect(() => {
    if (
      typeof navigator === 'undefined' ||
      !('geolocation' in navigator) ||
      typeof navigator.geolocation.watchPosition !== 'function'
    ) {
      return
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const match = findNearestPlaceWithinRadius(
          {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          allPlaces,
          radiusMeters,
        )
        setNearbyMatch(match)
      },
      () => {
        // Permiso denegado o GPS no disponible: falla en silencio sin interrumpir la app
        setNearbyMatch(null)
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10_000,
        timeout: 15_000,
      },
    )

    return () => {
      navigator.geolocation.clearWatch(watchId)
    }
  }, [allPlaces, radiusMeters])

  return nearbyMatch
}
