import type { Transition, Variants } from 'motion/react'

/**
 * Tokens de duración del sistema de diseño SucreQuest (estrictamente 150–400 ms).
 */
export const MOTION_DURATION = {
  press: 0.15,
  exit: 0.18,
  screen: 0.24,
  card: 0.3,
  expBounce: 0.36,
  levelUp: 0.38,
  captureGlow: 0.4,
  mascotBreathe: 0.4,
} as const

/**
 * Curvas de aceleración: desaceleración suave al entrar, salida rápida al cerrar.
 */
export const MOTION_EASE = {
  enter: [0.22, 1, 0.36, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  smooth: [0.4, 0, 0.2, 1] as const,
} as const

/**
 * Transición mínima de opacidad usada cuando prefers-reduced-motion está activo.
 */
export const REDUCED_MOTION_TRANSITION: Transition = {
  duration: MOTION_DURATION.press,
  ease: 'easeOut',
}

/**
 * 1. Transiciones suaves entre pantallas (240 ms entrada / 180 ms salida).
 */
export const screenVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.screen,
      ease: MOTION_EASE.enter,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: MOTION_DURATION.exit,
      ease: MOTION_EASE.exit,
    },
  },
}

/**
 * 2. Tarjetas y bottom sheets que suben desde abajo (300 ms entrada / 200 ms salida).
 */
export const cardRiseVariants: Variants = {
  initial: {
    opacity: 0,
    y: 28,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.card,
      ease: MOTION_EASE.enter,
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: {
      duration: 0.2,
      ease: MOTION_EASE.exit,
    },
  },
}

export const bottomSheetVariants: Variants = {
  initial: {
    opacity: 0,
    y: 48,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.card,
      ease: MOTION_EASE.enter,
    },
  },
  exit: {
    opacity: 0,
    y: 36,
    transition: {
      duration: 0.2,
      ease: MOTION_EASE.exit,
    },
  },
}

export const cardStaggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
}

/**
 * Chips en cascada dentro de PlaceDetail (220 ms por chip, dentro de 150–400 ms).
 */
export const chipItemVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10,
    scale: 0.96,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.22,
      ease: MOTION_EASE.enter,
    },
  },
}

/**
 * 3. Rebote elástico al ganar EXP (360 ms).
 */
export const expBounceVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.84,
    y: 10,
  },
  animate: {
    opacity: 1,
    scale: [0.84, 1.14, 0.96, 1],
    y: [10, -6, 1, 0],
    transition: {
      duration: MOTION_DURATION.expBounce,
      times: [0, 0.45, 0.78, 1],
      ease: MOTION_EASE.enter,
    },
  },
}

/**
 * 4. Brillo dorado colonial al capturar un lugar (380–400 ms).
 */
export const captureGlowVariants: Variants = {
  idle: {
    scale: 1,
    boxShadow: '0 4px 12px rgba(31, 58, 95, 0.08)',
  },
  captured: {
    scale: [1, 1.035, 1],
    boxShadow: [
      '0 0 0 0 rgba(201, 162, 39, 0)',
      '0 0 0 4px rgba(201, 162, 39, 0.55), 0 0 26px rgba(242, 201, 76, 0.75)',
      '0 0 0 2px rgba(201, 162, 39, 0.35), 0 4px 14px rgba(31, 58, 95, 0.12)',
    ],
    transition: {
      duration: MOTION_DURATION.captureGlow,
      times: [0, 0.5, 1],
      ease: MOTION_EASE.smooth,
    },
  },
}

export const captureShineVariants: Variants = {
  idle: {
    x: '-120%',
    opacity: 0,
  },
  captured: {
    x: ['-120%', '135%'],
    opacity: [0, 0.85, 0],
    transition: {
      duration: MOTION_DURATION.captureGlow,
      ease: MOTION_EASE.enter,
    },
  },
}

export const captureRingVariants: Variants = {
  idle: {
    scale: 0.85,
    opacity: 0,
  },
  captured: {
    scale: [0.88, 1.12],
    opacity: [0.8, 0],
    transition: {
      duration: 0.38,
      ease: MOTION_EASE.enter,
    },
  },
}

/**
 * 5. Mascota que respira en reposo y salta con squash-and-stretch al subir de nivel.
 * Cada fase de transición respeta estrictamente el rango de 150–400 ms.
 */
export const mascotVariants: Variants = {
  idle: {
    scaleX: [1, 1.02],
    scaleY: [1, 1.035],
    y: [0, -3],
    transition: {
      duration: MOTION_DURATION.mascotBreathe,
      repeat: Infinity,
      repeatType: 'reverse',
      repeatDelay: 1.4,
      ease: MOTION_EASE.smooth,
    },
  },
  levelUp: {
    y: [0, 3, -18, 2, 0],
    scaleX: [1, 1.09, 0.93, 1.04, 1],
    scaleY: [1, 0.91, 1.1, 0.96, 1],
    transition: {
      duration: MOTION_DURATION.levelUp,
      times: [0, 0.18, 0.52, 0.82, 1],
      ease: MOTION_EASE.enter,
    },
  },
  tremble: {
    rotate: [0, -4.5, 4.5, -2.5, 2, 0],
    y: [0, -2, 0],
    transition: {
      duration: 0.36,
      repeat: Infinity,
      repeatDelay: 1.8,
      ease: MOTION_EASE.smooth,
    },
  },
  reduced: {
    scaleX: 1,
    scaleY: 1,
    y: 0,
    rotate: 0,
    transition: REDUCED_MOTION_TRANSITION,
  },
}

/**
 * Estampado animado de huella de dinosaurio al capturar un lugar (320 ms).
 */
export const footprintStampVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 1.45,
    rotate: -16,
  },
  animate: {
    opacity: 1,
    scale: [1.45, 0.92, 1],
    rotate: [-16, -4, -8],
    transition: {
      duration: 0.32,
      times: [0, 0.65, 1],
      ease: MOTION_EASE.enter,
    },
  },
}

/**
 * Retroalimentación táctil breve para botones y tarjetas interactivas (150 ms).
 */
export const tapPressTransition: Transition = {
  duration: MOTION_DURATION.press,
  ease: MOTION_EASE.enter,
}
