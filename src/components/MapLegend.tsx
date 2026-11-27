import {
  Building2,
  Landmark,
  Layers,
  Mountain,
  Ticket,
  X,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { I18nDictionary } from '../i18n/index.js'
import {
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_TRANSITION,
} from '../lib/motion.js'

interface MapLegendProps {
  open: boolean
  onToggle: () => void
  t: I18nDictionary
}

export function MapLegend({ open, onToggle, t }: MapLegendProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className="pointer-events-auto relative">
      <button
        type="button"
        onClick={onToggle}
        title={t.legend.button}
        aria-label={t.legend.button}
        aria-expanded={open}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/60 bg-white/55 px-3.5 text-xs font-bold text-azul-colonial shadow-[0_6px_18px_rgba(21,41,69,0.12)] backdrop-blur-xl transition-colors duration-150 hover:bg-white/75"
      >
        <Layers className="h-4 w-4 shrink-0 text-terracota" strokeWidth={2.3} aria-hidden="true" />
        <span>{t.legend.button}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="region"
            aria-label={t.legend.title}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
            transition={
              prefersReducedMotion
                ? REDUCED_MOTION_TRANSITION
                : { duration: MOTION_DURATION.screen, ease: MOTION_EASE.enter }
            }
            className="mt-2 w-72 max-w-[88vw] rounded-2xl border border-white/60 bg-white/55 p-3.5 shadow-[0_12px_32px_rgba(21,41,69,0.18)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-azul-colonial">
                {t.legend.title}
              </h3>
              <button
                type="button"
                onClick={onToggle}
                title={t.placeCard.close}
                aria-label={t.placeCard.close}
                className="-mr-1.5 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-texto-secundario hover:bg-blanco-cal-calido"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-2 text-xs font-semibold text-texto">
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-blanco-cal-puro bg-exito shadow-xs" />
                <span>{t.legend.open}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-blanco-cal-puro bg-texto-secundario shadow-xs" />
                <span>{t.legend.closed}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-dorado-brillo bg-azul-colonial shadow-xs" />
                <span>{t.legend.noHours}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-dorado bg-dorado-suave ring-2 ring-dorado/60" />
                <span>{t.legend.captured}</span>
              </li>
              <li className="flex items-center gap-2">
                <Landmark className="h-4 w-4 shrink-0 text-azul-colonial" aria-hidden="true" />
                <span>{t.categories.museo}</span>
              </li>
              <li className="flex items-center gap-2">
                <Building2 className="h-4 w-4 shrink-0 text-azul-colonial" aria-hidden="true" />
                <span>{t.categories.templo}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mountain className="h-4 w-4 shrink-0 text-azul-colonial" aria-hidden="true" />
                <span>{t.categories.mirador}</span>
              </li>
              <li className="flex items-center gap-2">
                <Ticket className="h-4 w-4 shrink-0 text-exito" aria-hidden="true" />
                <span>{t.legend.free}</span>
              </li>
              <li className="flex items-center gap-2">
                <Ticket className="h-4 w-4 shrink-0 text-terracota" aria-hidden="true" />
                <span>{t.legend.paid}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-blanco-cal-puro bg-[#2563EB] ring-2 ring-[#2563EB]/40" />
                <span>{t.legend.yourLocation}</span>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
