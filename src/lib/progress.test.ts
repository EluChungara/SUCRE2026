import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { places } from '../data/places.ts'
import {
  capturePlace,
  createInitialProgress,
  getLevelFromExp,
  getLevelProgress,
  getMascotStage,
  loadProgress,
  saveProgress,
} from './progress.ts'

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
  it('calcula los niveles y etapas de la mascota según las reglas de EXP', () => {
    assert.equal(getLevelFromExp(0), 1)
    assert.equal(getLevelFromExp(199), 1)
    assert.equal(getLevelFromExp(200), 2)
    assert.equal(getLevelFromExp(499), 2)
    assert.equal(getLevelFromExp(500), 3)
    assert.equal(getLevelFromExp(800), 3)

    assert.equal(getMascotStage(1), 'cria')
    assert.equal(getMascotStage(2), 'explorador')
    assert.equal(getMascotStage(3), 'guardian')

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
    assert.deepEqual(first.nextState.badges, ['primer-hallazgo'])

    const second = capturePlace(first.nextState, casa, new Date('2026-11-27T15:05:00Z'))
    assert.equal(second.alreadyCaptured, true)
    assert.equal(second.addedExp, 0)
    assert.equal(second.nextState.exp, 200)
    assert.equal(second.leveledUp, false)
    assert.equal(second.nextState.captured.length, 1)
  })

  it('desbloquea medallas Primer hallazgo, Guardián de museos (2 pagados) y Ruta completa (5 lugares)', () => {
    const catedral = places.find((p) => p.id === 'catedral-metropolitana')! // gratis (80)
    const recoleta = places.find((p) => p.id === 'mirador-de-la-recoleta')! // gratis (80)
    const casa = places.find((p) => p.id === 'casa-de-la-libertad')! // pagado (200)
    const sanFelipe = places.find((p) => p.id === 'convento-san-felipe-neri')! // pagado (200)
    const cretacico = places.find((p) => p.id === 'parque-cretacico-cal-orcko')! // pagado (200)

    let state = createInitialProgress()

    // 1er lugar (gratis): Primer hallazgo, 80 EXP, nivel 1
    state = capturePlace(state, catedral).nextState
    assert.equal(state.exp, 80)
    assert.equal(state.level, 1)
    assert.deepEqual(state.badges, ['primer-hallazgo'])

    // 2do lugar (gratis): sigue sin Guardián de museos (0 pagados), 160 EXP, nivel 1
    state = capturePlace(state, recoleta).nextState
    assert.equal(state.exp, 160)
    assert.equal(state.level, 1)
    assert.deepEqual(state.badges, ['primer-hallazgo'])

    // 3er lugar (1er pagado): 360 EXP, nivel 2, aún falta 1 pagado para Guardián de museos
    state = capturePlace(state, casa).nextState
    assert.equal(state.exp, 360)
    assert.equal(state.level, 2)
    assert.deepEqual(state.badges, ['primer-hallazgo'])

    // 4to lugar (2do pagado): 560 EXP, nivel 3, desbloquea Guardián de museos
    const fourth = capturePlace(state, sanFelipe)
    state = fourth.nextState
    assert.equal(state.exp, 560)
    assert.equal(state.level, 3)
    assert.equal(fourth.leveledUp, true)
    assert.deepEqual(state.badges, ['primer-hallazgo', 'guardian-de-museos'])

    // 5to lugar: 760 EXP, desbloquea Ruta completa
    const fifth = capturePlace(state, cretacico)
    state = fifth.nextState
    assert.equal(state.exp, 760)
    assert.deepEqual(state.badges, [
      'primer-hallazgo',
      'guardian-de-museos',
      'ruta-completa',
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

    // Storage corrupto devuelve estado inicial limpio
    storage.setItem('sucrequest:progress', '{bad json')
    assert.deepEqual(loadProgress(storage), createInitialProgress())
  })
})
