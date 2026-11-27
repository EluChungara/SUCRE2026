import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  calOrckoScienceSources,
  calOrckoSite,
  dinoGuides,
  lazariMascot,
} from '../data/dinos.js'
import { buildAiGuideContext, buildDinosGuideContext } from './guideContext.js'

describe('dinos.ts y guideContext.ts (ciencia de Cal Orck’o)', () => {
  it('incluye todos los datos científicos confirmados del sitio en ES y EN', () => {
    assert.equal(calOrckoSite.totalTracks, 12092)
    assert.equal(calOrckoSite.totalTrackways, 465)
    assert.equal(calOrckoSite.morphotypes, 9)
    assert.equal(calOrckoSite.wallAreaM2, 65000)
    assert.equal(lazariMascot.ichnogenus, 'Calorckosauripus lazari')
    assert.equal(lazariMascot.sauropodTrackwaysPercent, 26)
    assert.equal(dinoGuides.length, 3)
    assert.equal(calOrckoScienceSources.length, 3)

    const esContext = buildDinosGuideContext('es')
    assert.match(esContext, /Calorckosauripus lazari/)
    assert.match(esContext, /12\.092 huellas/)
    assert.match(esContext, /465 rastros/)
    assert.match(esContext, /9 morfotipos/)
    assert.match(esContext, /65\.000 m²/)
    assert.match(esContext, /Formación El Molino/)
    assert.match(esContext, /Maastrichtiano medio/)
    assert.match(esContext, /Ornitópodo/)
    assert.match(esContext, /Anquilosaurio/)
    assert.match(esContext, /Terópodo/)

    const enContext = buildDinosGuideContext('en')
    assert.match(enContext, /Calorckosauripus lazari/)
    assert.match(enContext, /12,092 tracks/)
    assert.match(enContext, /El Molino Formation/)
    assert.match(enContext, /Middle Maastrichtian/)
    assert.match(enContext, /Ornithopod/)
    assert.match(enContext, /Ankylosaur/)
    assert.match(enContext, /Theropod/)
  })

  it('combina los 5 lugares con el contexto de Cal Orck’o para el guía con IA', () => {
    const fullEs = buildAiGuideContext('es')
    assert.match(fullEs, /Casa de la Libertad/)
    assert.match(fullEs, /Parque Cretácico Cal Orck'o/)
    assert.match(fullEs, /Calorckosauripus lazari/)
  })
})
