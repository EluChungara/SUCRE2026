
import { places, type Place } from '../data/places.js'
import {
  buildProgressState,
  type CaptureType,
  type CapturedPlace,
  type ProgressState,
} from './progress.js'

const BACKUP_PREFIX = 'SQ1-'
const BACKUP_VERSION = 1
const EPOCH_MS = Date.UTC(2025, 0, 1)
const DAY_MS = 86_400_000

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  const base64 = btoa(binary)
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
    const padLength = (4 - (normalized.length % 4)) % 4
    const padded = normalized + '='.repeat(padLength)
    const binary = atob(padded)
    const out = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
      out[i] = binary.charCodeAt(i)
    }
    return out
  } catch {
    return null
  }
}

function computeChecksum(bytes: Uint8Array, length: number): number {
  let sum = 0x5a
  for (let i = 0; i < length; i += 1) {
    sum = ((sum * 31) ^ bytes[i]) & 0xff
  }
  return sum
}

/**
 * Serializa y compacta el progreso del Pasaporte en un código corto base64url
 * sin datos personales ni servidor.
 * Formato binario:
 * - byte 0: versión (1)
 * - bytes 1..2: estado de cada lugar (2 bits por lugar: 0=no, 1=real, 2=simulada)
 * - 2 bytes por cada lugar capturado: días desde 2025-01-01 (uint16)
 * - último byte: checksum de integridad
 */
export function encodeProgressBackup(
  progress: ProgressState,
  allPlaces: readonly Place[] = places,
): string {
  const capturedMap = new Map(progress.captured.map((item) => [item.id, item]))
  let flags = 0
  const dayOffsets: number[] = []

  allPlaces.forEach((place, index) => {
    const entry = capturedMap.get(place.id)
    if (!entry) {
      return
    }
    const statusBits = entry.captureType === 'simulada' ? 2 : 1
    flags |= statusBits << (index * 2)

    const parsedMs = Date.parse(entry.capturedAt)
    const days = Number.isNaN(parsedMs)
      ? 0
      : Math.max(0, Math.min(65535, Math.floor((parsedMs - EPOCH_MS) / DAY_MS)))
    dayOffsets.push(days)
  })

  const payloadLength = 3 + dayOffsets.length * 2
  const bytes = new Uint8Array(payloadLength + 1)
  bytes[0] = BACKUP_VERSION
  bytes[1] = flags & 0xff
  bytes[2] = (flags >> 8) & 0xff

  dayOffsets.forEach((days, idx) => {
    const offset = 3 + idx * 2
    bytes[offset] = days & 0xff
    bytes[offset + 1] = (days >> 8) & 0xff
  })

  bytes[payloadLength] = computeChecksum(bytes, payloadLength)
  return `${BACKUP_PREFIX}${toBase64Url(bytes)}`
}

/**
 * Decodifica y valida un código de respaldo `SQ1-...`. Devuelve `null` si está corrupto.
 */
export function decodeProgressBackup(
  rawCode: string,
  allPlaces: readonly Place[] = places,
): ProgressState | null {
  const cleaned = rawCode.trim()
  if (!cleaned.startsWith(BACKUP_PREFIX)) {
    return null
  }

  const encoded = cleaned.slice(BACKUP_PREFIX.length)
  if (encoded.length === 0) {
    return null
  }

  const bytes = fromBase64Url(encoded)
  if (!bytes || bytes.length < 4) {
    return null
  }

  const payloadLength = bytes.length - 1
  const expectedChecksum = computeChecksum(bytes, payloadLength)
  if (bytes[payloadLength] !== expectedChecksum) {
    return null
  }

  if (bytes[0] !== BACKUP_VERSION) {
    return null
  }

  const flags = bytes[1] | (bytes[2] << 8)
  const capturedSpecs: Array<{ place: Place; captureType: CaptureType }> = []

  for (let i = 0; i < allPlaces.length; i += 1) {
    const statusBits = (flags >> (i * 2)) & 0x03
    if (statusBits === 3) {
      return null
    }
    if (statusBits === 1 || statusBits === 2) {
      capturedSpecs.push({
        place: allPlaces[i],
        captureType: statusBits === 2 ? 'simulada' : 'real',
      })
    }
  }

  if (payloadLength !== 3 + capturedSpecs.length * 2) {
    return null
  }

  const restored: CapturedPlace[] = capturedSpecs.map((spec, idx) => {
    const offset = 3 + idx * 2
    const days = bytes[offset] | (bytes[offset + 1] << 8)
    const capturedAt = new Date(EPOCH_MS + days * DAY_MS).toISOString()
    return {
      id: spec.place.id,
      capturedAt,
      captureType: spec.captureType,
    }
  })

  return buildProgressState(restored, allPlaces)
}
