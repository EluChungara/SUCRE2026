import type { Place, PlaceHours } from '../data/places.ts'

export const BOLIVIA_TIME_ZONE = 'America/La_Paz'

export type PlaceOpenStatus = 'open' | 'closed'

const WEEKDAY_MAP: Readonly<Record<string, number>> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

const boliviaFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: BOLIVIA_TIME_ZONE,
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const TIME_PATTERN = /^(\d{2}):(\d{2})$/

function parseTimeToMinutes(value: string): number | null {
  const match = TIME_PATTERN.exec(value.trim())
  if (!match) {
    return null
  }

  const hours = Number(match[1])
  const minutes = Number(match[2])

  if (hours === 24 && minutes === 0) {
    return 24 * 60
  }

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null
  }

  return hours * 60 + minutes
}

function isValidScheduleSlot(slot: PlaceHours): boolean {
  if (slot.days.length === 0) {
    return false
  }

  const openMinutes = parseTimeToMinutes(slot.open)
  const closeMinutes = parseTimeToMinutes(slot.close)

  return openMinutes !== null && closeMinutes !== null && openMinutes < closeMinutes
}

function getBoliviaDayAndMinutes(date: Date): { day: number; minutes: number } | null {
  if (Number.isNaN(date.getTime())) {
    return null
  }

  const parts = boliviaFormatter.formatToParts(date)
  const weekdayPart = parts.find((part) => part.type === 'weekday')?.value
  const hourPart = parts.find((part) => part.type === 'hour')?.value
  const minutePart = parts.find((part) => part.type === 'minute')?.value

  if (!weekdayPart || !hourPart || !minutePart) {
    return null
  }

  const day = WEEKDAY_MAP[weekdayPart]
  if (day === undefined) {
    return null
  }

  const hours = Number(hourPart) % 24
  const minutes = Number(minutePart)

  return {
    day,
    minutes: hours * 60 + minutes,
  }
}

/**
 * Indica si un lugar cuenta con al menos un bloque horario definido y válido.
 */
export function hasSchedule(place: Place): boolean {
  return Boolean(place.hours && place.hours.some(isValidScheduleSlot))
}

/**
 * Indica si un lugar está abierto en la fecha/hora indicada usando la zona
 * horaria oficial de Bolivia (America/La_Paz, UTC-4).
 *
 * - El inicio (`open`) es inclusivo y el cierre (`close`) es exclusivo.
 * - Acepta `"24:00"` como cierre para espacios abiertos todo el día.
 * - Si el lugar no tiene horarios definidos, devuelve `false`.
 */
export function isOpenNow(place: Place, date: Date = new Date()): boolean {
  if (!place.hours || place.hours.length === 0) {
    return false
  }

  const current = getBoliviaDayAndMinutes(date)
  if (!current) {
    return false
  }

  return place.hours.some((slot) => {
    if (!slot.days.includes(current.day)) {
      return false
    }

    const openMinutes = parseTimeToMinutes(slot.open)
    const closeMinutes = parseTimeToMinutes(slot.close)

    if (openMinutes === null || closeMinutes === null || openMinutes >= closeMinutes) {
      return false
    }

    return current.minutes >= openMinutes && current.minutes < closeMinutes
  })
}

/**
 * Devuelve el estado de apertura (`"open"` | `"closed"`) si el lugar tiene
 * horario definido, o `null` cuando no existe horario registrado.
 */
export function getPlaceOpenStatus(
  place: Place,
  date: Date = new Date(),
): PlaceOpenStatus | null {
  if (!hasSchedule(place)) {
    return null
  }

  return isOpenNow(place, date) ? 'open' : 'closed'
}
