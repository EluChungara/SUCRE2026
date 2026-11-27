import type { MascotStage } from '../lib/progress.ts'
import { MascotMotion } from './motion/MotionPrimitives.tsx'

interface CondorMascotProps {
  stage: MascotStage
  label: string
  levelUpActive?: boolean
  size?: 'sm' | 'lg'
  onLevelUpComplete?: () => void
}

export function CondorMascot({
  stage,
  label,
  levelUpActive = false,
  size = 'lg',
  onLevelUpComplete,
}: CondorMascotProps) {
  const dimensions = size === 'sm' ? 'h-16 w-16' : 'h-28 w-28'

  return (
    <MascotMotion
      state={levelUpActive ? 'levelUp' : 'idle'}
      onLevelUpComplete={onLevelUpComplete}
    >
      <svg
        viewBox="0 0 120 120"
        role="img"
        aria-label={label}
        className={dimensions}
      >
        {/* Halo colonial detrás del cóndor en etapa guardián */}
        {stage === 'guardian' && (
          <circle
            cx="60"
            cy="58"
            r="50"
            fill="#FBF3D5"
            stroke="#C9A227"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
        )}

        {/* Sombra suave en el suelo */}
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="#D9CEBD" opacity="0.85" />

        {/* Alas según la etapa */}
        {stage === 'cria' && (
          <>
            <path
              d="M36 66 C22 68, 22 86, 36 86 Z"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2"
            />
            <path
              d="M84 66 C98 68, 98 86, 84 86 Z"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2"
            />
          </>
        )}

        {stage === 'explorador' && (
          <>
            <path
              d="M35 60 C12 56, 12 86, 35 88 Z"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2"
            />
            <path
              d="M85 60 C108 56, 108 86, 85 88 Z"
              fill="#1F3A5F"
              stroke="#152945"
              strokeWidth="2"
            />
            <path d="M18 70 L28 73" stroke="#FAF7F2" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M102 70 L92 73" stroke="#FAF7F2" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {stage === 'guardian' && (
          <>
            <path
              d="M36 56 C6 42, 6 82, 34 88 Z"
              fill="#152945"
              stroke="#C9A227"
              strokeWidth="2"
            />
            <path
              d="M84 56 C114 42, 114 82, 86 88 Z"
              fill="#152945"
              stroke="#C9A227"
              strokeWidth="2"
            />
            <path d="M14 62 L29 67" stroke="#F2C94C" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M106 62 L91 67" stroke="#F2C94C" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {/* Patas */}
        <path
          d="M50 96 L48 106 M50 106 L44 106 M50 106 L54 106"
          stroke="#C9A227"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M70 96 L72 106 M70 106 L66 106 M70 106 L76 106"
          stroke="#C9A227"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Cuerpo */}
        <ellipse
          cx="60"
          cy="76"
          rx={stage === 'cria' ? 22 : 25}
          ry={stage === 'cria' ? 22 : 25}
          fill="#1F3A5F"
          stroke="#152945"
          strokeWidth="2.5"
        />

        {/* Pecho claro */}
        <ellipse cx="60" cy="80" rx="13" ry="14" fill="#2A4D7A" />

        {/* Collarín blanco típico del cóndor andino */}
        <path
          d="M38 59 Q48 68 60 66 Q72 68 82 59 Q74 52 60 54 Q46 52 38 59 Z"
          fill="#FAF7F2"
          stroke="#D9CEBD"
          strokeWidth="1.5"
        />

        {/* Pañuelo terracota en etapa explorador */}
        {stage === 'explorador' && (
          <>
            <path
              d="M42 63 Q60 72 78 63 L73 73 Q60 78 47 73 Z"
              fill="#B5532D"
              stroke="#8F3E1F"
              strokeWidth="1.5"
            />
            <circle cx="60" cy="73" r="5" fill="#F2C94C" stroke="#8A690E" strokeWidth="1.5" />
          </>
        )}

        {/* Emblema dorado en el pecho para guardián */}
        {stage === 'guardian' && (
          <polygon
            points="60,67 63,74 70,74 64,78 66,85 60,81 54,85 56,78 50,74 57,74"
            fill="#F2C94C"
            stroke="#8A690E"
            strokeWidth="1.5"
          />
        )}

        {/* Cabeza */}
        <circle
          cx="60"
          cy="41"
          r={stage === 'cria' ? 17 : 16}
          fill="#2B4970"
          stroke="#152945"
          strokeWidth="2.5"
        />

        {/* Cresta (pequeña en explorador, corona dorada en guardián) */}
        {stage === 'cria' && (
          <path
            d="M57 25 Q60 18 63 25"
            fill="none"
            stroke="#B5532D"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {stage === 'explorador' && (
          <path
            d="M52 26 Q60 16 68 26 Z"
            fill="#B5532D"
            stroke="#8F3E1F"
            strokeWidth="1.5"
          />
        )}

        {stage === 'guardian' && (
          <polygon
            points="46,27 50,15 56,22 60,12 64,22 70,15 74,27"
            fill="#F2C94C"
            stroke="#8A690E"
            strokeWidth="1.8"
          />
        )}

        {/* Ojos expresivos */}
        <circle cx="53" cy="39" r="3.6" fill="#FAF7F2" />
        <circle cx="67" cy="39" r="3.6" fill="#FAF7F2" />
        <circle cx="53.6" cy="39" r="1.9" fill="#152945" />
        <circle cx="67.6" cy="39" r="1.9" fill="#152945" />
        <circle cx="54.3" cy="38.2" r="0.7" fill="#FFFFFF" />
        <circle cx="68.3" cy="38.2" r="0.7" fill="#FFFFFF" />

        {/* Pico dorado */}
        <path
          d="M55 45 Q60 43 65 45 L60 53 Z"
          fill="#F2C94C"
          stroke="#8A690E"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </MascotMotion>
  )
}
