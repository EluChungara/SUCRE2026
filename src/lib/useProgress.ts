import { useCallback, useState } from 'react'
import type { Place } from '../data/places.js'
import {
  capturePlace,
  loadProgress,
  saveProgress,
  type CaptureResult,
  type CaptureType,
  type ProgressState,
} from './progress.js'

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())

  const registerCapture = useCallback(
    (place: Place, captureType: CaptureType = 'real'): CaptureResult => {
      const result = capturePlace(progress, place, new Date(), undefined, captureType)
      if (result.nextState !== progress) {
        setProgress(result.nextState)
        saveProgress(result.nextState)
      }
      return result
    },
    [progress],
  )

  const replaceProgress = useCallback((nextState: ProgressState) => {
    setProgress(nextState)
    saveProgress(nextState)
  }, [])

  return {
    progress,
    registerCapture,
    replaceProgress,
  }
}
