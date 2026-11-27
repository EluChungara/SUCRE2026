import { places, type Place } from '../data/places.js'
import type { Lang } from '../i18n/index.js'

export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  correctIndex: number
}

export interface QuizEvaluation {
  score: number
  total: number
  passed: boolean
}

export const QUIZ_PASS_SCORE = 2

function deterministicHash(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function deterministicShuffle<T>(items: readonly T[], seed: string): T[] {
  const copy = [...items]
  let state = deterministicHash(seed) || 1
  for (let i = copy.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const j = state % (i + 1)
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

function buildQuestion(
  id: string,
  prompt: string,
  correct: string,
  distractors: readonly string[],
  seed: string,
): QuizQuestion {
  const uniqueDistractors: string[] = []
  for (const item of distractors) {
    if (item !== correct && !uniqueDistractors.includes(item)) {
      uniqueDistractors.push(item)
    }
    if (uniqueDistractors.length === 3) {
      break
    }
  }

  const ordered = deterministicShuffle([correct, ...uniqueDistractors], seed)
  const correctIndex = ordered.indexOf(correct)

  return {
    id,
    prompt,
    options: ordered,
    correctIndex,
  }
}

/**
 * Genera 3 preguntas de opción múltiple deterministas usando exclusivamente
 * datos curados de `src/data/places.ts`, con distractores de los demás lugares.
 */
export function generatePlaceQuiz(
  place: Place,
  lang: Lang,
  allPlaces: readonly Place[] = places,
): QuizQuestion[] {
  const localized = place.content[lang]
  const others = allPlaces.filter((candidate) => candidate.id !== place.id)

  const correctCharacter = localized.characters[0]?.name ?? localized.name
  const characterDistractors = others
    .map((other) => other.content[lang].characters[0]?.name)
    .filter((value): value is string => Boolean(value))

  const correctObject = localized.objects[0]?.name ?? localized.name
  const objectDistractors = others
    .map((other) => other.content[lang].objects[0]?.name)
    .filter((value): value is string => Boolean(value))

  const correctFact = localized.funFact
  const factDistractors = others.map((other) => other.content[lang].funFact)

  const prompts =
    lang === 'es'
      ? {
          character: `¿Qué personaje histórico o investigador está ligado a ${localized.name}?`,
          object: `¿Qué elemento o patrimonio puedes encontrar en ${localized.name}?`,
          funFact: `¿Cuál de estos datos curiosos corresponde a ${localized.name}?`,
        }
      : {
          character: `Which historical figure or researcher is linked to ${localized.name}?`,
          object: `Which landmark feature or object can you find at ${localized.name}?`,
          funFact: `Which fun fact belongs to ${localized.name}?`,
        }

  return [
    buildQuestion(
      `${place.id}-character`,
      prompts.character,
      correctCharacter,
      characterDistractors,
      `${place.id}-q1-${lang}`,
    ),
    buildQuestion(
      `${place.id}-object`,
      prompts.object,
      correctObject,
      objectDistractors,
      `${place.id}-q2-${lang}`,
    ),
    buildQuestion(
      `${place.id}-funfact`,
      prompts.funFact,
      correctFact,
      factDistractors,
      `${place.id}-q3-${lang}`,
    ),
  ]
}

export function evaluateQuiz(
  questions: readonly QuizQuestion[],
  answers: readonly (number | null)[],
): QuizEvaluation {
  let score = 0
  for (let i = 0; i < questions.length; i += 1) {
    if (answers[i] === questions[i].correctIndex) {
      score += 1
    }
  }
  return {
    score,
    total: questions.length,
    passed: score >= QUIZ_PASS_SCORE,
  }
}
