import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Camera,
  Check,
  Copy,
  QrCode,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react'
import type { I18nDictionary } from '../i18n/index.js'
import {
  decodeProgressBackup,
  encodeProgressBackup,
} from '../lib/backupCode.js'
import type { ProgressState } from '../lib/progress.js'
import { generateQrMatrix } from '../lib/qrMatrix.js'
import { GlassModal } from './GlassModal.tsx'

export type BackupModalMode = 'save' | 'restore'

interface BackupProgressModalProps {
  mode: BackupModalMode
  progress: ProgressState
  t: I18nDictionary
  onRestore: (nextState: ProgressState) => void
  onClose: () => void
}

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement | ImageBitmap): Promise<Array<{ rawValue?: string }>>
}

type BarcodeDetectorConstructor = new (options: {
  formats: string[]
}) => BarcodeDetectorLike

function getBarcodeDetector(): BarcodeDetectorConstructor | null {
  if (typeof window === 'undefined') {
    return null
  }
  const maybe = (window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor })
    .BarcodeDetector
  return typeof maybe === 'function' ? maybe : null
}

export function BackupProgressModal({
  mode,
  progress,
  t,
  onRestore,
  onClose,
}: BackupProgressModalProps) {
  const [activeMode, setActiveMode] = useState<BackupModalMode>(mode)
  const [copied, setCopied] = useState(false)
  const [inputCode, setInputCode] = useState('')
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)
  const [scanning, setScanning] = useState(false)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const scanTimerRef = useRef<number | null>(null)

  const backupCode = useMemo(() => encodeProgressBackup(progress), [progress])
  const qrMatrix = useMemo(() => generateQrMatrix(backupCode), [backupCode])

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current)
      scanTimerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setScanning(false)
  }, [])

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(backupCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const applyCode = useCallback(
    (raw: string) => {
      const decoded = decodeProgressBackup(raw)
      if (!decoded) {
        setStatusMessage({ type: 'error', text: t.backup.invalidCode })
        return false
      }
      onRestore(decoded)
      setStatusMessage({
        type: 'success',
        text: t.backup.restoreSuccess(decoded.captured.length, decoded.exp),
      })
      return true
    },
    [onRestore, t.backup],
  )

  const handleStartQrScan = async () => {
    setStatusMessage(null)
    const Detector = getBarcodeDetector()
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      setStatusMessage({ type: 'error', text: t.backup.qrScannerUnavailable })
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      setScanning(true)

      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          void videoRef.current.play()
        }
      }, 60)

      const detector = new Detector({ formats: ['qr_code'] })
      scanTimerRef.current = window.setInterval(() => {
        const video = videoRef.current
        if (!video || video.readyState < 2) {
          return
        }
        void detector
          .detect(video)
          .then((codes) => {
            const found = codes.find((item) => item.rawValue)?.rawValue
            if (found) {
              setInputCode(found)
              stopCamera()
              applyCode(found)
            }
          })
          .catch(() => {
            // Ignora fotogramas sin detección
          })
      }, 450)
    } catch {
      stopCamera()
      setStatusMessage({ type: 'error', text: t.backup.cameraPermissionError })
    }
  }

  return (
    <GlassModal
      ariaLabelledBy="backup-modal-title"
      onClose={() => {
        stopCamera()
        onClose()
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2
            id="backup-modal-title"
            className="font-display text-lg font-extrabold text-azul-colonial"
          >
            {activeMode === 'save' ? t.backup.saveTitle : t.backup.restoreTitle}
          </h2>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-texto-secundario">
            <ShieldCheck className="h-3.5 w-3.5 text-exito" aria-hidden="true" />
            <span>{t.backup.privacyNote}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            stopCamera()
            onClose()
          }}
          title={t.placeCard.close}
          aria-label={t.placeCard.close}
          className="-mt-1 -mr-1.5 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-texto-secundario hover:bg-blanco-cal-calido"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Selector de modo Guardar / Restaurar */}
      <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-blanco-cal-calido/85 p-1">
        <button
          type="button"
          onClick={() => {
            stopCamera()
            setStatusMessage(null)
            setActiveMode('save')
          }}
          aria-pressed={activeMode === 'save'}
          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-bold ${
            activeMode === 'save'
              ? 'bg-azul-colonial text-blanco-cal-puro'
              : 'text-texto-secundario'
          }`}
        >
          <QrCode className="h-4 w-4" aria-hidden="true" />
          <span>{t.backup.saveTab}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusMessage(null)
            setActiveMode('restore')
          }}
          aria-pressed={activeMode === 'restore'}
          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-bold ${
            activeMode === 'restore'
              ? 'bg-azul-colonial text-blanco-cal-puro'
              : 'text-texto-secundario'
          }`}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{t.backup.restoreTab}</span>
        </button>
      </div>

      {activeMode === 'save' ? (
        <div className="mt-3 space-y-3 text-center">
          <p className="text-xs leading-relaxed text-texto-secundario">
            {t.backup.saveSubtitle}
          </p>

          <div className="mx-auto inline-flex rounded-2xl border-2 border-borde-cal bg-blanco-cal-puro p-3 shadow-xs">
            <svg
              role="img"
              aria-label={t.backup.qrAlt}
              viewBox={`0 0 ${qrMatrix.length + 4} ${qrMatrix.length + 4}`}
              className="h-44 w-44"
              shapeRendering="crispEdges"
            >
              <rect
                x={0}
                y={0}
                width={qrMatrix.length + 4}
                height={qrMatrix.length + 4}
                fill="#FFFFFF"
              />
              {qrMatrix.map((row, rIdx) =>
                row.map((dark, cIdx) =>
                  dark ? (
                    <rect
                      key={`${rIdx}-${cIdx}`}
                      x={cIdx + 2}
                      y={rIdx + 2}
                      width={1}
                      height={1}
                      fill="#152945"
                    />
                  ) : null,
                ),
              )}
            </svg>
          </div>

          <div className="rounded-xl border border-borde-cal bg-blanco-cal px-3 py-2 font-mono text-xs font-bold tracking-wider break-all text-azul-colonial select-all">
            {backupCode}
          </div>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-terracota px-4 text-sm font-bold text-blanco-cal-puro shadow-cta hover:bg-terracota-oscuro"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copied ? t.backup.copied : t.backup.copyButton}</span>
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <p className="text-xs leading-relaxed text-texto-secundario">
            {t.backup.restoreSubtitle}
          </p>

          <div>
            <label
              htmlFor="restore-backup-code"
              className="block text-xs font-bold text-texto"
            >
              {t.backup.codeInputLabel}
            </label>
            <input
              id="restore-backup-code"
              type="text"
              value={inputCode}
              onChange={(event) => {
                setInputCode(event.target.value)
                setStatusMessage(null)
              }}
              placeholder="SQ1-..."
              className="mt-1 min-h-11 w-full rounded-xl border-2 border-borde-interactivo bg-blanco-cal-puro px-3 font-mono text-sm font-semibold text-texto focus:border-azul-colonial"
            />
          </div>

          {scanning ? (
            <div className="space-y-2">
              <video
                ref={videoRef}
                muted
                playsInline
                className="h-48 w-full rounded-2xl border-2 border-azul-colonial bg-azul-colonial-oscuro object-cover"
              />
              <button
                type="button"
                onClick={stopCamera}
                className="flex min-h-11 w-full items-center justify-center rounded-xl border-2 border-borde-cal bg-blanco-cal px-3 text-xs font-bold text-texto"
              >
                {t.backup.stopScan}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void handleStartQrScan()}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro px-3 text-xs font-bold text-azul-colonial hover:bg-azul-colonial-suave"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>{t.backup.scanQrButton}</span>
            </button>
          )}

          <button
            type="button"
            disabled={inputCode.trim().length === 0}
            onClick={() => applyCode(inputCode)}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-terracota px-4 text-sm font-bold text-blanco-cal-puro shadow-cta hover:bg-terracota-oscuro disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t.backup.restoreButton}</span>
          </button>

          {statusMessage && (
            <p
              role="status"
              className={`rounded-xl px-3 py-2 text-xs font-bold ${
                statusMessage.type === 'success'
                  ? 'bg-exito-suave text-exito'
                  : 'bg-error-suave text-error'
              }`}
            >
              {statusMessage.text}
            </p>
          )}
        </div>
      )}
    </GlassModal>
  )
}
