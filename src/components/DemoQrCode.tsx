interface DemoQrCodeProps {
  label: string
}

const QR_MATRIX = [
  '111111101011001111111',
  '100000100100101000001',
  '101110101101001011101',
  '101110100011101011101',
  '101110101001001011101',
  '100000100110101000001',
  '111111101010101111111',
  '000000001100100000000',
  '101101110011010110101',
  '010010011010101001010',
  '110101101100111011011',
  '001011010011001100100',
  '101100111001101011010',
  '000000001010010100111',
  '111111100111001010101',
  '100000101000110101010',
  '101110101101001110110',
  '101110100110100011001',
  '101110101001111001101',
  '100000100110001100110',
  '111111101101010011011',
] as const

export function DemoQrCode({ label }: DemoQrCodeProps) {
  return (
    <svg
      viewBox="0 0 21 21"
      role="img"
      aria-label={label}
      className="h-24 w-24 shrink-0 rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro p-1.5"
      shapeRendering="crispEdges"
    >
      <rect width="21" height="21" fill="#FFFFFF" />
      {QR_MATRIX.map((row, y) =>
        row.split('').map((cell, x) =>
          cell === '1' ? (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              fill="#152945"
            />
          ) : null,
        ),
      )}
    </svg>
  )
}
