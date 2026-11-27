import { motion, useReducedMotion } from 'motion/react'
import { MOTION_DURATION, MOTION_EASE } from '../lib/motion.ts'

interface ConfettiBurstProps {
  triggerKey: number
}

const CONFETTI_PIECES = [
  { x: -120, y: -95, rot: -140, color: '#F2C94C', size: 8 },
  { x: -85, y: -125, rot: 110, color: '#B5532D', size: 7 },
  { x: -45, y: -140, rot: -85, color: '#1F3A5F', size: 8 },
  { x: -15, y: -130, rot: 150, color: '#C9A227', size: 6 },
  { x: 20, y: -142, rot: -120, color: '#FAF7F2', size: 7 },
  { x: 55, y: -122, rot: 95, color: '#B5532D', size: 8 },
  { x: 92, y: -102, rot: -160, color: '#F2C94C', size: 7 },
  { x: 122, y: -82, rot: 130, color: '#1F3A5F', size: 8 },
  { x: -105, y: -45, rot: 80, color: '#C9A227', size: 6 },
  { x: -60, y: -70, rot: -110, color: '#FAF7F2', size: 7 },
  { x: 65, y: -68, rot: 115, color: '#C9A227', size: 6 },
  { x: 108, y: -42, rot: -90, color: '#B5532D', size: 7 },
  { x: -72, y: 18, rot: 145, color: '#1F3A5F', size: 6 },
  { x: -28, y: 24, rot: -75, color: '#F2C94C', size: 7 },
  { x: 32, y: 22, rot: 90, color: '#B5532D', size: 6 },
  { x: 76, y: 16, rot: -135, color: '#F2C94C', size: 7 },
] as const

/**
 * Celebración ligera con confeti sucrense al subir de nivel o desbloquear un guía.
 * Respeta estrictamente prefers-reduced-motion y ventana de 150–400 ms.
 */
export function ConfettiBurst({ triggerKey }: ConfettiBurstProps) {
  const prefersReducedMotion = useReducedMotion()

  if (triggerKey <= 0 || prefersReducedMotion) {
    return null
  }

  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      {CONFETTI_PIECES.map((piece, index) => (
        <motion.span
          key={index}
          className="absolute rounded-sm shadow-xs"
          style={{
            width: piece.size,
            height: piece.size * 1.4,
            backgroundColor: piece.color,
          }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.6, rotate: 0 }}
          animate={{
            x: piece.x,
            y: piece.y,
            opacity: [1, 1, 0],
            scale: [0.6, 1.1, 0.85],
            rotate: piece.rot,
          }}
          transition={{
            duration: MOTION_DURATION.captureGlow,
            ease: MOTION_EASE.enter,
          }}
        />
      ))}
    </div>
  )
}
