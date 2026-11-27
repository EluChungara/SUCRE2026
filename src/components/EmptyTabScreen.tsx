import type { MascotStage } from '../lib/progress.ts'
import { DinoMascot } from './DinoMascot.tsx'

interface EmptyTabScreenProps {
  title: string
  mascotStage?: MascotStage
  mascotLabel?: string
}

export function EmptyTabScreen({
  title,
  mascotStage,
  mascotLabel,
}: EmptyTabScreenProps) {
  return (
    <section className="flex h-full w-full flex-col bg-blanco-cal px-4 pt-6 pb-4">
      <div className="flex items-center gap-3">
        {mascotStage && (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-borde-cal bg-blanco-cal-puro shadow-card">
            <DinoMascot stage={mascotStage} label={mascotLabel} size="sm" />
          </div>
        )}
        <h1 className="font-display text-[1.375rem] leading-7 font-bold text-azul-colonial">
          {title}
        </h1>
      </div>
    </section>
  )
}
