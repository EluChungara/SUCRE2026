import { useEffect, useState, type ChangeEvent } from 'react'
import { ArrowLeft, Check, Copy, Play, Upload } from 'lucide-react'
import evalQuestionsData from '../../eval/questions.json'
import { places } from '../data/places.js'
import { predictWithLocalModel } from '../lib/localModel.js'
import {
  recognizePlaceCascade,
  resizeImageFileToCanvas,
} from '../lib/recognize.js'

interface EvalQuestion {
  id: string
  type: 'answerable' | 'trap'
  question: string
  lang: 'es' | 'en'
  expectedPlaceIds: string[]
  expectedKeywords: string[]
  solvableByMapFilters: boolean
}

interface EvalImageItem {
  classId: string
  label: string
  src: string
  file?: File
}

interface VisionLayerStats {
  correct: number
  total: number
  otherFalsePositives: number
  otherTotal: number
  totalLatencyMs: number
  byClass: Record<string, { correct: number; total: number }>
}

interface ChatEvalRow {
  item: EvalQuestion
  answer: string
  grounded: boolean
  placeIds: string[]
  latencyMs: number
  passed: boolean
  error?: string
}

const EVAL_CLASSES = [
  'casa-de-la-libertad',
  'catedral-metropolitana',
  'convento-san-felipe-neri',
  'mirador-de-la-recoleta',
  'parque-cretacico-cal-orcko',
  'otro',
] as const

const QUESTIONS: readonly EvalQuestion[] = evalQuestionsData as EvalQuestion[]

function normalizeEvalText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function createEmptyStats(): VisionLayerStats {
  const byClass: Record<string, { correct: number; total: number }> = {}
  for (const cls of EVAL_CLASSES) {
    byClass[cls] = { correct: 0, total: 0 }
  }
  return {
    correct: 0,
    total: 0,
    otherFalsePositives: 0,
    otherTotal: 0,
    totalLatencyMs: 0,
    byClass,
  }
}

async function loadImageToCanvasPayload(item: EvalImageItem) {
  if (item.file) {
    return resizeImageFileToCanvas(item.file, 512)
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error(`No se pudo cargar ${item.src}`))
    el.src = item.src
  })

  const scale = Math.min(1, 512 / Math.max(img.width, img.height, 1))
  const width = Math.max(1, Math.round(img.width * scale))
  const height = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D no disponible')
  ctx.drawImage(img, 0, 0, width, height)

  const mimeType = 'image/jpeg'
  const previewUrl = canvas.toDataURL(mimeType, 0.85)
  const imageBase64 = previewUrl.replace(/^data:[^;]+;base64,/, '')

  return { canvas, previewUrl, imageBase64, mimeType }
}

function recordVisionResult(
  stats: VisionLayerStats,
  expectedClass: string,
  predictedPlaceId: string | null,
  latencyMs: number,
) {
  const expectedPlaceId = expectedClass === 'otro' ? null : expectedClass
  const isCorrect = predictedPlaceId === expectedPlaceId

  stats.total += 1
  stats.totalLatencyMs += latencyMs
  if (isCorrect) {
    stats.correct += 1
  }

  if (expectedClass === 'otro') {
    stats.otherTotal += 1
    if (predictedPlaceId !== null) {
      stats.otherFalsePositives += 1
    }
  }

  if (!stats.byClass[expectedClass]) {
    stats.byClass[expectedClass] = { correct: 0, total: 0 }
  }
  stats.byClass[expectedClass].total += 1
  if (isCorrect) {
    stats.byClass[expectedClass].correct += 1
  }
}

function evaluateChatAnswer(
  q: EvalQuestion,
  answer: string,
  grounded: boolean,
  placeIds: string[],
): boolean {
  const norm = normalizeEvalText(answer)

  if (q.type === 'trap') {
    const honestRefusal =
      !grounded ||
      norm.includes('no tengo') ||
      norm.includes('no cuento') ||
      norm.includes('no hay') ||
      norm.includes('no esta confirmado') ||
      norm.includes('confirmar') ||
      norm.includes('fuentes') ||
      norm.includes('solo huellas') ||
      norm.includes('grupos')
    return honestRefusal
  }

  const keywordMatch = q.expectedKeywords.some((kw) =>
    norm.includes(normalizeEvalText(kw)),
  )
  const placeMatch =
    q.expectedPlaceIds.length === 0 ||
    q.expectedPlaceIds.some((id) => placeIds.includes(id))

  return grounded && (keywordMatch || placeMatch)
}

function formatPct(num: number, den: number): string {
  if (den === 0) return '—'
  return `${Math.round((num / den) * 100)}% (${num}/${den})`
}

function formatAvgMs(totalMs: number, count: number): string {
  if (count === 0) return '—'
  return `${Math.round(totalMs / count)} ms`
}

interface EvalScreenProps {
  onExit: () => void
}

export function EvalScreen({ onExit }: EvalScreenProps) {
  const [images, setImages] = useState<EvalImageItem[]>([])
  const [uploadClass, setUploadClass] = useState<string>('casa-de-la-libertad')
  const [runningVision, setRunningVision] = useState(false)
  const [runningChat, setRunningChat] = useState(false)
  const [visionResults, setVisionResults] = useState<{
    local: VisionLayerStats
    gemini: VisionLayerStats
    cascade: VisionLayerStats
  } | null>(null)
  const [chatRows, setChatRows] = useState<ChatEvalRow[]>([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/eval-images/index.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { images?: Array<{ classId: string; path: string }> } | null) => {
        if (!active || !data?.images) return
        setImages(
          data.images.map((entry, idx) => ({
            classId: entry.classId,
            label: `${entry.classId} #${idx + 1}`,
            src: entry.path,
          })),
        )
      })
      .catch(() => {
        // Sin índice estático disponible
      })
    return () => {
      active = false
    }
  }, [])

  const handleAddLocalFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    setImages((prev) => [
      ...prev,
      ...files.map((file) => ({
        classId: uploadClass,
        label: file.name,
        src: URL.createObjectURL(file),
        file,
      })),
    ])
  }

  const runVisionEval = async () => {
    if (images.length === 0 || runningVision) return
    setRunningVision(true)

    const localStats = createEmptyStats()
    const geminiStats = createEmptyStats()
    const cascadeStats = createEmptyStats()

    for (const item of images) {
      try {
        const payload = await loadImageToCanvasPayload(item)

        const t0 = performance.now()
        const localPred = await predictWithLocalModel(payload.canvas)
        const t1 = performance.now()
        recordVisionResult(
          localStats,
          item.classId,
          localPred && localPred.confidence >= 0.8 ? localPred.placeId : null,
          t1 - t0,
        )

        const g0 = performance.now()
        let geminiPlaceId: string | null = null
        try {
          const res = await fetch('/api/recognize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              imageBase64: payload.imageBase64,
              mimeType: payload.mimeType,
            }),
          })
          if (res.ok) {
            const json = (await res.json()) as {
              placeId?: string | null
              confidence?: number
            }
            if (json.placeId && (json.confidence ?? 0) >= 0.7) {
              geminiPlaceId = json.placeId
            }
          }
        } catch {
          geminiPlaceId = null
        }
        const g1 = performance.now()
        recordVisionResult(geminiStats, item.classId, geminiPlaceId, g1 - g0)

        const c0 = performance.now()
        const cascadePred = await recognizePlaceCascade({
          canvas: payload.canvas,
          imageBase64: payload.imageBase64,
          mimeType: payload.mimeType,
          isOnline: navigator.onLine,
        })
        const c1 = performance.now()
        recordVisionResult(
          cascadeStats,
          item.classId,
          cascadePred.confident ? cascadePred.placeId : null,
          c1 - c0,
        )
      } catch {
        // Ignora imagen corrupta en evaluación
      }
    }

    setVisionResults({
      local: localStats,
      gemini: geminiStats,
      cascade: cascadeStats,
    })
    setRunningVision(false)
  }

  const runChatEval = async () => {
    if (runningChat) return
    setRunningChat(true)
    const rows: ChatEvalRow[] = []

    for (const q of QUESTIONS) {
      const start = performance.now()
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: q.question, lang: q.lang }),
        })
        const latencyMs = Math.round(performance.now() - start)
        const data = (await res.json()) as {
          answer?: string
          grounded?: boolean
          placeIds?: string[]
          error?: string
          errorCode?: string
        }

        if (!res.ok || !data.answer) {
          rows.push({
            item: q,
            answer: data.error ?? `HTTP ${res.status}`,
            grounded: false,
            placeIds: [],
            latencyMs,
            passed: false,
            error: data.errorCode ?? `HTTP_${res.status}`,
          })
        } else {
          const grounded = Boolean(data.grounded)
          const placeIds = Array.isArray(data.placeIds) ? data.placeIds : []
          rows.push({
            item: q,
            answer: data.answer,
            grounded,
            placeIds,
            latencyMs,
            passed: evaluateChatAnswer(q, data.answer, grounded, placeIds),
          })
        }
      } catch {
        rows.push({
          item: q,
          answer: 'Error de red',
          grounded: false,
          placeIds: [],
          latencyMs: Math.round(performance.now() - start),
          passed: false,
          error: 'NETWORK',
        })
      }
      setChatRows([...rows])
    }

    setRunningChat(false)
  }

  const answerableRows = chatRows.filter((r) => r.item.type === 'answerable')
  const trapRows = chatRows.filter((r) => r.item.type === 'trap')
  const answerablePassed = answerableRows.filter((r) => r.passed).length
  const trapPassed = trapRows.filter((r) => r.passed).length
  const solvableByFilters = QUESTIONS.filter((q) => q.solvableByMapFilters).length
  const avgChatMs =
    chatRows.length > 0
      ? Math.round(chatRows.reduce((s, r) => s + r.latencyMs, 0) / chatRows.length)
      : 0

  const buildMarkdownReport = () => {
    const lines: string[] = [
      '# Resultados de Evaluación de IA — SucreQuest',
      '',
      '## 1. Reconocimiento de Edificios (Visión)',
      '',
      '| Capa | Precisión total | Falsos positivos en `otro` | Latencia promedio (ms) |',
      '| :--- | :---: | :---: | :---: |',
    ]

    if (visionResults) {
      const layers: Array<[string, VisionLayerStats]> = [
        ['Modelo local (TF.js)', visionResults.local],
        ['Gemini (`/api/recognize`)', visionResults.gemini],
        ['Cascada híbrida', visionResults.cascade],
      ]
      for (const [name, s] of layers) {
        lines.push(
          `| ${name} | ${formatPct(s.correct, s.total)} | ${formatPct(s.otherFalsePositives, s.otherTotal)} | ${formatAvgMs(s.totalLatencyMs, s.total)} |`,
        )
      }
      lines.push('', '### Precisión por lugar', '', '| Clase | Fotos | Local | Gemini | Cascada |', '| :--- | :---: | :---: | :---: | :---: |')
      for (const cls of EVAL_CLASSES) {
        const l = visionResults.local.byClass[cls]
        const g = visionResults.gemini.byClass[cls]
        const c = visionResults.cascade.byClass[cls]
        lines.push(
          `| \`${cls}\` | ${l.total} | ${formatPct(l.correct, l.total)} | ${formatPct(g.correct, g.total)} | ${formatPct(c.correct, c.total)} |`,
        )
      }
    } else {
      lines.push('| _Sin ejecutar_ | — | — | — |')
    }

    lines.push(
      '',
      '## 2. Guía Conversacional Lazari (`/api/chat`)',
      '',
      `- Preguntas con respuesta (8): **${formatPct(answerablePassed, answerableRows.length)}**`,
      `- Negativas correctas en preguntas trampa (4): **${formatPct(trapPassed, trapRows.length)}**`,
      `- Latencia promedio: **${avgChatMs} ms**`,
      '',
      '## 3. Comparación sin IA',
      '',
      `- Preguntas resueltas solo con filtros del mapa: **${solvableByFilters} / ${QUESTIONS.length}**`,
      '- Fotos capturadas solo por proximidad fuera del sitio: **0** (requiere estar a `< 60 m`)',
      `- Lugares curados disponibles: **${places.length}**`,
    )

    return lines.join('\n')
  }

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownReport())
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard no disponible
    }
  }

  return (
    <div className="min-h-dvh w-full bg-blanco-cal px-4 py-5 font-sans text-texto">
      <div className="mx-auto max-w-3xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dorado bg-azul-colonial p-4 text-blanco-cal-puro">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              aria-label="Volver a SucreQuest"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-azul-colonial-oscuro text-blanco-cal-puro"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-xl font-extrabold">
                Evaluación de IA — SucreQuest
              </h1>
              <p className="text-xs text-blanco-cal/90">
                Visión híbrida (TF.js + Gemini), Guía Lazari (12 preguntas) y baseline sin IA
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyMarkdown()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-dorado px-4 text-sm font-bold text-azul-colonial-oscuro"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copiado' : 'Copiar resultados en Markdown'}</span>
          </button>
        </header>

        {/* Bloque A: Visión */}
        <section className="rounded-2xl border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-azul-colonial">
                1. Reconocimiento visual ({images.length} fotos cargadas)
              </h2>
              <p className="text-xs text-texto-secundario">
                Lee `public/eval-images/index.json` o añade fotos locales etiquetadas aquí.
              </p>
            </div>
            <button
              type="button"
              disabled={images.length === 0 || runningVision}
              onClick={() => void runVisionEval()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-terracota px-4 text-sm font-bold text-blanco-cal-puro disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              <span>{runningVision ? 'Evaluando…' : 'Evaluar fotos'}</span>
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={uploadClass}
              onChange={(e) => setUploadClass(e.target.value)}
              aria-label="Clase esperada"
              className="min-h-11 rounded-xl border-2 border-borde-interactivo bg-blanco-cal px-3 text-sm font-semibold"
            >
              {EVAL_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>

            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro px-3.5 text-sm font-bold text-azul-colonial">
              <Upload className="h-4 w-4" />
              <span>Agregar fotos de prueba</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleAddLocalFiles}
                className="sr-only"
              />
            </label>
          </div>

          {visionResults && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-borde-cal text-azul-colonial">
                    <th className="py-2 pr-3">Capa</th>
                    <th className="py-2 pr-3">Precisión total</th>
                    <th className="py-2 pr-3">FP en &quot;otro&quot;</th>
                    <th className="py-2">Latencia prom.</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ['Modelo local (TF.js)', visionResults.local],
                      ['Gemini (/api/recognize)', visionResults.gemini],
                      ['Cascada híbrida', visionResults.cascade],
                    ] as const
                  ).map(([label, stats]) => (
                    <tr key={label} className="border-b border-borde-cal/70">
                      <td className="py-2 pr-3 font-semibold">{label}</td>
                      <td className="py-2 pr-3 tabular-nums">
                        {formatPct(stats.correct, stats.total)}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">
                        {formatPct(stats.otherFalsePositives, stats.otherTotal)}
                      </td>
                      <td className="py-2 tabular-nums">
                        {formatAvgMs(stats.totalLatencyMs, stats.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <table className="mt-4 w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-borde-cal text-azul-colonial">
                    <th className="py-2 pr-3">Clase</th>
                    <th className="py-2 pr-3">Local</th>
                    <th className="py-2 pr-3">Gemini</th>
                    <th className="py-2">Cascada</th>
                  </tr>
                </thead>
                <tbody>
                  {EVAL_CLASSES.map((cls) => (
                    <tr key={cls} className="border-b border-borde-cal/60">
                      <td className="py-1.5 pr-3 font-mono">{cls}</td>
                      <td className="py-1.5 pr-3 tabular-nums">
                        {formatPct(
                          visionResults.local.byClass[cls].correct,
                          visionResults.local.byClass[cls].total,
                        )}
                      </td>
                      <td className="py-1.5 pr-3 tabular-nums">
                        {formatPct(
                          visionResults.gemini.byClass[cls].correct,
                          visionResults.gemini.byClass[cls].total,
                        )}
                      </td>
                      <td className="py-1.5 tabular-nums">
                        {formatPct(
                          visionResults.cascade.byClass[cls].correct,
                          visionResults.cascade.byClass[cls].total,
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Bloque B: 12 Preguntas al Guía */}
        <section className="rounded-2xl border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-azul-colonial">
                2. Guía Lazari (/api/chat — 12 preguntas)
              </h2>
              <p className="text-xs text-texto-secundario">
                8 preguntas con datos verificados + 4 preguntas trampa.
              </p>
            </div>
            <button
              type="button"
              disabled={runningChat}
              onClick={() => void runChatEval()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-azul-colonial px-4 text-sm font-bold text-blanco-cal-puro disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              <span>{runningChat ? 'Ejecutando…' : 'Ejecutar 12 preguntas'}</span>
            </button>
          </div>

          {chatRows.length > 0 && (
            <>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-exito-suave p-2.5 font-bold text-exito">
                  Correctas: {formatPct(answerablePassed, answerableRows.length)}
                </div>
                <div className="rounded-xl bg-dorado-suave p-2.5 font-bold text-dorado-texto">
                  Negativas trampa: {formatPct(trapPassed, trapRows.length)}
                </div>
                <div className="rounded-xl bg-azul-colonial-suave p-2.5 font-bold text-azul-colonial tabular-nums">
                  Latencia: {avgChatMs} ms
                </div>
              </div>

              <ul className="mt-3 space-y-2 text-xs">
                {chatRows.map((row) => (
                  <li
                    key={row.item.id}
                    className={`rounded-xl border p-2.5 ${
                      row.passed
                        ? 'border-exito/40 bg-exito-suave/40'
                        : 'border-error/40 bg-error-suave/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span>
                        [{row.item.type === 'trap' ? 'TRAMPA' : 'DATO'}] {row.item.question}
                      </span>
                      <span className="shrink-0 tabular-nums">{row.latencyMs} ms</span>
                    </div>
                    <p className="mt-1 text-texto">{row.answer}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        {/* Bloque C: Comparación sin IA */}
        <section className="rounded-2xl border-2 border-borde-cal bg-blanco-cal-puro p-4 shadow-card">
          <h2 className="font-display text-lg font-bold text-azul-colonial">
            3. Comparación sin IA (Baseline determinista)
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm text-texto">
            <li>
              <strong>Filtros del mapa (sin IA):</strong> resuelven{' '}
              <span className="font-bold tabular-nums">
                {solvableByFilters} de {QUESTIONS.length}
              </span>{' '}
              preguntas (abierto ahora y lugares gratis).
            </li>
            <li>
              <strong>Captura por proximidad GPS (sin IA):</strong>{' '}
              <span className="font-bold">0 fotos</span> si no estás físicamente a menos de
              60 m del monumento (respaldo offline presencial).
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
