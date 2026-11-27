import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { places } from '../data/places.ts'
import {
  capturePlace,
  createInitialProgress,
  getLevelFromExp,
  getLevelProgress,
  getMascotStage,
  getUnlockedDinoGuides,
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
})
