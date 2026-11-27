import type { ReactNode } from 'react'
import { MotionConfig, motion, useReducedMotion } from 'motion/react'
import {
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_TRANSITION,
  bottomSheetVariants,
  captureGlowVariants,
  captureRingVariants,
  captureShineVariants,
  cardRiseVariants,
  cardStaggerContainerVariants,
  chipItemVariants,
  expBounceVariants,
  mascotVariants,
  screenVariants,
} from '../../lib/motion'

interface MotionProviderProps {
  children: ReactNode
}

/**
 * Envuelve la app con MotionConfig reducedMotion="user" para respetar
 * automáticamente la configuración del sistema operativo.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

interface ScreenTransitionProps {
  children: ReactNode
  className?: string
}

/**
 * Contenedor con transición suave entre pantallas (240 ms / 180 ms).
 */
export function ScreenTransition({ children, className }: ScreenTransitionProps) {
  return (
    <motion.div
      className={className}
      variants={screenVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  )
}

interface SlideUpCardProps {
  children: ReactNode
  className?: string
  variant?: 'card' | 'sheet'
  delay?: number
}

/**
 * Tarjeta o bottom sheet que sube desde abajo con desaceleración suave (300 ms).
 */
export function SlideUpCard({
  children,
  className,
  variant = 'card',
  delay = 0,
}: SlideUpCardProps) {
  const prefersReducedMotion = useReducedMotion()
  const baseVariants = variant === 'sheet' ? bottomSheetVariants : cardRiseVariants

  return (
    <motion.div
      className={className}
      variants={baseVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={
        prefersReducedMotion
          ? REDUCED_MOTION_TRANSITION
          : {
            duration: MOTION_DURATION.card,
            delay,
            ease: MOTION_EASE.enter,
          }
      }
    >
      {children}
    </motion.div>
  )
}

interface ExpBadgeMotionProps {
  children: ReactNode
  /** Cambia esta clave al sumar EXP para disparar el rebote (360 ms). */
  triggerKey: string | number
  className?: string
}

/**
 * Badge con rebote elástico al ganar EXP.
 */
export function ExpBadgeMotion({
  children,
  triggerKey,
  className,
}: ExpBadgeMotionProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      key={triggerKey}
      className={className}
      variants={prefersReducedMotion ? undefined : expBounceVariants}
      initial={prefersReducedMotion ? { opacity: 0.7 } : 'initial'}
      animate={prefersReducedMotion ? { opacity: 1 } : 'animate'}
      transition={prefersReducedMotion ? REDUCED_MOTION_TRANSITION : undefined}
    >
      {children}
    </motion.div>
  )
}

interface CaptureGlowProps {
  children: ReactNode
  captured: boolean
  className?: string
}

/**
 * Contenedor con pulso de halo dorado y barrido de brillo al capturar un lugar (400 ms).
 */
export function CaptureGlow({ children, captured, className }: CaptureGlowProps) {
  const prefersReducedMotion = useReducedMotion()
  const state = captured ? 'captured' : 'idle'

  return (
    <motion.div
      className={`relative overflow-hidden ${className ?? ''}`.trim()}
      variants={prefersReducedMotion ? undefined : captureGlowVariants}
      initial="idle"
      animate={prefersReducedMotion ? undefined : state}
    >
      {!prefersReducedMotion && (
        <>
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-dorado-brillo"
            variants={captureRingVariants}
            initial="idle"
            animate={state}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-dorado-brillo/55 to-transparent"
            variants={captureShineVariants}
            initial="idle"
            animate={state}
          />
        </>
      )}
      {children}
    </motion.div>
  )
}

interface MascotMotionProps {
  children: ReactNode
  /** "idle" respira, "tremble" tiembla (huevo) y "levelUp" salta celebrando (380 ms). */
  state?: 'idle' | 'tremble' | 'levelUp'
  className?: string
  onLevelUpComplete?: () => void
}

/**
 * Envoltorio para la mascota de SucreQuest: respira suavemente en reposo y
 * salta con squash-and-stretch al subir de nivel.
 */
export function MascotMotion({
  children,
  state = 'idle',
  className,
  onLevelUpComplete,
}: MascotMotionProps) {
  const prefersReducedMotion = useReducedMotion()
  const resolvedState = prefersReducedMotion ? 'reduced' : state

  return (
    <motion.div
      className={`inline-flex origin-bottom items-center justify-center ${className ?? ''}`.trim()}
      variants={mascotVariants}
      animate={resolvedState}
      onAnimationComplete={(definition) => {
        if (definition === 'levelUp' && onLevelUpComplete) {
          onLevelUpComplete()
        }
      }}
    >
      {children}
    </motion.div>
  )
}

interface StaggerChipListProps {
  children: ReactNode
  className?: string
}

/**
 * Lista de chips que aparecen en cascada (50 ms entre elementos).
 */
export function StaggerChipList({ children, className }: StaggerChipListProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.ul
      className={className}
      variants={prefersReducedMotion ? undefined : cardStaggerContainerVariants}
      initial={prefersReducedMotion ? false : 'initial'}
      animate={prefersReducedMotion ? undefined : 'animate'}
    >
      {children}
    </motion.ul>
  )
}

interface StaggerChipItemProps {
  children: ReactNode
  className?: string
}

/**
 * Elemento chip individual animado dentro de StaggerChipList (220 ms).
 */
export function StaggerChipItem({ children, className }: StaggerChipItemProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.li
      className={className}
      variants={prefersReducedMotion ? undefined : chipItemVariants}
    >
      {children}
    </motion.li>
  )
}
