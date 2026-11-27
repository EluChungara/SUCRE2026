/**
 * Generador minimalista de código QR estándar ISO/IEC 18004 (Versión 2-L, 25×25)
 * para códigos cortos de hasta 32 bytes (como el respaldo local `SQ1-...`),
 * sin dependencias externas ni llamadas a servidores.
 */

const QR_SIZE = 25
const DATA_CODEWORDS = 34
const EC_CODEWORDS = 10
// Formato ECC-L (01) + Máscara 0 (000) con BCH(15,5) y XOR 101010000010010
const FORMAT_BITS_L_MASK0 = 0b111011111000100

const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)

;(function initGaloisField() {
  let x = 1
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x <<= 1
    if (x & 0x100) {
      x ^= 0x11d
    }
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255]
  }
})()

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) {
    return 0
  }
  return GF_EXP[GF_LOG[a] + GF_LOG[b]]
}

function buildRsGenerator(degree: number): Uint8Array {
  let poly = new Uint8Array([1])
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1)
    const factor = GF_EXP[i]
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], factor)
    }
    poly = next
  }
  return poly
}

function computeReedSolomon(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = buildRsGenerator(ecCount)
  const remainder = new Uint8Array(ecCount)

  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ remainder[0]
    remainder.copyWithin(0, 1)
    remainder[ecCount - 1] = 0
    for (let j = 0; j < ecCount; j += 1) {
      remainder[j] ^= gfMul(gen[j + 1], factor)
    }
  }

  return remainder
}

function encodeDataCodewords(text: string): Uint8Array {
  const bytes = new TextEncoder().encode(text)
  const maxBytes = DATA_CODEWORDS - 2
  const payload = bytes.slice(0, maxBytes)

  const bits: number[] = []
  const pushBits = (value: number, count: number) => {
    for (let i = count - 1; i >= 0; i -= 1) {
      bits.push((value >> i) & 1)
    }
  }

  // Modo Byte (0100) + longitud de 8 bits
  pushBits(0b0100, 4)
  pushBits(payload.length, 8)
  for (let i = 0; i < payload.length; i += 1) {
    pushBits(payload[i], 8)
  }

  // Terminador (hasta 4 ceros)
  const maxBits = DATA_CODEWORDS * 8
  for (let i = 0; i < 4 && bits.length < maxBits; i += 1) {
    bits.push(0)
  }
  while (bits.length % 8 !== 0) {
    bits.push(0)
  }

  const codewords = new Uint8Array(DATA_CODEWORDS)
  const byteCount = bits.length / 8
  for (let i = 0; i < byteCount; i += 1) {
    let val = 0
    for (let b = 0; b < 8; b += 1) {
      val = (val << 1) | bits[i * 8 + b]
    }
    codewords[i] = val
  }

  const pads = [0xec, 0x11]
  for (let i = byteCount; i < DATA_CODEWORDS; i += 1) {
    codewords[i] = pads[(i - byteCount) % 2]
  }

  return codewords
}

function setFinder(
  modules: boolean[][],
  reserved: boolean[][],
  top: number,
  left: number,
) {
  for (let r = -1; r <= 7; r += 1) {
    for (let c = -1; c <= 7; c += 1) {
      const rr = top + r
      const cc = left + c
      if (rr < 0 || rr >= QR_SIZE || cc < 0 || cc >= QR_SIZE) {
        continue
      }
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6
      const isBorder = r === 0 || r === 6 || c === 0 || c === 6
      const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4
      modules[rr][cc] = inOuter && (isBorder || isCenter)
      reserved[rr][cc] = true
    }
  }
}

function setAlignment(
  modules: boolean[][],
  reserved: boolean[][],
  centerRow: number,
  centerCol: number,
) {
  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      const rr = centerRow + r
      const cc = centerCol + c
      const dist = Math.max(Math.abs(r), Math.abs(c))
      modules[rr][cc] = dist !== 1
      reserved[rr][cc] = true
    }
  }
}

function writeFormatBits(modules: boolean[][], reserved: boolean[][]) {
  const bit = (idx: number) => ((FORMAT_BITS_L_MASK0 >> idx) & 1) === 1

  // Alrededor del buscador superior izquierdo
  const topLeftCoords: Array<[number, number]> = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ]
  topLeftCoords.forEach(([r, c], idx) => {
    modules[r][c] = bit(14 - idx)
    reserved[r][c] = true
  })

  // Copia inferior izquierda y superior derecha
  for (let i = 0; i < 7; i += 1) {
    modules[QR_SIZE - 1 - i][8] = bit(14 - i)
    reserved[QR_SIZE - 1 - i][8] = true
  }
  for (let i = 0; i < 8; i += 1) {
    modules[8][QR_SIZE - 8 + i] = bit(7 - i)
    reserved[8][QR_SIZE - 8 + i] = true
  }
}

/**
 * Genera la matriz booleana 25×25 de un código QR estándar (Versión 2-L)
 * escaneable por cualquier cámara y por BarcodeDetector.
 */
export function generateQrMatrix(text: string): boolean[][] {
  const modules = Array.from({ length: QR_SIZE }, () =>
    Array<boolean>(QR_SIZE).fill(false),
  )
  const reserved = Array.from({ length: QR_SIZE }, () =>
    Array<boolean>(QR_SIZE).fill(false),
  )

  setFinder(modules, reserved, 0, 0)
  setFinder(modules, reserved, 0, QR_SIZE - 7)
  setFinder(modules, reserved, QR_SIZE - 7, 0)
  setAlignment(modules, reserved, 18, 18)

  // Patrones de temporización
  for (let i = 8; i < QR_SIZE - 8; i += 1) {
    const dark = i % 2 === 0
    modules[6][i] = dark
    reserved[6][i] = true
    modules[i][6] = dark
    reserved[i][6] = true
  }

  // Módulo oscuro fijo (4*V + 9, 8) = (17, 8)
  modules[17][8] = true
  reserved[17][8] = true

  writeFormatBits(modules, reserved)

  const data = encodeDataCodewords(text)
  const ec = computeReedSolomon(data, EC_CODEWORDS)
  const allCodewords = new Uint8Array(DATA_CODEWORDS + EC_CODEWORDS)
  allCodewords.set(data, 0)
  allCodewords.set(ec, DATA_CODEWORDS)

  const bitStream: number[] = []
  for (let i = 0; i < allCodewords.length; i += 1) {
    for (let b = 7; b >= 0; b -= 1) {
      bitStream.push((allCodewords[i] >> b) & 1)
    }
  }
  // 7 bits de remanente para Versión 2
  for (let i = 0; i < 7; i += 1) {
    bitStream.push(0)
  }

  let bitIndex = 0
  let goingUp = true
  for (let col = QR_SIZE - 1; col >= 1; col -= 2) {
    if (col === 6) {
      col = 5
    }
    for (let step = 0; step < QR_SIZE; step += 1) {
      const row = goingUp ? QR_SIZE - 1 - step : step
      for (let offset = 0; offset < 2; offset += 1) {
        const c = col - offset
        if (reserved[row][c]) {
          continue
        }
        const rawBit = bitIndex < bitStream.length ? bitStream[bitIndex] : 0
        bitIndex += 1
        // Máscara 0: (row + col) % 2 === 0
        const masked = (row + c) % 2 === 0 ? rawBit ^ 1 : rawBit
        modules[row][c] = masked === 1
      }
    }
    goingUp = !goingUp
  }

  return modules
}
