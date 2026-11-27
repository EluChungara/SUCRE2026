import { useMemo, useState } from 'react'
import {
  Award,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react'
import type { Place } from '../data/places.js'
import type { I18nDictionary, Lang } from '../i18n/index.js'
import {
  QUIZ_PASS_SCORE,
  evaluateQuiz,
  generatePlaceQuiz,
} from '../lib/placeQuiz.js'
import type { CaptureResult } from '../lib/progress.js'
import { GlassModal } from './GlassModal.tsx'

interface PlaceQuizModalProps {
  place: Place
  lang: Lang
  t: I18nDictionary
  onPass: (place: Place) => CaptureResult
  onReadPlace: (place: Place) => void
  onOpenPassport: () => void
  onClose: () => void
}

export function PlaceQuizModal({
  place,
  lang,
  t,
  onPass,
  onReadPlace,
  onOpenPassport,
  onClose,
}: PlaceQuizModalProps) {
  const questions = useMemo(() => generatePlaceQuiz(place, lang), [place, lang])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Array<number | null>>(() =>
    questions.map(() => null),
  )
  const [submitted, setSubmitted] = useState(false)
  const [captureResult, setCaptureResult] = useState<CaptureResult | null>(null)

  const currentQuestion = questions[currentIndex]
  const selectedOption = answers[currentIndex]
  const evaluation = useMemo(
    () => evaluateQuiz(questions, answers),
    [questions, answers],
  )

  const handleSelectOption = (optionIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev]
      next[currentIndex] = optionIndex
      return next
    })
  }

  const handleNextOrFinish = () => {
    if (selectedOption === null) {
      return
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      return
    }
    const result = evaluateQuiz(questions, answers)
    setSubmitted(true)
    if (result.passed) {
      const captured = onPass(place)
      setCaptureResult(captured)
    }
  }

  const handleRetry = () => {
    setAnswers(questions.map(() => null))
    setCurrentIndex(0)
    setSubmitted(false)
    setCaptureResult(null)
  }

  const placeName = place.content[lang].name

  return (
    <GlassModal ariaLabelledBy="place-quiz-title" onClose={onClose}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-azul-colonial-suave px-2.5 py-0.5 text-[11px] font-bold text-azul-colonial">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.quiz.badge}</span>
          </span>
          <h2
            id="place-quiz-title"
            className="mt-1 font-display text-lg leading-6 font-extrabold text-azul-colonial"
          >
            {placeName}
          </h2>
          <p className="mt-0.5 text-xs text-texto-secundario">
            {t.quiz.subtitle(QUIZ_PASS_SCORE, questions.length)}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          title={t.placeCard.close}
          aria-label={t.placeCard.close}
          className="-mt-1 -mr-1.5 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-texto-secundario hover:bg-blanco-cal-calido"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {!submitted ? (
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-azul-colonial">
            <span>{t.quiz.questionCounter(currentIndex + 1, questions.length)}</span>
            <div className="flex gap-1" aria-hidden="true">
              {questions.map((q, idx) => (
                <span
                  key={q.id}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex
                      ? 'w-6 bg-terracota'
                      : answers[idx] !== null
                        ? 'w-2 bg-azul-colonial'
                        : 'w-2 bg-borde-cal'
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="rounded-2xl border border-borde-cal bg-blanco-cal px-3.5 py-3 text-sm leading-snug font-bold text-texto">
            {currentQuestion.prompt}
          </p>

          <div className="space-y-2" role="radiogroup" aria-label={currentQuestion.prompt}>
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx
              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left text-xs leading-snug font-semibold transition-colors duration-150 ${
                    isSelected
                      ? 'border-azul-colonial bg-azul-colonial-suave text-azul-colonial'
                      : 'border-borde-cal bg-blanco-cal-puro text-texto hover:border-azul-colonial/60'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-bold ${
                      isSelected
                        ? 'border-azul-colonial bg-azul-colonial text-blanco-cal-puro'
                        : 'border-borde-interactivo text-texto-secundario'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="min-w-0 flex-1">{option}</span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose()
                onReadPlace(place)
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-borde-cal bg-blanco-cal px-3 text-xs font-bold text-azul-colonial hover:border-azul-colonial"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>{t.quiz.readPlace}</span>
            </button>

            <button
              type="button"
              disabled={selectedOption === null}
              onClick={handleNextOrFinish}
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-terracota px-4 text-sm font-bold text-blanco-cal-puro shadow-cta hover:bg-terracota-oscuro disabled:cursor-not-allowed disabled:opacity-50"
            >
              {currentIndex < questions.length - 1 ? t.onboarding.next : t.quiz.finish}
            </button>
          </div>
        </div>
      ) : evaluation.passed ? (
        <div className="mt-4 space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-exito-suave text-exito">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>

          <div>
            <p className="font-display text-lg font-extrabold text-exito">
              {t.quiz.passedTitle}
            </p>
            <p className="mt-1 text-xs font-semibold text-texto-secundario">
              {t.quiz.scoreSummary(evaluation.score, evaluation.total)}
            </p>
          </div>

          {captureResult && captureResult.addedExp > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/80 bg-dorado-suave px-3.5 py-1 text-xs font-extrabold text-dorado-texto">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.placeCard.expLabel(captureResult.addedExp)}</span>
            </span>
          )}

          <p className="rounded-xl bg-blanco-cal px-3 py-2 text-xs text-texto-secundario">
            {t.quiz.passedBody}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border-2 border-borde-cal bg-blanco-cal px-3 text-sm font-bold text-texto"
            >
              {t.dailyFact.notNow}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose()
                onOpenPassport()
              }}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-azul-colonial px-3 text-sm font-bold text-blanco-cal-puro"
            >
              <Award className="h-4 w-4 text-dorado-brillo" aria-hidden="true" />
              <span>{t.proximity.viewPassport}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-terracota-suave text-terracota-oscuro">
            <XCircle className="h-8 w-8" aria-hidden="true" />
          </div>

          <div>
            <p className="font-display text-lg font-extrabold text-terracota-oscuro">
              {t.quiz.failedTitle}
            </p>
            <p className="mt-1 text-xs font-semibold text-texto-secundario">
              {t.quiz.scoreSummary(evaluation.score, evaluation.total)}
            </p>
          </div>

          <p className="rounded-xl bg-blanco-cal px-3 py-2 text-xs leading-relaxed text-texto-secundario">
            {t.quiz.failedBody(QUIZ_PASS_SCORE)}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose()
                onReadPlace(place)
              }}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-azul-colonial bg-blanco-cal-puro px-3 text-xs font-bold text-azul-colonial hover:bg-azul-colonial-suave"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>{t.quiz.readPlace}</span>
            </button>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-terracota px-3 text-xs font-bold text-blanco-cal-puro shadow-cta hover:bg-terracota-oscuro"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.quiz.retry}</span>
            </button>
          </div>
        </div>
      )}
    </GlassModal>
  )
}
