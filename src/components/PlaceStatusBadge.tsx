import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import type { I18nDictionary } from '../i18n/index.ts'
import type { PlaceOpenStatus } from '../lib/schedule.ts'

interface PlaceStatusBadgeProps {
  status: PlaceOpenStatus
  t: I18nDictionary
}

export function PlaceStatusBadge({ status, t }: PlaceStatusBadgeProps) {
  if (status === 'open') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-exito/40 bg-exito-suave px-3 py-1 text-xs font-bold text-exito">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
        <span>{t.status.open}</span>
      </span>
    )
  }

  if (status === 'closed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-borde-interactivo/60 bg-blanco-cal-calido px-3 py-1 text-xs font-bold text-texto-secundario">
        <XCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
        <span>{t.status.closed}</span>
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/70 bg-dorado-suave px-3 py-1 text-xs font-bold text-alerta">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
      <span>{t.status.unverified}</span>
    </span>
  )
}
