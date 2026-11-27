import { motion, useReducedMotion } from 'motion/react'
import {
  REDUCED_MOTION_TRANSITION,
  footprintStampVariants,
} from '../lib/motion.ts'

interface DinoFootprintProps {
  className?: string
  label?: string
}

/**
 * Huella estilizada de dinosaurio inspirada en el farallón de Cal Orck'o (Sucre).
 */
export function DinoFootprint({
  className = 'h-5 w-5',
  label,
}: DinoFootprintProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d="M12 2.5c1.1 0 1.9 2.3 1.8 5.2-.1 1.7-.7 3.1-1.8 3.1s-1.7-1.4-1.8-3.1C10.1 4.8 10.9 2.5 12 2.5Z" />
      <path d="M5.4 5.8c.9-.5 2.5 1.2 3.7 3.8.8 1.6.9 3.1.1 3.6-.8.5-2.1-.6-3.1-2.2-1.3-2.1-1.6-4.7-.7-5.2Z" />
      <path d="M18.6 5.8c.9.5.6 3.1-.7 5.2-1 1.6-2.3 2.7-3.1 2.2-.8-.5-.7-2 .1-3.6 1.2-2.6 2.8-4.3 3.7-3.8Z" />
      <path d="M12 12.2c2.5 0 4.5 1.8 4.5 4.3 0 2.7-2 5-4.5 5s-4.5-2.3-4.5-5c0-2.5 2-4.3 4.5-4.3Z" />
    </svg>
  )
}

interface AnimatedDinoFootprintProps {
  className?: string
  label?: string
}

/**
 * Sello animado de huella que aparece al capturar un lugar (320 ms,
 * respetando prefers-reduced-motion).
 */
export function AnimatedDinoFootprint({
  className = 'h-7 w-7 text-terracota',
  label,
}: AnimatedDinoFootprintProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.span
      className="inline-flex items-center justify-center"
      variants={prefersReducedMotion ? undefined : footprintStampVariants}
      initial={prefersReducedMotion ? { opacity: 0.7 } : 'initial'}
      animate={prefersReducedMotion ? { opacity: 1 } : 'animate'}
      transition={prefersReducedMotion ? REDUCED_MOTION_TRANSITION : undefined}
    >
      <DinoFootprint className={className} label={label} />
    </motion.span>
  )
}
