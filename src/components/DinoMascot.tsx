import { motion, useReducedMotion } from 'motion/react'
import { LAZARI_COLOR_PALETTES, type LazariColorId } from '../lib/profile.js'
import type { MascotStage } from '../lib/progress.js'
import { MascotMotion } from './motion/MotionPrimitives.tsx'

interface DinoMascotProps {
  stage?: MascotStage
  colorTheme?: LazariColorId
  label?: string
  levelUpActive?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  onLevelUpComplete?: () => void
}

/**
 * Lazari: mascota titanosaurio inspirada en el icnogénero Calorckosauripus lazari
 * (Cal Orck'o, Sucre).
 * - Nivel 1 (`huevo`): Huevo de Lazari con manchas que tiembla suavemente.
 * - Nivel 2 (`cria`): Lazari cría, saurópodo pequeño que respira y parpadea.
 * - Nivel 3 (`titan`): Lazari titán, saurópodo de cuello largo con pañoleta dorada.
 */
export function DinoMascot({
  stage = 'cria',
  colorTheme = 'azul',
  label = 'Lazari',
  levelUpActive = false,
  size = 'lg',
  onLevelUpComplete,
}: DinoMascotProps) {
  const prefersReducedMotion = useReducedMotion()
  const palette = LAZARI_COLOR_PALETTES[colorTheme]
  const dimensions =
    size === 'xs'
      ? 'h-8 w-8'
      : size === 'sm'
        ? 'h-12 w-12'
        : size === 'md'
          ? 'h-20 w-20'
          : 'h-28 w-28'

  const motionState = levelUpActive
    ? 'levelUp'
    : stage === 'huevo'
      ? 'tremble'
      : 'idle'

  return (
    <MascotMotion
      state={motionState}
      onLevelUpComplete={onLevelUpComplete}
    >
      <svg
        viewBox="0 0 120 120"
        role="img"
        aria-label={label}
        className={dimensions}
      >
        {/* Sombra base */}
        <ellipse cx="60" cy="108" rx="30" ry="6" fill="#D9CEBD" opacity="0.85" />

        {stage === 'huevo' && (
          <>
            {/* Base de piedra caliza */}
            <path
              d="M28 96 Q60 88 92 96 Q86 108 60 108 Q34 108 28 96 Z"
              fill="#F3EDE2"
              stroke="#B5532D"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Huevo tierno y redondeado */}
            <path
              d="M60 22 C80 22, 92 48, 90 74 C88 92, 76 100, 60 100 C44 100, 32 92, 30 74 C28 48, 40 22, 60 22 Z"
              fill="#FAF7F2"
              stroke="#1F3A5F"
              strokeWidth="3"
            />
            {/* Sombra interior suave */}
            <path
              d="M78 36 C86 50, 88 68, 84 82 C80 91, 72 96, 62 97 C74 92, 82 76, 78 36 Z"
              fill="#F3EDE2"
            />
            {/* Manchas en paleta sucrense */}
            <ellipse cx="48" cy="48" rx="8" ry="6.5" transform="rotate(-18 48 48)" fill={palette.spot} />
            <circle cx="72" cy="54" r="6" fill={palette.body} />
            <ellipse cx="60" cy="76" rx="9" ry="7" transform="rotate(12 60 76)" fill="#C9A227" />
            <circle cx="44" cy="73" r="4.5" fill={palette.body} opacity="0.85" />
            <circle cx="75" cy="79" r="4" fill={palette.spot} opacity="0.85" />
            {/* Pequeña grieta simpática superior */}
            <path
              d="M52 33 L58 38 L63 34 L69 39"
              fill="none"
              stroke="#1F3A5F"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {stage === 'cria' && (
          <>
            {/* Colita redondeada */}
            <path
              d="M39 84 C23 86, 17 77, 22 69 C26 75, 33 77, 43 76 Z"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Patitas cortas de cría saurópodo */}
            <rect
              x="44"
              y="88"
              width="12"
              height="16"
              rx="6"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2.4"
            />
            <rect
              x="66"
              y="88"
              width="12"
              height="16"
              rx="6"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2.4"
            />
            <circle cx="53" cy="101" r="1.8" fill="#FAF7F2" />
            <circle cx="75" cy="101" r="1.8" fill="#FAF7F2" />

            {/* Cuerpo regordete y tierno */}
            <ellipse
              cx="60"
              cy="78"
              rx="23"
              ry="19"
              fill={palette.body}
              stroke={palette.stroke}
              strokeWidth="2.5"
            />
            {/* Panza blanco cal */}
            <ellipse cx="64" cy="82" rx="14" ry="11" fill="#FAF7F2" />
            {/* Manchas en el lomo */}
            <circle cx="46" cy="70" r="4.2" fill={palette.spot} />
            <circle cx="53" cy="64" r="3" fill="#C9A227" />

            {/* Cuello corto de cría */}
            <path
              d="M64 68 C67 54, 70 46, 74 42 C82 46, 82 58, 76 72 Z"
              fill={palette.body}
              stroke={palette.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Cabeza redonda de saurópodo bebé */}
            <ellipse
              cx="77"
              cy="40"
              rx="17"
              ry="14"
              fill={palette.head}
              stroke={palette.stroke}
              strokeWidth="2.5"
            />
            {/* Mejilla cálida */}
            <circle cx="72" cy="45" r="3.4" fill="#B5532D" opacity="0.5" />
            {/* Sonrisa tierna */}
            <path
              d="M78 46 Q85 49 90 44"
              fill="none"
              stroke="#FAF7F2"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Ojo grande que parpadea */}
            <motion.g
              style={{ transformOrigin: '80px 38px' }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      scaleY: [1, 0.1, 1],
                    }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : {
                      duration: 0.18,
                      repeat: Infinity,
                      repeatDelay: 2.8,
                      ease: 'easeInOut',
                    }
              }
            >
              <circle cx="80" cy="38" r="5.2" fill="#FAF7F2" />
              <circle cx="81.4" cy="38" r="2.8" fill="#152945" />
              <circle cx="82.4" cy="36.8" r="1.1" fill="#FFFFFF" />
            </motion.g>
          </>
        )}

        {stage === 'titan' && (
          <>
            {/* Halo solar colonial */}
            <circle
              cx="60"
              cy="58"
              r="50"
              fill="#FBF3D5"
              stroke="#C9A227"
              strokeWidth="2.6"
              strokeDasharray="6 4"
            />

            {/* Cola larga elegante */}
            <path
              d="M40 85 C18 89, 10 78, 13 67 C18 76, 28 77, 44 74 Z"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />

            {/* Patas robustas de titanosaurio */}
            <rect
              x="40"
              y="84"
              width="13"
              height="20"
              rx="6"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2.4"
            />
            <rect
              x="64"
              y="84"
              width="13"
              height="20"
              rx="6"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2.4"
            />
            <circle cx="49" cy="101" r="1.9" fill="#FAF7F2" />
            <circle cx="73" cy="101" r="1.9" fill="#FAF7F2" />

            {/* Cuerpo de titanosaurio */}
            <ellipse
              cx="56"
              cy="76"
              rx="24"
              ry="18"
              fill={palette.body}
              stroke={palette.stroke}
              strokeWidth="2.5"
            />
            <ellipse cx="60" cy="81" rx="14" ry="10" fill="#FAF7F2" />
            {/* Manchas */}
            <circle cx="43" cy="70" r="4.5" fill={palette.spot} />
            <circle cx="52" cy="64" r="3.5" fill="#C9A227" />
            <circle cx="38" cy="79" r="3" fill="#C9A227" />

            {/* Cuello largo elegante */}
            <path
              d="M65 69 C68 50, 72 34, 77 24 C85 26, 86 44, 79 71 Z"
              fill={palette.body}
              stroke={palette.stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Pañoleta dorada alrededor del cuello */}
            <path
              d="M66 51 Q77 57 85 50 L83 59 Q75 64 66 59 Z"
              fill="#F2C94C"
              stroke="#8A690E"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Punta flotante de la pañoleta dorada */}
            <path
              d="M67 55 L54 60 L60 66 L70 59 Z"
              fill="#C9A227"
              stroke="#8A690E"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="77" cy="56" r="2.6" fill="#B5532D" />

            {/* Cabeza noble y tierna */}
            <ellipse
              cx="84"
              cy="25"
              rx="15"
              ry="11.5"
              fill="#264772"
              stroke="#152945"
              strokeWidth="2.5"
            />
            {/* Ojo alegre */}
            <circle cx="86" cy="23" r="4.2" fill="#FAF7F2" />
            <circle cx="87.2" cy="23" r="2.2" fill="#152945" />
            <circle cx="88" cy="22.1" r="0.9" fill="#FFFFFF" />
            {/* Sonrisa y mejilla */}
            <circle cx="79" cy="28.5" r="2.8" fill="#B5532D" opacity="0.5" />
            <path
              d="M86 30 Q92 32 96 28"
              fill="none"
              stroke="#FAF7F2"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </MascotMotion>
  )
}
