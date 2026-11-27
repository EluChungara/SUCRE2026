import type { DinoGuideId } from '../data/dinos.ts'

interface DinoGuideIllustrationProps {
  id: DinoGuideId
  locked?: boolean
  label: string
}

/**
 * Ilustraciones SVG simples de los 3 grupos de dinosaurios con rastros
 * confirmados en Cal Orck'o (bloqueados en silueta gris, desbloqueados en color).
 */
export function DinoGuideIllustration({
  id,
  locked = false,
  label,
}: DinoGuideIllustrationProps) {
  const primary = locked ? '#9E968B' : '#1F3A5F'
  const secondary = locked ? '#B8B0A4' : '#B5532D'
  const accent = locked ? '#CEC7BC' : '#F2C94C'
  const stroke = locked ? '#7D756A' : '#152945'
  const belly = locked ? '#C2BBB0' : '#FAF7F2'

  return (
    <svg
      viewBox="0 0 96 72"
      role="img"
      aria-label={label}
      className="h-16 w-20 shrink-0"
    >
      {id === 'ornitopodo' && (
        <>
          {/* Herbívoro bípedo: cola equilibrada, cuerpo redondeado y hocico romo */}
          <path
            d="M36 42 C18 43, 10 37, 8 30 C16 33, 26 34, 38 33 Z"
            fill={primary}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="44" y="47" width="8" height="17" rx="4" fill={primary} stroke={stroke} strokeWidth="2" />
          <rect x="55" y="48" width="8" height="16" rx="4" fill={primary} stroke={stroke} strokeWidth="2" />
          <ellipse cx="51" cy="39" rx="18" ry="13" fill={primary} stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="55" cy="43" rx="10" ry="7" fill={belly} />
          <path
            d="M61 32 C65 22, 70 18, 78 19 C85 20, 88 26, 84 31 C80 35, 72 34, 67 38 Z"
            fill={primary}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M40 28 Q50 24 60 28" fill="none" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
          {!locked && (
            <>
              <circle cx="77" cy="24" r="2.4" fill="#FAF7F2" />
              <circle cx="77.8" cy="24" r="1.2" fill="#152945" />
            </>
          )}
        </>
      )}

      {id === 'anquilosaurio' && (
        <>
          {/* Herbívoro acorazado: cuerpo bajo, placas dorsales y maza en la cola */}
          <path
            d="M28 45 L14 43"
            stroke={stroke}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="43" r="6" fill={accent} stroke={stroke} strokeWidth="2" />
          <rect x="33" y="49" width="9" height="14" rx="4" fill={primary} stroke={stroke} strokeWidth="2" />
          <rect x="59" y="49" width="9" height="14" rx="4" fill={primary} stroke={stroke} strokeWidth="2" />
          <path
            d="M28 48 C28 31, 44 25, 58 27 C69 29, 75 37, 74 49 Z"
            fill={primary}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Placas de armadura */}
          <polygon points="36,31 41,22 46,30" fill={secondary} stroke={stroke} strokeWidth="1.6" />
          <polygon points="48,28 54,19 59,28" fill={accent} stroke={stroke} strokeWidth="1.6" />
          <polygon points="60,31 66,23 70,33" fill={secondary} stroke={stroke} strokeWidth="1.6" />
          {/* Cabeza acorazada */}
          <ellipse cx="80" cy="43" rx="9" ry="7" fill={primary} stroke={stroke} strokeWidth="2.2" />
          {!locked && (
            <>
              <circle cx="82" cy="41" r="2.1" fill="#FAF7F2" />
              <circle cx="82.7" cy="41" r="1.1" fill="#152945" />
            </>
          )}
        </>
      )}

      {id === 'teropodo' && (
        <>
          {/* Carnívoro bípedo ágil: postura inclinada, cola estirada y tres dedos */}
          <path
            d="M38 39 C22 39, 12 34, 7 25 C15 29, 27 31, 41 31 Z"
            fill={secondary}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M46 47 L42 62 L51 62"
            fill="none"
            stroke={stroke}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M56 47 L58 62 L66 62"
            fill="none"
            stroke={stroke}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse
            cx="52"
            cy="38"
            rx="17"
            ry="11"
            transform="rotate(-12 52 38)"
            fill={secondary}
            stroke={stroke}
            strokeWidth="2.2"
          />
          <path
            d="M62 29 C67 19, 75 16, 85 19 C89 21, 89 27, 84 29 L74 30 L68 35 Z"
            fill={secondary}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M44 30 L56 26" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          {!locked && (
            <>
              <circle cx="78" cy="22.5" r="2.3" fill="#FAF7F2" />
              <circle cx="78.8" cy="22.5" r="1.2" fill="#152945" />
            </>
          )}
        </>
      )}
    </svg>
  )
}
