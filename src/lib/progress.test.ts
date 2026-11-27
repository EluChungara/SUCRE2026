import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { places } from '../data/places.js'
import { decodeProgressBackup, encodeProgressBackup } from './backupCode.js'
import { evaluateQuiz, generatePlaceQuiz } from './placeQuiz.js'
import { generateQrMatrix } from './qrMatrix.js'
import {
  capturePlace,
  createInitialProgress,
  getLevelFromExp,
  getLevelProgress,
  getMascotStage,
  getUnlockedDinoGuides,
  loadProgress,
  saveProgress,
} from './progress.js'

function createMemoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  }
}

describe('progress.ts', () => {
  it('calcula los niveles y etapas de Lazari según las reglas de EXP', () => {
    assert.equal(getLevelFromExp(0), 1)
    assert.equal(getLevelFromExp(199), 1)
    assert.equal(getLevelFromExp(200), 2)
    assert.equal(getLevelFromExp(499), 2)
    assert.equal(getLevelFromExp(500), 3)
    assert.equal(getLevelFromExp(800), 3)

    assert.equal(getMascotStage(1), 'huevo')
    assert.equal(getMascotStage(2), 'cria')
    assert.equal(getMascotStage(3), 'titan')

    assert.equal(getLevelProgress(100).percent, 50)
    assert.equal(getLevelProgress(350).percent, 50)
    assert.equal(getLevelProgress(500).nextLevelExp, null)
  })

  it('otorga place.exp una sola vez al capturar y evita duplicados', () => {
    const casa = places.find((p) => p.id === 'casa-de-la-libertad')!
    const initial = createInitialProgress()

    const first = capturePlace(initial, casa, new Date('2026-11-27T15:00:00Z'))
    assert.equal(first.alreadyCaptured, false)
    assert.equal(first.addedExp, 200)
    assert.equal(first.nextState.exp, 200)
    assert.equal(first.previousLevel, 1)
    assert.equal(first.newLevel, 2)
    assert.equal(first.leveledUp, true)
    assert.deepEqual(first.nextState.badges, ['primera-huella'])
    assert.deepEqual(getUnlockedDinoGuides(first.nextState.badges), ['ornitopodo'])

    const second = capturePlace(first.nextState, casa, new Date('2026-11-27T15:05:00Z'))
    assert.equal(second.alreadyCaptured, true)
    assert.equal(second.addedExp, 0)
    assert.equal(second.nextState.exp, 200)
    assert.equal(second.leveledUp, false)
    assert.equal(second.nextState.captured.length, 1)
  })

  it('desbloquea medallas y sus guías de Cal Orck’o (Ornitópodo, Anquilosaurio, Terópodo)', () => {
    const catedral = places.find((p) => p.id === 'catedral-metropolitana')! // gratis (80)
    const recoleta = places.find((p) => p.id === 'mirador-de-la-recoleta')! // gratis (80)
    const casa = places.find((p) => p.id === 'casa-de-la-libertad')! // pagado (200)
    const sanFelipe = places.find((p) => p.id === 'convento-san-felipe-neri')! // pagado (200)
    const cretacico = places.find((p) => p.id === 'parque-cretacico-cal-orcko')! // pagado (200)

    let state = createInitialProgress()

    // 1er lugar (gratis): Primera huella -> Ornitópodo
    state = capturePlace(state, catedral).nextState
    assert.equal(state.exp, 80)
    assert.equal(state.level, 1)
    assert.deepEqual(state.badges, ['primera-huella'])
    assert.deepEqual(getUnlockedDinoGuides(state.badges), ['ornitopodo'])

    // 2do lugar (gratis): 160 EXP, nivel 1, aún 0 pagados
    state = capturePlace(state, recoleta).nextState
    assert.equal(state.exp, 160)
    assert.equal(state.level, 1)
    assert.deepEqual(state.badges, ['primera-huella'])

    // 3er lugar (1er pagado): 360 EXP, nivel 2 (Lazari cría)
    state = capturePlace(state, casa).nextState
    assert.equal(state.exp, 360)
    assert.equal(state.level, 2)
    assert.deepEqual(state.badges, ['primera-huella'])

    // 4to lugar (2do pagado): 560 EXP, nivel 3 (Lazari titán), desbloquea Guardián de museos -> Anquilosaurio
    const fourth = capturePlace(state, sanFelipe)
    state = fourth.nextState
    assert.equal(state.exp, 560)
    assert.equal(state.level, 3)
    assert.equal(fourth.leveledUp, true)
    assert.deepEqual(state.badges, ['primera-huella', 'guardian-de-museos'])
    assert.deepEqual(getUnlockedDinoGuides(state.badges), [
      'ornitopodo',
      'anquilosaurio',
    ])

    // 5to lugar: 760 EXP, desbloquea Ruta de los dinosaurios -> Terópodo
    const fifth = capturePlace(state, cretacico)
    state = fifth.nextState
    assert.equal(state.exp, 760)
    assert.deepEqual(state.badges, [
      'primera-huella',
      'guardian-de-museos',
      'ruta-de-los-dinosaurios',
    ])
    assert.deepEqual(getUnlockedDinoGuides(state.badges), [
      'ornitopodo',
      'anquilosaurio',
      'teropodo',
    ])
  })

  it('persiste y recarga el progreso desde storage de forma segura', () => {
    const storage = createMemoryStorage()
    const recoleta = places.find((p) => p.id === 'mirador-de-la-recoleta')!
    const { nextState } = capturePlace(
      createInitialProgress(),
      recoleta,
      new Date('2026-11-27T16:00:00Z'),
    )

    saveProgress(nextState, storage)
    const loaded = loadProgress(storage)
    assert.deepEqual(loaded, nextState)

    storage.setItem('sucrequest:progress', '{bad json')
    assert.deepEqual(loadProgress(storage), createInitialProgress())
  })

  it('diferencia captura real y simulada y promueve simulada a real sin duplicar EXP', () => {
    const casa = places.find((p) => p.id === 'casa-de-la-libertad')!
    const initial = createInitialProgress()

    const sim = capturePlace(
      initial,
      casa,
      new Date('2026-11-27T15:00:00Z'),
      places,
      'simulada',
    )
    assert.equal(sim.addedExp, 200)
    assert.equal(sim.nextState.captured[0].captureType, 'simulada')

    const upgraded = capturePlace(
      sim.nextState,
      casa,
      new Date('2026-11-27T15:10:00Z'),
      places,
      'real',
    )
    assert.equal(upgraded.alreadyCaptured, true)
    assert.equal(upgraded.addedExp, 0)
    assert.equal(upgraded.nextState.exp, 200)
    assert.equal(upgraded.nextState.captured[0].captureType, 'real')
  })

  it('genera 3 preguntas deterministas desde places.ts y aprueba con 2 de 3', () => {
    for (const place of places) {
      const qsEs = generatePlaceQuiz(place, 'es')
      const qsEn = generatePlaceQuiz(place, 'en')
      assert.equal(qsEs.length, 3)
      assert.equal(qsEn.length, 3)

      for (const q of qsEs) {
        assert.equal(q.options.length, 4)
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 4)
      }

      // Determinista entre ejecuciones
      assert.deepEqual(generatePlaceQuiz(place, 'es'), qsEs)

      const twoCorrect = [
        qsEs[0].correctIndex,
        qsEs[1].correctIndex,
        (qsEs[2].correctIndex + 1) % 4,
      ]
      const evalPass = evaluateQuiz(qsEs, twoCorrect)
      assert.equal(evalPass.score, 2)
      assert.equal(evalPass.passed, true)

      const oneCorrect = [
        qsEs[0].correctIndex,
        (qsEs[1].correctIndex + 1) % 4,
        (qsEs[2].correctIndex + 1) % 4,
      ]
      const evalFail = evaluateQuiz(qsEs, oneCorrect)
      assert.equal(evalFail.score, 1)
      assert.equal(evalFail.passed, false)
    }
  })

  it('codifica, decodifica y genera matriz QR para el código corto de respaldo', () => {
    const casa = places.find((p) => p.id === 'casa-de-la-libertad')!
    const recoleta = places.find((p) => p.id === 'mirador-de-la-recoleta')!
    let state = createInitialProgress()
    state = capturePlace(state, casa, new Date('2026-11-27T12:00:00Z'), places, 'real').nextState
    state = capturePlace(state, recoleta, new Date('2026-11-27T14:00:00Z'), places, 'simulada').nextState

    const code = encodeProgressBackup(state)
    assert.ok(code.startsWith('SQ1-'))
    assert.ok(code.length < 32)

    const restored = decodeProgressBackup(code)
    assert.ok(restored !== null)
    assert.equal(restored.exp, state.exp)
    assert.equal(restored.level, state.level)
    assert.deepEqual(restored.badges, state.badges)
    assert.equal(restored.captured.length, 2)
    assert.equal(
      restored.captured.find((c) => c.id === 'casa-de-la-libertad')?.captureType,
      'real',
    )
    assert.equal(
      restored.captured.find((c) => c.id === 'mirador-de-la-recoleta')?.captureType,
      'simulada',
    )

    assert.equal(decodeProgressBackup('INVALID'), null)
    assert.equal(decodeProgressBackup(`${code}X`), null)

    const qr = generateQrMatrix(code)
    assert.equal(qr.length, 25)
    assert.equal(qr[0].length, 25)
  })
})
