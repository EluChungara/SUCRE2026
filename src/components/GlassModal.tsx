import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_TRANSITION,
} from '../lib/motion.js'

interface GlassModalProps {
  children: ReactNode
  ariaLabelledBy: string
  onClose?: () => void
  align?: 'center' | 'top' | 'bottom'
  maxWidthClassName?: string
}

/**
 * Modal unificado con estética glassmorphism de alta opacidad (WCAG AA al sol).
 */
export function GlassModal({
  children,
  ariaLabelledBy,
  onClose,
  align = 'center',
  maxWidthClassName = 'max-w-[366px]',
}: GlassModalProps) {
  const prefersReducedMotion = useReducedMotion()

  const alignClass =
    align === 'top'
      ? 'items-start pt-3'
      : align === 'bottom'
        ? 'items-end pb-3'
        : 'items-center'

  const initialY = align === 'top' ? -28 : align === 'bottom' ? 32 : 14

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      onClick={onClose}
      className={`fixed inset-0 z-50 flex justify-center bg-azul-colonial-oscuro/35 px-3 backdrop-blur-md ${alignClass}`}
    >
      <motion.div
        onClick={(event) => event.stopPropagation()}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: initialY, scale: 0.97 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: initialY * 0.6, scale: 0.98 }}
        transition={
          prefersReducedMotion
            ? REDUCED_MOTION_TRANSITION
            : { duration: MOTION_DURATION.card, ease: MOTION_EASE.enter }
        }
        className={`w-full ${maxWidthClassName} rounded-3xl border border-white/60 bg-white/55 p-4 text-texto shadow-[0_16px_40px_rgba(21,41,69,0.22)] backdrop-blur-xl`}
      >
        {children}
      </motion.div>
    </div>
  )
}
