import { useCallback, useState } from 'react'
import type { Place } from '../data/places.ts'
import {
  capturePlace,
  loadProgress,
  saveProgress,
  type CaptureResult,
  type ProgressState,
} from './progress.ts'

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())

  const registerCapture = useCallback(
    (place: Place): CaptureResult => {
      const result = capturePlace(progress, place)
      if (!result.alreadyCaptured) {
        setProgress(result.nextState)
        saveProgress(result.nextState)
      }
      return result
    },
    [progress],
  )

  return {
    progress,
    registerCapture,
  }
}
