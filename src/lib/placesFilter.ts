import type { Place } from '../data/places.js'
import { isOpenNow } from './schedule.js'

export type PlaceFilter = 'all' | 'open' | 'free' | 'museums'

export function filterPlaces(
  allPlaces: readonly Place[],
  filter: PlaceFilter,
  now: Date = new Date(),
): Place[] {
  switch (filter) {
    case 'open':
      return allPlaces.filter((place) => isOpenNow(place, now))
    case 'free':
      return allPlaces.filter((place) => !place.paid)
    case 'museums':
      return allPlaces.filter((place) => place.category === 'museo')
    case 'all':
    default:
      return [...allPlaces]
  }
}
